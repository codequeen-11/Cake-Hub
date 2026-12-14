import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import type { DepositStatus, OrderStatus } from '@cakehub/shared';
import type { AuthUser } from '../auth/current-user.decorator';
import { TelegramService } from '../notifications/telegram.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly telegram: TelegramService,
  ) {}

  private requireBakeryId(user: AuthUser): string {
    if (!user.bakeryId) {
      throw new ForbiddenException('No bakery associated with this account');
    }
    return user.bakeryId;
  }

  async getOverview(user: AuthUser) {
    const bakeryId = this.requireBakeryId(user);
    const [totalOrders, pendingOrders, pendingDeposits, totalCakes] =
      await Promise.all([
        this.prisma.order.count({ where: { bakeryId } }),
        this.prisma.order.count({
          where: {
            bakeryId,
            status: { in: ['PENDING', 'DEPOSIT_SUBMITTED'] },
          },
        }),
        this.prisma.depositPayment.count({
          where: { order: { bakeryId }, status: 'PENDING' },
        }),
        this.prisma.cake.count({ where: { bakeryId } }),
      ]);

    return { totalOrders, pendingOrders, pendingDeposits, totalCakes };
  }

  async getBakery(user: AuthUser) {
    const bakeryId = this.requireBakeryId(user);
    return this.prisma.bakery.findUnique({ where: { id: bakeryId } });
  }

  async updateBakery(
    user: AuthUser,
    data: Partial<{
      name: string;
      description: string;
      logoUrl: string | null;
      coverUrl: string | null;
      phone: string;
      whatsappNumber: string;
      telegramUsername: string;
      telegramChatId: string | null;
      address: string;
      city: string;
      depositPercentage: number;
      paymentInstructions: string;
      dailyOrderLimit: number;
    }>,
  ) {
    const bakeryId = this.requireBakeryId(user);
    return this.prisma.bakery.update({
      where: { id: bakeryId },
      data,
    });
  }

  async listCategories(user: AuthUser) {
    const bakeryId = this.requireBakeryId(user);
    return this.prisma.category.findMany({
      where: { bakeryId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async createCategory(
    user: AuthUser,
    body: { name: string; slug: string; sortOrder?: number },
  ) {
    const bakeryId = this.requireBakeryId(user);
    return this.prisma.category.create({
      data: {
        bakeryId,
        name: body.name,
        slug: body.slug,
        sortOrder: body.sortOrder ?? 0,
      },
    });
  }

  async deleteCategory(user: AuthUser, id: string) {
    const bakeryId = this.requireBakeryId(user);
    const cat = await this.prisma.category.findFirst({
      where: { id, bakeryId },
    });
    if (!cat) throw new NotFoundException('Category not found');
    return this.prisma.category.delete({ where: { id } });
  }

  async listCakes(user: AuthUser) {
    const bakeryId = this.requireBakeryId(user);
    return this.prisma.cake.findMany({
      where: { bakeryId },
      include: {
        category: true,
        optionGroups: { include: { options: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createCake(
    user: AuthUser,
    body: {
      name: string;
      slug: string;
      description?: string;
      basePrice: number;
      categoryId?: string;
      images?: string[];
      tags?: string[];
      prepDaysRequired?: number;
      isAvailable?: boolean;
    },
  ) {
    const bakeryId = this.requireBakeryId(user);
    return this.prisma.cake.create({
      data: {
        bakeryId,
        name: body.name,
        slug: body.slug,
        description: body.description,
        basePrice: body.basePrice,
        categoryId: body.categoryId || null,
        images: body.images ?? [],
        tags: body.tags ?? [],
        prepDaysRequired: body.prepDaysRequired ?? 2,
        isAvailable: body.isAvailable ?? true,
      },
      include: { category: true },
    });
  }

  async updateCake(
    user: AuthUser,
    id: string,
    body: Partial<{
      name: string;
      description: string;
      basePrice: number;
      categoryId: string | null;
      images: string[];
      tags: string[];
      prepDaysRequired: number;
      isAvailable: boolean;
    }>,
  ) {
    const bakeryId = this.requireBakeryId(user);
    const cake = await this.prisma.cake.findFirst({ where: { id, bakeryId } });
    if (!cake) throw new NotFoundException('Cake not found');
    return this.prisma.cake.update({ where: { id }, data: body });
  }

  async deleteCake(user: AuthUser, id: string) {
    const bakeryId = this.requireBakeryId(user);
    const cake = await this.prisma.cake.findFirst({ where: { id, bakeryId } });
    if (!cake) throw new NotFoundException('Cake not found');
    return this.prisma.cake.delete({ where: { id } });
  }

  async replaceCakeOptionGroups(
    user: AuthUser,
    cakeId: string,
    groups: Array<{
      name: string;
      isRequired?: boolean;
      options: Array<{ label: string; priceDelta: number }>;
    }>,
  ) {
    const bakeryId = this.requireBakeryId(user);
    const cake = await this.prisma.cake.findFirst({
      where: { id: cakeId, bakeryId },
    });
    if (!cake) throw new NotFoundException('Cake not found');

    await this.prisma.$transaction(async (tx) => {
      await tx.cakeOptionGroup.deleteMany({ where: { cakeId } });
      for (let gi = 0; gi < groups.length; gi++) {
        const group = groups[gi];
        await tx.cakeOptionGroup.create({
          data: {
            cakeId,
            name: group.name,
            isRequired: group.isRequired ?? true,
            sortOrder: gi,
            options: {
              create: group.options.map((opt, oi) => ({
                label: opt.label,
                priceDelta: opt.priceDelta,
                sortOrder: oi,
              })),
            },
          },
        });
      }
    });

    return this.prisma.cake.findUnique({
      where: { id: cakeId },
      include: {
        category: true,
        optionGroups: {
          orderBy: { sortOrder: 'asc' },
          include: { options: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
  }

  async listOrders(user: AuthUser, status?: OrderStatus) {
    const bakeryId = this.requireBakeryId(user);
    return this.prisma.order.findMany({
      where: { bakeryId, ...(status ? { status } : {}) },
      include: {
        items: { include: { cake: { select: { name: true, slug: true } } } },
        deposits: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateOrderStatus(user: AuthUser, id: string, status: OrderStatus) {
    const bakeryId = this.requireBakeryId(user);
    const order = await this.prisma.order.findFirst({ where: { id, bakeryId } });
    if (!order) throw new NotFoundException('Order not found');
    return this.prisma.order.update({ where: { id }, data: { status } });
  }

  async verifyDeposit(
    user: AuthUser,
    depositId: string,
    status: Exclude<DepositStatus, 'PENDING'>,
  ) {
    const bakeryId = this.requireBakeryId(user);
    const deposit = await this.prisma.depositPayment.findFirst({
      where: { id: depositId, order: { bakeryId } },
      include: { order: true },
    });
    if (!deposit) throw new NotFoundException('Deposit not found');

    const [updated] = await this.prisma.$transaction([
      this.prisma.depositPayment.update({
        where: { id: depositId },
        data: {
          status,
          verifiedById: user.id,
          verifiedAt: new Date(),
        },
      }),
      ...(status === 'VERIFIED' &&
      (deposit.order.status === 'PENDING' ||
        deposit.order.status === 'DEPOSIT_SUBMITTED')
        ? [
            this.prisma.order.update({
              where: { id: deposit.orderId },
              data: { status: 'CONFIRMED' },
            }),
          ]
        : []),
    ]);

    return updated;
  }

  async listBlockedDates(user: AuthUser) {
    const bakeryId = this.requireBakeryId(user);
    return this.prisma.blockedDate.findMany({
      where: { bakeryId },
      orderBy: { date: 'asc' },
    });
  }

  async addBlockedDate(
    user: AuthUser,
    body: { date: string; reason?: string },
  ) {
    const bakeryId = this.requireBakeryId(user);
    return this.prisma.blockedDate.create({
      data: {
        bakeryId,
        date: new Date(`${body.date}T00:00:00.000Z`),
        reason: body.reason,
      },
    });
  }

  async removeBlockedDate(user: AuthUser, id: string) {
    const bakeryId = this.requireBakeryId(user);
    const blocked = await this.prisma.blockedDate.findFirst({
      where: { id, bakeryId },
    });
    if (!blocked) throw new NotFoundException('Blocked date not found');
    return this.prisma.blockedDate.delete({ where: { id } });
  }

  async testTelegramAlert(user: AuthUser) {
    const bakeryId = this.requireBakeryId(user);
    const bakery = await this.prisma.bakery.findUnique({
      where: { id: bakeryId },
    });
    if (!bakery) throw new NotFoundException('Bakery not found');
    return this.telegram.sendMessage(
      bakery.telegramChatId,
      `✅ <b>CakeHub Test Alert</b>\nTelegram instant order notifications are active for <b>${bakery.name}</b>.`,
    );
  }

  async listStaff(user: AuthUser) {
    const bakeryId = this.requireBakeryId(user);
    return this.prisma.user.findMany({
      where: { bakeryId, role: 'BAKERY_STAFF' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createStaff(
    user: AuthUser,
    body: { name: string; email: string; phone?: string; password: string },
  ) {
    const bakeryId = this.requireBakeryId(user);
    const existing = await this.prisma.user.findUnique({
      where: { email: body.email },
    });
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    return this.prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        phone: body.phone || null,
        passwordHash,
        role: 'BAKERY_STAFF',
        bakeryId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  async toggleStaffActive(user: AuthUser, staffId: string, isActive: boolean) {
    const bakeryId = this.requireBakeryId(user);
    const staff = await this.prisma.user.findFirst({
      where: { id: staffId, bakeryId, role: 'BAKERY_STAFF' },
    });
    if (!staff) throw new NotFoundException('Staff member not found');

    return this.prisma.user.update({
      where: { id: staffId },
      data: { isActive },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
    });
  }
}
