import { ArrowUpRight } from 'lucide-react';
import {
  FOOTER_NAV_LINKS,
  IDENTITY,
  SOCIAL_LINKS,
} from '../lib/portfolioData';
import { buildWhatsAppUrl } from '../lib/portfolioUtils';
import { WhatsAppCta } from './WhatsAppCta';

interface FooterProps {
  onNavigate: (href: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const whatsAppHref = buildWhatsAppUrl();

  return (
    <footer
      aria-label="Site footer"
      className="bg-[#050505] px-5 sm:px-8 md:px-10 pt-16 pb-20 sm:pb-14 border-t border-white/15 relative z-20"
    >
      <div className="max-w-6xl mx-auto flex flex-col gap-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex flex-col gap-1.5">
            <a
              href="#hero"
              onClick={(event) => {
                event.preventDefault();
                onNavigate('#hero');
              }}
              className="hero-heading font-black uppercase text-4xl sm:text-5xl tracking-tight leading-none no-underline w-fit"
            >
              {IDENTITY.name}
            </a>
            <p className="text-sm uppercase tracking-[0.14em] text-zinc-400 font-light">
              {IDENTITY.role}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:gap-8">
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-5 sm:gap-7"
            >
              {FOOTER_NAV_LINKS.map((item) =>
                item.external ? (
                  <a
                    key={item.label}
                    href={whatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm uppercase tracking-[0.12em] text-zinc-300 hover:text-white no-underline whitespace-nowrap transition-colors"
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
                    className="text-xs sm:text-sm uppercase tracking-[0.12em] text-zinc-300 hover:text-white no-underline whitespace-nowrap transition-colors"
                  >
                    {item.label}
                  </a>
                ),
              )}
            </nav>

            <WhatsAppCta label="Contact Me" />
          </div>
        </div>

        {/* Editable Social Links & Copyright Row */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-5 text-xs text-zinc-500">
          <p>{IDENTITY.copyright}</p>

          <div
            aria-label="Social media profiles"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 uppercase tracking-[0.12em] text-zinc-400 hover:text-white no-underline transition-colors"
              >
                <span>{social.label}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
