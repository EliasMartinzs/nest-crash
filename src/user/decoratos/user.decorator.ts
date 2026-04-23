import { AuthRequest } from '@/types/expressRequest.interface';
import { UserEntity } from '@/user/user.entity';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const User = createParamDecorator(
  (data: keyof UserEntity, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<AuthRequest>();

    const user = request.user;

    if (!user) return null;

    return data ? user[data] : user;
  },
);
