"use client";

import { useEffect, useRef, useState } from "react";
import { GoalStatus, SubGoal } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

type Props = {
  subGoal: SubGoal;
  onStatusChange: (status: GoalStatus) => void;
  onEdit: () => void;
  onDelete: () => void;
};

export const SubGoalItem = ({
  subGoal,
  onStatusChange,
  onEdit,
  onDelete,
}: Props) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const formattedDate = subGoal.dueDate ? subGoal.dueDate : null;

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [menuOpen]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white p-4">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={subGoal.status === "COMPLETED"}
          onChange={(event) =>
            onStatusChange(event.target.checked ? "COMPLETED" : "NOT_STARTED")
          }
          className="h-4 w-4 rounded border-border"
        />
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-foreground">{subGoal.title}</p>
          <div className="inline-flex items-center gap-2 text-xs text-muted">
            {formattedDate && <span>{formattedDate}</span>}
            <StatusBadge status={subGoal.status} />
          </div>
        </div>
      </div>

      <div className="relative" ref={menuRef}>
        <button
          onClick={(event) => {
            event.stopPropagation();
            setMenuOpen((prev) => !prev);
          }}
          className="rounded-full border border-border px-2 py-1 text-xs font-semibold text-muted"
          aria-label="Opciones"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <circle cx="5" cy="12" r="1.5" />
            <circle cx="12" cy="12" r="1.5" />
            <circle cx="19" cy="12" r="1.5" />
          </svg>
        </button>
        {menuOpen && (
          <div className="absolute right-0 z-10 mt-2 w-36 rounded-xl border border-border bg-white p-2 shadow-[0_12px_24px_rgba(15,23,42,0.12)]">
            <button
              onClick={() => {
                onEdit();
                setMenuOpen(false);
              }}
              className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-foreground hover:bg-gray-50"
            >
              Editar
            </button>
            <button
              onClick={() => {
                onDelete();
                setMenuOpen(false);
              }}
              className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              Eliminar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
