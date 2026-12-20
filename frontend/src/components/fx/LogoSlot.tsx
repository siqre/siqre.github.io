import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { BrandMark } from './BrandMark';

const Logo3D = lazy(() => import('./Logo3D'));

interface BoundaryProps { fallback: ReactNode; children: ReactNode; }
interface BoundaryState { hasError: boolean; }

class Logo3DBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };
  static getDerivedStateFromError(): BoundaryState { return { hasError: true }; }
  componentDidCatch(error: unknown): void { console.warn('[LogoSlot] 3D fallback:', error); }
  render(): ReactNode { return this.state.hasError ? this.props.fallback : this.props.children; }
}

interface LogoSlotProps { animated?: boolean; className?: string; }

export function LogoSlot({ animated = false, className }: LogoSlotProps): JSX.Element {
  const [isReady, setIsReady] = useState(false);
  const [canRender3D, setCanRender3D] = useState(false);

  useEffect(() => {
    let hasWebGL = false;
    try {
      const canvas = document.createElement('canvas');
      hasWebGL = Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch { /* noop */ }
    const isDesktop = window.innerWidth > 768;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCanRender3D(hasWebGL && isDesktop && !prefersReducedMotion);
    const timer = setTimeout(() => setIsReady(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const fallback = <BrandMark animated={animated} className={className} />;

  if (!isReady || !canRender3D) {
    return <div className={`relative aspect-square w-full ${className ?? ''}`}>{fallback}</div>;
  }

  return (
    <div className={`relative aspect-square w-full ${className ?? ''}`}>
      <Logo3DBoundary fallback={fallback}>
        <Suspense fallback={fallback}>
          <Logo3D className={className} />
        </Suspense>
      </Logo3DBoundary>
    </div>
  );
}