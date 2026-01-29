"use client";

import { Bell, Search, Activity } from "lucide-react";

interface HeaderProps {
  title: string;
  mqttStatus: boolean;
}

export default function Header({ title, mqttStatus }: HeaderProps) {
  return (
    <header className="flex justify-between items-center mb-8">
      <div>
        <div className="flex items-center gap-2 text-zinc-400 text-sm mb-1 uppercase tracking-widest font-bold">
          <Activity size={14} />
          <span>Flocify Monitoring</span>
        </div>
        <h1 className="text-4xl font-bold text-zinc-800">{title}</h1>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 px-4 py-2 bg-white/40 backdrop-blur-md rounded-2xl border border-white/30 shadow-sm">
          <div className={`w-2 h-2 rounded-full ${mqttStatus ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
          <span className="text-xs font-bold text-zinc-600">
            {mqttStatus ? 'MQTT CONNECTED' : 'MQTT DISCONNECTED'}
          </span>
        </div>
      </div>
    </header>
  );
}
