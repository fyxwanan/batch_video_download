import { useRef } from 'react';

interface FileUploaderProps {
  onFileUpload: (file: File) => void;
  onDownloadTemplate: (e: React.MouseEvent) => void;
  fileName: string;
  isDownloading: boolean;
}

export default function FileUploader({
  onFileUpload,
  onDownloadTemplate,
  fileName,
  isDownloading
}: FileUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && !isDownloading) {
      onFileUpload(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition mb-7"
      onClick={() => !isDownloading && fileInputRef.current?.click()}
    >
      <div className="text-4xl mb-3">📂📎</div>
      <div className="mb-3">点击或拖拽上传 Excel 文件</div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx, .xls, .csv"
        onChange={handleFileChange}
        className="hidden"
        disabled={isDownloading}
      />
      <div className='flex items-center justify-center gap-[10px]'>
        <button
          className="bg-blue-500 text-white px-6 py-2 rounded-full font-medium hover:bg-blue-600 transition disabled:bg-slate-400"
          disabled={isDownloading}
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
        >
          选择文件
        </button>
        <div
          className='cursor-pointer transition-colors duration-200 hover:text-blue-600 active:text-blue-800'
          onClick={onDownloadTemplate}
        >
          下载模板
        </div>
      </div>
      <div className="text-sm text-slate-500 mt-3">
        {fileName ? `📄 文件: ${fileName}` : '未选择文件，支持 .xlsx / .xls (读取A列)'}
      </div>
    </div>
  );
}