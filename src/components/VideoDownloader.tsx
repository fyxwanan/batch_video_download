'use client';

import { useState, useCallback } from 'react';
import * as XLSX from 'xlsx';
import Header from './Header';
import FileUploader from './FileUploader';
import InfoBox from './InfoBox';
import Toolbar from './Toolbar';
import ProgressBar from './ProgressBar';
import VideoTable from './VideoTable';
import LogPanel from './LogPanel';
import Footer from './Footer';

interface VideoItem {
  url: string;
  fileName: string;
  status: 'pending' | 'loading' | 'success' | 'error';
  errorMsg?: string;
}

export default function VideoDownloader() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = useCallback((msg: string, isError = false) => {
    const timestamp = new Date().toLocaleTimeString();
    const logLine = `[${timestamp}] ${msg}`;
    setLogs(prev => [...prev, logLine]);
    // 保持日志数量在100条以内
    setLogs(prev => prev.slice(-100));
  }, []);

  const extractFileNameFromUrl = (url: string, fallbackIndex: number): string => {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      let filename = pathname.substring(pathname.lastIndexOf('/') + 1);
      if (!filename || filename === '') filename = `video_${fallbackIndex}`;
      filename = filename.replace(/[\\/:*?"<>|]/g, '_');
      if (filename.length > 100) filename = filename.substring(0, 90);
      filename = filename.split('?')[0];
      return filename;
    } catch (e) {
      return `video_${fallbackIndex}`;
    }
  };

  const parseExcelAndLoad = (file: File): Promise<VideoItem[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        if (!firstSheet) {
          reject(new Error("Excel 文件中没有工作表"));
          return;
        }

        const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: "" });
        if (!rows || rows.length === 0) {
          reject(new Error("Sheet1 为空"));
          return;
        }

        const validVideos: VideoItem[] = [];
        for (let rowIdx = 0; rowIdx < rows.length; rowIdx++) {
          const row: any = rows[rowIdx];
          if (!row || row.length === 0) continue;
          let cellValue = row[0];
          if (cellValue && typeof cellValue === 'string') cellValue = cellValue.trim();
          else if (cellValue && typeof cellValue !== 'string') cellValue = String(cellValue).trim();
          else cellValue = '';

          if (cellValue !== '') {
            let finalUrl = cellValue;
            if (cellValue.startsWith('//')) {
              finalUrl = 'https:' + cellValue;
            }
            validVideos.push({
              url: finalUrl,
              fileName: extractFileNameFromUrl(finalUrl, rowIdx + 1),
              status: 'pending'
            });
            if (!finalUrl.startsWith('http')) {
              addLog(`⚠️ 第${rowIdx + 1}行URL格式非标准: ${finalUrl}`, false);
            }
          }
        }

        if (validVideos.length === 0) {
          reject(new Error("第一列没有有效的URL地址"));
          return;
        }
        resolve(validVideos);
      };
      reader.onerror = () => reject(new Error("文件读取失败"));
      reader.readAsArrayBuffer(file);
    });
  };

  const downloadSingleViaApi = async (item: VideoItem, idx: number) => {
    if (isDownloading) {
      addLog("⚠️ 请等待当前批量下载任务完成后再下载", true);
      return;
    }

    setVideos(prev => prev.map((v, i) =>
      i === idx ? { ...v, status: 'loading' } : v
    ));

    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: item.url,
          filename: item.fileName
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || '下载失败');
      }

      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = item.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);

      setVideos(prev => prev.map((v, i) =>
        i === idx ? { ...v, status: 'success' } : v
      ));
      addLog(`✅ [${idx + 1}] 下载成功: ${item.fileName}`);
    } catch (err: any) {
      setVideos(prev => prev.map((v, i) =>
        i === idx ? { ...v, status: 'error', errorMsg: err.message } : v
      ));
      addLog(`❌ [${idx + 1}] 下载失败: ${err.message}`, true);
    }
  };

  const handleBatchDownload = async () => {
    if (isDownloading) {
      addLog("⚠️ 已有下载任务进行中", true);
      return;
    }

    if (videos.length === 0) {
      addLog("❌ 没有可下载的链接，请先上传Excel文件", true);
      return;
    }

    setIsDownloading(true);
    addLog(`🚀 开始批量处理 ${videos.length} 个视频...`);
    setVideos(prev => prev.map(v => ({ ...v, status: 'loading' })));

    try {
      const urlList = videos.map(v => ({
        url: v.url,
        filename: v.fileName
      }));

      addLog(`📤 发送批量请求到后端API...`);

      const response = await fetch('/api/download/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls: urlList })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || '批量下载失败');
      }

      const zipBlob = await response.blob();
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `videos_${Date.now()}.zip`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?(.+)"?/);
        if (match) filename = match[1];
      }

      const downloadUrl = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);

      setVideos(prev => prev.map(v => ({ ...v, status: 'success' })));
      addLog(`🎉 批量下载完成！ZIP压缩包已下载: ${filename} (${(zipBlob.size / 1024 / 1024).toFixed(2)} MB)`);
    } catch (err: any) {
      addLog(`💥 批量下载失败: ${err.message}`, true);
      setVideos(prev => prev.map(v => ({ ...v, status: 'error', errorMsg: err.message })));
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadTemplate = (e: React.MouseEvent) => {
    e?.stopPropagation();
    const link = document.createElement('a');
    link.href = '/file/batch_video_download_template.xlsx';
    link.download = 'batch_video_download_template.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = async (file: File) => {
    setFileName(file.name);
    addLog(`📂 开始解析文件: ${file.name}`);

    try {
      const videoList = await parseExcelAndLoad(file);
      setVideos(videoList);
      addLog(`✅ 解析成功，共读取 ${videoList.length} 个视频链接`);
    } catch (err: any) {
      addLog(`❌ 解析Excel失败: ${err.message}`, true);
      setVideos([]);
    }
  };

  const handleSingleDownload = (idx: number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    downloadSingleViaApi(videos[idx], idx);
  };

  const completedCount = videos.filter(v => v.status === 'success' || v.status === 'error').length;
  const progressPercent = videos.length === 0 ? 0 : (completedCount / videos.length) * 100;

  return (
    <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
      <Header />

      <div className="p-8">
        <FileUploader
          onFileUpload={handleFileUpload}
          onDownloadTemplate={handleDownloadTemplate}
          fileName={fileName}
          isDownloading={isDownloading}
        />

        <InfoBox />

        <Toolbar
          onBatchDownload={handleBatchDownload}
          isDownloading={isDownloading}
          videoCount={videos.length}
        />

        <ProgressBar progress={progressPercent} />

        <VideoTable
          videos={videos}
          onDownload={handleSingleDownload}
        />

        <LogPanel logs={logs} />

        <Footer />
      </div>
    </div>
  );
}