"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import ControlCard from "@/components/ControlCard";
import SensorChart from "@/components/SensorChart";
import { 
  Thermometer, 
  Droplets, 
  Waves, 
  FlaskConical,
  Clock,
  Layout,
  Zap,
  Sun,
  Moon
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const API_BASE_URL = 'https://server-api-flocify-7wrx.onrender.com';

export default function Dashboard() {
  const [sensorData, setSensorData] = useState<{ temperature?: number; ph?: number; tds?: number; turbidity?: number; distance?: number } | null>(null);
  const [mqttConnected, setMqttConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>("-");

  const [historyData, setHistoryData] = useState<{ time: string; ph: number; temp: number }[]>([]);
  const [schedule, setSchedule] = useState<{ pagi_jam: string; pagi_qty: string; sore_jam: string; sore_qty: string }>({
    pagi_jam: "--", pagi_qty: "0", sore_jam: "--", sore_qty: "0"
  });
  const [relays, setRelays] = useState<{ [key: string]: boolean }>({
    phnaik: false,
    phturun: false,
    probiotik: false,
    em4: false
  });
  const [feedingQty, setFeedingQty] = useState(1);
  const [feedingCountdown, setFeedingCountdown] = useState(0);
  const [isFeeding, setIsFeeding] = useState(false);

  // Countdown effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (feedingCountdown > 0) {
      timer = setInterval(() => {
        setFeedingCountdown(prev => prev - 1);
      }, 1000);
    } else {
      setIsFeeding(false);
    }
    return () => clearInterval(timer);
  }, [feedingCountdown]);

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  // Fetch initial data and setup refresh
  const fetchData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/quick/latest`);
      const data = await response.json();
      if (data.success && data.data) {
        setSensorData(data.data.sensor);
        setLastUpdate(new Date(data.data.lastUpdate).toLocaleTimeString());
      }
      
      const healthRes = await fetch(`${API_BASE_URL}/health`);
      const healthData = await healthRes.json();
      setMqttConnected(healthData.mqtt_connected);

      // Extract relay states from telemetry if available
      if (data.success && data.data?.telemetry) {
        const tel = data.data.telemetry;
        setRelays({
          phnaik: tel.phnaik === 'ON' || tel.phnaik === 1 || tel.phnaik === true,
          phturun: tel.phturun === 'ON' || tel.phturun === 1 || tel.phturun === true,
          probiotik: tel.probiotik === 'ON' || tel.probiotik === 1 || tel.probiotik === true,
          em4: tel.em4 === 'ON' || tel.em4 === 1 || tel.em4 === true,
        });
      }

      // Fetch sample history (simplified for now)
      const histRes = await fetch(`${API_BASE_URL}/api/sensor/history?limit=7`);
      const histData = await histRes.json();
      if (histData.success) {
        setHistoryData(histData.data.map((d: { timestamp: string; ph: number; temperature: number }) => ({
          time: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          ph: d.ph,
          temp: d.temperature
        })).reverse());
      }

      // Fetch schedule to show on overview card
      const schedRes = await fetch(`${API_BASE_URL}/api/config/schedule`);
      const schedData = await schedRes.json();
      if (schedData.success) {
        const mappedSched: any = {};
        schedData.data.forEach((item: any) => {
          mappedSched[item.config_key] = item.config_value;
        });
        setSchedule({
          pagi_jam: mappedSched.pagi_jam || "--",
          pagi_qty: mappedSched.pagi_qty || "0",
          sore_jam: mappedSched.sore_jam || "--",
          sore_qty: mappedSched.sore_qty || "0"
        });
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Poll slower for charts
    return () => clearInterval(interval);
  }, []);

  const handleControl = async (type: string, command: string) => {
    // Optimistic UI update
    setRelays(prev => ({ ...prev, [type]: command === 'ON' }));
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/control/manual/relay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, command })
      });
      const data = await response.json();
      if (!data.success) {
        // Rollback on failure
        setRelays(prev => ({ ...prev, [type]: command !== 'ON' }));
      }
    } catch (error) {
      console.error("Control failed:", error);
      // Rollback on error
      setRelays(prev => ({ ...prev, [type]: command !== 'ON' }));
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-[#f4f7fe] overflow-hidden">
      {/* Background patterns */}
      <div className="fixed inset-0 pointer-events-none opacity-40">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-start/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary-end/10 rounded-full blur-[120px]" />
      </div>

      <Sidebar />
      
      <main className="flex-1 lg:ml-24 p-6 lg:p-12 pb-32 lg:pb-12 overflow-y-auto">
        <Header title="System Dashboard" mqttStatus={mqttConnected} />

        <div className="grid grid-cols-12 gap-6 lg:gap-8">
          {/* Welcome & Main Status */}
          <div className="col-span-12 lg:col-span-4 h-full">
            <div className="glass-card bg-gradient-to-br from-[#667eea] to-[#764ba2] p-6 sm:p-8 text-white relative overflow-hidden h-full min-h-[300px] lg:min-h-[450px]">
              <div className="relative z-10">
                <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 inline-block">
                  System Health: Stable
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-5xl font-bold mb-6 lg:mb-8 leading-tight">Water System Overview</h2>
                
                <div className="space-y-4 lg:space-y-8 mt-4 lg:mt-12">
                  <div className="flex justify-between items-center border-b border-white/20 pb-3 lg:pb-4">
                    <div className="flex items-center gap-3">
                      <Layout size={20} className="text-white/70" />
                      <span className="font-semibold">Water Level</span>
                    </div>
                    <span className="text-2xl font-bold">{sensorData?.distance || '--'} cm</span>
                  </div>
                  
                  <div className="flex justify-between items-center border-b border-white/20 pb-4">
                    <div className="flex items-center gap-3">
                      <Clock size={20} className="text-white/70" />
                      <span className="font-semibold">Last Sync</span>
                    </div>
                    <span className="text-sm font-bold opacity-80">{lastUpdate}</span>
                  </div>

                  <div className="pt-2 lg:pt-4">
                    <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest opacity-60 block mb-3 lg:mb-4">Auto Feeding Schedule</span>
                    <div className="grid grid-cols-2 gap-3 lg:gap-4">
                      <div className="bg-white/10 p-3 lg:p-4 rounded-xl lg:rounded-2xl border border-white/10">
                        <div className="flex items-center gap-2 mb-1">
                          <Sun size={12} className="text-yellow-300 lg:w-3.5 lg:h-3.5" />
                          <span className="text-[9px] font-bold">MORNING</span>
                        </div>
                        <div className="text-lg lg:text-xl font-bold">{schedule.pagi_jam}:00</div>
                        <div className="text-[8px] lg:text-[9px] opacity-60">Qty: {schedule.pagi_qty} Batch</div>
                      </div>
                      <div className="bg-white/10 p-3 lg:p-4 rounded-xl lg:rounded-2xl border border-white/10">
                        <div className="flex items-center gap-2 mb-1">
                          <Moon size={12} className="text-indigo-300 lg:w-3.5 lg:h-3.5" />
                          <span className="text-[9px] font-bold">EVENING</span>
                        </div>
                        <div className="text-lg lg:text-xl font-bold">{schedule.sore_jam}:00</div>
                        <div className="text-[8px] lg:text-[9px] opacity-60">Qty: {schedule.sore_qty} Batch</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 lg:mt-12 hidden sm:block">
                  <button className="bg-white text-[#667eea] px-6 lg:px-8 py-2.5 lg:py-3 rounded-xl lg:rounded-2xl font-bold shadow-xl hover:scale-105 transition-transform text-sm lg:text-base">
                    System Logs
                  </button>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            </div>
          </div>

          <div className="col-span-12 lg:col-span-8 flex flex-col gap-8">
            {/* Sensor Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard label="Temperature" value={sensorData?.temperature || "--"} unit="°C" icon={Thermometer} color="orange" trend="+0.5" />
              <StatCard label="pH Level" value={sensorData?.ph || "--"} icon={FlaskConical} color="purple" trend="-0.1" />
              <StatCard label="TDS Value" value={sensorData?.tds || "--"} unit="ppm" icon={Droplets} color="blue" />
              <StatCard label="Turbidity" value={sensorData?.turbidity || "--"} unit="NTU" icon={Waves} color="green" />
            </div>

            {/* Charts Section - Replicating Activity/Spent section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <SensorChart 
                label="pH Analysis" 
                dataKey="ph" 
                color="#764ba2" 
                data={historyData.length > 0 ? historyData : [
                  {time: '08:00', ph: 7.2}, {time: '10:00', ph: 7.0}, {time: '12:00', ph: 6.8}, 
                  {time: '14:00', ph: 7.1}, {time: '16:00', ph: 7.3}, {time: '18:00', ph: 7.2}
                ]} 
              />
              <SensorChart 
                label="Temp History" 
                dataKey="temp" 
                color="#f6ad55" 
                data={historyData.length > 0 ? historyData : [
                  {time: '08:00', temp: 28.5}, {time: '10:00', temp: 29.1}, {time: '12:00', temp: 30.2}, 
                  {time: '14:00', temp: 29.8}, {time: '16:00', temp: 28.9}, {time: '18:00', temp: 28.6}
                ]} 
              />
            </div>

            {/* Controls Section */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-zinc-800">Manual Controls</h3>
                <div className="bg-white/40 p-2 rounded-xl border border-white/30 flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[10px] font-bold text-zinc-500">REAL-TIME</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ControlCard label="pH UP Pump" status={relays.phnaik} onToggle={(cmd) => handleControl('phnaik', cmd)} color="blue" />
                <ControlCard label="pH DOWN Pump" status={relays.phturun} onToggle={(cmd) => handleControl('phturun', cmd)} color="purple" />
                <ControlCard label="Probiotics" status={relays.probiotik} onToggle={(cmd) => handleControl('probiotik', cmd)} color="green" />
                <ControlCard label="EM4 Solution" status={relays.em4} onToggle={(cmd) => handleControl('em4', cmd)} color="orange" />
              </div>

              {/* Feeding System - Clean & Minimalist Style */}
              <div className="mt-8 glass-card bg-white p-6 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-6 border-none shadow-sm">
                {/* Progress bar overlay during feeding */}
                {isFeeding && (
                  <div 
                    className="absolute top-0 left-0 h-1.5 bg-gradient-to-r from-primary-start to-primary-end transition-all duration-1000 ease-linear"
                    style={{ width: `${(feedingCountdown / (feedingQty * 60)) * 100}%` }}
                  />
                )}

                <div className="flex gap-5 items-center w-full lg:w-auto">
                  <div className={cn(
                    "w-12 h-12 lg:w-14 lg:h-14 rounded-2xl flex items-center justify-center transition-all duration-500 shrink-0",
                    isFeeding ? "bg-primary-start text-white shadow-lg shadow-primary-start/20 animate-pulse" : "bg-orange-100/50 text-orange-600"
                  )}>
                    <Zap size={24} className={isFeeding ? "animate-bounce" : ""} />
                  </div>
                  <div>
                    <h4 className="text-base lg:text-lg font-bold text-zinc-800">Feeding System</h4>
                    <p className="text-zinc-500 text-[10px] lg:text-xs font-medium">
                      {isFeeding ? "Status: Discharge Active" : "Status: Idle / Ready"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:flex lg:flex-row items-center gap-3 lg:gap-4 w-full lg:w-auto">
                  <div className={cn(
                    "flex items-center gap-2 bg-zinc-50 p-1.5 rounded-2xl border border-zinc-100 transition-all duration-300",
                    isFeeding ? "opacity-40 grayscale" : "opacity-100"
                  )}>
                    <span className="text-[10px] font-black text-zinc-400 uppercase pl-3 shrink-0">Qty</span>
                    <input 
                      type="number" 
                      min="1"
                      disabled={isFeeding}
                      value={feedingQty}
                      onChange={(e) => setFeedingQty(parseInt(e.target.value) || 1)}
                      className="w-full lg:w-16 bg-transparent border-none text-center font-bold text-zinc-800 focus:ring-0 outline-none"
                    />
                  </div>
                  
                  <button 
                    onClick={async () => {
                      const durationInSeconds = feedingQty * 60;
                      setIsFeeding(true);
                      setFeedingCountdown(durationInSeconds);
                      
                      try {
                        await fetch(`${API_BASE_URL}/api/control/manual/pakan`, { 
                          method: 'POST', 
                          headers: {'Content-Type': 'application/json'}, 
                          body: JSON.stringify({ qty: feedingQty }) 
                        });
                      } catch (error) {
                        console.error("Feeding failed:", error);
                        setIsFeeding(false);
                        setFeedingCountdown(0);
                      }
                    }}
                    disabled={isFeeding}
                    className={cn(
                      "h-12 px-6 lg:px-10 rounded-2xl font-bold transition-all duration-500 whitespace-nowrap overflow-hidden relative",
                      isFeeding 
                        ? "bg-zinc-100 text-primary-start border border-primary-start/20 cursor-not-allowed" 
                        : "bg-gradient-to-br from-primary-start to-primary-end text-white shadow-lg shadow-primary-start/20 hover:scale-[1.02] active:scale-[0.98]"
                    )}
                  >
                    <div className="relative z-10">
                      {isFeeding ? (
                        <div className="flex items-center justify-center gap-2">
                          <Clock size={16} className="animate-spin" />
                          <span className="font-mono text-sm lg:text-base">{formatTime(feedingCountdown)}</span>
                        </div>
                      ) : (
                        "FEED NOW"
                      )}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
