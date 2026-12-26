import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type CursorMode = 'default' | 'heading' | 'text' | 'interactive' | 'hidden';

const MODE_STYLES: Record<CursorMode, { size: number; color: string }> = {
  default: { size: 28, color: '#ffffff' },
  text: { size: 68, color: '#f8fafc' },
  heading: { size: 112, color: '#fbbf24' },
  interactive: { size: 54, color: '#22d3ee' },
  hidden: { size: 0, color: '#ffffff' },
};

/**
 * Custom contrast-inverting pointer mounted directly on document.body via a portal
 * so no parent stacking context can isolate mix-blend-mode: difference.
 * Uses direct GPU-composited translate3d() inside requestAnimationFrame for rock-solid
 * 60/120fps tracking across iframes, light mode, and dark mode.
 */
export function InteractiveCursor() {
  const [mounted, setMounted] = useState(false);
  const lensRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Skip only on pure touch-only devices (allow desktops, laptops, trackpads, and iframes)
    const isTouchOnly =
      window.matchMedia('(hover: none) and (pointer: coarse)').matches &&
      !window.matchMedia('(any-pointer: fine)').matches;
    if (isTouchOnly) return;

    setMounted(true);
    document.documentElement.classList.add('has-custom-cursor');

    let targetX = -200;
    let targetY = -200;
    let curX = -200;
    let curY = -200;
    let curSize = 28;
    let targetSize = 28;
    let isVisible = false;
    let isPressed = false;
    let currentMode: CursorMode = 'default';
    let rafId = 0;

    const resolveMode = (target: EventTarget | null): CursorMode => {
      if (!(target instanceof Element)) return 'default';
      if (target.closest('canvas, input, textarea, select')) return 'hidden';
      if (target.closest('h1, h2, h3, h4, .font-display')) return 'heading';
      if (target.closest('a, button, [role="tab"], [role="button"], label')) return 'interactive';
      if (target.closest('p, li, dt, dd, span, strong, blockquote')) return 'text';
      return 'default';
    };

    const applyMode = (nextMode: CursorMode) => {
      if (nextMode === currentMode) return;
      currentMode = nextMode;
      const spec = MODE_STYLES[nextMode];
      targetSize = spec.size;
      const lens = lensRef.current;
      if (lens) {
        lens.style.backgroundColor = spec.color;
      }
    };

    const handleMove = (e: MouseEvent | PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isVisible) {
        curX = targetX;
        curY = targetY;
        isVisible = true;
      }
      applyMode(resolveMode(e.target));
    };

    const handleDown = () => {
      isPressed = true;
    };

    const handleUp = () => {
      isPressed = false;
    };

    const handleLeave = () => {
      isVisible = false;
    };

    const animate = () => {
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      const pressScale = isPressed ? 0.8 : 1;
      const effectiveTargetSize = isVisible ? targetSize * pressScale : 0;
      curSize += (effectiveTargetSize - curSize) * 0.2;

      const lens = lensRef.current;
      if (lens) {
        const half = curSize / 2;
        lens.style.width = `${curSize.toFixed(1)}px`;
        lens.style.height = `${curSize.toFixed(1)}px`;
        lens.style.transform = `translate3d(${(curX - half).toFixed(1)}px, ${(curY - half).toFixed(1)}px, 0)`;
        lens.style.opacity = isVisible && currentMode !== 'hidden' ? '1' : '0';
      }

      const dot = dotRef.current;
      if (dot) {
        const showDot = isVisible && currentMode !== 'hidden' && currentMode !== 'heading';
        dot.style.transform = `translate3d(${(targetX - 4).toFixed(1)}px, ${(targetY - 4).toFixed(1)}px, 0) scale(${showDot ? 1 : 0})`;
        dot.style.opacity = showDot ? '1' : '0';
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  if (!mounted || typeof document === 'undefined') return null;

  return createPortal(
    <>
      <div
        ref={lensRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 28,
          height: 28,
          borderRadius: '9999px',
          backgroundColor: '#ffffff',
          mixBlendMode: 'difference',
          pointerEvents: 'none',
          zIndex: 2147483646,
          opacity: 0,
          transform: 'translate3d(-200px, -200px, 0)',
          transition: 'background-color 200ms ease, opacity 160ms ease',
          willChange: 'transform, width, height',
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 8,
          height: 8,
          borderRadius: '9999px',
          backgroundColor: '#f59e0b',
          mixBlendMode: 'difference',
          pointerEvents: 'none',
          zIndex: 2147483647,
          opacity: 0,
          transform: 'translate3d(-200px, -200px, 0)',
          transition: 'opacity 140ms ease',
          willChange: 'transform',
        }}
      />
    </>,
    document.body,
  );
}
