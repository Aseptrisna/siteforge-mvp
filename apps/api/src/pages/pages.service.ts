import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Page, PageDocument } from '../schemas/page.schema';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { SitesService } from '../sites/sites.service';

@Injectable()
export class PagesService {
  constructor(
    @InjectModel(Page.name) private pageModel: Model<PageDocument>,
    private sitesService: SitesService,
  ) {}

  async create(userId: string, createPageDto: CreatePageDto): Promise<PageDocument> {
    const { siteId, path, sections } = createPageDto;

    // Ensure the site belongs to the user
    const site = await this.sitesService.findOne(siteId, userId);
    if (!site) {
      throw new NotFoundException(`Site with ID ${siteId} not found or you don't have access.`);
    }

    // Check for duplicate path within the site
    const existingPage = await this.pageModel.findOne({ site: site._id, path }).exec();
    if (existingPage) {
      throw new BadRequestException(`Page with path '${path}' already exists for site ID ${siteId}.`);
    }

    const createdPage = new this.pageModel({
      site: site._id,
      path,
      sections,
    });
    return createdPage.save();
  }

  async findAllBySiteId(siteId: string, userId: string): Promise<PageDocument[]> {
    // Ensure the site belongs to the user
    await this.sitesService.findOne(siteId, userId); // Throws NotFoundException if not found/accessible
    return this.pageModel.find({ site: new Types.ObjectId(siteId) }).exec();
  }

  async findOne(pageId: string, userId: string): Promise<PageDocument> {
    const page = await this.pageModel.findById(pageId).exec();
    if (!page) {
      throw new NotFoundException(`Page with ID ${pageId} not found.`);
    }

    // Ensure the page's site belongs to the user
    await this.sitesService.findOne(page.site.toString(), userId); // Throws NotFoundException if not found/accessible

    return page;
  }

  async findOneBySiteIdAndPath(siteId: string, path: string, userId: string): Promise<PageDocument> {
    // Ensure the site belongs to the user
    await this.sitesService.findOne(siteId, userId); // Throws NotFoundException if not found/accessible

    const page = await this.pageModel.findOne({ site: new Types.ObjectId(siteId), path }).exec();
    if (!page) {
      throw new NotFoundException(`Page with path '${path}' not found for site ID ${siteId}.`);
    }
    return page;
  }

  async update(pageId: string, userId: string, updatePageDto: UpdatePageDto): Promise<PageDocument> {
    const page = await this.findOne(pageId, userId); // This also checks site ownership

    // Handle path change uniqueness
    if (updatePageDto.path && updatePageDto.path !== page.path) {
      const existingPageWithNewPath = await this.pageModel.findOne({
        site: page.site,
        path: updatePageDto.path,
      }).exec();
      if (existingPageWithNewPath) {
        throw new BadRequestException(`Page with path '${updatePageDto.path}' already exists for this site.`);
      }
    }

    Object.assign(page, updatePageDto);
    return page.save();
  }

  async remove(pageId: string, userId: string): Promise<void> {
    const page = await this.findOne(pageId, userId); // This also checks site ownership
    const result = await this.pageModel.deleteOne({ _id: page.id }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Page with ID ${pageId} not found.`);
    }
  }
}
