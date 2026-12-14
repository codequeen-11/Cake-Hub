import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { DepositStatus, OrderStatus } from '@cakehub/shared';
import { CurrentUser, type AuthUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminService } from './admin.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('BAKERY_OWNER', 'BAKERY_STAFF')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  getOverview(@CurrentUser() user: AuthUser) {
    return this.adminService.getOverview(user);
  }

  @Get('bakery')
  getBakery(@CurrentUser() user: AuthUser) {
    return this.adminService.getBakery(user);
  }

  @Roles('BAKERY_OWNER')
  @Patch('bakery')
  updateBakery(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    return this.adminService.updateBakery(user, body);
  }

  @Get('categories')
  listCategories(@CurrentUser() user: AuthUser) {
    return this.adminService.listCategories(user);
  }

  @Post('categories')
  createCategory(
    @CurrentUser() user: AuthUser,
    @Body() body: { name: string; slug: string; sortOrder?: number },
  ) {
    return this.adminService.createCategory(user, body);
  }

  @Roles('BAKERY_OWNER')
  @Delete('categories/:id')
  deleteCategory(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.adminService.deleteCategory(user, id);
  }

  @Get('cakes')
  listCakes(@CurrentUser() user: AuthUser) {
    return this.adminService.listCakes(user);
  }

  @Post('cakes')
  createCake(
    @CurrentUser() user: AuthUser,
    @Body()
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
    return this.adminService.createCake(user, body);
  }

  @Patch('cakes/:id')
  updateCake(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.adminService.updateCake(user, id, body);
  }

  @Roles('BAKERY_OWNER')
  @Delete('cakes/:id')
  deleteCake(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.adminService.deleteCake(user, id);
  }

  @Put('cakes/:id/option-groups')
  replaceCakeOptionGroups(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('optionGroups')
    optionGroups: Array<{
      name: string;
      isRequired?: boolean;
      options: Array<{ label: string; priceDelta: number }>;
    }>,
  ) {
    return this.adminService.replaceCakeOptionGroups(
      user,
      id,
      optionGroups ?? [],
    );
  }

  @Get('orders')
  listOrders(
    @CurrentUser() user: AuthUser,
    @Query('status') status?: OrderStatus,
  ) {
    return this.adminService.listOrders(user, status);
  }

  @Patch('orders/:id/status')
  updateOrderStatus(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: OrderStatus,
  ) {
    return this.adminService.updateOrderStatus(user, id, status);
  }

  @Patch('deposits/:id/verify')
  verifyDeposit(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('status') status: Exclude<DepositStatus, 'PENDING'>,
  ) {
    return this.adminService.verifyDeposit(user, id, status);
  }

  @Get('blocked-dates')
  listBlockedDates(@CurrentUser() user: AuthUser) {
    return this.adminService.listBlockedDates(user);
  }

  @Post('blocked-dates')
  addBlockedDate(
    @CurrentUser() user: AuthUser,
    @Body() body: { date: string; reason?: string },
  ) {
    return this.adminService.addBlockedDate(user, body);
  }

  @Delete('blocked-dates/:id')
  removeBlockedDate(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.adminService.removeBlockedDate(user, id);
  }

  @Roles('BAKERY_OWNER')
  @Post('telegram/test')
  testTelegramAlert(@CurrentUser() user: AuthUser) {
    return this.adminService.testTelegramAlert(user);
  }

  @Roles('BAKERY_OWNER')
  @Get('staff')
  listStaff(@CurrentUser() user: AuthUser) {
    return this.adminService.listStaff(user);
  }

  @Roles('BAKERY_OWNER')
  @Post('staff')
  createStaff(
    @CurrentUser() user: AuthUser,
    @Body()
    body: { name: string; email: string; phone?: string; password: string },
  ) {
    return this.adminService.createStaff(user, body);
  }

  @Roles('BAKERY_OWNER')
  @Patch('staff/:id/status')
  toggleStaffActive(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body('isActive') isActive: boolean,
  ) {
    return this.adminService.toggleStaffActive(user, id, Boolean(isActive));
  }
}
