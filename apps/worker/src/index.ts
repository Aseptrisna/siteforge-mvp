/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

export interface Env {
	SITES_BUCKET: R2Bucket;
}

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const url = new URL(request.url);
		const hostname = url.hostname;

		// Extract slug from subdomain: e.g., my-site.domainku.com -> my-site
		// For local testing, you might use a pattern like my-site.localhost:8787
		// Or if running with wrangler dev on localhost, you might simulate with path like /my-site/...
		let slug: string;
		if (hostname.includes('.domainku.com')) { // Check for production-like domain
			slug = hostname.split('.')[0];
		} else if (hostname.includes('localhost') && url.pathname.startsWith('/site/')) { // For local dev simulation
            // Example: http://localhost:8787/site/my-site/about -> slug = my-site
            slug = url.pathname.split('/')[2];
            url.pathname = url.pathname.substring(`/site/${slug}`.length); // Adjust pathname for R2 key
        } else {
			// Fallback: If not a subdomain, or local dev simulation, might be base domain or direct IP
			// For MVP, we'll return 404 if slug cannot be determined from expected patterns.
			return new Response('Site not found. Please access via subdomain (e.g., your-site.domainku.com).', { status: 404 });
		}

		if (!slug) {
			return new Response('Site not found. Invalid slug.', { status: 404 });
		}
		
		let objectPath = url.pathname;
        if (objectPath === '/') {
            objectPath = '/index.html';
        } else if (objectPath.endsWith('/')) {
            objectPath += 'index.html';
        }

        const r2Key = `${slug}${objectPath}`;
		console.log(`Fetching R2 object for key: ${r2Key}`);

		const object = await env.SITES_BUCKET.get(r2Key);

		if (object === null) {
            // If the exact key is not found, try to redirect to /index.html if it's a directory
            if (objectPath.endsWith('/index.html') && objectPath !== '/index.html') {
                 // Try getting the directory's index.html
                const directoryKey = r2Key.substring(0, r2Key.lastIndexOf('/index.html'));
                const directoryIndexObject = await env.SITES_BUCKET.get(`${directoryKey}/index.html`);
                if (directoryIndexObject !== null) {
                    return Response.redirect(`${url.origin}${directoryKey}/`, 301);
                }
            }
			return new Response('Page Not Found', { status: 404 });
		}

		const headers = new Headers();
		object.writeHttpMetadata(headers);
		headers.set('etag', object.httpEtag);
		headers.set('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour

		// Check if content-type needs to be set, as R2 might not always infer correctly
		if (object.httpMetadata && object.httpMetadata.contentType) {
			headers.set('Content-Type', object.httpMetadata.contentType);
		} else {
			// Fallback for common types
			if (r2Key.endsWith('.html')) headers.set('Content-Type', 'text/html');
			else if (r2Key.endsWith('.css')) headers.set('Content-Type', 'text/css');
			else if (r2Key.endsWith('.js')) headers.set('Content-Type', 'application/javascript');
			else if (r2Key.match(/\.(jpg|jpeg)$/i)) headers.set('Content-Type', 'image/jpeg');
			else if (r2Key.endsWith('.png')) headers.set('Content-Type', 'image/png');
			// Add more as needed
		}

		return new Response(object.body, {
			headers,
			status: 200,
		});
	},
};
