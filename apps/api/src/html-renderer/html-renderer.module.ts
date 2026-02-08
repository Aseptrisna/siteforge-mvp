import { Module } from '@nestjs/common';
import { HtmlRendererService } from './html-renderer.service';

@Module({
  providers: [HtmlRendererService],
  exports: [HtmlRendererService], // Export so it can be used by other modules (e.g., PublishModule)
})
export class HtmlRendererModule {}
