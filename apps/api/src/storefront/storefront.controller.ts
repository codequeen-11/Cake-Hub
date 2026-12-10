import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import type { CreateOrderInput, SubmitDepositInput } from '@cakehub/shared';
import { StorefrontService } from './storefront.service';

@Controller('storefront/:slug')
export class StorefrontController {
  constructor(private readonly storefrontService: StorefrontService) {}

  @Get()
  getStorefront(
    @Param('slug') slug: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
  ) {
    return this.storefrontService.getStorefront(slug, { category, search });
  }

  @Get('cakes/:cakeSlug')
  getCake(
    @Param('slug') slug: string,
    @Param('cakeSlug') cakeSlug: string,
  ) {
    return this.storefrontService.getCake(slug, cakeSlug);
  }

  @Get('availability')
  getAvailability(
    @Param('slug') slug: string,
    @Query('month') month?: string,
  ) {
    return this.storefrontService.getAvailability(slug, month);
  }

  @Post('orders')
  createOrder(@Param('slug') slug: string, @Body() body: CreateOrderInput) {
    return this.storefrontService.createOrder(slug, body);
  }

  @Get('orders/track')
  trackOrder(
    @Param('slug') slug: string,
    @Query('orderNumber') orderNumber: string,
    @Query('phone') phone: string,
  ) {
    return this.storefrontService.trackOrder(slug, orderNumber ?? '', phone ?? '');
  }

  @Post('deposits')
  submitDeposit(@Param('slug') slug: string, @Body() body: SubmitDepositInput) {
    return this.storefrontService.submitDeposit(slug, body);
  }
}
