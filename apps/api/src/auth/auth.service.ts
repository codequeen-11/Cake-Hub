import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash } from 'node:crypto';
import {
  LoginSchema,
  RegisterBakerySchema,
  type LoginInput,
  type RegisterBakeryInput,
} from '@cakehub/shared';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private async verifyPassword(
    plain: string,
    storedHash: string,
  ): Promise<boolean> {
    if (storedHash.startsWith('$2')) {
      return bcrypt.compare(plain, storedHash);
    }
    const sha = createHash('sha256').update(plain).digest('hex');
    return sha === storedHash;
  }

  async login(rawInput: LoginInput) {
    const parsed = LoginSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }

    const user = await this.prisma.user.findUnique({
      where: { email: parsed.data.email },
      include: { bakery: { select: { id: true, name: true, slug: true } } },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const valid = await this.verifyPassword(
      parsed.data.password,
      user.passwordHash,
    );
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        bakeryId: user.bakeryId,
        bakery: user.bakery,
      },
    };
  }

  async registerBakery(rawInput: RegisterBakeryInput) {
    const parsed = RegisterBakerySchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    const data = parsed.data;

    const existingEmail = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingEmail) {
      throw new ConflictException('Email is already registered');
    }

    const existingSlug = await this.prisma.bakery.findUnique({
      where: { slug: data.slug },
    });
    if (existingSlug) {
      throw new ConflictException('Bakery slug is already taken');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const result = await this.prisma.$transaction(async (tx) => {
      const bakery = await tx.bakery.create({
        data: {
          name: data.bakeryName,
          slug: data.slug,
          phone: data.phone,
          city: data.city,
        },
      });

      const user = await tx.user.create({
        data: {
          email: data.email,
          phone: data.phone,
          name: data.ownerName,
          passwordHash,
          role: 'BAKERY_OWNER',
          bakeryId: bakery.id,
        },
      });

      return { bakery, user };
    });

    const accessToken = await this.jwtService.signAsync({
      sub: result.user.id,
      email: result.user.email,
    });

    return {
      accessToken,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        bakeryId: result.bakery.id,
        bakery: {
          id: result.bakery.id,
          name: result.bakery.name,
          slug: result.bakery.slug,
        },
      },
    };
  }
}
