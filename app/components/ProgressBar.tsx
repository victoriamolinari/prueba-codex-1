type Props = {
  value: number;
  height?: string;
};

export const ProgressBar = ({ value, height = "h-2" }: Props) => {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={`w-full rounded-full bg-gray-100 ${height}`}>
      <div
        className={`h-full rounded-full bg-emerald-500/80 transition-all`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};
