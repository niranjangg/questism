import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useState, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';


const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background-elevated border border-accent/40 p-2 rounded shadow-[0_0_15px_var(--accent-glow)] font-hud text-xs tracking-wider">
        <p className="text-text-muted mb-1 text-[10px]">DAY {label}</p>
        <p className="text-text-primary"><span className="text-accent">XP GAINED</span> : {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export function DailyLogChart() {
  const [mounted, setMounted] = useState(false);
  const theme = useGameStore(state => state.theme);
  const activityLog = useGameStore(state => state.activityLog);
  const [accentColor, setAccentColor] = useState('#4ade80');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#4ade80';
    setAccentColor(color);
  }, [theme]);

  if (!mounted) return null;

  const currentMonth = new Date().toLocaleString('default', { month: 'short' }).toUpperCase();
  const currentYear = new Date().getFullYear();

  const daysInMonth = new Date(currentYear, new Date().getMonth() + 1, 0).getDate();
  const displayData = activityLog.slice(0, daysInMonth);

  return (
    <div className="glow-card p-4 bg-background-secondary relative flex flex-col h-48 border-border-base">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-[11px] font-hud tracking-widest uppercase text-text-muted border-b border-border-base pb-1">ACTIVITY LOG</h3>
        <div className="flex items-center space-x-2">
          <select className="bg-background-elevated border border-border-base rounded text-[10px] font-hud px-2 py-1 outline-none focus:border-accent text-text-secondary cursor-pointer">
            <option>{currentMonth} {currentYear}</option>
            <option>PREVIOUS</option>
          </select>
        </div>
      </div>

      <div className="flex-1 w-full relative -ml-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={displayData} margin={{ top: 15, right: 15, left: -15, bottom: 5 }}>
            <CartesianGrid strokeDasharray="5 5" stroke="var(--border-base)" vertical={true} opacity={0.3} />
            <XAxis 
              dataKey="day" 
              tick={{ fill: 'var(--text-secondary)', fontSize: 9, fontFamily: 'var(--font-hud)' }} 
              axisLine={false}
              tickLine={false}
              tickMargin={12}
              interval={4}
              padding={{ left: 10, right: 10 }}
            />
            <YAxis 
              hide={true} 
              domain={[0, (dataMax: number) => Math.max(dataMax + 10, 100)]}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--accent)', strokeWidth: 1, strokeDasharray: '3 3' }} />
            <Line 
              type="monotone" 
              dataKey="xp" 
              stroke={accentColor} 
              strokeWidth={2.5} 
              dot={{ 
                fill: 'var(--background-secondary)', 
                stroke: accentColor, 
                strokeWidth: 2, 
                r: 3,
                strokeOpacity: 1
              }} 
              activeDot={{ 
                fill: accentColor, 
                stroke: 'var(--background-primary)', 
                strokeWidth: 2, 
                r: 5,
                className: 'animate-pulse'
              }}
              animationDuration={1500}
              isAnimationActive={true}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
