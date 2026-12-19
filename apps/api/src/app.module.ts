import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { HealthController } from './health.controller';
import { NotificationsModule } from './notifications/notifications.module';
import { PrismaModule } from './prisma/prisma.module';
import { StorefrontModule } from './storefront/storefront.module';
import { SuperAdminModule } from './super-admin/super-admin.module';
import { UploadsModule } from './uploads/uploads.module';

@Module({
  imports: [
    PrismaModule,
    NotificationsModule,
    AuthModule,
    StorefrontModule,
    AdminModule,
    SuperAdminModule,
    UploadsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
