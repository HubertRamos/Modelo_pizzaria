import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';

interface VelocityTextProps {
  children: React.ReactNode;
  baseVelocity: number;
  className?: string;
  damping?: number;
  stiffness?: number;
  numCopies?: number;
  velocityMapping?: { input: [number, number]; output: [number, number] };
}

function wrap(min: number, max: number, v: number): number {
  const range = max - min;
  const mod = (((v - min) % range) + range) % range;
  return mod + min;
}

const VelocityTrack: React.FC<VelocityTextProps> = ({
  children,
  baseVelocity,
  className = '',
  damping = 50,
  stiffness = 400,
  numCopies = 6,
  velocityMapping = { input: [0, 1000], output: [0, 4] },
}) => {
  const prefersReduced = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping, stiffness });
  const velocityFactor = useTransform(
    smoothVelocity,
    velocityMapping.input,
    velocityMapping.output,
    { clamp: false }
  );

  const copyRef = useRef<HTMLSpanElement>(null);
  const [copyWidth, setCopyWidth] = useState(0);
  const directionFactor = useRef<number>(1);

  useLayoutEffect(() => {
    const updateWidth = () => {
      if (copyRef.current) {
        setCopyWidth(copyRef.current.offsetWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const x = useTransform(baseX, (v) => {
    if (copyWidth === 0) return '0px';
    return `${wrap(-copyWidth, 0, v)}px`;
  });

  useAnimationFrame((_, delta) => {
    if (prefersReduced || copyWidth === 0) return;

    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) {
      directionFactor.current = -1;
    } else if (vf > 0) {
      directionFactor.current = 1;
    }
    moveBy += directionFactor.current * moveBy * vf;
    baseX.set(baseX.get() + moveBy);
  });

  if (prefersReduced) {
    return (
      <div className="overflow-hidden whitespace-nowrap py-1">
        <span className={className}>{children}</span>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden whitespace-nowrap">
      <motion.div className="flex will-change-transform" style={{ x }}>
        {Array.from({ length: numCopies }).map((_, i) => (
          <span
            key={i}
            ref={i === 0 ? copyRef : null}
            className={`shrink-0 ${className}`}
          >
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  );
};

interface ScrollVelocityProps {
  texts: string[];
  velocity?: number;
  className?: string;
}

export const ScrollVelocity: React.FC<ScrollVelocityProps> = ({
  texts,
  velocity = 42,
  className = '',
}) => {
  return (
    <div className="select-none space-y-1">
      {texts.map((text, index) => (
        <VelocityTrack
          key={index}
          baseVelocity={index % 2 !== 0 ? -velocity : velocity}
          className={className}
        >
          {text}&nbsp;
        </VelocityTrack>
      ))}
    </div>
  );
};
