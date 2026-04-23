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
  return (
    <tr className="border-b hover:bg-slate-50">
      <td className="px-4 py-3 text-center">{index + 1}</td>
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
      <DownloadButton onClick={onDownload} isLoading={video.status === 'loading'} />
    </tr>
  );
}