import { Module } from '@nestjs/common';
import { PublishService } from './publish.service';
import { PublishController } from './publish.controller';
import { PassportModule } from '@nestjs/passport';
import { SitesModule } from '../sites/sites.module';
import { PagesModule } from '../pages/pages.module';
import { R2Module } from '../r2/r2.module'; // Import R2Module
import { HtmlRendererModule } from '../html-renderer/html-renderer.module'; // Import HtmlRendererModule

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    SitesModule, // To get site details and validate ownership
    PagesModule, // To get page content
    R2Module, // Import R2Module to provide R2Service for actual uploads
    HtmlRendererModule, // Provide HtmlRendererService
  ],
  controllers: [PublishController],
  providers: [PublishService],
  exports: [PublishService],
})
export class PublishModule {}
