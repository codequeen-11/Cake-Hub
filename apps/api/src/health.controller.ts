import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get()
  root() {
    return { status: 'ok', service: 'cakehub-api' };
  }

  @Get('healthz')
  healthz() {
    return { status: 'ok' };
  }
}
