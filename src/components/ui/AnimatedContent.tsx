import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface AnimatedContentProps {
  children: React.ReactNode;
  distance?: number;
  direction?: 'vertical' | 'horizontal';
  reverse?: boolean;
  duration?: number;
  ease?: [number, number, number, number];
  initialOpacity?: number;
  animateOpacity?: boolean;
  scale?: number;
  threshold?: number;
  delay?: number;
  immediate?: boolean;
  className?: string;
  onComplete?: () => void;
}

export const AnimatedContent: React.FC<AnimatedContentProps> = ({
  children,
  distance = 44,
  direction = 'vertical',
  reverse = false,
  duration = 0.65,
  ease = [0.16, 1, 0.3, 1],
  initialOpacity = 0,
  animateOpacity = true,
  scale = 1,
  threshold = 0.08,
  delay = 0,
  immediate = false,
  className = '',
  onComplete,
}) => {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(immediate);

  useEffect(() => {
    if (immediate || prefersReduced) {
      setIsVisible(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(node);
        }
      },
      {
        threshold,
        rootMargin: '0px 0px -4% 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate, prefersReduced, threshold]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const offset = reverse ? -distance : distance;
  const initialState = {
    x: direction === 'horizontal' ? offset : 0,
    y: direction === 'vertical' ? offset : 0,
    scale,
    opacity: animateOpacity ? initialOpacity : 1,
  };

  const targetState = {
    x: 0,
    y: 0,
    scale: 1,
    opacity: 1,
  };

  return (
    <motion.div
      ref={ref}
      initial={initialState}
      animate={isVisible ? targetState : initialState}
      transition={{
        duration,
        delay,
        ease,
      }}
      onAnimationComplete={isVisible ? onComplete : undefined}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
};
