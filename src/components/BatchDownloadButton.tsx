interface BatchDownloadButtonProps {
  onClick: () => void;
  isDownloading: boolean;
  hasVideos: boolean;
}

export default function BatchDownloadButton({
  onClick,
  isDownloading,
  hasVideos
}: BatchDownloadButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={isDownloading || !hasVideos}
      className="bg-green-500 text-white px-8 py-3 rounded-full font-bold text-lg disabled:bg-slate-400 disabled:cursor-not-allowed hover:bg-green-600 transition shadow-lg"
    >
      {isDownloading ? '⏳ 后端处理中，请稍后...' : '⬇️ 批量下载并打包 ZIP'}
    </button>
  );
}