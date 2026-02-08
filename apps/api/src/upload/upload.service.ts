import { Injectable } from '@nestjs/common';
import { R2Service } from '../r2/r2.service'; // Import R2Service
import { extname } from 'path';

@Injectable()
export class UploadService {
  constructor(private r2Service: R2Service) {}

  async uploadImage(file: Express.Multer.File): Promise<string> {
    const fileExtension = extname(file.originalname);
    const fileName = `${Date.now()}-${file.originalname.split('.')[0]}${fileExtension}`;
    const key = `images/${fileName}`; // Store images under 'images/' prefix

    const imageUrl = await this.r2Service.uploadFile(
      key,
      file.buffer, // Multer stores file content in buffer
      file.mimetype,
    );
    return imageUrl;
  }
}
