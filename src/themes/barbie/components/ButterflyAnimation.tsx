"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";

// Butterfly theme colors
export type ButterflyColor =
  | "lavender"
  | "blush-pink"
  | "champagne-gold"
  | "soft-blue"
  | "white-gold"
  | "pastel-rainbow";

interface ButterflyPalette {
  topWing1: string;
  topWing2: string;
  botWing1: string;
  botWing2: string;
  veinColor: string;
  bodyColor: string;
  accentSpots: string;
  glowColor: string;
  sparkleHex: string;
}

const BUTTERFLY_PALETTES: Record<ButterflyColor, ButterflyPalette> = {
  "lavender": {
    topWing1: "#C084FC",
    topWing2: "#7E22CE",
    botWing1: "#E9D5FF",
    botWing2: "#9333EA",
    veinColor: "rgba(88, 28, 135, 0.4)",
    bodyColor: "#3B0764",
    accentSpots: "#FAF5FF",
    glowColor: "rgba(192, 132, 252, 0.6)",
    sparkleHex: "#D8B4FE",
  },
  "blush-pink": {
    topWing1: "#F472B6",
    topWing2: "#BE185D",
    botWing1: "#FBCFE8",
    botWing2: "#DB2777",
    veinColor: "rgba(157, 23, 77, 0.4)",
    bodyColor: "#500724",
    accentSpots: "#FFF1F2",
    glowColor: "rgba(244, 114, 182, 0.6)",
    sparkleHex: "#F9A8D4",
  },
  "champagne-gold": {
    topWing1: "#FBBF24",
    topWing2: "#B45309",
    botWing1: "#FEF3C7",
    botWing2: "#D97706",
    veinColor: "rgba(146, 64, 14, 0.4)",
    bodyColor: "#451A03",
    accentSpots: "#FFFBEB",
    glowColor: "rgba(251, 191, 36, 0.6)",
    sparkleHex: "#FDE68A",
  },
  "soft-blue": {
    topWing1: "#60A5FA",
    topWing2: "#1D4ED8",
    botWing1: "#BFDBFE",
    botWing2: "#2563EB",
    veinColor: "rgba(30, 64, 175, 0.4)",
    bodyColor: "#172554",
    accentSpots: "#EFF6FF",
    glowColor: "rgba(96, 165, 250, 0.6)",
    sparkleHex: "#93C5FD",
  },
  "white-gold": {
    topWing1: "#FFFFFF",
    topWing2: "#FDE68A",
    botWing1: "#FFFBEB",
    botWing2: "#FCD34D",
    veinColor: "rgba(180, 83, 9, 0.35)",
    bodyColor: "#78350F",
    accentSpots: "#FFD700",
    glowColor: "rgba(255, 215, 0, 0.65)",
    sparkleHex: "#FEF08A",
  },
  "pastel-rainbow": {
    topWing1: "#F472B6",
    topWing2: "#60A5FA",
    botWing1: "#A78BFA",
    botWing2: "#34D399",
    veinColor: "rgba(124, 58, 237, 0.35)",
    bodyColor: "#312E81",
    accentSpots: "#FEF08A",
    glowColor: "rgba(167, 139, 250, 0.6)",
    sparkleHex: "#DDD6FE",
  },
};

