"use client";

import { useEffect, useRef, useState } from "react";
import { Goal } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { ProgressBar } from "./ProgressBar";

const monthNames = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

type Props = {
  goal: Goal;
  progress: number;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
  onOpen: (goal: Goal) => void;
};

export const GoalCard = ({ goal, progress, onEdit, onDelete, onOpen }: Props) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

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

  const handleCardClick = () => onOpen(goal);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={(event) => {
        if (event.key === "Enter") handleCardClick();
      }}
      className="group cursor-pointer rounded-2xl border border-border bg-card p-6 shadow-[0_8px_24px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(15,23,42,0.08)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">{goal.title}</h3>
          <p className="text-sm text-muted">
            {monthNames[goal.month - 1]} · {goal.quarter ?? "Sin quarter"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={goal.status} />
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
                onClick={(event) => {
                  event.stopPropagation();
                  onEdit(goal);
                  setMenuOpen(false);
                }}
                className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-foreground hover:bg-gray-50"
              >
                Editar
              </button>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(goal);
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
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>{progress}%</span>
        </div>
        <ProgressBar value={progress} />
      </div>

    </div>
  );
};
