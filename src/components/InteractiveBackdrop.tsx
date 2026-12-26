import { useEffect, useRef } from 'react';

interface InteractiveBackdropProps {
  isDark: boolean;
}

/**
 * Full-viewport reactive background with dual-tone warm/cool spotlights
 * tracking the mouse smoothly across every section of the page.
 */
export function InteractiveBackdrop({ isDark }: InteractiveBackdropProps) {
  const glowRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  useEffect(() => {
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.3;
    let curX = targetX;
    let curY = targetY;
    let trailX = targetX;
    let trailY = targetY;
    let rafId = 0;

    const handleMove = (e: MouseEvent | PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      curX += (targetX - curX) * 0.14;
      curY += (targetY - curY) * 0.14;
      trailX += (targetX - trailX) * 0.06;
      trailY += (targetY - trailY) * 0.06;

      const dark = isDarkRef.current;
      if (glowRef.current) {
        glowRef.current.style.background = `radial-gradient(480px circle at ${curX.toFixed(0)}px ${curY.toFixed(0)}px, ${
          dark ? 'rgba(245, 158, 11, 0.18)' : 'rgba(217, 119, 6, 0.13)'
        }, transparent 70%)`;
      }
      if (trailRef.current) {
        trailRef.current.style.background = `radial-gradient(620px circle at ${trailX.toFixed(0)}px ${trailY.toFixed(0)}px, ${
          dark ? 'rgba(37, 99, 235, 0.15)' : 'rgba(37, 99, 235, 0.09)'
        }, transparent 74%)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('mousemove', handleMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('mousemove', handleMove);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="bg-dot-canvas absolute inset-0 opacity-80" />
      <div ref={trailRef} className="absolute inset-0" />
      <div ref={glowRef} className="absolute inset-0" />
    </div>
  );
}
