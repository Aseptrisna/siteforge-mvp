import { Module } from '@nestjs/common';
import { SitesService } from './sites.service';
import { SitesController } from './sites.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Site, SiteSchema } from '../schemas/site.schema';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Site.name, schema: SiteSchema }]),
    PassportModule.register({ defaultStrategy: 'jwt' }), // Required for JwtAuthGuard
  ],
  controllers: [SitesController],
  providers: [SitesService],
  exports: [SitesService], // Export if other modules need to interact with Sites
})
export class SitesModule {}
