import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGameStore } from '../../store/gameStore';
import { Plus, Briefcase, BookOpen, Code, Music, Scissors, Sparkles, Languages, Terminal, Palette, Globe, Trophy, Trash2 } from 'lucide-react';
import { AddProjectModal } from './AddProjectModal';

const ICONS: Record<string, any> = {
  Briefcase, BookOpen, Code, Music, Scissors, Sparkles, Languages, Terminal, Palette, Globe, Trophy
};

gsap.registerPlugin(ScrollTrigger);

export function ProjectQuestGrid() {
  const projects = useGameStore(state => state.projects);
  const deleteProject = useGameStore(state => state.deleteProject);
  const setActiveProject = useGameStore(state => state.setActiveProject);
  const gridRef = useRef<HTMLDivElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.project-card',
        { opacity: 0, y: 40 },
        {
          opacity: 1, 
          y: 0, 
          duration: 0.8, 
          stagger: 0.1, 
          ease: 'power3.out',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 80%',
          }
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="w-full">
      <div className="mb-8 text-center space-y-2">
        <h2 className="text-3xl font-display text-text-primary tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-accent to-accent-dim">CHOOSE YOUR PURSUITS</h2>
        <div className="h-px w-64 mx-auto bg-gradient-to-r from-transparent via-accent to-transparent opacity-50"></div>
      </div>

      <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {projects.map(project => {
          const Icon = ICONS[project.icon || ''] || Sparkles;
          return (
            <div 
              key={project.id} 
              onClick={() => setActiveProject(project.id)}
              className="project-card glow-card group cursor-pointer overflow-hidden flex flex-col h-72"
            >
              <div className="h-32 w-full relative overflow-hidden">
                <div className="absolute inset-0 bg-background-primary/40 group-hover:bg-transparent transition-colors z-10 duration-500"></div>
                <img 
                  src={project.coverImage} 
                  alt={project.title} 
                  className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                />
                <div className="absolute top-2 right-2 z-20">
                  <span className="text-[10px] font-hud px-2 py-1 bg-background-primary/80 backdrop-blur border border-accent/50 text-accent rounded uppercase tracking-widest shadow-[0_0_10px_var(--accent-glow)]">
                    {project.category}
                  </span>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm('Are you sure you want to delete this pursuit?')) {
                      deleteProject(project.id);
                    }
                  }}
                  className="absolute top-2 left-2 z-20 p-1.5 bg-red-500/20 hover:bg-red-500/40 text-red-400 border border-red-500/50 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-sm"
                  title="Delete Pursuit"
                >
                  <Trash2 size={12} />
                </button>
                <div className="absolute bottom-2 left-2 z-20 bg-background-primary/60 backdrop-blur-md p-1.5 rounded-lg border border-border-base group-hover:border-accent transition-colors">
                  <Icon size={16} className="text-accent" />
                </div>
              </div>
              
              <div className="p-4 flex-1 flex flex-col justify-between bg-gradient-to-t from-background-secondary to-transparent z-20">
                <div>
                  <h3 className="font-display text-lg text-text-primary mb-1 group-hover:text-accent transition-colors clip-text">{project.title}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-hud text-text-muted border border-border-base px-1.5 py-0.5 rounded tracking-widest">
                      + {project.subStat}
                    </span>
                    {project.statArea && (
                      <span className="text-[10px] font-hud text-accent/70 tracking-widest uppercase">
                        [{project.statArea}]
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="space-y-2 mt-4">
                  <div className="flex justify-between text-[10px] font-hud text-text-secondary tracking-widest">
                    <span>PROGRESS</span>
                    <span>{Math.round(project.progress || 0)}%</span>
                  </div>
                  <div className="h-1 w-full bg-background-primary overflow-hidden">
                    <div 
                      className="h-full bg-accent shadow-[0_0_10px_var(--accent-glow)] transition-all duration-1000 ease-out"
                      style={{ width: `${Math.round(project.progress || 0)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Notion-style Add Project Card */}
        <div 
          onClick={() => setIsModalOpen(true)}
          className="project-card flex flex-col items-center justify-center h-72 rounded-xl border-2 border-dashed border-border-base hover:border-accent/50 hover:bg-accent/5 group cursor-pointer transition-all duration-300"
        >
          <div className="flex flex-col items-center space-y-3 grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-500">
            <div className="p-4 rounded-full bg-background-elevated border border-border-base group-hover:border-accent/30 group-hover:shadow-[0_0_15px_var(--accent-glow)] transition-all">
              <Plus size={32} className="text-text-muted group-hover:text-accent transition-colors" />
            </div>
            <span className="font-display text-sm text-text-muted group-hover:text-text-primary tracking-widest uppercase transition-colors">
              Assign New Pursuit
            </span>
          </div>
        </div>
      </div>

      <AddProjectModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
