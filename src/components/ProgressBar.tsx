interface ProgressBarProps {
  progress: number; // 0-100
}

export default function ProgressBar({ progress }: ProgressBarProps) {
  return (
    <div className="mb-4 h-2 bg-slate-200 rounded-full overflow-hidden">
      <div
        className="h-full bg-blue-500 transition-all duration-300 rounded-full"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}