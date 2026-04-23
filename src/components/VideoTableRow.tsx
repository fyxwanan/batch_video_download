import { useState } from 'react';
import StatusBadge from './StatusBadge';
import DownloadButton from './DownloadButton';

interface VideoTableRowProps {
  video: {
    url: string;
    fileName: string;
    status: 'pending' | 'loading' | 'success' | 'error';
  };
  index: number;
  onDownload: (e: React.MouseEvent) => void;
}

export default function VideoTableRow({ video, index, onDownload }: VideoTableRowProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <>
      <tr className="border-b hover:bg-slate-50">
        <td className="px-4 py-3 text-center">{index + 1}</td>
        <td className="px-4 py-3 text-center cursor-pointer" onClick={openModal}>
          <video
            src={video.url}
            className="max-w-[50px] h-auto rounded pointer-events-none"
            preload="metadata"
            muted
          />
        </td>
        <td className="px-4 py-3 break-all max-w-md">
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
          >
            {video.url.length > 80 ? video.url.substring(0, 80) + '...' : video.url}
          </a>
        </td>
        <td className="px-4 py-3">
          <StatusBadge status={video.status} />
        </td>
        <td className="px-4 py-3 break-all">{video.fileName}</td>
        <td>
          <DownloadButton onClick={onDownload} isLoading={video.status === 'loading'} />
        </td>
      </tr>

      {/* 模态框 */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="relative max-w-4xl w-full mx-4 bg-black rounded-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-2 right-2 z-10 text-white bg-black/50 rounded-full w-8 h-8 flex items-center justify-center hover:bg-black/70 transition"
              onClick={closeModal}
            >
              ✕
            </button>
            <video
              src={video.url}
              controls
              autoPlay
              className="w-full h-auto max-h-[90vh] object-contain"
              controlsList="nodownload"
            />
            <div className="p-3 text-white text-sm truncate bg-black/50">
              文件名: {video.fileName}
            </div>
          </div>
        </div>
      )}
    </>
  );
}