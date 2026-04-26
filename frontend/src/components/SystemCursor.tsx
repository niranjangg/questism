import { useEffect, useRef, useCallback } from 'react';

/**
 * SystemCursor — A custom HUD-style cursor with a glowing crosshair
 * and a trailing particle wake effect, themed to the accent color.
 */
export function SystemCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -100, y: -100 });
  const ring = useRef({ x: -100, y: -100 });
  const isHovering = useRef(false);
  const isClicking = useRef(false);
  const particles = useRef<{ x: number; y: number; vx: number; vy: number; life: number; maxLife: number }[]>([]);
  const rafId = useRef<number>(0);

  // Read accent color from CSS custom properties
  const getAccentColor = useCallback(() => {
    const style = getComputedStyle(document.documentElement);
    return style.getPropertyValue('--accent').trim() || '#4ade80';
  }, []);

  useEffect(() => {
    const cursor = cursorRef.current;
    const ringEl = ringRef.current;
    const canvas = canvasRef.current;
    if (!cursor || !ringEl || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Size the canvas to the viewport
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;

      // Spawn trail particles (throttled by random chance for performance)
      if (Math.random() > 0.5) {
        particles.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 1.2,
          vy: (Math.random() - 0.5) * 1.2,
          life: 1,
          maxLife: 0.6 + Math.random() * 0.4,
        });
      }
    };

    const onDown = () => { isClicking.current = true; };
    const onUp = () => { isClicking.current = false; };

    const onHoverStart = () => { isHovering.current = true; };
    const onHoverEnd = () => { isHovering.current = false; };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('a, button, input, textarea, select, [role="button"], label, .cursor-pointer, [data-clickable]')) {
        onHoverStart();
      } else {
        onHoverEnd();
      }
    };

    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('mouseup', onUp);

    // Animation loop
    const animate = () => {
      const accent = getAccentColor();

      // Faster follow for the ring (lerp) — increased from 0.15 to 0.4 for precision
      ring.current.x += (mouse.current.x - ring.current.x) * 0.4;
      ring.current.y += (mouse.current.y - ring.current.y) * 0.4;

      // Position the crosshair dot (instant)
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${mouse.current.x}px, ${mouse.current.y}px)`;
        // Visual feedback
        cursorRef.current.style.backgroundColor = accent;
        cursorRef.current.style.boxShadow = isHovering.current
          ? `0 0 15px ${accent}, 0 0 30px ${accent}66`
          : `0 0 6px ${accent}88`;
      }
      
      // Position the ring (smooth follow)
      if (ringRef.current) {
        const ringScale = isClicking.current ? 0.7 : isHovering.current ? 1.4 : 1;
        const ringOpacity = isHovering.current ? 1 : 0.4;
        ringRef.current.style.transform = `translate(${ring.current.x}px, ${ring.current.y}px) scale(${ringScale})`;
        ringRef.current.style.opacity = String(ringOpacity);
        ringRef.current.style.borderColor = accent;
        // Crosshair effect on hover
        ringRef.current.style.borderStyle = isHovering.current ? 'dashed' : 'solid';
      }

      // Draw particle trails on canvas
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = particles.current.length - 1; i >= 0; i--) {
          const p = particles.current[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.025;

          if (p.life <= 0) {
            particles.current.splice(i, 1);
            continue;
          }

          const alpha = (p.life / p.maxLife) * 0.3;
          const size = p.life * 2;

          ctx.beginPath();
          ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
          ctx.fillStyle = accent + Math.round(alpha * 255).toString(16).padStart(2, '0');
          ctx.fill();
        }
      }

      rafId.current = requestAnimationFrame(animate);
    };

    rafId.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId.current);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('mouseup', onUp);
      window.removeEventListener('resize', resize);
    };
  }, [getAccentColor]);

  return (
    <>
      {/* Particle trail canvas — sits behind everything */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0"
        style={{ zIndex: 9997, pointerEvents: 'none' }}
      />

      {/* Outer ring — smooth follow */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0"
        style={{
          zIndex: 9998,
          pointerEvents: 'none',
          width: 32,
          height: 32,
          marginLeft: -16,
          marginTop: -16,
          borderRadius: '50%',
          border: '1.5px solid var(--accent)',
          transition: 'opacity 0.2s, border-color 0.3s, border-style 0.2s',
          willChange: 'transform',
        }}
      />

      {/* Inner crosshair dot — instant position */}
      <div
        ref={cursorRef}
        className="fixed top-0 left-0"
        style={{
          zIndex: 9999,
          pointerEvents: 'none',
          width: 4,
          height: 4,
          marginLeft: -2,
          marginTop: -2,
          borderRadius: '50%',
          backgroundColor: 'var(--accent)',
          willChange: 'transform',
        }}
      />
    </>
  );
}
