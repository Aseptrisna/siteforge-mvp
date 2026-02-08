import { Controller, Post, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { PublishService } from './publish.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../decorators/get-user.decorator';
import { User } from '../schemas/user.schema';

@UseGuards(JwtAuthGuard)
@Controller('publish')
export class PublishController {
  constructor(private readonly publishService: PublishService) {}

  @Post(':siteId')
  @HttpCode(HttpStatus.OK)
  async publishSite(@GetUser() user: User, @Param('siteId') siteId: string) {
    return this.publishService.publishSite(siteId, user.id);
  }
}
