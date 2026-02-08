import { Injectable, Logger } from '@nestjs/common';
import { Page, Section } from '../schemas/page.schema';
import { Site } from '../schemas/site.schema';
import { baseHtmlTemplate } from './templates/base.html';
import { renderHeroSection } from './templates/sections/hero.template';
import { renderAboutSection } from './templates/sections/about.template';
import { renderServicesSection } from './templates/sections/services.template';
import { renderGallerySection } from './templates/sections/gallery.template';
import { renderFaqSection } from './templates/sections/faq.template';
import { renderContactSection } from './templates/sections/contact.template';
import { renderFooterSection } from './templates/sections/footer.template';

@Injectable()
export class HtmlRendererService {
  private readonly logger = new Logger(HtmlRendererService.name);

  private sectionRenderers: { [key: string]: (props: any) => string } = {
    hero: renderHeroSection,
    about: renderAboutSection,
    services: renderServicesSection,
    gallery: renderGallerySection,
    faq: renderFaqSection,
    contact: renderContactSection,
    footer: renderFooterSection,
  };

  renderPage(site: Site, page: Page, previewMode: boolean = false): { html: string; css: string } {
    this.logger.debug(`Rendering page ${page.path} for site ${site.name}`);
    let bodyContent = '';
    let customCss = ''; // For future global CSS if needed

    for (const section of page.sections) {
      const renderer = this.sectionRenderers[section.type];
      if (renderer) {
        // Sanitize props before passing them to the renderer
        const sanitizedProps = this.sanitizeProps(section.props);
        bodyContent += renderer(sanitizedProps);
      } else {
        this.logger.warn(`Unknown section type: ${section.type}. Skipping.`);
      }
    }

    const fullHtml = baseHtmlTemplate(site, bodyContent, customCss, previewMode);
    return { html: fullHtml, css: customCss }; // Returning customCss for potential separate file saving later
  }

  // Helper to sanitize props to prevent XSS (basic for MVP)
  private sanitizeProps(props: Record<string, any>): Record<string, any> {
    const sanitizedProps: Record<string, any> = {};
    for (const key in props) {
      if (typeof props[key] === 'string') {
        sanitizedProps[key] = this.escapeHtml(props[key]);
      } else if (Array.isArray(props[key])) {
        sanitizedProps[key] = props[key].map(item => typeof item === 'object' ? this.sanitizeProps(item) : this.escapeHtml(String(item)));
      } else if (typeof props[key] === 'object' && props[key] !== null) {
        sanitizedProps[key] = this.sanitizeProps(props[key]);
      } else {
        sanitizedProps[key] = props[key];
      }
    }
    return sanitizedProps;
  }

  private escapeHtml(unsafe: string): string {
    return unsafe
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
