interface DownloadButtonProps {
  onClick: (e: React.MouseEvent) => void;
  isLoading: boolean;
}

export default function DownloadButton({ onClick, isLoading }: DownloadButtonProps) {
  return (
    <td
      onClick={onClick}
      className="px-4 py-3 break-all cursor-pointer transition-colors duration-200 hover:text-blue-600 active:text-blue-800"
    >
      {isLoading ? '下载中...' : '下载'}
    </td>
  );
}