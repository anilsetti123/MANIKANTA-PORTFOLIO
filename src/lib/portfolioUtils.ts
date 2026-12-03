import {
  WHATSAPP_CONFIG,
  type PortfolioProject,
  type ProjectCategory,
} from './portfolioData';

export interface Bounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function buildWhatsAppUrl(customMessage?: string): string {
  const message = (customMessage ?? WHATSAPP_CONFIG.defaultMessage).trim();
  const encoded = encodeURIComponent(message || WHATSAPP_CONFIG.defaultMessage);
  return `${WHATSAPP_CONFIG.baseUrl}?text=${encoded}`;
}

export function filterProjectsByCategory(
  projects: readonly PortfolioProject[],
  category: ProjectCategory,
): PortfolioProject[] {
  if (category === 'All') {
    return [...projects];
  }
  return projects.filter((project) => project.category === category);
}

export function computePointerTarget(
  clientX: number,
  clientY: number,
  rect: Bounds,
): { x: number; y: number } {
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: 0, y: 0 };
  }
  const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
  const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
  return {
    x: clamp(nx, -1, 1),
    y: clamp(ny, -1, 1),
  };
}

export function computeCharOpacity(
  progress: number,
  index: number,
  total: number,
  minOpacity = 0.22,
  maxOpacity = 1,
): number {
  if (total <= 0) return maxOpacity;
  const start = index / total;
  const end = (index + 1) / total;
  const normalized = clamp((progress - start) / (end - start), 0, 1);
  return minOpacity + normalized * (maxOpacity - minOpacity);
}

export function computeCardTargetScale(
  index: number,
  total: number,
  scaleStep = 0.028,
): number {
  return 1 - (total - 1 - index) * scaleStep;
}

export function computeCardScale(
  progress: number,
  index: number,
  total: number,
  scaleStep = 0.028,
): number {
  const p = clamp(progress, 0, 1);
  const target = computeCardTargetScale(index, total, scaleStep);
  return 1 + (target - 1) * p;
}
