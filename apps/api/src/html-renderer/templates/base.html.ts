import { Site } from '../../schemas/site.schema';

export const baseHtmlTemplate = (
  site: Site,
  bodyContent: string,
  customCss: string = '',
  previewMode: boolean = false,
): string => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${site.seo?.title || site.name}</title>
    <meta name="description" content="${site.seo?.description || `Official website for ${site.name}`}">
    <style>
        /* Base styles (can be expanded later) */
        body { font-family: sans-serif; margin: 0; line-height: 1.6; color: #333; }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        img { max-width: 100%; height: auto; display: block; }
        a { color: #007bff; text-decoration: none; }
        a:hover { text-decoration: underline; }

        /* Custom CSS from sections or site-wide */
        ${customCss}

        /* Preview mode indicator */
        ${previewMode ? `
        body { position: relative; padding-top: 40px; }
        .preview-indicator {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background-color: #ffc107;
            color: #343a40;
            text-align: center;
            padding: 8px;
            font-weight: bold;
            z-index: 1000;
        }
        ` : ''}
    </style>
</head>
<body>
    ${previewMode ? '<div class="preview-indicator">PREVIEW MODE - Not Published</div>' : ''}
    ${bodyContent}
</body>
</html>
`;
