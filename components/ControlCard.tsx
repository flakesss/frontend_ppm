"use client";

import { Power, PowerOff } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ControlCardProps {
  label: string;
  status: boolean;
  onToggle: (command: 'ON' | 'OFF') => void;
  isLoading?: boolean;
  color?: "blue" | "green" | "purple" | "orange";
}

export default function ControlCard({ label, status, onToggle, isLoading, color = "blue" }: ControlCardProps) {
  return (
    <div className="glass-card p-5 flex items-center justify-between group hover:bg-white/50">
      <div className="flex items-center gap-4">
        <div className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-inner",
          status 
            ? (color === "purple" ? "bg-purple-500 text-white shadow-purple-200" : 
               color === "green" ? "bg-emerald-500 text-white shadow-emerald-200" :
               color === "orange" ? "bg-orange-500 text-white shadow-orange-200" :
               "bg-blue-500 text-white shadow-blue-200") 
            : "bg-zinc-100 text-zinc-400"
        )}>
          {status ? <Power size={24} /> : <PowerOff size={24} />}
        </div>
        <div>
          <h3 className="text-sm font-bold text-zinc-700">{label}</h3>
          <p className={cn("text-xs font-semibold", status ? "text-emerald-500" : "text-zinc-400")}>
            {status ? "ACTIVE" : "INACTIVE"}
          </p>
        </div>
      </div>

      <button
        onClick={() => onToggle(status ? 'OFF' : 'ON')}
        disabled={isLoading}
        className={cn(
          "px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300",
          status 
            ? "bg-zinc-800 text-white hover:bg-zinc-700" 
            : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
        )}
      >
        {isLoading ? "..." : (status ? "TURN OFF" : "TURN ON")}
      </button>
    </div>
  );
}
