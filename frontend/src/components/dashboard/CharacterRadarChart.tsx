import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Tooltip } from 'recharts';
import { useGameStore } from '../../store/gameStore';
import { useEffect, useState } from 'react';

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background-elevated border border-accent/30 p-2 rounded shadow-[0_0_15px_var(--accent-glow)] font-hud text-xs tracking-wider">
        <p className="text-text-primary"><span className="text-accent">{payload[0].payload.area}</span> : {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export function CharacterRadarChart() {
  const stats = useGameStore(state => state.stats);
  const theme = useGameStore(state => state.theme);
  const [mounted, setMounted] = useState(false);
  const [accentColor, setAccentColor] = useState('#4ade80');

  useEffect(() => {
    // Add small delay to trigger recharts animation smoothly
    const t = setTimeout(() => setMounted(true), 200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    // Update color on theme change
    const color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#4ade80';
    setAccentColor(color);
  }, [theme]);

  const data = [
    { area: 'Physical', value: stats.physical || 0, fullMark: 500 },
    { area: 'Psyche', value: stats.psyche || 0, fullMark: 500 },
    { area: 'Intellect', value: stats.intellect || 0, fullMark: 500 },
    { area: 'Craft', value: stats.craft || 0, fullMark: 500 },
    { area: 'Spiritual', value: stats.spiritual || 0, fullMark: 500 },
    { area: 'Core', value: stats.core || 0, fullMark: 500 },
  ];

  return (
    <div className="glow-card p-4 h-full flex flex-col justify-between bg-background-secondary relative min-h-[300px]">
      <h3 className="text-accent text-sm font-hud tracking-widest uppercase mb-2 text-center">STAT MATRIX</h3>
      
      <div className="flex-1 w-full relative -ml-2">
        {mounted && (
          <ResponsiveContainer width="105%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="65%" data={data}>
              <PolarGrid stroke="var(--border-base)" gridType="polygon" />
              <PolarAngleAxis 
                dataKey="area" 
                tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontFamily: 'var(--font-hud)', letterSpacing: '1px' }} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Radar
                name="Stats"
                dataKey="value"
                stroke={accentColor}
                fill={accentColor}
                fillOpacity={0.15}
                isAnimationActive={true}
                animationBegin={0}
                animationDuration={1500}
                animationEasing="ease-out"
              />
            </RadarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="absolute bottom-4 right-4 text-[9px] font-hud text-text-muted tracking-widest opacity-50">
        POWERED BY SYSTEM
      </div>
    </div>
  );
}