// Realistic 3D SVG Butterfly with symmetrical folding wings
export function RealisticButterflySVG({
  color = "lavender",
  size = 24, // Defaults to mini
  isResting = false,
  flapSpeed = 0.28,
}: {
  color?: ButterflyColor;
  size?: number;
  isResting?: boolean;
  flapSpeed?: number;
}) {
  const p = BUTTERFLY_PALETTES[color] || BUTTERFLY_PALETTES.lavender;
  // Use a predictable stable or simple class-based rendering without Math.random in defs to avoid hydration mismatches
  const colorKey = color;

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size * 0.85}px`,
        position: "relative",
        perspective: "600px",
        perspectiveOrigin: "center center",
        transformStyle: "preserve-3d",
        filter: `drop-shadow(0 2px 5px ${p.glowColor}) drop-shadow(0 1px 2px rgba(0,0,0,0.2))`,
        willChange: "transform",
      }}
    >
      <svg
        viewBox="-50 -40 100 80"
        width="100%"
        height="100%"
        style={{
          overflow: "visible",
          display: "block",
        }}
      >
        <defs>
          <linearGradient id={`tw_${colorKey}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={p.topWing1} />
            <stop offset="70%" stopColor={p.topWing2} />
            <stop offset="100%" stopColor={p.bodyColor} stopOpacity="0.85" />
          </linearGradient>

          <linearGradient id={`bw_${colorKey}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={p.botWing1} />
            <stop offset="80%" stopColor={p.botWing2} />
            <stop offset="100%" stopColor={p.bodyColor} stopOpacity="0.85" />
          </linearGradient>

          <radialGradient id={`sheen_${colorKey}`} cx="50%" cy="30%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
            <stop offset="60%" stopColor={p.topWing1} stopOpacity="0.25" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Central Thorax & Abdomen Body */}
        <g id="body">
          {/* Antennae */}
          <path
            d="M -1.5 -14 Q -7 -28 -14 -26 M 1.5 -14 Q 7 -28 14 -26"
            stroke={p.bodyColor}
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="-14" cy="-26" r="1.5" fill={p.accentSpots} />
          <circle cx="14" cy="-26" r="1.5" fill={p.accentSpots} />

          {/* Head & Body */}
          <circle cx="0" cy="-14" r="3.2" fill={p.bodyColor} />
          <ellipse cx="0" cy="-6" rx="3" ry="5.5" fill={p.bodyColor} />
          <ellipse cx="0" cy="8" rx="2.5" ry="9" fill={p.bodyColor} />

          <line x1="-2" y1="3" x2="2" y2="3" stroke={p.topWing1} strokeWidth="0.8" opacity="0.6" />
          <line x1="-2.3" y1="7" x2="2.3" y2="7" stroke={p.topWing1} strokeWidth="0.8" opacity="0.6" />
          <line x1="-2" y1="11" x2="2" y2="11" stroke={p.topWing1} strokeWidth="0.8" opacity="0.6" />
        </g>

        {/* LEFT WING */}
        <g
          className={`butterfly-wing-left ${isResting ? "wing-resting" : "wing-flapping"}`}
          style={{
            transformOrigin: "0px 0px",
            animationDuration: `${flapSpeed}s`,
          }}
        >
          <path
            d="M 0 -8 C -14 -32, -38 -36, -46 -22 C -52 -10, -42 4, -22 8 C -8 9, -2 0, 0 -8 Z"
            fill={`url(#tw_${colorKey})`}
            stroke={p.bodyColor}
            strokeWidth="0.8"
          />
          <path
            d="M 0 -8 C -12 -28, -34 -30, -40 -20 C -45 -10, -36 2, -18 6 Z"
            fill={`url(#sheen_${colorKey})`}
          />
          <path
            d="M 0 -8 Q -24 -14 -42 -22 M -12 -8 Q -28 -4 -46 -10 M -8 -4 Q -22 2 -32 6"
            stroke={p.veinColor}
            strokeWidth="0.9"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="-42" cy="-20" r="2.2" fill={p.accentSpots} opacity="0.9" />
          <circle cx="-45" cy="-12" r="1.8" fill={p.accentSpots} opacity="0.9" />
          <circle cx="-40" cy="-4" r="1.5" fill={p.accentSpots} opacity="0.9" />
          <circle cx="-32" cy="3" r="1.4" fill={p.accentSpots} opacity="0.85" />

          <path
            d="M 0 0 C -12 6, -34 10, -38 22 C -40 32, -22 36, -10 28 C -3 22, -1 10, 0 0 Z"
            fill={`url(#bw_${colorKey})`}
            stroke={p.bodyColor}
            strokeWidth="0.8"
          />
          <path
            d="M 0 4 Q -16 16 -30 26 M -4 8 Q -14 22 -20 31"
            stroke={p.veinColor}
            strokeWidth="0.8"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="-34" cy="22" r="1.8" fill={p.accentSpots} opacity="0.9" />
          <circle cx="-25" cy="30" r="1.5" fill={p.accentSpots} opacity="0.9" />
          <circle cx="-14" cy="29" r="1.4" fill={p.accentSpots} opacity="0.85" />
        </g>

        {/* RIGHT WING */}
        <g
          className={`butterfly-wing-right ${isResting ? "wing-resting" : "wing-flapping"}`}
          style={{
            transformOrigin: "0px 0px",
            animationDuration: `${flapSpeed}s`,
          }}
        >
          <path
            d="M 0 -8 C 14 -32, 38 -36, 46 -22 C 52 -10, 42 4, 22 8 C 8 9, 2 0, 0 -8 Z"
            fill={`url(#tw_${colorKey})`}
            stroke={p.bodyColor}
            strokeWidth="0.8"
          />
          <path
            d="M 0 -8 C 12 -28, 34 -30, 40 -20 C 45 -10, 36 2, 18 6 Z"
            fill={`url(#sheen_${colorKey})`}
          />
          <path
            d="M 0 -8 Q 24 -14 42 -22 M 12 -8 Q 28 -4 46 -10 M 8 -4 Q 22 2 32 6"
            stroke={p.veinColor}
            strokeWidth="0.9"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="42" cy="-20" r="2.2" fill={p.accentSpots} opacity="0.9" />
          <circle cx="45" cy="-12" r="1.8" fill={p.accentSpots} opacity="0.9" />
          <circle cx="40" cy="-4" r="1.5" fill={p.accentSpots} opacity="0.9" />
          <circle cx="32" cy="3" r="1.4" fill={p.accentSpots} opacity="0.85" />

          <path
            d="M 0 0 C 12 6, 34 10, 38 22 C 40 32, 22 36, 10 28 C 3 22, 1 10, 0 0 Z"
            fill={`url(#bw_${colorKey})`}
            stroke={p.bodyColor}
            strokeWidth="0.8"
          />
          <path
            d="M 0 4 Q 16 16 30 26 M 4 8 Q 14 22 20 31"
            stroke={p.veinColor}
            strokeWidth="0.8"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="34" cy="22" r="1.8" fill={p.accentSpots} opacity="0.9" />
          <circle cx="25" cy="30" r="1.5" fill={p.accentSpots} opacity="0.9" />
          <circle cx="14" cy="29" r="1.4" fill={p.accentSpots} opacity="0.85" />
        </g>
      </svg>
    </div>
  );
}

