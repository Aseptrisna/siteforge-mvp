import { Module } from '@nestjs/common';
import { UploadService } from './upload.service';
import { UploadController } from './upload.controller';
import { PassportModule } from '@nestjs/passport';
import { R2Module } from '../r2/r2.module'; // Import R2Module

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }), // Required for JwtAuthGuard
    R2Module, // Import R2Module to provide R2Service
  ],
  controllers: [UploadController],
  providers: [UploadService],
  exports: [UploadService], // Export if other modules need to use upload functionality
})
export class UploadModule {}
