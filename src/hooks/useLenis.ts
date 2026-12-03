import { useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export function useLenis(disabled: boolean) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (disabled || typeof window === 'undefined') {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    lenisRef.current = lenis;
    window.__lenis = lenis;

    let rafId = 0;
    let active = !document.hidden;

    const tick = (time: number) => {
      if (!active) return;
      lenis.raf(time);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      active = true;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      active = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    if (active) {
      startLoop();
    }

    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stopLoop();
      lenis.destroy();
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
      lenisRef.current = null;
    };
  }, [disabled]);

  const scrollToTarget = useCallback(
    (target: string | HTMLElement) => {
      const element =
        typeof target === 'string' ? document.querySelector(target) : target;
      if (!element) return;

      if (lenisRef.current && !disabled) {
        lenisRef.current.scrollTo(element as HTMLElement, { offset: 0 });
      } else {
        element.scrollIntoView({ behavior: disabled ? 'auto' : 'smooth' });
      }
    },
    [disabled],
  );

  return { scrollToTarget };
}
