import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion, type Transition } from 'motion/react';

export interface BlurTextSegment {
  text: string;
  className?: string;
}

interface BlurTextProps {
  text?: string;
  segments?: BlurTextSegment[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  id?: string;
  delay?: number;
  className?: string;
  animateBy?: 'words' | 'letters';
  direction?: 'top' | 'bottom';
  threshold?: number;
  rootMargin?: string;
  stepDuration?: number;
  immediate?: boolean;
  onAnimationComplete?: () => void;
}

interface Token {
  value: string;
  className?: string;
  isSpaceAfter: boolean;
}

const buildKeyframes = (
  from: Record<string, string | number>,
  steps: Array<Record<string, string | number>>
) => {
  const keys = new Set([
    ...Object.keys(from),
    ...steps.flatMap((step) => Object.keys(step)),
  ]);

  const keyframes: Record<string, Array<string | number>> = {};
  keys.forEach((key) => {
    keyframes[key] = [from[key], ...steps.map((step) => step[key])];
  });
  return keyframes;
};

export const BlurText: React.FC<BlurTextProps> = ({
  text = '',
  segments,
  as = 'p',
  id,
  delay = 85,
  className = '',
  animateBy = 'words',
  direction = 'top',
  threshold = 0.1,
  rootMargin = '0px',
  stepDuration = 0.35,
  immediate = false,
  onAnimationComplete,
}) => {
  const prefersReduced = useReducedMotion();
  const [inView, setInView] = useState(immediate);
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (immediate || prefersReduced) {
      setInView(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(node);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate, prefersReduced, threshold, rootMargin]);

  const tokens = useMemo<Token[]>(() => {
    const sourceSegments: BlurTextSegment[] =
      segments && segments.length > 0 ? segments : [{ text }];

    const result: Token[] = [];

    sourceSegments.forEach((segment, segIdx) => {
      if (animateBy === 'words') {
        const words = segment.text.trim().split(/\s+/).filter(Boolean);
        words.forEach((word, wordIdx) => {
          const isLastInSeg = wordIdx === words.length - 1;
          const hasMoreSegs = segIdx < sourceSegments.length - 1;
          result.push({
            value: word,
            className: segment.className,
            isSpaceAfter: !isLastInSeg || hasMoreSegs,
          });
        });
      } else {
        const chars = segment.text.split('');
        chars.forEach((char) => {
          result.push({
            value: char === ' ' ? '\u00A0' : char,
            className: segment.className,
            isSpaceAfter: false,
          });
        });
      }
    });

    return result;
  }, [text, segments, animateBy]);

  const defaultFrom = useMemo(
    () =>
      direction === 'top'
        ? { filter: 'blur(10px)', opacity: 0, y: -38 }
        : { filter: 'blur(10px)', opacity: 0, y: 38 },
    [direction]
  );

  const defaultTo = useMemo(
    () => [
      {
        filter: 'blur(5px)',
        opacity: 0.5,
        y: direction === 'top' ? 5 : -5,
      },
      {
        filter: 'blur(0px)',
        opacity: 1,
        y: 0,
      },
    ],
    [direction]
  );

  const stepCount = defaultTo.length + 1;
  const totalDuration = stepDuration * (stepCount - 1);
  const times = Array.from({ length: stepCount }, (_, i) =>
    stepCount === 1 ? 0 : i / (stepCount - 1)
  );
  const animateKeyframes = useMemo(
    () => buildKeyframes(defaultFrom, defaultTo),
    [defaultFrom, defaultTo]
  );

  const Tag = as;

  if (prefersReduced) {
    const sourceSegments =
      segments && segments.length > 0 ? segments : [{ text }];
    return (
      <Tag id={id} className={className}>
        {sourceSegments.map((seg, i) => (
          <React.Fragment key={i}>
            {seg.className ? (
              <span className={seg.className}>{seg.text}</span>
            ) : (
              seg.text
            )}
          </React.Fragment>
        ))}
      </Tag>
    );
  }

  return (
    <Tag
      ref={ref as React.Ref<never>}
      id={id}
      className={className}
    >
      {tokens.map((token, index) => {
        const spanTransition: Transition = {
          duration: totalDuration,
          times,
          delay: (index * delay) / 1000,
          ease: [0.22, 1, 0.36, 1],
        };

        return (
          <React.Fragment key={`${index}-${token.value}`}>
            <motion.span
              initial={defaultFrom}
              animate={inView ? animateKeyframes : defaultFrom}
              transition={spanTransition}
              onAnimationComplete={
                index === tokens.length - 1 ? onAnimationComplete : undefined
              }
              className={`inline-block will-change-[transform,filter,opacity] ${
                token.className ?? ''
              }`}
            >
              {token.value}
            </motion.span>
            {token.isSpaceAfter && ' '}
          </React.Fragment>
        );
      })}
    </Tag>
  );
};
