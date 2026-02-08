import { Injectable, NotFoundException } from '@nestjs/common';
import { PagesService } from '../pages/pages.service';
import { SitesService } from '../sites/sites.service';
import { HtmlRendererService } from '../html-renderer/html-renderer.service';
import { R2Service } from '../r2/r2.service'; // Import R2Service
import { PageDocument } from '../schemas/page.schema';

@Injectable()
export class PublishService {
  constructor(
    private sitesService: SitesService,
    private pagesService: PagesService,
    private htmlRendererService: HtmlRendererService,
    private r2Service: R2Service, // Inject R2Service
  ) {}

  async publishSite(siteId: string, userId: string): Promise<any> {
    // 1. Validate site ownership
    const site = await this.sitesService.findOne(siteId, userId);
    if (!site) {
      throw new NotFoundException(`Site with ID ${siteId} not found or you don't have access.`);
    }

    // 2. Fetch all pages for the site
    const pages = await this.pagesService.findAllBySiteId(siteId, userId);

    // 3. LANGKAH 3: Render HTML for each page
    console.log(`[PublishService] Rendering HTML for site ${site.name} (${site.slug})...`);
    const renderedFiles: { fileName: string; content: string }[] = pages.map((page: PageDocument) => {
      const { html } = this.htmlRendererService.renderPage(site, page);
      const fileName = page.path === '/' ? `${site.slug}/index.html` : `${site.slug}${page.path}/index.html`;
      return { fileName, content: html };
    });

    // 4. LANGKAH 4: Upload rendered HTML and assets to Cloudflare R2
    console.log(`[PublishService] Uploading ${renderedFiles.length} files to R2...`);
    const uploadedFileUrls: string[] = [];
    for (const file of renderedFiles) {
      const url = await this.r2Service.uploadFile(
        file.fileName,
        Buffer.from(file.content, 'utf-8'),
        'text/html',
      );
      uploadedFileUrls.push(url);
    }
    // Also consider uploading assets (images, CSS) here if they were separate files.
    // For MVP, we assume images are already hosted externally or will be uploaded via `UploadModule`.

    const publishedUrl = `https://${site.slug}.domainku.com`; // This needs to be the actual public URL endpoint
    site.publishedUrl = publishedUrl;
    site.isPublished = true;
    await site.save(); // Save the updated site status and URL

    return {
      message: `Site '${site.name}' published successfully!`,
      publishedUrl: site.publishedUrl,
      files: uploadedFileUrls, // Return actual uploaded URLs
    };
  }
}
