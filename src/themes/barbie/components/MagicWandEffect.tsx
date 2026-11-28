"use client";

import React, { useEffect, useState, useCallback } from "react";
import confetti from "canvas-confetti";
import { soundEffects } from "@/lib/soundEffects";

interface Sparkle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
}

export default function MagicWandEffect() {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  const triggerSparkleAt = useCallback((x: number, y: number) => {
    soundEffects.playMagicSparkle();
    
    // Confetti soft stars
    confetti({
      particleCount: 15,
      spread: 60,
      origin: { x: x / window.innerWidth, y: y / window.innerHeight },
      colors: ["#D6B36A", "#8B72B9", "#F6DCE8", "#FFF9F2", "#D89CAF"],
      shapes: ["circle", "star"],
      scalar: 0.8,
      ticks: 80,
      gravity: 0.8,
    });

    const colors = ["#D6B36A", "#8B72B9", "#F6DCE8", "#F3DC9B", "#D89CAF"];
    const newSparkles: Sparkle[] = Array.from({ length: 6 }).map((_, i) => ({
      id: Date.now() + Math.random() + i,
      x: x + (Math.random() - 0.5) * 40,
      y: y + (Math.random() - 0.5) * 40,
      size: Math.random() * 18 + 12,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
    }));

    setSparkles((prev) => [...prev.slice(-25), ...newSparkles]);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent | TouchEvent) => {
      // Don't trigger if clicking interactive buttons or form fields directly
      const target = e.target as HTMLElement | null;
      if (
        target?.closest("button") ||
        target?.closest("input") ||
        target?.closest("textarea") ||
        target?.closest("select") ||
        target?.closest("a")
      ) {
        return;
      }

      let clientX = 0;
      let clientY = 0;

      if ("touches" in e) {
        if (e.touches.length > 0) {
          clientX = e.touches[0].clientX;
          clientY = e.touches[0].clientY;
        }
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      if (clientX && clientY) {
        triggerSparkleAt(clientX, clientY);
      }
    };

    window.addEventListener("click", handleClick);
    return () => {
      window.removeEventListener("click", handleClick);
    };
  }, [triggerSparkleAt]);

  // Clean up sparkles after fade
  useEffect(() => {
    if (sparkles.length === 0) return;
    const timer = setTimeout(() => {
      setSparkles((prev) => prev.slice(5));
    }, 700);
    return () => clearTimeout(timer);
  }, [sparkles]);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 99999,
        overflow: "hidden",
      }}
    >
      {sparkles.map((sp) => (
        <svg
          key={sp.id}
          viewBox="0 0 24 24"
          fill={sp.color}
          style={{
            position: "absolute",
            left: `${sp.x}px`,
            top: `${sp.y}px`,
            width: `${sp.size}px`,
            height: `${sp.size}px`,
            transform: `translate(-50%, -50%) rotate(${sp.rotation}deg)`,
            opacity: 1,
            animation: "wandSparkleFade 0.7s forwards ease-out",
            filter: "drop-shadow(0 0 8px rgba(214, 179, 106, 0.8))",
          }}
        >
          <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
        </svg>
      ))}

      <style jsx global>{`
        @keyframes wandSparkleFade {
          0% {
            transform: translate(-50%, -50%) scale(0.2) rotate(0deg);
            opacity: 1;
          }
          50% {
            transform: translate(-50%, -50%) scale(1.3) rotate(90deg);
            opacity: 0.9;
          }
          100% {
            transform: translate(-50%, -120%) scale(0.1) rotate(180deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
