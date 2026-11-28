"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Sparkles, Crown, ArrowRight } from "lucide-react";
import { RealisticButterflySVG, ButterflyColor } from "./ButterflyAnimation";

interface MagicalEntranceProps {
  onEnter: () => void;
  onClose?: () => void;
  celebrantPhoto?: string;
  celebrantName?: string;
}

interface MiniButterflyProps {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  size: number;
  color: ButterflyColor;
  delay: number;
  duration: number;
  isForeground?: boolean;
}

export default function MagicalPrincessEntrance({
  onEnter,
  onClose,
  celebrantPhoto = "/princess-aurelia.jpg",
  celebrantName = "Princess Aurelia",
}: MagicalEntranceProps) {
  // Start directly at "welcome" so the full majestic castle, princess, and invitation card are immediately visible!
  const [scene, setScene] = useState<"arrival" | "butterflies" | "welcome" | "grand-entrance">("welcome");
  const [doorsOpening, setDoorsOpening] = useState(false);
  const [burstSwarm, setBurstSwarm] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Mini butterflies for the entrance
  const [miniButterflies, setMiniButterflies] = useState<MiniButterflyProps[]>([]);
  const [burstButterflies, setBurstButterflies] = useState<
    Array<{ id: number; color: ButterflyColor; size: number; tx: string; ty: string; delay: number; scale: number }>
  >([]);

  // Fairy dust particles
  const [fairyDust, setFairyDust] = useState<
    Array<{ id: number; top: number; left: number; size: number; delay: number; duration: number }>
  >([]);

  useEffect(() => {
    // Generate fairy dust
    const dust = [];
    for (let i = 0; i < 40; i++) {
      dust.push({
        id: i,
        top: Math.random() * 95,
        left: Math.random() * 95,
        size: Math.random() * 2.5 + 1.5,
        delay: Math.random() * 3,
        duration: Math.random() * 2 + 1.8,
      });
    }
    setFairyDust(dust);

    // Generate ~22 mini butterflies (70% mini [18-24px], 20% small [28-34px], 10% medium [38-46px])
    const colors: ButterflyColor[] = [
      "lavender",
      "blush-pink",
      "champagne-gold",
      "soft-blue",
      "white-gold",
      "pastel-rainbow",
    ];

    const bfList: MiniButterflyProps[] = [];
    for (let i = 0; i < 22; i++) {
      const rand = Math.random();
      let size = 20; // 70% mini
      let isForeground = false;
      if (rand > 0.9) {
        size = 42; // 10% medium (some foreground depth effect)
        isForeground = true;
      } else if (rand > 0.7) {
        size = 30; // 20% small
      } else {
        size = Math.floor(Math.random() * 6) + 18; // 18-24px mini
      }

      // Starting edge
      const edge = Math.floor(Math.random() * 4);
      let sx = 0,
        sy = 0,
        tx = 0,
        ty = 0;

      if (edge === 0) {
        // Left
        sx = -40;
        sy = Math.random() * 80 + 10;
        tx = Math.random() * 50 + 20;
        ty = Math.random() * 70 + 15;
      } else if (edge === 1) {
        // Right
        sx = 105;
        sy = Math.random() * 80 + 10;
        tx = Math.random() * 50 + 30;
        ty = Math.random() * 70 + 15;
      } else if (edge === 2) {
        // Bottom
        sx = Math.random() * 80 + 10;
        sy = 105;
        tx = Math.random() * 70 + 15;
        ty = Math.random() * 45 + 15;
      } else {
        // Top
        sx = Math.random() * 80 + 10;
        sy = -20;
        tx = Math.random() * 70 + 15;
        ty = Math.random() * 60 + 30;
      }

      bfList.push({
        id: i,
        x: sx,
        y: sy,
        tx,
        ty,
        size,
        color: colors[i % colors.length],
        delay: 0.4 + i * 0.18,
        duration: Math.random() * 3 + 5,
        isForeground,
      });
    }
    setMiniButterflies(bfList);

    // Ensure mini butterflies are visible from start
    setScene("welcome");
  }, []);

  // Handle "Enter the Kingdom" CTA click
  const handleEnterKingdom = () => {
    if (doorsOpening) return;
    setScene("grand-entrance");
    setDoorsOpening(true);

    // Generate grand burst swarm of 18 mini & small butterflies flying through open doors
    const colors: ButterflyColor[] = [
      "champagne-gold",
      "blush-pink",
      "lavender",
      "white-gold",
      "soft-blue",
      "pastel-rainbow",
    ];
    const swarm = [];
    for (let k = 0; k < 18; k++) {
      const angle = (k / 18) * Math.PI * 2 + (Math.random() * 0.4 - 0.2);
      const dist = Math.random() * 45 + 40; // viewport distance
      const tx = `${Math.cos(angle) * dist}vw`;
      const ty = `${Math.sin(angle) * dist}vh`;
      const size = k % 3 === 0 ? 32 : 22; // mostly mini with a few small

      swarm.push({
        id: k,
        color: colors[k % colors.length],
        size,
        tx,
        ty,
        delay: k * 0.06,
        scale: Math.random() * 0.4 + 0.9,
      });
    }
    setBurstButterflies(swarm);

    // Release burst after doors crack open with golden light
    setTimeout(() => {
      setBurstSwarm(true);
    }, 600);

    // Fade and zoom away entrance to reveal existing website underneath
    setTimeout(() => {
      setIsFadingOut(true);
      onEnter();
    }, 1800);

    // Final unmount
    setTimeout(() => {
      setIsFinished(true);
      if (onClose) onClose();
    }, 2800);
  };

  if (isFinished) return null;

  return (
    <div
      className={`magical-entrance-root ${isFadingOut ? "entrance-zoom-fadeout" : ""}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        backgroundColor: "#0B0217",
        perspective: "1200px",
        pointerEvents: isFadingOut ? "none" : "auto",
      }}
      aria-modal="true"
      role="dialog"
      aria-label="Enchanted Kingdom Royal Entrance"
    >
      {/* 1. Grand Fairytale Castle in Background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "url(/fairy-castle.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center 35%",
          filter: "brightness(0.85) saturate(1.2)",
          opacity: 1,
          transform: doorsOpening ? "scale(1.15)" : "scale(1.02)",
          transition: "transform 2.8s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      />

      {/* 2. Royal Purple, Midnight Lavender, & Soft Pink Atmosphere Lighting */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 38%, rgba(107, 33, 168, 0.4) 0%, rgba(59, 7, 100, 0.78) 55%, rgba(11, 2, 23, 0.95) 100%)",
        }}
      />

      {/* 3. Glowing Golden Lights around the Castle & Magical Flowers Glow */}
      <div
        style={{
          position: "absolute",
          top: "20%",
          left: "50%",
          width: "420px",
          height: "320px",
          transform: "translate(-50%, -50%)",
          background: "radial-gradient(circle, rgba(255, 235, 150, 0.38) 0%, rgba(212, 175, 55, 0.15) 50%, transparent 75%)",
          filter: "blur(25px)",
          pointerEvents: "none",
          animation: "castleGlowPulse 4s infinite ease-in-out",
        }}
      />

      {/* Magical Flowers Silhouette & Soft Glow along Bottom */}
      <div
        style={{
          position: "absolute",
          bottom: "-20px",
          left: 0,
          width: "100%",
          height: "180px",
          background:
            "radial-gradient(ellipse at 50% 100%, rgba(192, 132, 252, 0.35) 0%, rgba(244, 114, 182, 0.2) 40%, transparent 80%)",
          pointerEvents: "none",
        }}
      />

      {/* 4. Fairy Dust & Twinkling Golden Stars */}
      {fairyDust.map((star) => (
        <span
          key={star.id}
          style={{
            position: "absolute",
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            borderRadius: "50%",
            backgroundColor: "#FFF",
            boxShadow: "0 0 6px #FFD700, 0 0 12px #FFF",
            animation: `entranceSparkle ${star.duration}s infinite ease-in-out`,
            animationDelay: `${star.delay}s`,
            pointerEvents: "none",
          }}
        />
      ))}

      {/* 5. Princess Standing Near Castle Entrance */}
      <div
        style={{
          position: "absolute",
          bottom: "4%",
          left: "6%",
          width: "140px",
          height: "220px",
          pointerEvents: "none",
          zIndex: 8,
          opacity: scene === "arrival" ? 0 : 0.95,
          transform: scene === "arrival" ? "translateY(25px)" : "translateY(0)",
          transition: "opacity 1.8s ease 0.6s, transform 1.8s ease 0.6s",
          filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.5)) drop-shadow(0 0 15px rgba(212, 175, 55, 0.4))",
        }}
      >
        <Image
          src="/cinderella-full.png"
          alt="Royal Princess Welcome"
          fill
          sizes="140px"
          style={{ objectFit: "contain" }}
        />
      </div>

      {/* 6. Mini Butterflies Flying Across the Scene (Scenes 2 & 3) */}
      {scene !== "arrival" &&
        miniButterflies.map((bf) => (
          <div
            key={bf.id}
            className="entrance-mini-butterfly"
            style={{
              position: "absolute",
              left: `${bf.x}%`,
              top: `${bf.y}%`,
              zIndex: bf.isForeground ? 45 : 12,
              pointerEvents: "none",
              ["--tx" as string]: `${bf.tx - bf.x}vw`,
              ["--ty" as string]: `${bf.ty - bf.y}vh`,
              animation: `flyCurvePath ${bf.duration}s infinite ease-in-out`,
              animationDelay: `${bf.delay}s`,
              filter: bf.isForeground ? "blur(0.5px)" : "none",
            }}
          >
            <RealisticButterflySVG color={bf.color} size={bf.size} flapSpeed={0.24 + (bf.id % 3) * 0.04} />
          </div>
        ))}

      {/* 7. Castle Grand Golden Entrance Doors Architecture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        {/* Left Golden Door */}
        <div
          className={`castle-door castle-door-left ${doorsOpening ? "door-open-left" : ""}`}
          style={{
            flex: 1,
            height: "100%",
            transformOrigin: "left center",
            transition: "transform 2.4s cubic-bezier(0.35, 0, 0.2, 1)",
            background:
              "linear-gradient(135deg, rgba(28, 8, 48, 0.72) 0%, rgba(55, 16, 80, 0.65) 50%, rgba(18, 4, 32, 0.75) 100%)",
            borderRight: "3px solid #D4AF37",
            boxShadow: "inset -15px 0 40px rgba(212, 175, 55, 0.4), inset 0 0 60px rgba(0, 0, 0, 0.65)",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            paddingRight: "32px",
            backdropFilter: "blur(2px)",
          }}
        >
          {/* Filigree Arch Carvings */}
          <div
            style={{
              position: "absolute",
              top: "12%",
              right: "42px",
              width: "110px",
              height: "76%",
              border: "2px solid rgba(212, 175, 55, 0.5)",
              borderRadius: "55px 0 0 20px",
            }}
          />
          {/* Left Handle */}
          <div
            style={{
              width: "20px",
              height: "65px",
              borderRadius: "10px",
              background: "linear-gradient(180deg, #FFE082, #D4AF37, #996515)",
              boxShadow: "0 0 15px rgba(255, 215, 0, 0.8), 2px 4px 10px rgba(0,0,0,0.5)",
              border: "1px solid #FFF",
            }}
          />
        </div>

        {/* Right Golden Door */}
        <div
          className={`castle-door castle-door-right ${doorsOpening ? "door-open-right" : ""}`}
          style={{
            flex: 1,
            height: "100%",
            transformOrigin: "right center",
            transition: "transform 2.4s cubic-bezier(0.35, 0, 0.2, 1)",
            background:
              "linear-gradient(225deg, rgba(28, 8, 48, 0.72) 0%, rgba(55, 16, 80, 0.65) 50%, rgba(18, 4, 32, 0.75) 100%)",
            borderLeft: "3px solid #D4AF37",
            boxShadow: "inset 15px 0 40px rgba(212, 175, 55, 0.4), inset 0 0 60px rgba(0, 0, 0, 0.65)",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingLeft: "32px",
            backdropFilter: "blur(2px)",
          }}
        >
          {/* Filigree Arch Carvings */}
          <div
            style={{
              position: "absolute",
              top: "12%",
              left: "42px",
              width: "110px",
              height: "76%",
              border: "2px solid rgba(212, 175, 55, 0.5)",
              borderRadius: "0 55px 20px 0",
            }}
          />
          {/* Right Handle */}
          <div
            style={{
              width: "20px",
              height: "65px",
              borderRadius: "10px",
              background: "linear-gradient(180deg, #FFE082, #D4AF37, #996515)",
              boxShadow: "0 0 15px rgba(255, 215, 0, 0.8), -2px 4px 10px rgba(0,0,0,0.5)",
              border: "1px solid #FFF",
            }}
          />
        </div>
      </div>

      {/* 8. Radiant Golden Light Shining from Inside Opened Doors */}
      <div
        className={`golden-entrance-radiance ${doorsOpening ? "radiance-burst" : ""}`}
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, rgba(255, 255, 240, 0.98) 0%, rgba(255, 215, 0, 0.85) 35%, rgba(168, 85, 247, 0.4) 75%, transparent 100%)",
          opacity: 0,
          pointerEvents: "none",
          zIndex: 15,
          transition: "opacity 1.4s ease, transform 1.8s ease",
          transform: doorsOpening ? "scale(2.4)" : "scale(0.8)",
        }}
      />

      {/* 9. Swarm of Mini Butterflies Bursting Through Open Doors */}
      {burstSwarm && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 35,
            pointerEvents: "none",
          }}
        >
          {burstButterflies.map((bf) => (
            <div
              key={bf.id}
              className="burst-outward-butterfly"
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                ["--tx" as string]: bf.tx,
                ["--ty" as string]: bf.ty,
                animationDelay: `${bf.delay}s`,
              }}
            >
              <RealisticButterflySVG color={bf.color} size={bf.size} flapSpeed={0.18} />
            </div>
          ))}
        </div>
      )}

      {/* 10. Scene 3 – Royal Welcome Card with Celebrant Photo & Enter Button */}
      <div
        className={`entrance-card-container ${scene === "welcome" || scene === "grand-entrance" ? "card-visible" : "card-hidden"} ${doorsOpening ? "card-leaving" : ""}`}
        style={{
          position: "relative",
          zIndex: 30,
          maxWidth: "540px",
          width: "90%",
          textAlign: "center",
          padding: "36px 26px",
          borderRadius: "32px",
          background:
            "linear-gradient(135deg, rgba(28, 8, 48, 0.9) 0%, rgba(52, 14, 82, 0.86) 60%, rgba(18, 4, 32, 0.94) 100%)",
          border: "2px solid rgba(212, 175, 55, 0.7)",
          boxShadow:
            "0 25px 60px rgba(0,0,0,0.7), 0 0 50px rgba(212, 175, 55, 0.28), inset 0 0 35px rgba(255, 215, 0, 0.16)",
          backdropFilter: "blur(16px)",
          color: "#FFF",
        }}
      >
        {/* Royal Crown Crest */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "52px",
            height: "52px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #FFE082, #D4AF37)",
            color: "#3B0764",
            boxShadow: "0 0 25px rgba(255, 215, 0, 0.85)",
            marginBottom: "12px",
            animation: "crestBob 3.2s infinite ease-in-out",
          }}
        >
          <Crown size={28} />
        </div>

        {/* Scene 3 Royal Welcome Lines */}
        <p
          style={{
            fontFamily: "var(--font-cormorant), serif",
            fontStyle: "italic",
            fontSize: "clamp(16px, 3.5vw, 20px)",
            color: "#FDE68A",
            marginBottom: "4px",
            letterSpacing: "0.5px",
          }}
        >
          &ldquo;Once Upon a Birthday...&rdquo;
        </p>

        <h1
          style={{
            fontFamily: "var(--font-cinzel), serif",
            fontSize: "clamp(20px, 4.5vw, 30px)",
            fontWeight: 700,
            lineHeight: 1.25,
            letterSpacing: "2px",
            textTransform: "uppercase",
            background: "linear-gradient(135deg, #FFFFFF 20%, #FDE68A 65%, #F59E0B 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            marginBottom: "18px",
          }}
        >
          Welcome to the Enchanted Kingdom
        </h1>

        {/* 3. Birthday Princess Photo (Circular Frame with Conic Glow & Floating Sparkles) */}
        <div
          style={{
            position: "relative",
            display: "inline-block",
            margin: "0 auto 18px",
          }}
        >
          {/* Animated Conic Halo Aura */}
          <div
            style={{
              position: "absolute",
              inset: "-8px",
              borderRadius: "50%",
              background:
                "conic-gradient(from 0deg, #FFE082, #F472B6, #C084FC, #60A5FA, #FFE082)",
              filter: "blur(9px)",
              opacity: 0.85,
              animation: "haloSpin 8s linear infinite",
            }}
          />

          {/* Tiny Butterflies Resting/Floating beside Frame */}
          <div
            style={{
              position: "absolute",
              top: "-12px",
              right: "-14px",
              zIndex: 4,
              animation: "photoBfFloat1 4.5s infinite ease-in-out",
            }}
          >
            <RealisticButterflySVG color="champagne-gold" size={26} flapSpeed={0.25} />
          </div>
          <div
            style={{
              position: "absolute",
              bottom: "2px",
              left: "-14px",
              zIndex: 4,
              animation: "photoBfFloat2 4s infinite ease-in-out",
            }}
          >
            <RealisticButterflySVG color="blush-pink" size={24} flapSpeed={0.26} />
          </div>

          {/* Golden Filigree Ring */}
          <div
            style={{
              position: "relative",
              width: "140px",
              height: "140px",
              borderRadius: "50%",
              padding: "4.5px",
              background: "linear-gradient(135deg, #FFF 0%, #FFE082 30%, #D4AF37 70%, #996515 100%)",
              boxShadow: "0 0 25px rgba(255, 215, 0, 0.75), inset 0 0 12px rgba(255, 255, 255, 0.7)",
              zIndex: 2,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                overflow: "hidden",
                position: "relative",
                backgroundColor: "#2E1065",
              }}
            >
              <Image
                src={celebrantPhoto}
                alt={celebrantName}
                fill
                sizes="140px"
                priority
                style={{
                  objectFit: "cover",
                  objectPosition: "center 22%",
                }}
              />
            </div>
          </div>
        </div>

        {/* Celebrant Name */}
        <h2
          style={{
            fontFamily: "var(--font-cinzel), serif",
            fontSize: "clamp(18px, 4vw, 22px)",
            color: "#FFF",
            letterSpacing: "1px",
            marginBottom: "20px",
          }}
        >
          {celebrantName}
        </h2>

        {/* ENTER THE KINGDOM Interactive Golden Button */}
        <button
          onClick={handleEnterKingdom}
          disabled={doorsOpening}
          style={{
            fontFamily: "var(--font-cinzel), serif",
            fontSize: "14px",
            fontWeight: 700,
            letterSpacing: "2.5px",
            textTransform: "uppercase",
            color: "#3B0764",
            background: "linear-gradient(135deg, #FFF 0%, #FDE68A 35%, #F59E0B 80%, #D97706 100%)",
            border: "none",
            borderRadius: "50px",
            padding: "15px 34px",
            cursor: doorsOpening ? "default" : "pointer",
            boxShadow:
              "0 8px 30px rgba(245, 158, 11, 0.6), 0 0 35px rgba(255, 215, 0, 0.4), inset 0 1px 2px #FFF",
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            transition: "transform 0.25s ease, box-shadow 0.25s ease",
            position: "relative",
            animation: "buttonGlowPulse 2.8s infinite ease-in-out",
          }}
          onMouseEnter={(e) => {
            if (!doorsOpening) {
              e.currentTarget.style.transform = "scale(1.05)";
              e.currentTarget.style.boxShadow =
                "0 12px 38px rgba(245, 158, 11, 0.8), 0 0 45px rgba(255, 215, 0, 0.65)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow =
              "0 8px 30px rgba(245, 158, 11, 0.6), 0 0 35px rgba(255, 215, 0, 0.4)";
          }}
        >
          <Sparkles size={17} />
          {doorsOpening ? "Opening Royal Castle..." : "ENTER THE KINGDOM"}
          <ArrowRight size={17} />
        </button>
      </div>

      {/* Animation Styles */}
      <style jsx>{`
        .door-open-left {
          transform: rotateY(-95deg) scaleX(0.7) !important;
        }

        .door-open-right {
          transform: rotateY(95deg) scaleX(0.7) !important;
        }

        .radiance-burst {
          opacity: 1 !important;
        }

        .card-hidden {
          opacity: 0;
          transform: scale(0.92) translateY(20px);
          pointer-events: none;
        }

        .card-visible {
          opacity: 1;
          transform: scale(1) translateY(0);
          transition: opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1), transform 1.2s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .card-leaving {
          transform: scale(1.1) translateY(-25px);
          opacity: 0;
          transition: transform 1.2s ease, opacity 1s ease;
        }

        .entrance-zoom-fadeout {
          opacity: 0;
          transform: scale(1.08);
          transition: opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.8s, transform 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.8s;
        }

        @keyframes entranceSparkle {
          0%,
          100% {
            opacity: 0.2;
            transform: scale(0.8);
          }
          50% {
            opacity: 1;
            transform: scale(1.3);
          }
        }

        @keyframes castleGlowPulse {
          0%,
          100% {
            opacity: 0.6;
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            opacity: 0.9;
            transform: translate(-50%, -50%) scale(1.15);
          }
        }

        @keyframes buttonGlowPulse {
          0%,
          100% {
            box-shadow: 0 8px 30px rgba(245, 158, 11, 0.6), 0 0 30px rgba(255, 215, 0, 0.35);
          }
          50% {
            box-shadow: 0 10px 40px rgba(245, 158, 11, 0.85), 0 0 50px rgba(255, 215, 0, 0.7);
          }
        }

        @keyframes crestBob {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-4px);
          }
        }

        @keyframes haloSpin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes photoBfFloat1 {
          0%,
          100% {
            transform: translate(0, 0) rotate(8deg);
          }
          50% {
            transform: translate(8px, -10px) rotate(-6deg);
          }
        }

        @keyframes photoBfFloat2 {
          0%,
          100% {
            transform: translate(0, 0) rotate(-10deg);
          }
          50% {
            transform: translate(-8px, 8px) rotate(6deg);
          }
        }

        @keyframes flyCurvePath {
          0% {
            transform: translate(0, 0) rotate(10deg);
          }
          25% {
            transform: translate(calc(var(--tx) * 0.3), calc(var(--ty) * 0.15 - 20px)) rotate(-15deg);
          }
          50% {
            transform: translate(calc(var(--tx) * 0.6 + 25px), calc(var(--ty) * 0.5 + 15px)) rotate(18deg);
          }
          75% {
            transform: translate(calc(var(--tx) * 0.85 - 15px), calc(var(--ty) * 0.8 - 25px)) rotate(-10deg);
          }
          100% {
            transform: translate(var(--tx), var(--ty)) rotate(5deg);
          }
        }

        @keyframes burstOutward {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.2);
          }
          20% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1.3);
          }
        }

        .burst-outward-butterfly {
          animation: burstOutward 2.1s forwards cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </div>
  );
}
