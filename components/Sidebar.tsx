"use client";

import { LayoutDashboard, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { icon: LayoutDashboard, name: "Dashboard", href: "/" },
  { icon: Settings, name: "Settings", href: "/settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed bottom-0 lg:left-0 lg:top-0 h-20 lg:h-screen w-full lg:w-24 flex flex-row lg:flex-col items-center justify-around lg:justify-start lg:py-8 lg:gap-12 bg-white/40 lg:bg-white/20 backdrop-blur-2xl border-t lg:border-r border-white/30 z-50 transition-all duration-300">
      {/* Logo - Hidden on Mobile */}
      <div className="hidden lg:flex w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-start to-primary-end items-center justify-center font-bold text-white text-xl shadow-lg mb-4">
        F
      </div>

      <nav className="flex flex-row lg:flex-col gap-8 lg:gap-6 flex-1 items-center justify-center lg:justify-start w-full lg:w-auto px-4 lg:px-0">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "p-3 lg:p-4 rounded-xl lg:rounded-2xl transition-all duration-300 hover:scale-110 group relative",
                isActive 
                  ? "bg-gradient-to-br from-primary-start to-primary-end text-white shadow-xl" 
                  : "text-zinc-400 hover:bg-white/40"
              )}
            >
              <item.icon className="w-6 h-6 lg:w-7 lg:h-7" />
              {/* Tooltip - Hidden on Mobile */}
              <span className="hidden lg:block absolute left-full ml-4 px-2 py-1 bg-zinc-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
