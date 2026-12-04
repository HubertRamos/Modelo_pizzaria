import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type SpringOptions,
} from 'motion/react';

const SPRING_CONFIG: SpringOptions = {
  damping: 30,
  stiffness: 115,
  mass: 1.5,
};

interface TiltedCardProps {
  children: React.ReactNode;
  captionText?: string;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  showTooltip?: boolean;
  glare?: boolean;
  disableTiltOnInteractive?: boolean;
  className?: string;
  surfaceClassName?: string;
  style?: React.CSSProperties;
}

export const TiltedCard: React.FC<TiltedCardProps> = ({
  children,
  captionText,
  rotateAmplitude = 9,
  scaleOnHover = 1.02,
  showTooltip = false,
  glare = true,
  disableTiltOnInteractive = false,
  className = '',
  surfaceClassName = '',
  style,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useMotionValue(0), SPRING_CONFIG);
  const rotateY = useSpring(useMotionValue(0), SPRING_CONFIG);
  const scale = useSpring(1, SPRING_CONFIG);
  const opacity = useSpring(0, { damping: 24, stiffness: 220 });
  const rotateFigcaption = useSpring(0, {
    stiffness: 350,
    damping: 30,
    mass: 1,
  });

  const [lastY, setLastY] = useState(0);
  const [glareCoords, setGlareCoords] = useState({ px: 50, py: 50, active: false });

  const canTilt = () => {
    if (prefersReduced) return false;
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    }
    return true;
  };

  function handleMouse(e: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current || !canTilt()) return;

    const rect = ref.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const offsetX = e.clientX - rect.left - rect.width / 2;
    const offsetY = e.clientY - rect.top - rect.height / 2;

    const pctX = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const pctY = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));

    const isOverInteractive =
      disableTiltOnInteractive &&
      Boolean(
        (e.target as HTMLElement | null)?.closest(
          'input, textarea, select, button, label, a, [data-no-tilt]'
        )
      );

    if (isOverInteractive) {
      rotateX.set(0);
      rotateY.set(0);
      scale.set(1);
      opacity.set(0);
      setGlareCoords({ px: pctX, py: pctY, active: false });
      return;
    }

    const rotationX = (offsetY / (rect.height / 2)) * -rotateAmplitude;
    const rotationY = (offsetX / (rect.width / 2)) * rotateAmplitude;

    rotateX.set(rotationX);
    rotateY.set(rotationY);
    scale.set(scaleOnHover);

    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);

    const velocityY = offsetY - lastY;
    rotateFigcaption.set(Math.max(-22, Math.min(22, -velocityY * 0.6)));
    setLastY(offsetY);

    if (captionText && showTooltip) {
      opacity.set(1);
    }
    setGlareCoords({ px: pctX, py: pctY, active: true });
  }

  function handleMouseEnter() {
    if (!canTilt()) return;
    scale.set(scaleOnHover);
    if (captionText && showTooltip) {
      opacity.set(1);
    }
  }

  function handleMouseLeave() {
    opacity.set(0);
    scale.set(1);
    rotateX.set(0);
    rotateY.set(0);
    rotateFigcaption.set(0);
    setGlareCoords((prev) => ({ ...prev, active: false }));
  }

  return (
    <div
      ref={ref}
      style={{ perspective: '950px', ...style }}
      onMouseMove={handleMouse}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative ${className}`}
    >
      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                scale,
                transformStyle: 'preserve-3d',
              }
        }
        className={`relative h-full w-full will-change-transform ${surfaceClassName}`}
      >
        {children}

        {glare && !prefersReduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-200"
            style={{
              opacity: glareCoords.active ? 1 : 0,
              background: `radial-gradient(360px circle at ${glareCoords.px}% ${glareCoords.py}%, rgba(217, 155, 56, 0.13), rgba(200, 62, 43, 0.05) 45%, transparent 72%)`,
            }}
          />
        )}
      </motion.div>

      {captionText && showTooltip && !prefersReduced && (
        <motion.span
          aria-hidden="true"
          style={{
            x,
            y,
            opacity,
            rotate: rotateFigcaption,
          }}
          className="pointer-events-none absolute left-0 top-0 z-30 hidden lg:block -translate-y-8 translate-x-3 rounded-md border border-[#D99B38]/40 bg-[#12100E]/95 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#F5EFE6] shadow-xl whitespace-nowrap"
        >
          {captionText}
        </motion.span>
      )}
    </div>
  );
};
