import { useRef, useState } from 'react';
import { ArrowUpRight, Eye } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  IDENTITY,
  PORTFOLIO_PROJECTS,
  PROJECT_CATEGORIES,
  type PortfolioProject,
  type ProjectCategory,
} from '../lib/portfolioData';
import {
  buildWhatsAppUrl,
  computeCardTargetScale,
  filterProjectsByCategory,
} from '../lib/portfolioUtils';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Reveal } from './Reveal';
import { SmartImage } from './SmartImage';

interface StackedProjectCardProps {
  project: PortfolioProject;
  index: number;
  total: number;
  isStacked: boolean;
  reducedMotion: boolean;
  onSelect: (project: PortfolioProject) => void;
}

function StackedProjectCard({
  project,
  index,
  total,
  isStacked,
  reducedMotion,
  onSelect,
}: StackedProjectCardProps) {
  const stickyRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stickyRef,
    offset: ['start start', 'end start'],
  });

  const targetScale = computeCardTargetScale(index, total, 0.024);
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);

  const outerRadius = 'clamp(26px, 4vw, 48px)';
  const innerRadius = 'clamp(16px, 2.8vw, 30px)';
  const isLast = index === total - 1;

  const wrapperClass = isStacked
    ? isLast
      ? 'min-h-[76vh] sm:min-h-[84vh] pb-10 relative'
      : 'h-[78vh] sm:h-[86vh] relative'
    : 'mb-10 relative';

  return (
    <div className={wrapperClass}>
      <div
        ref={stickyRef}
        style={
          isStacked
            ? { position: 'sticky', top: `${24 + Math.min(index, 4) * 22}px` }
            : undefined
        }
      >
        <motion.article
          data-testid={`project-card-${project.num}`}
          style={{
            scale: reducedMotion || !isStacked ? 1 : scale,
            borderRadius: outerRadius,
            padding: 'clamp(16px, 2.2vw, 32px)',
            transformOrigin: 'top center',
          }}
          className="group bg-[#08080a] border-2 border-[#D7E2EA]/80 transition-colors duration-300 hover:border-purple-400/90"
        >
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 sm:mb-6">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 min-w-0">
              <span className="font-black text-2xl md:text-4xl hero-heading tabular-nums shrink-0">
                {project.num}
              </span>
              <span className="text-xs sm:text-sm uppercase tracking-[0.14em] text-zinc-400 font-light">
                {project.category}
              </span>
              <span aria-hidden="true" className="text-zinc-600 hidden sm:inline">
                ·
              </span>
              <h3 className="font-semibold uppercase text-lg sm:text-xl md:text-2xl text-white">
                {project.name}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onSelect(project)}
                aria-label={`View ${project.name} project`}
                className="inline-flex items-center gap-2 border-2 border-[#D7E2EA] text-white bg-transparent rounded-full cursor-pointer font-medium uppercase tracking-[0.06em] whitespace-nowrap shrink-0 px-4 sm:px-5 py-2 text-xs sm:text-sm hover:bg-white/10 transition-colors"
              >
                <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>View Project</span>
              </button>

              <a
                href={buildWhatsAppUrl(project.whatsappPrompt)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-purple-700/90 hover:bg-purple-600 text-white no-underline font-medium uppercase tracking-[0.06em] whitespace-nowrap shrink-0 px-4 sm:px-5 py-2 text-xs sm:text-sm transition-colors"
              >
                <span>Enquire</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Large 16:9 Replaceable Media Preview (supports future video URL or image screenshot) */}
          <div
            className="relative overflow-hidden bg-[#101015] border border-white/10"
            style={{ borderRadius: innerRadius }}
          >
            {project.previewVideoUrl ? (
              <video
                src={project.previewVideoUrl}
                poster={project.previewImage}
                muted
                loop
                playsInline
                autoPlay={!reducedMotion}
                className="w-full aspect-[16/9] max-h-[54vh] object-cover block"
              />
            ) : (
              <SmartImage
                src={project.previewImage}
                alt={`${project.name} — ${project.category} preview`}
                fallbackLabel={`${project.name} · ${project.category}`}
                className="w-full aspect-[16/9] max-h-[54vh] object-cover block transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            )}
          </div>

          {/* Clean unboxed editorial metadata footer */}
          <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-zinc-400">
            <p className="font-light text-zinc-300 line-clamp-2 max-w-2xl">
              {project.summary}
            </p>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-zinc-500 whitespace-nowrap shrink-0">
              <span>{project.clientType}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{project.year}</span>
            </div>
          </div>
        </motion.article>
      </div>
    </div>
  );
}

interface ProjectsSectionProps {
  onSelectProject: (project: PortfolioProject) => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const reducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');

  const visibleProjects = filterProjectsByCategory(
    PORTFOLIO_PROJECTS,
    activeCategory,
  );
  const useStickyStack = activeCategory === 'All';

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="-mt-10 sm:-mt-12 md:-mt-14 px-4 sm:px-8 md:px-10 pt-20 sm:pt-24 pb-16 bg-[#050505] rounded-t-[40px] relative z-10"
    >
      <Reveal>
        <p className="text-xs sm:text-sm uppercase tracking-[0.22em] text-zinc-400 text-center mb-3">
          {IDENTITY.studio} Showcase
        </p>
        <h2
          id="projects-heading"
          className="hero-heading font-black uppercase text-center leading-none mb-10 sm:mb-12"
          style={{ fontSize: 'clamp(2.75rem, 10.5vw, 144px)' }}
        >
          {IDENTITY.projectsHeading}
        </h2>
      </Reveal>

      {/* Functional Segmented Category Filter Controls */}
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="max-w-6xl mx-auto mb-12 sm:mb-16 flex flex-wrap items-center justify-center gap-2"
      >
        {PROJECT_CATEGORIES.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(category)}
              className={`px-3.5 py-2 rounded-full text-xs font-medium uppercase tracking-[0.08em] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-white text-[#050505]'
                  : 'bg-[#121216] text-zinc-300 border border-white/15 hover:border-purple-400/60 hover:text-white'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="max-w-6xl mx-auto">
        {visibleProjects.map((project, index) => (
          <StackedProjectCard
            key={project.id}
            project={project}
            index={index}
            total={visibleProjects.length}
            isStacked={useStickyStack}
            reducedMotion={reducedMotion}
            onSelect={onSelectProject}
          />
        ))}
      </div>
    </section>
  );
}
