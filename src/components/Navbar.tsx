import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { motion } from 'motion/react';
import { HEADER_NAV_LINKS, IDENTITY } from '../lib/portfolioData';
import { buildWhatsAppUrl } from '../lib/portfolioUtils';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface NavbarProps {
  onNavigate: (href: string) => void;
}

export function Navbar({ onNavigate }: NavbarProps) {
  const reducedMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const whatsAppHref = buildWhatsAppUrl();

  const headerInner = (
    <div className="flex items-center justify-between gap-8 px-5 sm:px-6 md:px-10 pt-5 md:pt-7 relative z-30">
      {/* Zone 1: Clean single-element wordmark */}
      <a
        href="#hero"
        onClick={(event) => {
          event.preventDefault();
          setMenuOpen(false);
          onNavigate('#hero');
        }}
        className="font-black uppercase tracking-[0.08em] text-lg sm:text-xl md:text-2xl text-white no-underline whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
      >
        {IDENTITY.name}
      </a>

      {/* Zone 2: Desktop single-line nav links */}
      <nav
        aria-label="Primary navigation"
        className="hidden md:flex items-center gap-8 lg:gap-10"
      >
        {HEADER_NAV_LINKS.map((item) =>
          item.external ? (
            <a
              key={item.label}
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium uppercase tracking-[0.12em] text-sm lg:text-base text-zinc-200 hover:text-white no-underline whitespace-nowrap shrink-0 py-2 transition-colors"
            >
              {item.label}
            </a>
          ) : (
            <a
              key={item.label}
              href={item.href}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(item.href);
              }}
              className="font-medium uppercase tracking-[0.12em] text-sm lg:text-base text-zinc-200 hover:text-white no-underline whitespace-nowrap shrink-0 py-2 transition-colors"
            >
              {item.label}
            </a>
          ),
        )}
      </nav>

      {/* Zone 3: Desktop primary WhatsApp CTA + Mobile drawer toggle */}
      <div className="flex items-center gap-3 shrink-0">
        <a
          href={whatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 hover:bg-purple-600/30 hover:border-purple-400/70 px-5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white no-underline whitespace-nowrap shrink-0 transition-colors"
        >
          WhatsApp
        </a>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden w-11 h-11 rounded-full border border-white/20 bg-[#121216] text-white flex items-center justify-center cursor-pointer"
        >
          {menuOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <header className="relative z-30">
      {reducedMotion ? (
        headerInner
      ) : (
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.25, 0.1, 0.25, 1] }}
        >
          {headerInner}
        </motion.div>
      )}

      {/* Responsive Mobile Navigation Drawer (solid surface, no backdrop-blur over WebGL) */}
      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="md:hidden absolute inset-x-4 top-20 z-40 rounded-3xl border border-white/15 bg-[#0c0c10] p-5 shadow-2xl flex flex-col gap-2"
        >
          {HEADER_NAV_LINKS.map((item) =>
            item.external ? (
              <a
                key={item.label}
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-medium uppercase tracking-[0.12em] text-white bg-purple-700/30 border border-purple-500/40 no-underline"
              >
                <span>{item.label} (WhatsApp)</span>
              </a>
            ) : (
              <a
                key={item.label}
                href={item.href}
                onClick={(event) => {
                  event.preventDefault();
                  setMenuOpen(false);
                  onNavigate(item.href);
                }}
                className="px-4 py-3.5 rounded-2xl text-sm font-medium uppercase tracking-[0.12em] text-zinc-200 hover:bg-white/5 no-underline"
              >
                {item.label}
              </a>
            ),
          )}
        </nav>
      )}
    </header>
  );
}
