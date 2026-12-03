import { useEffect } from 'react';
import { ArrowUpRight, ExternalLink, X } from 'lucide-react';
import type { PortfolioProject } from '../lib/portfolioData';
import { buildWhatsAppUrl } from '../lib/portfolioUtils';
import { SmartImage } from './SmartImage';
import { WhatsAppCta } from './WhatsAppCta';

interface ProjectModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#08080a] border-2 border-[#D7E2EA]/80 rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 text-zinc-100"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm uppercase tracking-[0.14em] text-zinc-400 mb-1.5">
              <span className="tabular-nums">{project.num}</span>
              <span aria-hidden="true">·</span>
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.clientType}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{project.year}</span>
            </div>
            <h2
              id="project-modal-title"
              className="hero-heading font-black uppercase text-2xl sm:text-4xl leading-tight"
            >
              {project.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project preview"
            className="w-11 h-11 rounded-full border border-white/25 flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="rounded-2xl overflow-hidden bg-[#101015] border border-white/10 mb-6">
          {project.previewVideoUrl ? (
            <video
              src={project.previewVideoUrl}
              poster={project.previewImage}
              controls
              playsInline
              className="w-full aspect-[16/9] object-cover block"
            />
          ) : (
            <SmartImage
              src={project.previewImage}
              alt={`${project.name} full preview`}
              fallbackLabel={`${project.name} · ${project.category}`}
              loading="eager"
              className="w-full aspect-[16/9] object-cover block"
            />
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-5 border-t border-white/15">
          <div className="space-y-2.5 max-w-xl">
            <p className="text-sm sm:text-base font-light text-zinc-200 leading-relaxed">
              {project.summary}
            </p>
            <p className="text-xs uppercase tracking-[0.14em] text-zinc-400">
              {project.deliverables.join(' · ')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-xs sm:text-sm font-medium uppercase tracking-[0.09em] text-white no-underline hover:bg-white/10 transition-colors"
              >
                <span>Open Live Site</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            )}

            <WhatsAppCta
              label="Enquire on WhatsApp"
              message={project.whatsappPrompt}
              showIcon
            />
          </div>
        </div>

        <p className="mt-5 pt-4 border-t border-white/10 text-xs text-zinc-500 flex items-center justify-between gap-3">
          <span>
            Want a similar {project.category.toLowerCase()} showcase for your brand?
          </span>
          <a
            href={buildWhatsAppUrl(project.whatsappPrompt)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-purple-400 hover:text-purple-300 no-underline whitespace-nowrap shrink-0"
          >
            <span>Chat directly</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </p>
      </div>
    </div>
  );
}
