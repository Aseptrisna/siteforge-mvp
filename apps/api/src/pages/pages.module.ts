import { Module } from '@nestjs/common';
import { PagesService } from './pages.service';
import { PagesController } from './pages.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Page, PageSchema } from '../schemas/page.schema';
import { PassportModule } from '@nestjs/passport';
import { SitesModule } from '../sites/sites.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Page.name, schema: PageSchema }]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    SitesModule, // Need SitesService to validate ownership
  ],
  controllers: [PagesController],
  providers: [PagesService],
  exports: [PagesService], // Export if other modules need to interact with Pages (e.g., PublishModule)
})
export class PagesModule {}
