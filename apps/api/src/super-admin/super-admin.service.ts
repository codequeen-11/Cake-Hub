import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SuperAdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [totalBakeries, activeBakeries, totalCakes, totalOrders] =
      await Promise.all([
        this.prisma.bakery.count(),
        this.prisma.bakery.count({ where: { isActive: true } }),
        this.prisma.cake.count(),
        this.prisma.order.count(),
      ]);

    return {
      totalBakeries,
      activeBakeries,
      suspendedBakeries: totalBakeries - activeBakeries,
      totalCakes,
      totalOrders,
    };
  }

  async listBakeries(search?: string) {
    return this.prisma.bakery.findMany({
      where: search?.trim()
        ? {
            OR: [
              { name: { contains: search.trim(), mode: 'insensitive' } },
              { slug: { contains: search.trim(), mode: 'insensitive' } },
              { city: { contains: search.trim(), mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: {
        users: {
          where: { role: 'BAKERY_OWNER' },
          select: { id: true, name: true, email: true, phone: true },
        },
        _count: {
          select: { cakes: true, orders: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async setBakeryActive(id: string, isActive: boolean) {
    const bakery = await this.prisma.bakery.findUnique({ where: { id } });
    if (!bakery) {
      throw new NotFoundException('Bakery not found');
    }
    return this.prisma.bakery.update({
      where: { id },
      data: { isActive },
    });
  }
}
