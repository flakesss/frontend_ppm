"use client";

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { LucideIcon } from "lucide-react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  trend?: string;
  color?: string;
  className?: string;
}

export default function StatCard({ 
  label, 
  value, 
  unit, 
  icon: Icon, 
  trend, 
  color = "blue",
  className 
}: StatCardProps) {
  return (
    <div className={cn("glass-card p-6 flex flex-col justify-between h-[200px] hover:-translate-y-2", className)}>
      <div className="flex justify-between items-start">
        <div className={cn(
          "p-3 rounded-2xl shadow-inner",
          color === "purple" ? "bg-purple-100 text-purple-700" : 
          color === "green" ? "bg-emerald-100 text-emerald-700" :
          color === "orange" ? "bg-orange-100 text-orange-700" :
          "bg-blue-100 text-blue-700"
        )}>
          <Icon size={24} strokeWidth={2.5} />
        </div>
        {trend && (
          <span className={cn(
            "text-xs font-bold px-2 py-1 rounded-full",
            trend.startsWith("+") ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"
          )}>
            {trend}
          </span>
        )}
      </div>

      <div>
        <h3 className="text-zinc-400 text-sm font-semibold uppercase tracking-wider mb-1">{label}</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-bold text-zinc-800">{value}</span>
          {unit && <span className="text-xl font-semibold text-zinc-500">{unit}</span>}
        </div>
      </div>
    </div>
  );
}