// Sparkle trail particle
interface SparkleParticle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
}

// Butterfly flight state
interface ButterflyState {
  id: string;
  color: ButterflyColor;
  size: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  rotation: number;
  isResting: boolean;
  restingTimeRemaining: number;
  flapSpeed: number;
  flightPattern: "zigzag" | "circle" | "diagonal" | "hover" | "direct";
  patternPhase: number;
  fleeCooldown: number;
}

export default function ButterflyAnimation() {
  const [butterflies, setButterflies] = useState<ButterflyState[]>([]);
  const [sparkles, setSparkles] = useState<SparkleParticle[]>([]);
  const nextSparkleId = useRef(0);
  const mousePos = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  // Decorative flower coordinates
  const flowerZones = useRef([
    { x: 0.16, y: 0.28 },
    { x: 0.84, y: 0.22 },
    { x: 0.12, y: 0.65 },
    { x: 0.88, y: 0.72 },
    { x: 0.48, y: 0.14 },
    { x: 0.28, y: 0.86 },
    { x: 0.72, y: 0.84 },
  ]);

  // Initialize only a few subtle mini butterflies (e.g. 4-5 on desktop, 3 on mobile)
  useEffect(() => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const count = isMobile ? 3 : 5;

    const colors: ButterflyColor[] = [
      "champagne-gold",
      "lavender",
      "blush-pink",
      "white-gold",
      "soft-blue",
    ];

    const patterns: ButterflyState["flightPattern"][] = [
      "diagonal",
      "circle",
      "hover",
      "zigzag",
      "direct",
    ];

    const winW = typeof window !== "undefined" ? window.innerWidth : 1200;
    const winH = typeof window !== "undefined" ? window.innerHeight : 800;

    // Spread the few mini butterflies gracefully across wide areas:
    // 1. Top-Left, 2. Top-Right, 3. Middle-Center, 4. Bottom-Left, 5. Bottom-Right
    const spreadPoints = [
      { x: 0.12, y: 0.22 },
      { x: 0.85, y: 0.25 },
      { x: 0.50, y: 0.52 },
      { x: 0.18, y: 0.78 },
      { x: 0.82, y: 0.75 },
    ];

    const initialList: ButterflyState[] = [];

    for (let i = 0; i < count; i++) {
      const pt = spreadPoints[i % spreadPoints.length];
      const size = 18 + (i % 3) * 2; // Delicate mini size: 18px - 22px

      const startX = winW * pt.x;
      const startY = winH * pt.y;

      const targetX = winW * (0.15 + Math.random() * 0.7);
      const targetY = winH * (0.15 + Math.random() * 0.7);

      const isResting = i === 1;

      initialList.push({
        id: `bf-view-${i}-${Date.now()}`,
        color: colors[i % colors.length],
        size,
        x: startX,
        y: startY,
        vx: (Math.random() - 0.5) * 30,
        vy: (Math.random() - 0.5) * 30,
        targetX,
        targetY,
        rotation: Math.random() * 360,
        isResting,
        restingTimeRemaining: isResting ? 4 : 0,
        flapSpeed: 0.26 + (i % 3) * 0.03,
        flightPattern: patterns[i % patterns.length],
        patternPhase: Math.random() * Math.PI * 2,
        fleeCooldown: 0,
      });
    }

    setButterflies(initialList);
  }, []);

  // Track mouse position
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY, active: true };
    };

    const handleMouseLeave = () => {
      mousePos.current.active = false;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  // Flee when hovered or tapped
  const scareButterfly = useCallback((id: string) => {
    setButterflies((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const winW = typeof window !== "undefined" ? window.innerWidth : 1200;
        const winH = typeof window !== "undefined" ? window.innerHeight : 800;

        const fleeAngle = Math.random() * Math.PI * 2;
        const distance = 250 + Math.random() * 200;

        const newTargetX = Math.max(30, Math.min(winW - 50, b.x + Math.cos(fleeAngle) * distance));
        const newTargetY = Math.max(30, Math.min(winH - 50, b.y + Math.sin(fleeAngle) * distance));

        return {
          ...b,
          isResting: false,
          restingTimeRemaining: 0,
          targetX: newTargetX,
          targetY: newTargetY,
          vx: Math.cos(fleeAngle) * 5,
          vy: Math.sin(fleeAngle) * 5,
          flapSpeed: 0.16,
          fleeCooldown: 2.0,
        };
      })
    );
  }, []);

  // Animation Loop
  useEffect(() => {
    let active = true;

    const tick = (now: number) => {
      if (!active) return;
      if (!lastTimeRef.current) lastTimeRef.current = now;
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.08);
      lastTimeRef.current = now;

      const winW = typeof window !== "undefined" ? window.innerWidth : 1200;
      const winH = typeof window !== "undefined" ? window.innerHeight : 800;

      const newSparkles: SparkleParticle[] = [];

      setButterflies((prev) =>
        prev.map((b) => {
          let {
            x,
            y,
            vx,
            vy,
            targetX,
            targetY,
            rotation,
            isResting,
            restingTimeRemaining,
            flapSpeed,
            patternPhase,
            flightPattern,
            fleeCooldown,
          } = b;

          patternPhase += dt * 2.2;
          if (fleeCooldown > 0) fleeCooldown = Math.max(0, fleeCooldown - dt);

          if (isResting) {
            restingTimeRemaining -= dt;
            flapSpeed = 1.2;

            if (restingTimeRemaining <= 0) {
              isResting = false;
              targetX = Math.random() * (winW - 120) + 60;
              targetY = Math.random() * (winH - 120) + 60;
              flapSpeed = 0.28;
            }

            return {
              ...b,
              isResting,
              restingTimeRemaining,
              flapSpeed,
              patternPhase,
              fleeCooldown,
            };
          }

          flapSpeed = fleeCooldown > 0 ? 0.18 : 0.28;

          // Gentle following or avoidance of mouse
          if (mousePos.current.active && fleeCooldown <= 0) {
            const dxM = mousePos.current.x - x;
            const dyM = mousePos.current.y - y;
            const distM = Math.hypot(dxM, dyM);

            if (distM < 260 && distM > 60) {
              targetX = mousePos.current.x + Math.sin(patternPhase) * 50;
              targetY = mousePos.current.y + Math.cos(patternPhase) * 50;
            } else if (distM <= 60) {
              targetX = x - (dxM / distM) * 150;
              targetY = y - (dyM / distM) * 150;
            }
          }

          const dx = targetX - x;
          const dy = targetY - y;
          const dist = Math.hypot(dx, dy);

          let steerX = 0;
          let steerY = 0;

          if (flightPattern === "zigzag") {
            steerX = Math.sin(patternPhase * 2.5) * 1.8;
            steerY = Math.cos(patternPhase * 1.8) * 1.8;
          } else if (flightPattern === "circle") {
            steerX = Math.cos(patternPhase * 1.5) * 2.4;
            steerY = Math.sin(patternPhase * 1.5) * 2.4;
          } else if (flightPattern === "diagonal") {
            steerX = Math.sin(patternPhase * 1.2) * 1.2;
            steerY = -1.2 + Math.cos(patternPhase) * 0.8;
          } else if (flightPattern === "hover") {
            steerX = Math.sin(patternPhase * 3) * 1.5;
            steerY = Math.cos(patternPhase * 2.2) * 1.5;
          }

          const speed = fleeCooldown > 0 ? 320 : 120;
          if (dist > 15) {
            vx += ((dx / dist) * speed * dt - vx) * 3 * dt;
            vy += ((dy / dist) * speed * dt - vy) * 3 * dt;
          } else {
            const shouldLand = Math.random() < 0.2;

            if (shouldLand) {
              const flower = flowerZones.current[Math.floor(Math.random() * flowerZones.current.length)];
              targetX = winW * flower.x;
              targetY = winH * flower.y;

              if (Math.hypot(winW * flower.x - x, winH * flower.y - y) < 40) {
                isResting = true;
                restingTimeRemaining = 2.5 + Math.random() * 3.5;
                vx = 0;
                vy = 0;
              }
            } else {
              // Pick a new random target spread evenly across whole screen
              targetX = Math.random() * (winW - 100) + 50;
              targetY = Math.random() * (winH - 100) + 50;
            }
          }

          x += (vx + steerX) * (dt * 60);
          y += (vy + steerY) * (dt * 60);

          if (x < -60) x = winW + 40;
          if (x > winW + 60) x = -40;
          if (y < -60) y = winH + 40;
          if (y > winH + 60) y = -40;
          if (y > winH + 50) y = -35;

          const targetRot = Math.atan2(vy + steerY, vx + steerX) * (180 / Math.PI) + 90;
          let diffRot = targetRot - rotation;
          while (diffRot < -180) diffRot += 360;
          while (diffRot > 180) diffRot -= 360;
          rotation += diffRot * 6 * dt;

          if (!isResting && Math.random() < 0.3) {
            const pal = BUTTERFLY_PALETTES[b.color];
            newSparkles.push({
              id: nextSparkleId.current++,
              x: x + (Math.random() * 10 - 5),
              y: y + (Math.random() * 10 - 5),
              color: pal.sparkleHex,
              size: Math.random() * 3.5 + 2.5,
            });
          }

          return {
            ...b,
            x,
            y,
            vx,
            vy,
            targetX,
            targetY,
            rotation,
            isResting,
            restingTimeRemaining,
            flapSpeed,
            patternPhase,
            fleeCooldown,
          };
        })
      );

      if (newSparkles.length > 0) {
        setSparkles((prev) => [...prev.slice(-30), ...newSparkles]);
      }

      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      active = false;
      cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <>
      {/* 1. Global Viewport Layer: Active on Screen as Visitor Scrolls */}
      <div
        className="butterfly-animation-container"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 40,
          overflow: "hidden",
        }}
        aria-hidden="true"
      >
        {sparkles.map((sp) => (
          <span
            key={sp.id}
            className="butterfly-sparkle"
            style={{
              position: "absolute",
              left: `${sp.x}px`,
              top: `${sp.y}px`,
              width: `${sp.size}px`,
              height: `${sp.size}px`,
              borderRadius: "50%",
              backgroundColor: sp.color,
              boxShadow: `0 0 6px ${sp.color}, 0 0 10px #FFF`,
              pointerEvents: "none",
              animation: "sparkleFade 1.2s forwards ease-out",
            }}
          />
        ))}

        {butterflies.map((bf) => (
          <div
            key={bf.id}
            className={`interactive-butterfly ${bf.isResting ? "is-resting" : "is-flying"}`}
            style={{
              position: "absolute",
              left: `${bf.x}px`,
              top: `${bf.y}px`,
              transform: `translate(-50%, -50%) rotate(${bf.rotation}deg)`,
              cursor: "pointer",
              pointerEvents: "auto",
              transition: bf.isResting ? "transform 0.4s ease" : "none",
              userSelect: "none",
            }}
            onMouseEnter={() => scareButterfly(bf.id)}
            onClick={() => scareButterfly(bf.id)}
            title="Enchanted Mini Butterfly"
          >
            <RealisticButterflySVG
              color={bf.color}
              size={bf.size}
              isResting={bf.isResting}
              flapSpeed={bf.flapSpeed}
            />

            {bf.isResting && (
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: "36px",
                  height: "36px",
                  transform: "translate(-50%, -50%)",
                  background: "radial-gradient(circle, rgba(255, 235, 150, 0.45) 0%, transparent 70%)",
                  borderRadius: "50%",
                  pointerEvents: "none",
                  animation: "restingPulse 2s infinite ease-in-out",
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* 2. Section Distributed Mini Butterflies */}
      <SectionDistributedMiniButterflies />

      {/* Global Butterfly CSS 3D Keyframes & Styles */}
      <style jsx global>{`
        @keyframes flapWingLeft {
          0%, 100% {
            transform: rotateY(0deg) skewY(0deg);
          }
          50% {
            transform: rotateY(-68deg) skewY(-6deg);
          }
        }

        @keyframes flapWingRight {
          0%, 100% {
            transform: rotateY(0deg) skewY(0deg);
          }
          50% {
            transform: rotateY(68deg) skewY(6deg);
          }
        }

        @keyframes restingWingLeft {
          0%, 100% {
            transform: rotateY(-25deg);
          }
          50% {
            transform: rotateY(-50deg);
          }
        }

        @keyframes restingWingRight {
          0%, 100% {
            transform: rotateY(25deg);
          }
          50% {
            transform: rotateY(50deg);
          }
        }

        .wing-flapping.butterfly-wing-left {
          animation-name: flapWingLeft;
          animation-iteration-count: infinite;
          animation-timing-function: ease-in-out;
        }

        .wing-flapping.butterfly-wing-right {
          animation-name: flapWingRight;
          animation-iteration-count: infinite;
          animation-timing-function: ease-in-out;
        }

        .wing-resting.butterfly-wing-left {
          animation-name: restingWingLeft;
          animation-duration: 2.2s !important;
          animation-iteration-count: infinite;
          animation-timing-function: ease-in-out;
        }

        .wing-resting.butterfly-wing-right {
          animation-name: restingWingRight;
          animation-duration: 2.2s !important;
          animation-iteration-count: infinite;
          animation-timing-function: ease-in-out;
        }

        @keyframes sparkleFade {
          0% {
            opacity: 1;
            transform: scale(1) translate(0, 0);
          }
          100% {
            opacity: 0;
            transform: scale(0.2) translate(0, 12px);
          }
        }

        @keyframes restingPulse {
          0%, 100% {
            transform: translate(-50%, -50%) scale(0.9);
            opacity: 0.35;
          }
          50% {
            transform: translate(-50%, -50%) scale(1.3);
            opacity: 0.7;
          }
        }

        @keyframes sectionFlyPath1 {
          0%, 100% {
            transform: translate(0, 0) rotate(5deg);
          }
          33% {
            transform: translate(35px, -22px) rotate(-15deg);
          }
          66% {
            transform: translate(12px, 18px) rotate(10deg);
          }
        }

        @keyframes sectionFlyPath2 {
          0%, 100% {
            transform: translate(0, 0) rotate(-8deg);
          }
          40% {
            transform: translate(-38px, -16px) rotate(12deg);
          }
          75% {
            transform: translate(-15px, 26px) rotate(-5deg);
          }
        }

        @keyframes sectionFlyPath3 {
          0%, 100% {
            transform: translate(0, 0) rotate(10deg);
          }
          50% {
            transform: translate(24px, -34px) rotate(-10deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .wing-flapping.butterfly-wing-left,
          .wing-flapping.butterfly-wing-right {
            animation-duration: 1.5s !important;
          }
        }
      `}</style>
    </>
  );
}

// Section-Distributed Mini Butterflies: subtle, few mini butterflies gently placed across key sections
function SectionDistributedMiniButterflies() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Only 8 delicate mini butterflies (18-20px) across the entire scrollable page
  const sectionButterflies = [
    { section: "about", top: "25%", left: "6%", color: "lavender" as const, size: 20, anim: "sectionFlyPath1", duration: 9 },
    { section: "timeline", top: "35%", right: "6%", color: "blush-pink" as const, size: 19, anim: "sectionFlyPath2", duration: 8.5 },
    { section: "celebration", top: "30%", left: "5%", color: "champagne-gold" as const, size: 20, anim: "sectionFlyPath3", duration: 9 },
    { section: "invitation", top: "40%", right: "6%", color: "white-gold" as const, size: 18, anim: "sectionFlyPath1", duration: 8 },
    { section: "gallery", top: "28%", left: "5%", color: "soft-blue" as const, size: 20, anim: "sectionFlyPath2", duration: 9.5 },
    { section: "rsvp", top: "35%", right: "6%", color: "champagne-gold" as const, size: 19, anim: "sectionFlyPath3", duration: 8.8 },
    { section: "games", top: "30%", left: "6%", color: "pastel-rainbow" as const, size: 18, anim: "sectionFlyPath1", duration: 8.2 },
    { section: "venue", top: "32%", right: "6%", color: "lavender" as const, size: 20, anim: "sectionFlyPath2", duration: 9 },
  ];

  return (
    <div
      className="section-distributed-butterflies-layer"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 5,
        overflow: "hidden",
      }}
      aria-hidden="true"
    >
      {sectionButterflies.map((sbf, idx) => (
        <SectionButterflyAnchor key={idx} config={sbf} />
      ))}
    </div>
  );
}

