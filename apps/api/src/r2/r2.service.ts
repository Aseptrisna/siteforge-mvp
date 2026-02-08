import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { Readable } from 'stream'; // Import Readable for NodeJS.ReadableStream

@Injectable()
export class R2Service {
  private readonly logger = new Logger(R2Service.name);
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly accountId: string;

  constructor(private configService: ConfigService) {
    this.bucketName = this.configService.get<string>('CLOUDFLARE_R2_BUCKET_NAME')!;
    this.accountId = this.configService.get<string>('CLOUDFLARE_R2_ACCOUNT_ID')!;

    // Check if R2 configuration is complete
    const r2AccessKeyId = this.configService.get<string>('CLOUDFLARE_R2_ACCESS_KEY_ID');
    const r2SecretAccessKey = this.configService.get<string>('CLOUDFLARE_R2_SECRET_ACCESS_KEY');

    if (!this.bucketName || !this.accountId || !r2AccessKeyId || !r2SecretAccessKey) {
        this.logger.error('Cloudflare R2 configuration is incomplete. Uploads/Publishes might fail.');
        throw new InternalServerErrorException('Cloudflare R2 configuration missing.');
    }

    this.s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${this.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: r2AccessKeyId,
        secretAccessKey: r2SecretAccessKey,
      },
    });
  }

  async uploadFile(key: string, body: Buffer | string | Readable, contentType: string): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: body,
      ContentType: contentType,
    });

    try {
      await this.s3Client.send(command);
      this.logger.log(`File uploaded to R2: ${key}`);
      // Cloudflare R2 public URL format is typically directly from the custom domain or R2 domain if set up.
      // For the scope of MVP, we'll assume a pattern or return what S3 client gives.
      // If a custom domain is configured for R2 bucket, use that.
      // For now, let's construct a direct R2 access URL, though in production you'd use a custom domain.
      return `https://${this.bucketName}.${this.accountId}.r2.cloudflarestorage.com/${key}`;
    } catch (error) {
      this.logger.error(`Failed to upload file ${key} to R2: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to upload file to storage.');
    }
  }

  async deleteFile(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    try {
      await this.s3Client.send(command);
      this.logger.log(`File deleted from R2: ${key}`);
    } catch (error) {
      this.logger.error(`Failed to delete file ${key} from R2: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to delete file from storage.');
    }
  }
}
