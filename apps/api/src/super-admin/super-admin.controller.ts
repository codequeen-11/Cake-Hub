import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SuperAdminService } from './super-admin.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
@Controller('super-admin')
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get('overview')
  getOverview() {
    return this.superAdminService.getOverview();
  }

  @Get('bakeries')
  listBakeries(@Query('search') search?: string) {
    return this.superAdminService.listBakeries(search);
  }

  @Patch('bakeries/:id/status')
  setBakeryActive(
    @Param('id') id: string,
    @Body('isActive') isActive: boolean,
  ) {
    return this.superAdminService.setBakeryActive(id, Boolean(isActive));
  }
}
