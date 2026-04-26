import { useGameStore } from '../../store/gameStore';
import { EnergyBars } from './EnergyBars';

export function CharacterPanel() {
  const character = useGameStore(state => state.character);
  
  return (
    <div className="glow-card p-4 flex flex-col h-full bg-background-secondary relative overflow-hidden group">
      {/* Anime style Avatar */}
      <div className="relative w-20 h-20 mx-auto mb-3 mt-1 profile-container">
        <div className="absolute inset-0 border border-accent/30 rounded-lg transform rotate-6 transition-transform group-hover:rotate-12 duration-500"></div>
        <div className="absolute inset-0 border border-accent/30 rounded-lg transform -rotate-6 transition-transform group-hover:-rotate-12 duration-500"></div>
        
        <div className="relative w-full h-full rounded-lg overflow-hidden z-10 border border-border-base group/avatar">
          <img 
            src={character.avatarUrl} 
            alt="Avatar" 
            onError={(e) => (e.currentTarget.src = `https://api.dicebear.com/7.x/pixel-art/svg?seed=${character.name}`)}
            className="w-full h-full object-cover transition-all duration-500 filter grayscale hover:grayscale-0"
          />
        </div>
      </div>

      <div className="text-center space-y-2 mb-4 mt-2 h-[120px] flex flex-col items-center justify-center">
        <div className="animate-in fade-in duration-500">
          <h2 className="text-lg font-display text-text-primary tracking-wider uppercase truncate max-w-full px-2">{character.name}</h2>
          <div className="flex items-center justify-center space-x-3 font-hud text-[11px] mt-1">
            <span className="text-accent underline decoration-accent/30 decoration-2 underline-offset-4 tracking-[0.1em]">LEVEL: {character.level}</span>
            <span className="text-text-muted opacity-30">•</span>
            <span className="px-2 py-0.5 rounded border border-accent/50 text-accent bg-accent/5 shadow-[0_0_10px_rgba(74,222,128,0.1)]">{character.rank}-RANK</span>
          </div>
          <p className="text-[10px] text-text-secondary font-lore italic mt-4 text-center leading-relaxed">
            Current Arc: <br/>
            <span className="text-text-primary opacity-80 not-italic">"{character.arc}"</span>
          </p>
        </div>
      </div>

      <EnergyBars />
    </div>
  );
}
