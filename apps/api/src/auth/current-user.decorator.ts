import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UserRole } from '@cakehub/shared';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  bakeryId: string | null;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
