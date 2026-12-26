import { renderLlmsFullTxt } from '@/lib/markdown';

export const dynamic = 'force-static';

export async function GET() {
  return new Response(renderLlmsFullTxt(), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex',
    },
  });
}
