import { useRef, type ComponentPropsWithoutRef } from 'react';
import { useSpotlight, useTilt } from '../../hooks/useInteractions';
import { useRipple } from '../../hooks/useRipple';

type SpotlightCardProps = ComponentPropsWithoutRef<'div'>;

export function SpotlightCard({ children, className, ...rest }: SpotlightCardProps): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  useSpotlight(ref);
  useTilt(ref);
  useRipple(ref);
  return (
    <div ref={ref} className={`spotlight-card ripple-host overflow-hidden ${className ?? ''}`} {...rest}>
      {children}
    </div>
  );
}