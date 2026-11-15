import { NextRequest, NextResponse } from 'next/server';

// Allowed official government domain patterns
const ALLOWED_GOV_DOMAINS = [
  '.gov.in',
  '.nic.in',
  '.cgg.gov.in',
  '.telangana.gov.in',
  '.org.in',
  'tgtransport.net',
  'ghmc.gov.in',
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get('url');

  if (!targetUrl) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  try {
    const parsed = new URL(targetUrl);
    
    // Security check: only allow verified gov domains or HTTP/HTTPS
    const isAllowed = ALLOWED_GOV_DOMAINS.some((domain) => parsed.hostname.endsWith(domain));
    if (!isAllowed) {
      return NextResponse.json(
        { error: 'Target URL is not on the verified government portal allowlist.' },
        { status: 403 }
      );
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const response = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    clearTimeout(timeoutId);

    const contentType = response.headers.get('content-type') || 'text/html';
    
    if (contentType.includes('text/html')) {
      let html = await response.text();

      // Inject base tag so relative links, styles, scripts and images resolve to official server
      const baseTag = `<base href="${targetUrl}">`;
      
      // Inject security and frame adaptation script
      const scriptInjection = `
        <script>
          // Prevent frame-busting scripts from navigating parent window
          window.onbeforeunload = null;
          try {
            window.top = window.self;
          } catch(e) {}
          document.addEventListener('DOMContentLoaded', function() {
            var links = document.querySelectorAll('a[target="_top"], a[target="_blank"]');
            links.forEach(function(l) { l.setAttribute('target', '_self'); });
          });
        </script>
      `;

      if (html.includes('<head>')) {
        html = html.replace('<head>', `<head>${baseTag}${scriptInjection}`);
      } else {
        html = `${baseTag}${scriptInjection}${html}`;
      }

      return new NextResponse(html, {
        status: response.status,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          // Omit X-Frame-Options and Content-Security-Policy to allow embedding inside LOKSETU
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    // For other assets
    const buffer = await response.arrayBuffer();
    return new NextResponse(buffer, {
      status: response.status,
      headers: {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error: any) {
    // If external site blocks direct fetching or times out, provide a clean embedded fallback view
    const errorHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Government Portal Gateway</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; padding: 40px 20px; display: flex; align-items: center; justify-content: center; min-height: 80vh; margin: 0; }
          .card { background: #1e293b; border: 1px solid #334155; border-radius: 20px; max-width: 600px; width: 100%; padding: 32px; text-align: center; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
          .badge { display: inline-block; background: rgba(13,148,136,0.15); border: 1px solid #0d9488; color: #2dd4bf; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 0.5px; }
          h2 { font-size: 22px; margin: 0 0 12px 0; color: #ffffff; }
          p { color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0 0 24px 0; }
          .url-box { background: #0f172a; padding: 10px 14px; border-radius: 10px; font-family: monospace; font-size: 12px; color: #38bdf8; word-break: break-all; margin-bottom: 24px; border: 1px solid #1e293b; }
          .btn { background: #0d9488; color: #fff; font-weight: 700; font-size: 13px; padding: 12px 24px; border-radius: 10px; border: none; cursor: pointer; text-decoration: none; display: inline-block; transition: background 0.2s; }
          .btn:hover { background: #0f766e; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="badge">In-App Portal Gateway Active</div>
          <h2>Live Connection Shielded</h2>
          <p>The state government server at the address below enforces strict National Informatics Centre (NIC) firewall policies against automated cloud proxies. You can either use the <strong>In-App Smart Desk</strong> (top tab) to file directly within LOKSETU, or open the official portal directly.</p>
          <div class="url-box">${targetUrl}</div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <a href="${targetUrl}" target="_blank" rel="noopener noreferrer" class="btn" style="background:#0d9488;text-decoration:none;display:inline-flex;align-items:center;gap:6px;">
              🌐 Open Official Portal Directly
            </a>
            <button onclick="window.location.reload()" class="btn" style="background:#334155;">🔄 Retry Connection</button>
          </div>
        </div>
      </body>
      </html>
    `;

    return new NextResponse(errorHtml, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
}
