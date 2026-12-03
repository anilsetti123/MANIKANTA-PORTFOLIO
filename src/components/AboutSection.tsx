import { useMemo, useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { IDENTITY } from '../lib/portfolioData';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AboutObjectsCanvas } from './AboutObjectsCanvas';
import { Reveal } from './Reveal';
import { WhatsAppCta } from './WhatsAppCta';

interface ScrollCharProps {
  char: string;
  progress: MotionValue<number>;
  index: number;
  total: number;
}

function ScrollChar({ char, progress, index, total }: ScrollCharProps) {
  const start = index / total;
  const end = (index + 1) / total;
  const opacity = useTransform(progress, [start, end], [0.22, 1]);

  return (
    <motion.span style={{ opacity }} className="inline">
      {char}
    </motion.span>
  );
}

interface ScrollLitParagraphProps {
  text: string;
  reducedMotion: boolean;
}

function ScrollLitParagraph({ text, reducedMotion }: ScrollLitParagraphProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.3'],
  });

  const tokens = useMemo(() => {
    const result: Array<{
      isSpace: boolean;
      chars: Array<{ char: string; index: number }>;
    }> = [];
    let globalIndex = 0;
    const parts = text.split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      const isSpace = /^\s+$/.test(part);
      const chars = Array.from(part).map((char) => ({
        char,
        index: globalIndex++,
      }));
      result.push({ isSpace, chars });
    }
    return { result, total: globalIndex };
  }, [text]);

  if (reducedMotion) {
    return (
      <p
        data-testid="about-paragraph"
        className="font-medium text-center leading-relaxed max-w-[650px] text-zinc-100"
        style={{ fontSize: 'clamp(1.05rem, 2.05vw, 1.45rem)' }}
      >
        {text}
      </p>
    );
  }

  return (
    <p
      ref={containerRef}
      data-testid="about-paragraph"
      className="font-medium text-center leading-relaxed max-w-[650px] text-zinc-100"
      style={{ fontSize: 'clamp(1.05rem, 2.05vw, 1.45rem)' }}
    >
      {tokens.result.map((token, tokenIdx) =>
        token.isSpace ? (
          <span key={`sp-${tokenIdx}`}> </span>
        ) : (
          <span key={`w-${tokenIdx}`} className="inline-block whitespace-nowrap">
            {token.chars.map(({ char, index }) => (
              <ScrollChar
                key={index}
                char={char}
                progress={scrollYProgress}
                index={index}
                total={tokens.total}
              />
            ))}
          </span>
        ),
      )}
    </p>
  );
}

export function AboutSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="min-h-screen relative flex flex-col items-center justify-center px-5 sm:px-8 md:px-10 py-28 sm:py-32 bg-[#050505] overflow-hidden"
    >
      {/* Genuine Three.js Floating 3D Corner Objects */}
      <AboutObjectsCanvas reducedMotion={reducedMotion} />

      <div className="relative z-10 flex flex-col items-center gap-10 sm:gap-12 md:gap-14">
        <Reveal>
          <p className="text-xs sm:text-sm uppercase tracking-[0.22em] text-zinc-400 text-center mb-3">
            {IDENTITY.role}
          </p>
          <h2
            id="about-heading"
            className="hero-heading font-black uppercase leading-none tracking-tight text-center"
            style={{ fontSize: 'clamp(3rem, 11.5vw, 154px)' }}
          >
            {IDENTITY.aboutHeading}
          </h2>
        </Reveal>

        <ScrollLitParagraph
          text={IDENTITY.aboutParagraph}
          reducedMotion={reducedMotion}
        />

        <Reveal delay={0.18}>
          <WhatsAppCta label="Contact Me" showIcon />
        </Reveal>
      </div>
    </section>
  );
}
