"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { Sparkles, Calendar, Heart, ArrowDown } from "lucide-react";
import { soundEffects } from "@/lib/soundEffects";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function HeroSection({
  celebrantPhoto,
  celebrantName,
  eventDate = "2026-12-12",
  eventTime = "18:00",
  timezone = "+05:30",
  venueName = "Grand Crystal Palace Pavilion",
}: {
  celebrantPhoto?: string;
  celebrantName?: string;
  eventDate?: string;
  eventTime?: string;
  timezone?: string;
  venueName?: string;
}) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 14,
    hours: 8,
    minutes: 42,
    seconds: 15,
  });

  // Target Birthday date
  useEffect(() => {
    // Set target date 18 days from now
    const safeTime = (eventTime || "18:00").slice(0, 5);
    const targetDate = new Date(`${eventDate}T${safeTime}:00${timezone}`);

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;

      if (distance < 0) {
        clearInterval(timer);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [eventDate, eventTime, timezone]);

  const handleEnterCelebration = () => {
    soundEffects.playFanfare();
    confetti({
      particleCount: 100,
      spread: 90,
      origin: { y: 0.6 },
      colors: ["#D6B36A", "#8B72B9", "#F6DCE8", "#FFF9F2", "#D89CAF"],
    });

    const celebrationSection = document.querySelector("#celebration");
    if (celebrationSection) {
      celebrationSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="hero"
      style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "120px 20px 60px 20px",
        overflow: "hidden",
        background: `
          radial-gradient(circle at 50% 20%, rgba(216, 156, 175, 0.35) 0%, rgba(56, 35, 68, 0.85) 75%, var(--deep-royal-plum) 100%),
          linear-gradient(135deg, #382344 0%, #685094 50%, #382344 100%)
        `,
      }}
    >
      {/* Enchanted Fairytale Blossom Castle Real Background Layer - Vivid and Prominent */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: "url('/fairy-castle.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center 25%",
          opacity: 0.88,
          filter: "saturate(1.25) contrast(1.08) brightness(0.95)",
          transform: "scale(1.02)",
        }}
      />

      {/* Subtle Atmospheric Vignette to Keep Golden Text Readable */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(circle at 50% 50%, rgba(56, 35, 68, 0.45) 0%, rgba(56, 35, 68, 0.75) 80%, rgba(35, 18, 44, 0.95) 100%),
            linear-gradient(180deg, rgba(56, 35, 68, 0.5) 0%, transparent 40%, rgba(56, 35, 68, 0.85) 100%)
          `,
          pointerEvents: "none",
        }}
      />

      {/* Floating Golden Stars & Sparkles */}
      <div style={{ position: "absolute", top: "15%", left: "10%", pointerEvents: "none" }} className="sparkle-element">
        <Sparkles size={28} color="#D6B36A" />
      </div>
      <div style={{ position: "absolute", top: "25%", right: "12%", pointerEvents: "none", animationDelay: "1.2s" }} className="sparkle-element">
        <Sparkles size={34} color="#F6DCE8" />
      </div>
      <div style={{ position: "absolute", bottom: "30%", left: "15%", pointerEvents: "none", animationDelay: "2.1s" }} className="sparkle-element">
        <Sparkles size={24} color="#D6B36A" />
      </div>

      {/* Main Content Container */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          maxWidth: "880px",
          textAlign: "center",
          color: "#FFF9F2",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Crown Badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(214, 179, 106, 0.18)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(214, 179, 106, 0.5)",
            padding: "8px 22px",
            borderRadius: "9999px",
            marginBottom: "24px",
            color: "var(--champagne-gold-light)",
            fontSize: "13px",
            letterSpacing: "2.5px",
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          <Sparkles size={16} /> A Royal Fairytale Celebration <Sparkles size={16} />
        </div>

        {/* Princess Royal Portrait Frame */}
        <div
          style={{
            position: "relative",
            marginBottom: "28px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {/* Glowing Animated Ambient Halo */}
          <div
            style={{
              position: "absolute",
              width: "clamp(190px, 28vw, 240px)",
              height: "clamp(190px, 28vw, 240px)",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(214, 179, 106, 0.55) 0%, rgba(139, 114, 185, 0.4) 60%, transparent 75%)",
              filter: "blur(18px)",
              animation: "sparkleGlow 4s ease-in-out infinite",
            }}
          />

          {/* Golden Filigree Portrait Ring */}
          <div
            style={{
              position: "relative",
              width: "clamp(180px, 26vw, 220px)",
              height: "clamp(180px, 26vw, 220px)",
              borderRadius: "50%",
              padding: "6px",
              background: "linear-gradient(135deg, #F5E1A4 0%, #D6B36A 45%, #8B72B9 80%, #D89CAF 100%)",
              boxShadow: "0 14px 40px rgba(0, 0, 0, 0.45), 0 0 25px rgba(214, 179, 106, 0.5)",
            }}
          >
            {/* Top Miniature Crown on Frame */}
            <div
              style={{
                position: "absolute",
                top: "-18px",
                left: "50%",
                transform: "translateX(-50%)",
                background: "linear-gradient(135deg, #F3DC9B, #D6B36A)",
                padding: "6px 10px",
                borderRadius: "50px",
                border: "2px solid #FFF9F2",
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                zIndex: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Sparkles size={16} color="#382344" />
            </div>

            {/* Inner Image Container */}
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                overflow: "hidden",
                border: "3px solid #FFF9F2",
                position: "relative",
                background: "var(--deep-royal-plum)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={celebrantPhoto || "/princess-aurelia.jpg"}
                alt={celebrantName || "Princess Aurelia"}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center 20%",
                  transform: "scale(1.05)",
                  transition: "transform 0.4s ease",
                }}
              />
            </div>
          </div>
        </div>

        {/* Royalty Headline */}
        <p
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(22px, 4vw, 32px)",
            fontStyle: "italic",
            color: "var(--soft-blush-pink)",
            marginBottom: "8px",
            textShadow: "0 2px 10px rgba(0,0,0,0.4)",
          }}
        >
          Once Upon a Birthday...
        </p>

        <h1
          style={{
            fontFamily: "var(--font-royal)",
            fontSize: "clamp(38px, 8vw, 76px)",
            lineHeight: 1.1,
            fontWeight: 900,
            marginBottom: "14px",
            letterSpacing: "2px",
            color: "#FFF9F2",
            textShadow: "0 4px 20px rgba(0,0,0,0.6)",
          }}
        >
          <span className="gold-gradient-text">{celebrantName || "Princess Aurelia"}</span>
        </h1>

        <p
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(18px, 3.5vw, 26px)",
            color: "var(--champagne-gold-light)",
            letterSpacing: "1px",
            marginBottom: "28px",
            maxWidth: "680px",
          }}
        >
          A Royal Celebration Awaits You! Step into an enchanted realm of majesty, laughter, and timeless memories.
        </p>

        {/* Date & Location Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "16px",
            marginBottom: "38px",
            color: "#FFF9F2",
            fontSize: "15px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255, 255, 255, 0.08)",
              padding: "8px 18px",
              borderRadius: "9999px",
              border: "1px solid rgba(214, 179, 106, 0.35)",
            }}
          >
            <Calendar size={17} color="var(--champagne-gold)" />
            <span>{eventDate} • {eventTime}</span>
          </div>
        </div>

        {/* Royal Countdown Timer */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "clamp(10px, 2vw, 20px)",
            maxWidth: "540px",
            width: "100%",
            marginBottom: "40px",
          }}
        >
          {[
            { label: "DAYS", value: timeLeft.days },
            { label: "HOURS", value: timeLeft.hours },
            { label: "MINUTES", value: timeLeft.minutes },
            { label: "SECONDS", value: timeLeft.seconds },
          ].map((item, index) => (
            <div
              key={index}
              style={{
                background: "rgba(56, 35, 68, 0.75)",
                backdropFilter: "blur(14px)",
                border: "1px solid rgba(214, 179, 106, 0.4)",
                borderRadius: "16px",
                padding: "16px 10px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-royal)",
                  fontSize: "clamp(26px, 5vw, 40px)",
                  fontWeight: 900,
                  color: "var(--champagne-gold-light)",
                  lineHeight: 1,
                  marginBottom: "4px",
                }}
              >
                {String(item.value).padStart(2, "0")}
              </span>
              <span
                style={{
                  fontSize: "11px",
                  letterSpacing: "2px",
                  fontWeight: 600,
                  color: "var(--soft-blush-pink)",
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={handleEnterCelebration}
            className="gold-button"
            style={{
              padding: "16px 36px",
              fontSize: "16px",
              letterSpacing: "1px",
            }}
          >
            <Sparkles size={20} /> Enter the Celebration
          </button>

          <a
            href="#invitation"
            className="royal-button"
            style={{
              padding: "16px 32px",
              fontSize: "15px",
              letterSpacing: "0.5px",
              background: "rgba(255, 255, 255, 0.12)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.3)",
            }}
          >
            Royal Invitation Card
          </a>
        </div>

        {/* Scroll Indicator */}
        <a
          href="#celebration"
          style={{
            marginTop: "48px",
            display: "inline-flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "6px",
            color: "var(--soft-blush-pink)",
            fontSize: "12px",
            letterSpacing: "1px",
            opacity: 0.8,
            transition: "opacity 0.2s ease",
          }}
        >
          <span>EXPLORE THE REALM</span>
          <ArrowDown size={18} className="floating-element" />
        </a>
      </div>
    </section>
  );
}
