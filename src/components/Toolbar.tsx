import BatchDownloadButton from './BatchDownloadButton';
import Stats from './Stats';

interface ToolbarProps {
  onBatchDownload: () => void;
  isDownloading: boolean;
  videoCount: number;
}

export default function Toolbar({ onBatchDownload, isDownloading, videoCount }: ToolbarProps) {
  return (
    <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
      <BatchDownloadButton
        onClick={onBatchDownload}
        isDownloading={isDownloading}
        hasVideos={videoCount > 0}
      />
      <Stats total={videoCount} />
    </div>
  );
}