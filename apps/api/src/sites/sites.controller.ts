import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { SitesService } from './sites.service';
import { CreateSiteDto } from './dto/create-site.dto';
import { UpdateSiteDto } from './dto/update-site.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../decorators/get-user.decorator';
import { User } from '../schemas/user.schema';

@UseGuards(JwtAuthGuard)
@Controller('sites')
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @Post()
  async create(@GetUser() user: User, @Body() createSiteDto: CreateSiteDto) {
    return this.sitesService.create(user.id, createSiteDto);
  }

  @Get()
  async findAll(@GetUser() user: User) {
    return this.sitesService.findAllByUserId(user.id);
  }

  @Get(':id')
  async findOne(@GetUser() user: User, @Param('id') id: string) {
    return this.sitesService.findOne(id, user.id);
  }

  @Patch(':id')
  async update(@GetUser() user: User, @Param('id') id: string, @Body() updateSiteDto: UpdateSiteDto) {
    return this.sitesService.update(id, user.id, updateSiteDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@GetUser() user: User, @Param('id') id: string) {
    await this.sitesService.remove(id, user.id);
  }
}
