import { ArrowDown } from 'lucide-react';
import { motion } from 'motion/react';
import { IDENTITY } from '../lib/portfolioData';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { HeroSceneCanvas } from './HeroSceneCanvas';
import { Navbar } from './Navbar';
import { WhatsAppCta } from './WhatsAppCta';

interface HeroSectionProps {
  onNavigate: (href: string) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const reducedMotion = useReducedMotion();

  const entrance = (delay: number, y: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: {
            delay,
            duration: 0.72,
            ease: [0.25, 0.1, 0.25, 1] as const,
          },
        };

  return (
    <section
      id="hero"
      aria-label="Mani 3D Hero"
      className="h-screen min-h-[640px] flex flex-col relative overflow-hidden bg-[#050505]"
    >
      {/* Subtle radial obsidian-violet ambient vignette behind the 3D stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 56% 52% at 50% 58%, rgba(126, 34, 206, 0.18) 0%, rgba(5, 5, 5, 0) 72%)',
        }}
      />

      <Navbar onNavigate={onNavigate} />

      {/* Giant Metallic Typography Layer Behind the 3D Character */}
      <div className="relative z-10 overflow-hidden px-3 sm:px-4 pointer-events-none select-none">
        <motion.h1
          {...entrance(0.15, 36)}
          className="hero-heading font-black uppercase leading-none whitespace-nowrap w-full text-center text-[13.6vw] sm:text-[14.2vw] md:text-[15vw] lg:text-[15.4vw] mt-4 sm:mt-3 md:-mt-2 tracking-[-0.03em]"
        >
          {IDENTITY.heroHeadline}
        </motion.h1>
      </div>

      {/* Centered Genuine Three.js 3D Character + Floating Studio Elements */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[118px] sm:bottom-0 top-[88px] sm:top-[76px] z-20 flex items-end justify-center">
        <div className="w-full h-full max-w-[980px]">
          <HeroSceneCanvas reducedMotion={reducedMotion} />
        </div>
      </div>

      {/* Bottom Corner Editorial Intro & Dual Interactive CTAs */}
      <div className="relative z-30 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-5 pb-6 sm:pb-8 md:pb-10 px-5 sm:px-6 md:px-10 mt-auto">
        <motion.div
          {...entrance(0.32, 20)}
          className="max-w-[260px] sm:max-w-[290px] md:max-w-[330px]"
        >
          <p
            className="text-zinc-200 font-light uppercase tracking-[0.06em] leading-[1.4]"
            style={{ fontSize: 'clamp(0.76rem, 1.15vw, 1.05rem)' }}
          >
            {IDENTITY.heroSubheadline}
          </p>
        </motion.div>

        <motion.div
          {...entrance(0.46, 20)}
          className="flex flex-wrap items-center gap-3 sm:gap-4"
        >
          <button
            type="button"
            onClick={() => onNavigate('#projects')}
            className="ghost-pill-btn inline-flex items-center justify-center gap-2 rounded-full cursor-pointer font-medium uppercase tracking-[0.09em] whitespace-nowrap shrink-0 px-5 py-3 sm:px-7 sm:py-3.5 text-xs sm:text-sm"
          >
            <span>Explore My Work</span>
            <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>

          <WhatsAppCta label="Contact Me" />
        </motion.div>
      </div>
    </section>
  );
}
