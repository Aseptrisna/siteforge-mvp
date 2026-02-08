import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../decorators/get-user.decorator';
import { User } from '../schemas/user.schema';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  @Get('profile')
  getProfile(@GetUser() user: User) {
    // Exclude sensitive information like password and refresh token
    const { password, refreshToken, ...result } = user;
    return result;
  }
}
