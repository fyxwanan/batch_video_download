interface StatusBadgeProps {
  status: 'pending' | 'loading' | 'success' | 'error';
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = {
    pending: { text: '等待下载', className: 'status-pending' },
    loading: { text: '处理中...', className: 'status-loading' },
    success: { text: '✅ 成功', className: 'status-success' },
    error: { text: '❌ 失败', className: 'status-error' }
  };
  const { text, className } = config[status];

  return <span className={`status-badge ${className}`}>{text}</span>;
}