"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { 
  Settings as SettingsIcon, 
  FlaskConical, 
  Droplets, 
  Thermometer, 
  Clock, 
  Zap, 
  Gauge,
  Activity,
  Save,
  RotateCcw,
  Wifi,
  Cpu,
  Sun,
  Moon
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const API_BASE_URL = 'https://server-api-flocify-7wrx.onrender.com';

export default function Settings() {
  const [mqttConnected, setMqttConnected] = useState(false);
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});

  const fetchStatus = async () => {
    try {
      const healthRes = await fetch(`${API_BASE_URL}/health`);
      const healthData = await healthRes.json();
      setMqttConnected(healthData.mqtt_connected);
    } catch {
      setMqttConnected(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSave = async (section: string) => {
    setLoading(prev => ({ ...prev, [section]: true }));
    // Simulate API call for now since we are focusing on UI
    await new Promise(resolve => setTimeout(resolve, 1000));
    setLoading(prev => ({ ...prev, [section]: false }));
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-[#f4f7fe] overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 lg:ml-24 p-6 lg:p-12 pb-32 lg:pb-12 overflow-y-auto">
        <Header title="System Configuration" mqttStatus={mqttConnected} />

        <div className="grid grid-cols-12 gap-6 lg:gap-8 pb-12">
          {/* Header Section - Clean White Style to match other cards */}
          <div className="col-span-12 glass-card bg-white p-6 lg:p-8 flex flex-col md:flex-row justify-between items-center mb-2 shadow-sm border border-white/40">
            <div className="flex items-center gap-6">
              <div className="p-4 rounded-3xl bg-primary-start/10 text-primary-start shadow-inner">
                <Cpu size={32} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-zinc-800">Advanced Configuration</h2>
                <p className="text-zinc-500 text-sm">Manage hardware parameters and automated schedules for your system.</p>
              </div>
            </div>
            <div className="mt-6 md:mt-0 flex gap-4">
              <div className="px-4 py-2 bg-zinc-50 rounded-2xl border border-zinc-100 flex items-center gap-2">
                <Wifi size={16} className={mqttConnected ? "text-emerald-500" : "text-red-500"} />
                <span className="text-[10px] font-bold text-zinc-600 uppercase">MQTT Status: {mqttConnected ? 'ONLINE' : 'OFFLINE'}</span>
              </div>
            </div>
          </div>

          {/* Configuration Grid */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-8">
            {/* Calibration Section */}
            <section className="glass-card bg-white p-6 lg:p-8 relative overflow-hidden">
               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 pb-4 border-b border-zinc-100">
                  <div className="flex items-center gap-3">
                    <FlaskConical className="text-purple-500" size={24} />
                    <h3 className="text-xl font-bold text-zinc-800">Sensor Calibration</h3>
                  </div>
                  <button 
                    onClick={() => handleSave('calibration')}
                    disabled={loading['calibration']}
                    className="flex items-center gap-2 text-primary-start font-bold text-sm hover:opacity-70 transition-opacity"
                  >
                    {loading['calibration'] ? "SAVING..." : <><Save size={18} /> SAVE ALL</>}
                  </button>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8">
                  {[
                    { label: "pH Netral", key: "phNetral", unit: "V", icon: FlaskConical, color: "purple", normal: "7.00" },
                    { label: "pH Asam", key: "phAsam", unit: "V", icon: FlaskConical, color: "purple", normal: "4.00" },
                    { label: "TDS Factor", key: "tdsFactor", unit: "factor", icon: Droplets, color: "blue", normal: "1.00" },
                    { label: "Suhu Bias", key: "suhuBias", unit: "°C", icon: Thermometer, color: "orange", normal: "0.00" },
                  ].map(field => (
                    <div key={field.key} className="group">
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-3 ml-1 group-hover:text-primary-start transition-colors">
                        {field.label}
                      </label>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-primary-start transition-colors">
                          <field.icon size={20} />
                        </div>
                        <input 
                          type="number" 
                          className="bg-zinc-50 border-2 border-transparent rounded-2xl pl-12 pr-16 py-4 w-full focus:bg-white focus:border-primary-start/20 outline-none font-bold text-zinc-700 transition-all shadow-inner"
                          placeholder={`Normal: ${field.normal}`}
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-[10px] text-zinc-400 bg-zinc-100 px-2 py-1 rounded-lg">
                          {field.unit}
                        </div>
                      </div>
                    </div>
                  ))}
               </div>
            </section>

            {/* Actuator Configuration */}
            <section className="glass-card bg-white p-6 lg:p-8">
               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 pb-4 border-b border-zinc-100">
                  <div className="flex items-center gap-3">
                    <Zap className="text-orange-500" size={24} />
                    <h3 className="text-xl font-bold text-zinc-800">Actuator Mechanics</h3>
                  </div>
                  <button 
                   onClick={() => handleSave('actuator')}
                   disabled={loading['actuator']}
                   className="flex items-center gap-2 text-primary-start font-bold text-sm hover:opacity-70 transition-opacity"
                  >
                    {loading['actuator'] ? "SAVING..." : <><Save size={18} /> UPDATE CONFIG</>}
                  </button>
               </div>

               <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-3 ml-1">Pump Duration (pH Up/Down)</label>
                      <div className="flex gap-4">
                        <div className="relative flex-1">
                          <input type="number" className="bg-zinc-50 border-none rounded-2xl px-4 py-4 w-full font-bold text-zinc-700 shadow-inner" placeholder="Dur" />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-400">ms</span>
                        </div>
                        <div className="relative flex-1">
                          <input type="number" className="bg-zinc-50 border-none rounded-2xl px-4 py-4 w-full font-bold text-zinc-700 shadow-inner" placeholder="Dur" />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-400">ms</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-3 ml-1">Motor Speeds</label>
                      <div className="relative">
                        <input type="number" className="bg-zinc-50 border-none rounded-2xl px-4 py-4 w-full font-bold text-zinc-700 shadow-inner" placeholder="Speed" />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-400">RPM</span>
                      </div>
                    </div>
                  </div>
               </div>
            </section>
          </div>

          <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
            {/* Feeding Schedule card - Changed to White Style for consistency */}
            <section className="glass-card bg-white p-6 lg:p-8">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-zinc-100">
                <Clock className="text-primary-start" size={24} />
                <h3 className="text-xl font-bold text-zinc-800">Feeding Schedule</h3>
              </div>

              <div className="space-y-10">
                {[
                  { time: 'Morning', icon: Sun, color: 'text-yellow-500', bg: 'bg-yellow-50' },
                  { time: 'Evening', icon: Moon, color: 'text-indigo-500', bg: 'bg-indigo-50' }
                ].map(batch => (
                  <div key={batch.time} className="space-y-4">
                    <div className="flex items-center gap-2">
                       <div className={cn("p-1.5 rounded-lg", batch.bg)}>
                          <batch.icon size={16} className={batch.color} />
                       </div>
                       <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">{batch.time} Batch</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                         <label className="block text-[10px] font-bold text-zinc-400 mb-1 ml-1">TIME (HH)</label>
                         <input type="number" className="bg-zinc-50 border-none rounded-2xl px-4 py-3 w-full font-bold text-zinc-700 shadow-inner outline-none focus:ring-2 focus:ring-primary-start/20" placeholder="08" />
                       </div>
                       <div>
                         <label className="block text-[10px] font-bold text-zinc-400 mb-1 ml-1">QTY (BA)</label>
                         <input type="number" className="bg-zinc-50 border-none rounded-2xl px-4 py-3 w-full font-bold text-zinc-700 shadow-inner outline-none focus:ring-2 focus:ring-primary-start/20" placeholder="2" />
                       </div>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => handleSave('schedule')}
                disabled={loading['schedule']}
                className="btn-primary w-full mt-10 shadow-lg shadow-primary-start/20"
              >
                {loading['schedule'] ? "SYNCING..." : "UPDATE SCHEDULE"}
              </button>
            </section>

            {/* System Tools / Reset */}
            <div className="glass-card p-8 border-2 border-dashed border-zinc-200 bg-transparent flex flex-col gap-4">
               <h4 className="font-bold text-zinc-500 text-sm uppercase mb-2">Advanced Actions</h4>
               <button className="flex items-center justify-between p-4 bg-white rounded-2xl border border-zinc-100 hover:border-red-200 group transition-all">
                  <div className="flex items-center gap-3">
                    <RotateCcw size={18} className="text-zinc-400 group-hover:text-red-500" />
                    <span className="text-sm font-bold text-zinc-600">Reboot Controller</span>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-zinc-200" />
               </button>
               <button className="flex items-center justify-between p-4 bg-white rounded-2xl border border-zinc-100 hover:border-primary-start group transition-all">
                  <div className="flex items-center gap-3">
                    <SettingsIcon size={18} className="text-zinc-400 group-hover:text-primary-start" />
                    <span className="text-sm font-bold text-zinc-600">Factory Reset</span>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-zinc-200" />
               </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
