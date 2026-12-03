import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IDENTITY } from '../lib/portfolioData';

interface LoadingOverlayProps {
  reducedMotion: boolean;
}

export function LoadingOverlay({ reducedMotion }: LoadingOverlayProps) {
  const [visible, setVisible] = useState<boolean>(() => {
    if (reducedMotion || typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    return true;
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), 620);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-testid="loading-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 bg-[#050505] flex flex-col items-center justify-center px-6 pointer-events-none"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-3 text-center"
          >
            <span className="hero-heading font-black uppercase text-6xl sm:text-7xl tracking-tight leading-none">
              {IDENTITY.name}
            </span>
            <span className="text-xs uppercase tracking-[0.26em] text-zinc-400">
              {IDENTITY.studio}
            </span>
            <div className="w-40 h-[2px] bg-white/10 rounded-full overflow-hidden mt-2">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gradient-to-r from-purple-700 via-fuchsia-500 to-white"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
