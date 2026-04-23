import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { url, filename } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL参数缺失' }, { status: 400 });
    }

    console.log(`[Download] 开始下载: ${url}`);

    // 后端请求不受CORS限制
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `下载失败: HTTP ${response.status}` },
        { status: response.status }
      );
    }

    const contentType = response.headers.get('content-type') || 'video/mp4';
    const buffer = await response.arrayBuffer();

    // 返回文件数据
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${encodeURIComponent(filename || 'video.mp4')}"`,
        'Access-Control-Allow-Origin': '*',
      },
    });

  } catch (error: any) {
    console.error('[Download Error]', error);
    return NextResponse.json(
      { error: error.message || '下载失败' },
      { status: 500 }
    );
  }
}