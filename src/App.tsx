import { useCallback, useState } from 'react';
import type { PortfolioProject } from './lib/portfolioData';
import { useLenis } from './hooks/useLenis';
import { useReducedMotion } from './hooks/useReducedMotion';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LoadingOverlay } from './components/LoadingOverlay';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';

export default function App() {
  const reducedMotion = useReducedMotion();
  const { scrollToTarget } = useLenis(reducedMotion);
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);

  const handleNavigate = useCallback(
    (href: string) => {
      scrollToTarget(href);
    },
    [scrollToTarget],
  );

  return (
    <div className="bg-[#050505] text-zinc-100 min-h-screen overflow-x-clip">
      <LoadingOverlay reducedMotion={reducedMotion} />

      <main>
        <HeroSection onNavigate={handleNavigate} />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection onSelectProject={setSelectedProject} />
        <ContactSection />
      </main>

      <Footer onNavigate={handleNavigate} />
      <FloatingWhatsApp />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
