import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Site, SiteDocument } from '../schemas/site.schema';
import { CreateSiteDto } from './dto/create-site.dto';
import { UpdateSiteDto } from './dto/update-site.dto';

@Injectable()
export class SitesService {
  constructor(@InjectModel(Site.name) private siteModel: Model<SiteDocument>) {}

  async create(userId: string, createSiteDto: CreateSiteDto): Promise<SiteDocument> {
    const existingSite = await this.siteModel.findOne({ slug: createSiteDto.slug }).exec();
    if (existingSite) {
      throw new BadRequestException(`Site with slug '${createSiteDto.slug}' already exists.`);
    }

    const createdSite = new this.siteModel({
      ...createSiteDto,
      owner: new Types.ObjectId(userId),
      seo: {
        title: createSiteDto.seoTitle || createSiteDto.name,
        description: createSiteDto.seoDescription || `A company profile site for ${createSiteDto.name}`,
      },
    });
    return createdSite.save();
  }

  async findAllByUserId(userId: string): Promise<SiteDocument[]> {
    return this.siteModel.find({ owner: new Types.ObjectId(userId) }).exec();
  }

  async findOne(siteId: string, userId: string): Promise<SiteDocument> {
    const site = await this.siteModel.findOne({ _id: new Types.ObjectId(siteId), owner: new Types.ObjectId(userId) }).exec();
    if (!site) {
      throw new NotFoundException(`Site with ID ${siteId} not found or you don't have access.`);
    }
    return site;
  }

  async findOneBySlug(slug: string): Promise<SiteDocument> {
    const site = await this.siteModel.findOne({ slug }).exec();
    if (!site) {
      throw new NotFoundException(`Site with slug '${slug}' not found.`);
    }
    return site;
  }

  async update(siteId: string, userId: string, updateSiteDto: UpdateSiteDto): Promise<SiteDocument> {
    const site = await this.siteModel.findOne({ _id: new Types.ObjectId(siteId), owner: new Types.ObjectId(userId) }).exec();
    if (!site) {
      throw new NotFoundException(`Site with ID ${siteId} not found or you don't have access.`);
    }

    // Handle slug change uniqueness
    if (updateSiteDto.slug && updateSiteDto.slug !== site.slug) {
      const existingSiteWithNewSlug = await this.siteModel.findOne({ slug: updateSiteDto.slug }).exec();
      if (existingSiteWithNewSlug) {
        throw new BadRequestException(`Site with slug '${updateSiteDto.slug}' already exists.`);
      }
    }

    // Update SEO fields
    if (updateSiteDto.seoTitle !== undefined) site.seo.title = updateSiteDto.seoTitle;
    if (updateSiteDto.seoDescription !== undefined) site.seo.description = updateSiteDto.seoDescription;

    // Remove seoTitle and seoDescription from DTO before passing to update
    const { seoTitle, seoDescription, ...rest } = updateSiteDto;

    Object.assign(site, rest); // Update other fields

    return site.save();
  }

  async remove(siteId: string, userId: string): Promise<void> {
    const result = await this.siteModel.deleteOne({ _id: new Types.ObjectId(siteId), owner: new Types.ObjectId(userId) }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Site with ID ${siteId} not found or you don't have access.`);
    }
  }
}
