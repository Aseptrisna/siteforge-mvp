import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { PagesService } from './pages.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../decorators/get-user.decorator';
import { User } from '../schemas/user.schema';

@UseGuards(JwtAuthGuard)
@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Post()
  async create(@GetUser() user: User, @Body() createPageDto: CreatePageDto) {
    return this.pagesService.create(user.id, createPageDto);
  }

  @Get('by-site/:siteId')
  async findAllBySiteId(@GetUser() user: User, @Param('siteId') siteId: string) {
    return this.pagesService.findAllBySiteId(siteId, user.id);
  }

  @Get(':id')
  async findOne(@GetUser() user: User, @Param('id') id: string) {
    return this.pagesService.findOne(id, user.id);
  }

  // Example: GET /pages/by-site/someSiteId/by-path/homepage
  @Get('by-site/:siteId/by-path/:path')
  async findOneBySiteIdAndPath(
    @GetUser() user: User,
    @Param('siteId') siteId: string,
    @Param('path') path: string,
  ) {
    // Decode URI component for the path, as it might contain slashes
    const decodedPath = decodeURIComponent(path);
    return this.pagesService.findOneBySiteIdAndPath(siteId, decodedPath, user.id);
  }


  @Patch(':id')
  async update(@GetUser() user: User, @Param('id') id: string, @Body() updatePageDto: UpdatePageDto) {
    return this.pagesService.update(id, user.id, updatePageDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@GetUser() user: User, @Param('id') id: string) {
    await this.pagesService.remove(id, user.id);
  }
}
