import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User, UserSchema } from './schemas/user.schema';
import { Site, SiteSchema } from './schemas/site.schema';
import { Page, PageSchema } from './schemas/page.schema';
import { AuthModule } from './auth/auth.module'; // Import AuthModule
import { UsersModule } from './users/users.module'; // Import UsersModule
import { SitesModule } from './sites/sites.module'; // Import SitesModule
import { PagesModule } from './pages/pages.module'; // Import PagesModule
import { UploadModule } from './upload/upload.module'; // Import UploadModule
import { PublishModule } from './publish/publish.module'; // Import PublishModule
import { HtmlRendererModule } from './html-renderer/html-renderer.module'; // Import HtmlRendererModule
import { R2Module } from './r2/r2.module'; // Import R2Module

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Membuat ConfigModule tersedia secara global
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI'),
      }),
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Site.name, schema: SiteSchema },
      { name: Page.name, schema: PageSchema },
    ]),
    AuthModule, // Add AuthModule here
    UsersModule, // Add UsersModule here
    SitesModule, // Add SitesModule here
    PagesModule, // Add PagesModule here
    UploadModule, // Add UploadModule here
    PublishModule, // Add PublishModule here
    HtmlRendererModule, // Add HtmlRendererModule here
    R2Module, // Add R2Module here
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