function SectionButterflyAnchor({
  config,
}: {
  config: {
    section: string;
    top: string;
    left?: string;
    right?: string;
    color: ButterflyColor;
    size: number;
    anim: string;
    duration: number;
  };
}) {
  const [targetY, setTargetY] = useState<number | null>(null);

  useEffect(() => {
    const updatePos = () => {
      let el: HTMLElement | null = null;
      if (config.section === "footer") {
        el = document.querySelector("footer");
      } else {
        el =
          document.getElementById(config.section) ||
          document.querySelector(`[data-section="${config.section}"]`) ||
          document.querySelector(`.${config.section}-section`);
      }

      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const sectionTop = rect.top + scrollTop;
        const sectionHeight = rect.height || 600;
        const pct = parseFloat(config.top) / 100;
        setTargetY(sectionTop + sectionHeight * pct);
      }
    };

    updatePos();
    window.addEventListener("resize", updatePos);
    const t1 = setTimeout(updatePos, 800);
    const t2 = setTimeout(updatePos, 2200);

    return () => {
      window.removeEventListener("resize", updatePos);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [config.section, config.top]);

  if (targetY === null) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: `${targetY}px`,
        left: config.left ? config.left : "auto",
        right: config.right ? config.right : "auto",
        pointerEvents: "none",
        animation: `${config.anim} ${config.duration}s infinite ease-in-out`,
      }}
    >
      <RealisticButterflySVG color={config.color} size={config.size} flapSpeed={0.26} />
    </div>
  );
}
