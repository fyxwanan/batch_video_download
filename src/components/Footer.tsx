export default function Footer() {
  return (
    <div className="mt-6 text-center text-xs text-slate-500 bg-slate-50 p-3 rounded-xl">
      🚀 <strong className="text-green-600">后端下载模式</strong> - 所有请求通过Next.js API路由处理后端下载，彻底解决CORS跨域问题。<br />
      Excel文件请将视频链接放在 <strong>A列（第一列）</strong>，从A1、A2、A3...依次向下排列。
    </div>
  );
}