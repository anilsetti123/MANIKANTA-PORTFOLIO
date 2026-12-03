import { ArrowUpRight } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/portfolioUtils';

interface WhatsAppCtaProps {
  label?: string;
  message?: string;
  className?: string;
  showIcon?: boolean;
}

export function WhatsAppCta({
  label = 'Contact Me',
  message,
  className = '',
  showIcon = false,
}: WhatsAppCtaProps) {
  return (
    <a
      href={buildWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={`purple-cta-btn inline-flex items-center justify-center gap-2 rounded-full border-none text-white font-medium uppercase tracking-[0.1em] no-underline whitespace-nowrap shrink-0 px-7 py-3 sm:px-9 sm:py-3.5 text-xs sm:text-sm ${className}`}
    >
      <span>{label}</span>
      {showIcon && <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />}
    </a>
  );
}
