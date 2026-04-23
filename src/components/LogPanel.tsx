import { useEffect, useRef } from 'react';

interface LogPanelProps {
  logs: string[];
}

export default function LogPanel({ logs }: LogPanelProps) {
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div
      ref={logContainerRef}
      id="logPanel"
      className="bg-slate-900 text-slate-300 rounded-xl p-4 max-h-40 overflow-y-auto font-mono text-xs"
    >
      {logs.length === 0 ? (
        <div className="py-1">✨ 就绪，等待上传 Excel...</div>
      ) : (
        logs.map((log, idx) => (
          <div key={idx} className="text-xs py-1 border-b border-gray-700 font-mono">
            {log}
          </div>
        ))
      )}
    </div>
  );
}