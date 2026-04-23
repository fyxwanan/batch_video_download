import { NextRequest, NextResponse } from 'next/server';
import JSZip from 'jszip';

export async function POST(request: NextRequest) {
  try {
    const { urls } = await request.json();

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json({ error: 'URL列表无效' }, { status: 400 });
    }

    console.log(`[Batch] 开始批量下载 ${urls.length} 个文件`);

    const zip = new JSZip();
    const downloadedFiles: { filename: string; data: Buffer }[] = [];
    const failedUrls: { url: string; error: string }[] = [];

    // 并发下载，限制并发数为5
    const concurrency = 5;
    const results = [];

    for (let i = 0; i < urls.length; i += concurrency) {
      const batch = urls.slice(i, i + concurrency);
      const batchPromises = batch.map(async (item: { url: string; filename: string }, idx: number) => {
        const actualIndex = i + idx;
        try {
          console.log(`[Batch ${actualIndex + 1}/${urls.length}] 下载: ${item.url}`);

          const response = await fetch(item.url, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          const buffer = Buffer.from(await response.arrayBuffer());
          const contentType = response.headers.get('content-type') || '';

          // 确定文件扩展名
          let filename = item.filename;
          if (!filename.includes('.')) {
            let ext = 'mp4';
            if (contentType.includes('video/mp4')) ext = 'mp4';
            else if (contentType.includes('video/webm')) ext = 'webm';
            else if (contentType.includes('video/x-msvideo')) ext = 'avi';
            else if (contentType.includes('video/quicktime')) ext = 'mov';
            filename = `${filename}.${ext}`;
          }

          return { success: true, filename, data: buffer, index: actualIndex };
        } catch (error: any) {
          console.error(`[Batch ${actualIndex + 1}] 失败:`, error.message);
          failedUrls.push({ url: item.url, error: error.message });
          return { success: false, index: actualIndex };
        }
      });

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
    }

    // 添加成功下载的文件到ZIP
    for (const result of results) {
      if (result.success && result.data) {
        // 处理文件名冲突
        let finalFilename = result.filename;
        let counter = 1;
        while (downloadedFiles.some(f => f.filename === finalFilename)) {
          const lastDot = result.filename.lastIndexOf('.');
          if (lastDot !== -1) {
            finalFilename = `${result.filename.substring(0, lastDot)}_${counter}${result.filename.substring(lastDot)}`;
          } else {
            finalFilename = `${result.filename}_${counter}`;
          }
          counter++;
        }

        zip.file(finalFilename, result.data);
        downloadedFiles.push({ filename: finalFilename, data: result.data as Buffer });
      }
    }

    if (downloadedFiles.length === 0) {
      return NextResponse.json(
        { error: '没有成功下载任何文件', failedUrls },
        { status: 500 }
      );
    }

    // 生成ZIP文件
    const zipBuffer: any = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });

    console.log(`[Batch] 完成，成功: ${downloadedFiles.length}, 失败: ${failedUrls.length}`);

    // 修复：使用更安全的文件名格式，移除可能导致问题的字符
    const now = new Date();
    const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}-${String(now.getMinutes()).padStart(2, '0')}-${String(now.getSeconds()).padStart(2, '0')}`;
    const zipFileName = `videos_${timestamp}.zip`;

    // 返回ZIP文件
    return new NextResponse(zipBuffer, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${zipFileName}"`,
        'Access-Control-Allow-Origin': '*',
      },
    });

  } catch (error: any) {
    console.error('[Batch Error]', error);
    return NextResponse.json(
      { error: error.message || '批量下载失败' },
      { status: 500 }
    );
  }
}