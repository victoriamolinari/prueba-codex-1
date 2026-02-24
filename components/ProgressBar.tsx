export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 w-full rounded-full bg-slate-100">
      <div className="h-2 rounded-full bg-slate-700 transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}
