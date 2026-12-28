interface AssetsFetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

interface Env {
  ASSETS: AssetsFetcher;
  WEB_ANALYTICS_TOKEN?: string;
}

interface HtmlRewriterElement {
  append(content: string, options?: { html?: boolean }): void;
}

interface HtmlRewriterInstance {
  on(selector: string, handlers: { element(el: HtmlRewriterElement): void }): HtmlRewriterInstance;
  transform(response: Response): Response;
}

declare const HTMLRewriter: new () => HtmlRewriterInstance;

function validAnalyticsToken(rawToken: string | undefined): string | null {
  const token = rawToken?.trim();
  if (!token || !/^[a-z0-9_-]+$/i.test(token)) {
    return null;
  }
  return token;
}

function injectWebAnalytics(response: Response, token: string): Response {
  const snippet = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${token}"}'></script>`;
  return new HTMLRewriter()
    .on('body', {
      element(el) {
        el.append(snippet, { html: true });
      },
    })
    .transform(response);
}

function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  const lower = acceptHeader.toLowerCase();
  if (!lower.includes('text/markdown')) return false;
  if (!lower.includes('text/html')) return true;
  return lower.indexOf('text/markdown') < lower.indexOf('text/html');
}

function canonicalFromMarkdownPath(origin: string, mdPathname: string): string {
  if (mdPathname === '/index.html.md') {
    return `${origin}/`;
  }
  const stripped = mdPathname.replace(/\.md$/, '');
  return `${origin}${stripped || '/'}`;
}

function markdownPathForHtmlPath(pathname: string): string {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (normalized === '/' || normalized === '/index.html') {
    return '/index.html.md';
  }
  return `${normalized}.md`;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname, origin } = url;

    // 1. Canonical permanent redirects for /en -> /
    if (pathname === '/en' || pathname === '/en/') {
      return Response.redirect(`${origin}/`, 308);
    }
    if (pathname.startsWith('/en/oems/')) {
      return Response.redirect(`${origin}${pathname.slice(3)}`, 308);
    }

    // 2. Machine-readable llms*.txt with X-Robots-Tag: noindex
    if (pathname === '/llms.txt' || pathname === '/llms-full.txt') {
      const assetRes = await env.ASSETS.fetch(request);
      const headers = new Headers(assetRes.headers);
      headers.set('Content-Type', 'text/plain; charset=utf-8');
      headers.set('X-Robots-Tag', 'noindex');
      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers,
      });
    }

    // 3. Direct *.md twin requests
    if (pathname.endsWith('.md')) {
      const assetRes = await env.ASSETS.fetch(request);
      if (!assetRes.ok) {
        return assetRes;
      }
      const headers = new Headers(assetRes.headers);
      headers.set('Content-Type', 'text/markdown; charset=utf-8');
      headers.set('X-Robots-Tag', 'noindex');
      headers.set('Vary', 'Accept');
      headers.set('Link', `<${canonicalFromMarkdownPath(origin, pathname)}>; rel="canonical"`);
      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers,
      });
    }

    // 4. Content negotiation: Accept: text/markdown on HTML routes
    if (prefersMarkdown(request.headers.get('accept'))) {
      const mdPath = markdownPathForHtmlPath(pathname);
      const mdUrl = new URL(mdPath, origin);
      const mdRes = await env.ASSETS.fetch(new Request(mdUrl.toString(), { method: request.method }));
      if (mdRes.ok) {
        const headers = new Headers(mdRes.headers);
        headers.set('Content-Type', 'text/markdown; charset=utf-8');
        headers.set('X-Robots-Tag', 'noindex');
        headers.set('Vary', 'Accept');
        headers.set('Link', `<${canonicalFromMarkdownPath(origin, mdPath)}>; rel="canonical"`);
        return new Response(mdRes.body, {
          status: mdRes.status,
          statusText: mdRes.statusText,
          headers,
        });
      }
    }

    // 5. Standard HTML / static asset response with Vary: Accept (+ Web Analytics beacon on HTML only)
    const assetRes = await env.ASSETS.fetch(request);
    const contentType = assetRes.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      const headers = new Headers(assetRes.headers);
      const existingVary = headers.get('vary');
      if (!existingVary) {
        headers.set('Vary', 'Accept');
      } else if (!existingVary.toLowerCase().includes('accept')) {
        headers.set('Vary', `${existingVary}, Accept`);
      }
      const analyticsToken =
        request.method !== 'HEAD' && assetRes.status !== 304 && assetRes.body !== null
          ? validAnalyticsToken(env.WEB_ANALYTICS_TOKEN)
          : null;
      if (analyticsToken) {
        headers.delete('etag');
        headers.delete('content-length');
      }
      const htmlRes = new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers,
      });
      return analyticsToken ? injectWebAnalytics(htmlRes, analyticsToken) : htmlRes;
    }

    return assetRes;
  },
};
