import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateOrderSchema,
  SubmitDepositSchema,
  type CreateOrderInput,
  type SubmitDepositInput,
} from '@cakehub/shared';
import { TelegramService } from '../notifications/telegram.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StorefrontService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly telegram: TelegramService,
  ) {}

  private async getActiveBakeryBySlug(slug: string) {
    const bakery = await this.prisma.bakery.findUnique({
      where: { slug },
    });
    if (!bakery || !bakery.isActive) {
      throw new NotFoundException(`Bakery "${slug}" not found`);
    }
    return bakery;
  }

  async getStorefront(slug: string, query?: { category?: string; search?: string }) {
    const bakery = await this.getActiveBakeryBySlug(slug);

    const categories = await this.prisma.category.findMany({
      where: { bakeryId: bakery.id },
      orderBy: { sortOrder: 'asc' },
    });

    const cakes = await this.prisma.cake.findMany({
      where: {
        bakeryId: bakery.id,
        isAvailable: true,
        ...(query?.category
          ? { category: { slug: query.category } }
          : {}),
        ...(query?.search
          ? {
              OR: [
                { name: { contains: query.search, mode: 'insensitive' } },
                { description: { contains: query.search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        optionGroups: {
          orderBy: { sortOrder: 'asc' },
          include: { options: { orderBy: { sortOrder: 'asc' } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { bakery, categories, cakes };
  }

  async getCake(slug: string, cakeSlug: string) {
    const bakery = await this.getActiveBakeryBySlug(slug);
    const cake = await this.prisma.cake.findUnique({
      where: { bakeryId_slug: { bakeryId: bakery.id, slug: cakeSlug } },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        optionGroups: {
          orderBy: { sortOrder: 'asc' },
          include: { options: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
    if (!cake || !cake.isAvailable) {
      throw new NotFoundException('Cake not found');
    }
    return { bakery, cake };
  }

  async getAvailability(slug: string, month?: string) {
    const bakery = await this.getActiveBakeryBySlug(slug);
    const now = new Date();
    const [yearStr, monthStr] = (month ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`).split('-');
    const year = Number(yearStr);
    const mon = Number(monthStr);
    if (!year || !mon || mon < 1 || mon > 12) {
      throw new BadRequestException('Invalid month parameter, expected YYYY-MM');
    }

    const startDate = new Date(Date.UTC(year, mon - 1, 1));
    const endDate = new Date(Date.UTC(year, mon, 0));

    const [blockedDates, orderCounts] = await Promise.all([
      this.prisma.blockedDate.findMany({
        where: {
          bakeryId: bakery.id,
          date: { gte: startDate, lte: endDate },
        },
        select: { date: true, reason: true },
      }),
      this.prisma.order.groupBy({
        by: ['eventDate'],
        where: {
          bakeryId: bakery.id,
          eventDate: { gte: startDate, lte: endDate },
          status: { not: 'CANCELLED' },
        },
        _count: { _all: true },
      }),
    ]);

    const fullDates = orderCounts
      .filter((row) => row._count._all >= bakery.dailyOrderLimit)
      .map((row) => row.eventDate.toISOString().slice(0, 10));

    return {
      dailyOrderLimit: bakery.dailyOrderLimit,
      blockedDates: blockedDates.map((b) => ({
        date: b.date.toISOString().slice(0, 10),
        reason: b.reason,
      })),
      fullDates,
    };
  }

  async createOrder(slug: string, rawInput: CreateOrderInput) {
    const parsed = CreateOrderSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    const data = parsed.data;
    const bakery = await this.getActiveBakeryBySlug(slug);

    const eventDate = new Date(`${data.eventDate}T00:00:00.000Z`);
    const isBlocked = await this.prisma.blockedDate.findUnique({
      where: { bakeryId_date: { bakeryId: bakery.id, date: eventDate } },
    });
    if (isBlocked) {
      throw new BadRequestException(
        `Selected date ${data.eventDate} is unavailable${isBlocked.reason ? `: ${isBlocked.reason}` : ''}`,
      );
    }

    const existingCount = await this.prisma.order.count({
      where: {
        bakeryId: bakery.id,
        eventDate,
        status: { not: 'CANCELLED' },
      },
    });
    if (existingCount >= bakery.dailyOrderLimit) {
      throw new BadRequestException(
        `Selected date ${data.eventDate} is fully booked`,
      );
    }

    const cakeIds = [...new Set(data.items.map((i) => i.cakeId))];
    const cakes = await this.prisma.cake.findMany({
      where: { id: { in: cakeIds }, bakeryId: bakery.id, isAvailable: true },
    });
    if (cakes.length !== cakeIds.length) {
      throw new BadRequestException('One or more cakes are unavailable');
    }

    const cakeMap = new Map(cakes.map((c) => [c.id, c]));

    let totalAmount = 0;
    const orderItemsData = data.items.map((item) => {
      const cake = cakeMap.get(item.cakeId)!;
      const optionsTotal = item.selectedOptions.reduce(
        (sum, opt) => sum + opt.priceDelta,
        0,
      );
      const unitPrice = Number(cake.basePrice) + optionsTotal;
      totalAmount += unitPrice * item.quantity;

      return {
        cakeId: cake.id,
        quantity: item.quantity,
        unitPrice,
        selectedOptions: item.selectedOptions,
        customText: item.customText,
        referenceImageUrl: item.referenceImageUrl,
      };
    });

    const depositRequired = Math.round(
      (totalAmount * bakery.depositPercentage) / 100,
    );
    const randomCode = Math.random().toString(36).slice(2, 6).toUpperCase();
    const orderNumber = `CH-${data.eventDate.replace(/-/g, '').slice(2)}-${randomCode}`;

    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        bakeryId: bakery.id,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        fulfillmentType: data.fulfillmentType,
        deliveryAddress: data.deliveryAddress,
        eventDate,
        totalAmount,
        depositRequired,
        notes: data.notes,
        items: { create: orderItemsData },
      },
      include: {
        items: { include: { cake: { select: { name: true, slug: true } } } },
      },
    });

    void this.telegram.notifyNewOrder(bakery, order);

    return {
      order,
      paymentInstructions: bakery.paymentInstructions,
      depositPercentage: bakery.depositPercentage,
    };
  }

  async trackOrder(slug: string, orderNumber: string, phone: string) {
    const bakery = await this.getActiveBakeryBySlug(slug);
    const order = await this.prisma.order.findFirst({
      where: {
        bakeryId: bakery.id,
        orderNumber: orderNumber.trim(),
        customerPhone: phone.trim(),
      },
      include: {
        items: { include: { cake: { select: { name: true, images: true } } } },
        deposits: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!order) {
      throw new NotFoundException(
        'No order found matching that order number and phone number',
      );
    }
    return {
      order,
      paymentInstructions: bakery.paymentInstructions,
    };
  }

  async submitDeposit(slug: string, rawInput: SubmitDepositInput) {
    const parsed = SubmitDepositSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    const data = parsed.data;
    const bakery = await this.getActiveBakeryBySlug(slug);

    const order = await this.prisma.order.findFirst({
      where: {
        bakeryId: bakery.id,
        orderNumber: data.orderNumber.trim(),
        customerPhone: data.customerPhone.trim(),
      },
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const [deposit] = await this.prisma.$transaction([
      this.prisma.depositPayment.create({
        data: {
          orderId: order.id,
          amount: data.amount,
          method: data.method,
          referenceCode: data.referenceCode,
          receiptImageUrl: data.receiptImageUrl,
        },
      }),
      this.prisma.order.update({
        where: { id: order.id },
        data: {
          status: order.status === 'PENDING' ? 'DEPOSIT_SUBMITTED' : order.status,
        },
      }),
    ]);

    void this.telegram.notifyDepositSubmitted(bakery, order, deposit);

    return deposit;
  }
}
