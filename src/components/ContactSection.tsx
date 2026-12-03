import { MessageCircle } from 'lucide-react';
import { IDENTITY, WHATSAPP_CONFIG } from '../lib/portfolioData';
import { buildWhatsAppUrl } from '../lib/portfolioUtils';
import { Reveal } from './Reveal';
import { WhatsAppCta } from './WhatsAppCta';

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative px-5 sm:px-8 md:px-10 py-24 sm:py-32 md:py-36 bg-[#050505] border-t border-white/10 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 55% at 50% 60%, rgba(147, 51, 234, 0.16) 0%, rgba(5, 5, 5, 0) 75%)',
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center text-center gap-8 sm:gap-10">
        <Reveal>
          <p className="text-xs sm:text-sm uppercase tracking-[0.22em] text-zinc-400 mb-3">
            Direct WhatsApp Consultation · {IDENTITY.studio}
          </p>
          <h2
            id="contact-heading"
            className="hero-heading font-black uppercase leading-[0.95] tracking-tight text-balance"
            style={{ fontSize: 'clamp(2.6rem, 9vw, 120px)' }}
          >
            {IDENTITY.contactHeading}
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <p
            className="font-light text-zinc-300 max-w-2xl leading-relaxed"
            style={{ fontSize: 'clamp(1rem, 1.8vw, 1.35rem)' }}
          >
            {IDENTITY.contactDescription}
          </p>
        </Reveal>

        <Reveal delay={0.2}>
          <div className="flex flex-col items-center gap-4">
            <WhatsAppCta
              label={IDENTITY.contactCta}
              showIcon
              className="px-9 py-4 sm:px-12 sm:py-4.5 text-sm sm:text-base"
            />

            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs sm:text-sm uppercase tracking-[0.14em] text-zinc-400 hover:text-white no-underline transition-colors py-1"
            >
              <MessageCircle className="w-4 h-4 text-purple-400" aria-hidden="true" />
              <span className="tabular-nums">{WHATSAPP_CONFIG.phoneDisplay}</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
