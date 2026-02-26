import { GoalStatus } from "@/lib/types";

const styles: Record<GoalStatus, string> = {
  NOT_STARTED: "bg-gray-100 text-gray-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-green-100 text-green-700",
  BLOCKED: "bg-red-100 text-red-700",
};

const labels: Record<GoalStatus, string> = {
  NOT_STARTED: "No iniciada",
  IN_PROGRESS: "En progreso",
  COMPLETED: "Completada",
  BLOCKED: "Bloqueada",
};

type Props = {
  status: GoalStatus;
};

export const StatusBadge = ({ status }: Props) => {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
};
