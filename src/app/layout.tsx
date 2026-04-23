import type { Metadata } from 'next'
import './globals.css'  // 确保这一行存在

export const metadata: Metadata = {
  title: '批量视频下载器 - Next.js版',
  description: '上传Excel文件，批量下载视频并打包为ZIP',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}