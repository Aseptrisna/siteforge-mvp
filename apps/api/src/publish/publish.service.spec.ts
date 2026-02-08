import { Test, TestingModule } from '@nestjs/testing';
import { PublishService } from './publish.service';
import { SitesService } from '../sites/sites.service';
import { PagesService } from '../pages/pages.service';
import { HtmlRendererService } from '../html-renderer/html-renderer.service';
import { R2Service } from '../r2/r2.service';
import { NotFoundException } from '@nestjs/common';
import { Site } from '../schemas/site.schema';
import { Page } from '../schemas/page.schema';

describe('PublishService', () => {
  let service: PublishService;
  let sitesService: SitesService;
  let pagesService: PagesService;
  let htmlRendererService: HtmlRendererService;
  let r2Service: R2Service;

  const mockSite: Site = {
    id: 'site1',
    name: 'Test Site',
    slug: 'test-site',
    owner: null as any, // Mocking owner
    isPublished: false,
    publishedUrl: null,
    seo: { title: 'Test', description: 'Test' },
    save: jest.fn().mockResolvedValue(true),
  };

  const mockPage: Page = {
    id: 'page1',
    site: null as any, // Mocking site
    path: '/',
    sections: [{ _id: 'sec1' as any, type: 'hero', props: { title: 'Hello' } }],
    save: jest.fn().mockResolvedValue(true),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublishService,
        {
          provide: SitesService,
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: PagesService,
          useValue: {
            findAllBySiteId: jest.fn(),
          },
        },
        {
          provide: HtmlRendererService,
          useValue: {
            renderPage: jest.fn(),
          },
        },
        {
          provide: R2Service,
          useValue: {
            uploadFile: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<PublishService>(PublishService);
    sitesService = module.get<SitesService>(SitesService);
    pagesService = module.get<PagesService>(PagesService);
    htmlRendererService = module.get<HtmlRendererService>(HtmlRendererService);
    r2Service = module.get<R2Service>(R2Service);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('publishSite', () => {
    const userId = 'user1';
    const siteId = 'site1';

    it('should throw NotFoundException if site does not exist or user has no access', async () => {
      jest.spyOn(sitesService, 'findOne').mockRejectedValueOnce(new NotFoundException());

      await expect(service.publishSite(siteId, userId)).rejects.toThrow(NotFoundException);
    });

    it('should call renderPage and uploadFile for each page', async () => {
      jest.spyOn(sitesService, 'findOne').mockResolvedValue(mockSite);
      jest.spyOn(pagesService, 'findAllBySiteId').mockResolvedValue([mockPage]);
      jest.spyOn(htmlRendererService, 'renderPage').mockReturnValue({ html: '<html>Mock HTML</html>', css: '' });
      jest.spyOn(r2Service, 'uploadFile').mockResolvedValue('https://mock.cdn.com/test-site/index.html');

      const result = await service.publishSite(siteId, userId);

      expect(sitesService.findOne).toHaveBeenCalledWith(siteId, userId);
      expect(pagesService.findAllBySiteId).toHaveBeenCalledWith(siteId, userId);
      expect(htmlRendererService.renderPage).toHaveBeenCalledWith(mockSite, mockPage);
      expect(r2Service.uploadFile).toHaveBeenCalledWith(
        `${mockSite.slug}/index.html`,
        expect.any(Buffer),
        'text/html',
      );
      expect(mockSite.save).toHaveBeenCalled();
      expect(result.publishedUrl).toBe(`https://${mockSite.slug}.domainku.com`);
    });

    it('should update site status and publishedUrl', async () => {
      jest.spyOn(sitesService, 'findOne').mockResolvedValue(mockSite);
      jest.spyOn(pagesService, 'findAllBySiteId').mockResolvedValue([mockPage]);
      jest.spyOn(htmlRendererService, 'renderPage').mockReturnValue({ html: '<html>Mock HTML</html>', css: '' });
      jest.spyOn(r2Service, 'uploadFile').mockResolvedValue('https://mock.cdn.com/test-site/index.html');

      await service.publishSite(siteId, userId);

      expect(mockSite.isPublished).toBe(true);
      expect(mockSite.publishedUrl).toBe(`https://${mockSite.slug}.domainku.com`);
      expect(mockSite.save).toHaveBeenCalled();
    });
  });
});
