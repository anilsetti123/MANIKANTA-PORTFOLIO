import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/portfolioUtils';

export function FloatingWhatsApp() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const heroThreshold = window.innerHeight * 0.55;
      const nearFooter =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 160;
      setVisible(window.scrollY > heroThreshold && !nearFooter);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  return (
    <a
      href={buildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Mani on WhatsApp"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      data-testid="floating-whatsapp-btn"
      className={`purple-cta-btn fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full px-4 py-3 sm:px-5 sm:py-3.5 text-xs sm:text-sm font-medium uppercase tracking-[0.1em] text-white no-underline transition-all duration-300 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
}
