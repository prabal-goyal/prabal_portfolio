import { useEffect, useRef, useState, type ReactNode } from 'react';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(prefersReducedMotion);

  useEffect(() => {
    const element = ref.current;
    if (!element || visible) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  const easing = 'cubic-bezier(0.16,1,0.3,1)';
  return (
    <div
      ref={ref}
      // Delay and visibility are per-instance runtime values, so they can't be static utility classes.
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
        transition: `opacity 0.6s ${easing} ${delay}ms, transform 0.6s ${easing} ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}
