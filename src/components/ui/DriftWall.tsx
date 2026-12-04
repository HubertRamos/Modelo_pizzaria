import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export interface DriftWallItem {
  image: string;
  alt?: string;
}

export interface DriftWallProps {
  items: Array<string | DriftWallItem>;
  columns?: number;
  tileWidth?: number;
  tileHeight?: number;
  gap?: number;
  radius?: number;
  tilt?: number;
  turn?: number;
  roll?: number;
  perspective?: number;
  depth?: number;
  speed?: number;
  direction?: 'up' | 'down';
  variance?: number;
  parallax?: number;
  pauseOnHover?: boolean;
  lift?: number;
  fade?: number;
  dim?: number;
  grayscale?: boolean;
  overlayColor?: string;
  className?: string;
}

export const DriftWall: React.FC<DriftWallProps> = ({
  items,
  columns = 6,
  tileWidth = 220,
  tileHeight = 148,
  gap = 18,
  radius = 14,
  tilt = 20,
  turn = -14,
  roll = -8,
  perspective = 1200,
  depth = 120,
  speed = 38,
  direction = 'up',
  variance = 0.45,
  parallax = 0.6,
  pauseOnHover = false,
  lift = 56,
  fade = 0.68,
  dim = 0.52,
  grayscale = false,
  overlayColor = '#12100E',
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRefs = useRef<Array<HTMLDivElement | null>>([]);
  const offsetsRef = useRef<number[]>([]);
  const isWallHoveredRef = useRef(false);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });

  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [pointerTransform, setPointerTransform] = useState({ rx: 0, ry: 0 });

  const normalizedItems = useMemo<DriftWallItem[]>(
    () =>
      items.map((item) =>
        typeof item === 'string' ? { image: item, alt: '' } : item
      ),
    [items]
  );

  const columnConfigs = useMemo(() => {
    if (normalizedItems.length === 0) return [];
    const safeCols = Math.max(2, columns);

    return Array.from({ length: safeCols }, (_, colIdx) => {
      const colItems: DriftWallItem[] = [];
      const minTilesPerHalf = 5;
      const totalBase = Math.max(normalizedItems.length, minTilesPerHalf);

      for (let i = 0; i < totalBase; i++) {
        const picked =
          normalizedItems[(i + colIdx * 2) % normalizedItems.length];
        colItems.push(picked);
      }

      const dirMultiplier =
        colIdx % 2 === 0
          ? direction === 'up'
            ? -1
            : 1
          : direction === 'up'
            ? 1
            : -1;

      const spread =
        safeCols > 1 ? (colIdx / (safeCols - 1)) * 2 - 1 : 0;
      const colSpeed = speed * (1 + spread * variance * 0.65);

      return {
        colIdx,
        halfTiles: colItems,
        allTiles: [...colItems, ...colItems],
        cycleHeight: colItems.length * (tileHeight + gap),
        velocity: dirMultiplier * colSpeed,
      };
    });
  }, [normalizedItems, columns, direction, speed, variance, tileHeight, gap]);

  useEffect(() => {
    offsetsRef.current = columnConfigs.map((col, idx) =>
      col.velocity > 0 ? -col.cycleHeight * ((idx % 3) * 0.22 + 0.15) : -col.cycleHeight * ((idx % 3) * 0.18)
    );
  }, [columnConfigs]);

  useEffect(() => {
    if (prefersReduced || columnConfigs.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const shouldPause = pauseOnHover && isWallHoveredRef.current;

      if (!shouldPause) {
        columnConfigs.forEach((col, i) => {
          const el = trackRefs.current[i];
          if (!el || col.cycleHeight <= 0) return;

          let next = (offsetsRef.current[i] ?? 0) + col.velocity * dt;
          if (col.velocity < 0 && next <= -col.cycleHeight) {
            next += col.cycleHeight;
          } else if (col.velocity > 0 && next >= 0) {
            next -= col.cycleHeight;
          }
          offsetsRef.current[i] = next;
          el.style.transform = `translate3d(0, ${next}px, 0)`;
        });
      }

      if (parallax > 0) {
        const lerp = 0.08;
        pointerCurrentRef.current.x +=
          (pointerTargetRef.current.x - pointerCurrentRef.current.x) * lerp;
        pointerCurrentRef.current.y +=
          (pointerTargetRef.current.y - pointerCurrentRef.current.y) * lerp;

        setPointerTransform({
          rx: -pointerCurrentRef.current.y * 8 * parallax,
          ry: pointerCurrentRef.current.x * 10 * parallax,
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [columnConfigs, pauseOnHover, parallax, prefersReduced]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || parallax <= 0 || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerTargetRef.current = { x: nx, y: ny };
  };

  const handlePointerLeave = () => {
    isWallHoveredRef.current = false;
    setHoveredKey(null);
    pointerTargetRef.current = { x: 0, y: 0 };
  };

  const wallWidth = columns * tileWidth + Math.max(0, columns - 1) * gap;
  const edgeFadePct = Math.round(Math.min(45, Math.max(10, fade * 38)));

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      onPointerEnter={() => {
        isWallHoveredRef.current = true;
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative h-full w-full overflow-hidden select-none ${className}`}
      style={{
        perspective: `${perspective}px`,
        perspectiveOrigin: '50% 50%',
      }}
    >
      {/* Máscara de profundidade e dissolução nas bordas */}
      <div
        className="flex h-full w-full items-center justify-center"
        style={{
          maskImage:
            fade > 0
              ? `radial-gradient(ellipse 88% 82% at 50% 50%, #000 ${100 - edgeFadePct}%, transparent 100%)`
              : undefined,
          WebkitMaskImage:
            fade > 0
              ? `radial-gradient(ellipse 88% 82% at 50% 50%, #000 ${100 - edgeFadePct}%, transparent 100%)`
              : undefined,
        }}
      >
        <div
          className="flex items-start justify-center will-change-transform"
          style={{
            width: `${wallWidth}px`,
            gap: `${gap}px`,
            transformStyle: 'preserve-3d',
            transform: `translate3d(0, 0, -${depth}px) rotateX(${tilt + pointerTransform.rx}deg) rotateY(${turn + pointerTransform.ry}deg) rotateZ(${roll}deg)`,
          }}
        >
          {columnConfigs.map((col) => (
            <div
              key={col.colIdx}
              ref={(el) => {
                trackRefs.current[col.colIdx] = el;
              }}
              className="flex flex-col shrink-0 will-change-transform"
              style={{
                width: `${tileWidth}px`,
                gap: `${gap}px`,
                transformStyle: 'preserve-3d',
              }}
            >
              {col.allTiles.map((tile, tileIdx) => {
                const key = `${col.colIdx}-${tileIdx}`;
                const isHovered = hoveredKey === key;

                return (
                  <div
                    key={key}
                    onMouseEnter={() => {
                      if (!prefersReduced) setHoveredKey(key);
                    }}
                    onMouseLeave={() => {
                      if (hoveredKey === key) setHoveredKey(null);
                    }}
                    className="relative shrink-0 overflow-hidden transition-[transform,opacity,filter,box-shadow] duration-300 ease-out"
                    style={{
                      width: `${tileWidth}px`,
                      height: `${tileHeight}px`,
                      borderRadius: `${radius}px`,
                      opacity: isHovered ? 1 : dim,
                      filter: grayscale && !isHovered ? 'grayscale(100%)' : 'none',
                      transform: isHovered
                        ? `translate3d(0, 0, ${lift}px) scale(1.04)`
                        : 'translate3d(0, 0, 0)',
                      boxShadow: isHovered
                        ? '0 22px 45px rgba(0, 0, 0, 0.65)'
                        : '0 8px 20px rgba(0, 0, 0, 0.35)',
                    }}
                  >
                    <img
                      src={tile.image}
                      alt={tile.alt ?? ''}
                      loading="eager"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                      style={{
                        backgroundColor: overlayColor,
                        opacity: isHovered ? 0 : 0.36,
                      }}
                    />
                    <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/15" />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DriftWall;
