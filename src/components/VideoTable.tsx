import VideoTableRow from './VideoTableRow';

interface VideoItem {
  url: string;
  fileName: string;
  status: 'pending' | 'loading' | 'success' | 'error';
  errorMsg?: string;
}

interface VideoTableProps {
  videos: VideoItem[];
  onDownload: (index: number) => (e: React.MouseEvent) => void;
}

export default function VideoTable({ videos, onDownload }: VideoTableProps) {
  if (videos.length === 0) {
    return (
      <div className="border rounded-xl overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-3 text-left w-16">#</th>
              <th className="px-4 py-3 text-left">视频链接 (URL)</th>
              <th className="px-4 py-3 text-left w-32">状态</th>
              <th className="px-4 py-3 text-left w-44">文件名</th>
              <th className="px-4 py-3 text-left w-20">下载</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={5} className="text-center py-12 text-slate-500">
                ⬆️ 请先上传 Excel 文件
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="border rounded-xl overflow-hidden mb-6">
      <table className="w-full text-sm">
        <thead className="bg-slate-100">
          <tr>
            <th className="px-4 py-3 text-left w-16">#</th>
            <th className="px-4 py-3 text-left">文件预览</th>
            <th className="px-4 py-3 text-left">视频链接 (URL)</th>
            <th className="px-4 py-3 text-left w-32">状态</th>
            <th className="px-4 py-3 text-left w-44">文件名</th>
            <th className="px-4 py-3 text-left w-24">下载</th>
          </tr>
        </thead>
        <tbody>
          {videos.map((video, idx) => (
            <VideoTableRow
              key={idx}
              video={video}
              index={idx}
              onDownload={onDownload(idx)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}