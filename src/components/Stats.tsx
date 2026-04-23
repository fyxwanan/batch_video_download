interface StatsProps {
  total: number;
}

export default function Stats({ total }: StatsProps) {
  return (
    <div className="bg-indigo-50 px-4 py-2 rounded-full text-indigo-800 text-sm font-medium">
      📊 总数:{total}
    </div>
  );
}