import { NextRequest, NextResponse } from 'next/server';

function extractMeta(html: string, key: string): string {
  const propRegex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
    'i'
  );
  const contentFirstRegex = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
    'i'
  );
  return propRegex.exec(html)?.[1] || contentFirstRegex.exec(html)?.[1] || '';
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Product URL is required' }, { status: 400 });
    }

    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      redirect: 'follow',
    });

    if (!res.ok) {
      return NextResponse.json({ error: `Could not fetch URL (${res.status})` }, { status: 502 });
    }

    const html = await res.text();

    let name =
      extractMeta(html, 'og:title') ||
      extractMeta(html, 'twitter:title') ||
      /<title[^>]*>([^<]+)<\/title>/i.exec(html)?.[1]?.trim() ||
      '';
    name = name.replace(/\s*[:|-]\s*Amazon\..*$/i, '').trim();

    let imageUrl =
      extractMeta(html, 'og:image') ||
      extractMeta(html, 'twitter:image') ||
      /"hiRes"\s*:\s*"(https:[^"]+)"/i.exec(html)?.[1] ||
      /"large"\s*:\s*"(https:[^"]+)"/i.exec(html)?.[1] ||
      '';
    imageUrl = imageUrl.replace(/\\u0026/g, '&');

    const rawPrice =
      extractMeta(html, 'product:price:amount') ||
      extractMeta(html, 'og:price:amount') ||
      /class="a-price-whole"[^>]*>([^<]+)</i.exec(html)?.[1] ||
      '';
    const price = rawPrice ? (rawPrice.startsWith('₹') || rawPrice.startsWith('$') ? rawPrice : `₹${rawPrice.replace(/[^\d.,]/g, '')}`) : '';

    const description =
      extractMeta(html, 'og:description') ||
      extractMeta(html, 'description') ||
      '';

    return NextResponse.json({
      ok: true,
      name: name.slice(0, 140),
      imageUrl,
      price,
      description: description.slice(0, 240),
    });
  } catch (err) {
    console.error('Fetch product error:', err);
    return NextResponse.json({ error: 'Failed to fetch product details' }, { status: 500 });
  }
}
