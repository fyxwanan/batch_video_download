interface InfoBoxProps {
  title?: string;
  description?: string;
}

export default function InfoBox({
  title = "后端下载模式 - 完美解决CORS问题",
  description = "所有视频下载在后端服务器完成，不受浏览器跨域限制。批量请求会打包成一个ZIP文件直接下载。"
}: InfoBoxProps) {
  return (
    <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-xl mb-6">
      <div className="flex items-start gap-3">
        <span className="text-green-600 text-xl">✨</span>
        <div className="text-sm text-green-800">
          <p className="font-semibold mb-1">{title}</p>
          <p>{description}</p>
        </div>
      </div>
    </div>
  );
}