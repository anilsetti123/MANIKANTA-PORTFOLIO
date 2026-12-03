import { ArrowUpRight } from 'lucide-react';
import { IDENTITY, SERVICES } from '../lib/portfolioData';
import { buildWhatsAppUrl } from '../lib/portfolioUtils';
import { Reveal } from './Reveal';

function ServiceVisualAccent({ num }: { num: string }) {
  switch (num) {
    case '01':
      return (
        <svg
          viewBox="0 0 64 64"
          className="w-11 h-11 text-[#050505] transition-transform duration-300 group-hover:scale-110 group-hover:text-purple-700"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="6"
            y="10"
            width="52"
            height="36"
            rx="6"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path d="M6 20H58" stroke="currentColor" strokeWidth="2.5" />
          <path d="M24 54H40" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32 46V54" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      );
    case '02':
      return (
        <svg
          viewBox="0 0 64 64"
          className="w-11 h-11 text-[#050505] transition-transform duration-300 group-hover:scale-110 group-hover:text-purple-700"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="2.5" />
          <path
            d="M27 22L43 32L27 42V22Z"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case '03':
      return (
        <svg
          viewBox="0 0 64 64"
          className="w-11 h-11 text-[#050505] transition-transform duration-300 group-hover:scale-110 group-hover:text-purple-700"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="16"
            y="6"
            width="32"
            height="52"
            rx="8"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path
            d="M26 24L39 32L26 40V24Z"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M27 13H37" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case '04':
      return (
        <svg
          viewBox="0 0 64 64"
          className="w-11 h-11 text-[#050505] transition-transform duration-300 group-hover:scale-110 group-hover:text-purple-700"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="28" cy="28" r="18" stroke="currentColor" strokeWidth="2.5" />
          <path
            d="M41 41L56 56"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M20 32L26 25L31 29L37 21"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg
          viewBox="0 0 64 64"
          className="w-11 h-11 text-[#050505] transition-transform duration-300 group-hover:scale-110 group-hover:text-purple-700"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="24" cy="34" r="14" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="40" cy="34" r="14" stroke="currentColor" strokeWidth="2.5" />
          <path
            d="M32 10L36 17L32 22L28 17L32 10Z"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function ServicesSection() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32 bg-[#FFFFFF] rounded-t-[40px] text-[#050505]"
    >
      <Reveal>
        <p className="text-xs sm:text-sm uppercase tracking-[0.22em] text-zinc-500 text-center mb-3">
          {IDENTITY.studio} Services
        </p>
        <h2
          id="services-heading"
          className="font-black uppercase text-center mb-14 sm:mb-20 md:mb-24 text-[#050505] leading-none"
          style={{ fontSize: 'clamp(3rem, 11.5vw, 152px)' }}
        >
          {IDENTITY.servicesHeading}
        </h2>
      </Reveal>

      <div className="max-w-6xl mx-auto">
        {SERVICES.map((service, index) => (
          <Reveal key={service.num} delay={index * 0.08}>
            <article className="group border-t border-black/15 py-8 sm:py-10 md:py-12 px-3 sm:px-6 rounded-2xl transition-all duration-300 hover:bg-zinc-50 hover:translate-x-1">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-10">
                <div className="flex items-start gap-5 sm:gap-7 md:gap-10 min-w-0">
                  <span
                    className="font-black leading-none shrink-0 tabular-nums text-[#050505] transition-colors duration-300 group-hover:text-purple-700"
                    style={{ fontSize: 'clamp(2.6rem, 8.5vw, 112px)', lineHeight: 1 }}
                  >
                    {service.num}
                  </span>

                  <div className="flex flex-col gap-2 pt-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <h3
                        className="font-semibold uppercase text-[#050505] leading-tight"
                        style={{ fontSize: 'clamp(1.1rem, 2.2vw, 2rem)' }}
                      >
                        {service.title}
                      </h3>
                    </div>

                    <p
                      className="font-light leading-relaxed max-w-2xl text-zinc-600"
                      style={{ fontSize: 'clamp(0.9rem, 1.45vw, 1.18rem)' }}
                    >
                      {service.description}
                    </p>

                    <p className="text-xs sm:text-sm uppercase tracking-[0.12em] text-zinc-400 pt-1">
                      {service.highlight}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-5 pl-[4.2rem] sm:pl-[5.5rem] lg:pl-0 shrink-0">
                  <div className="hidden sm:flex w-16 h-16 rounded-2xl border border-black/10 bg-white items-center justify-center shrink-0">
                    <ServiceVisualAccent num={service.num} />
                  </div>

                  <a
                    href={buildWhatsAppUrl(service.whatsappPrompt)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#050505] bg-transparent px-5 py-2.5 text-xs sm:text-sm font-medium uppercase tracking-[0.09em] text-[#050505] no-underline whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#050505] hover:text-white group-hover:border-purple-700 group-hover:bg-purple-700 group-hover:text-white"
                  >
                    <span>Contact for Service</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          </Reveal>
        ))}

        <div className="border-t border-black/15" />
      </div>
    </section>
  );
}
