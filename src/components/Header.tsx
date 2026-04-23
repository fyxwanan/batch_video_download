interface HeaderProps {
  title?: string;
  description?: string;
}

export default function Header({
  title = "📦 批量视频下载器 - Next.js版",
  description = "上传Excel文件 → 读取A列视频链接 → 后端批量下载并打包ZIP"
}: HeaderProps) {
  return (
    <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white px-8 py-7">
      <h1 className="text-3xl font-bold mb-2">{title}</h1>
      <p className="opacity-80">{description}</p>
    </div>
  );
}