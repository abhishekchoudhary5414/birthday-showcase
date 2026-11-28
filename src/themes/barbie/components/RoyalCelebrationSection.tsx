"use client";

import React from "react";
import confetti from "canvas-confetti";
import { Sparkles, Heart, Crown, Flower2, Music2 } from "lucide-react";
import { soundEffects } from "@/lib/soundEffects";

export default function RoyalCelebrationSection() {
  const triggerConfettiExplosion = () => {
    soundEffects.playFanfare();
    confetti({
      particleCount: 150,
      spread: 120,
      origin: { y: 0.6 },
      colors: ["#D6B36A", "#8B72B9", "#F6DCE8", "#FFF9F2", "#D89CAF", "#382344"],
    });
  };

  return (
    <section
      id="celebration"
      style={{
        position: "relative",
        padding: "120px 20px 100px",
        overflow: "hidden",
        color: "#FFF9F2",
      }}
    >
      {/* Fairytale Castle & Blossom Background Layer */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: "url('/fairy-castle.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center center",
          opacity: 0.65,
          filter: "saturate(1.2) brightness(0.85)",
        }}
      />

      {/* Atmospheric Royal Backdrop */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(circle at 50% 50%, rgba(56, 35, 68, 0.45) 0%, rgba(56, 35, 68, 0.8) 80%, rgba(35, 18, 44, 0.95) 100%),
            linear-gradient(135deg, rgba(56, 35, 68, 0.6) 0%, rgba(82, 55, 98, 0.4) 50%, rgba(56, 35, 68, 0.7) 100%)
          `,
          pointerEvents: "none",
        }}
      />
      {/* Decorative Palace Floating Balloons and Light Orbs */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "8%",
          width: "48px",
          height: "64px",
          borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%",
          background: "radial-gradient(circle at 30% 30%, #F6DCE8, #D89CAF)",
          boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
          opacity: 0.6,
        }}
        className="floating-element"
      />
      <div
        style={{
          position: "absolute",
          top: "18%",
          right: "10%",
          width: "56px",
          height: "72px",
          borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%",
          background: "radial-gradient(circle at 30% 30%, #F3DC9B, #D6B36A)",
          boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
          opacity: 0.6,
          animationDelay: "1.5s",
        }}
        className="floating-element"
      />
      <div
        style={{
          position: "absolute",
          bottom: "15%",
          left: "12%",
          width: "44px",
          height: "58px",
          borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%",
          background: "radial-gradient(circle at 30% 30%, #B8A5DA, #8B72B9)",
          boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
          opacity: 0.5,
          animationDelay: "3s",
        }}
        className="floating-element"
      />

      <div style={{ maxWidth: "1000px", margin: "0 auto", textAlign: "center", position: "relative", zIndex: 10 }}>
        {/* Crown Badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(214, 179, 106, 0.18)",
            border: "1px solid rgba(214, 179, 106, 0.5)",
            padding: "8px 22px",
            borderRadius: "9999px",
            color: "var(--champagne-gold-light)",
            fontSize: "13px",
            letterSpacing: "3px",
            textTransform: "uppercase",
            fontWeight: 700,
            marginBottom: "20px",
          }}
        >
          <Flower2 size={16} /> The Grand Regal Banquet <Flower2 size={16} />
        </div>

        <h2
          style={{
            fontFamily: "var(--font-royal)",
            fontSize: "clamp(32px, 6vw, 56px)",
            fontWeight: 900,
            marginBottom: "18px",
            lineHeight: 1.15,
            color: "#FFF9F2",
          }}
        >
          A Royal Celebration Like <span className="gold-gradient-text">No Other</span>
        </h2>

        <p
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(18px, 3.5vw, 24px)",
            color: "var(--soft-blush-pink)",
            lineHeight: 1.6,
            maxWidth: "760px",
            margin: "0 auto 40px",
          }}
        >
          Immerse yourself in candlelit palace gardens, the perfume of fresh lavender blossoms, melodic orchestral waltzes, and the finest culinary delicacies crafted for Her Highness.
        </p>

        {/* 3 Royal Highlights */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "24px",
            marginBottom: "50px",
            textAlign: "left",
          }}
        >
          <div
            style={{
              background: "rgba(255, 255, 255, 0.08)",
              backdropFilter: "blur(14px)",
              padding: "28px",
              borderRadius: "20px",
              border: "1px solid rgba(214, 179, 106, 0.35)",
            }}
          >
            <div style={{ color: "var(--champagne-gold)", marginBottom: "14px" }}>
              <Crown size={30} />
            </div>
            <h3 style={{ fontFamily: "var(--font-royal)", fontSize: "18px", color: "var(--champagne-gold-light)", marginBottom: "8px" }}>
              The Imperial Crown Gala
            </h3>
            <p style={{ fontSize: "14px", color: "var(--soft-blush-pink)", lineHeight: 1.6 }}>
              A grand processional ceremony with royal fanfare, heartfelt toasts from family and dignitaries, and crowning rites.
            </p>
          </div>

          <div
            style={{
              background: "rgba(255, 255, 255, 0.08)",
              backdropFilter: "blur(14px)",
              padding: "28px",
              borderRadius: "20px",
              border: "1px solid rgba(214, 179, 106, 0.35)",
            }}
          >
            <div style={{ color: "var(--dusty-rose)", marginBottom: "14px" }}>
              <Music2 size={30} />
            </div>
            <h3 style={{ fontFamily: "var(--font-royal)", fontSize: "18px", color: "var(--champagne-gold-light)", marginBottom: "8px" }}>
              Symphonic Starlight Ball
            </h3>
            <p style={{ fontSize: "14px", color: "var(--soft-blush-pink)", lineHeight: 1.6 }}>
              Dance beneath crystal chandeliers as classical chamber harpists transition into modern royal celebration anthems.
            </p>
          </div>

          <div
            style={{
              background: "rgba(255, 255, 255, 0.08)",
              backdropFilter: "blur(14px)",
              padding: "28px",
              borderRadius: "20px",
              border: "1px solid rgba(214, 179, 106, 0.35)",
            }}
          >
            <div style={{ color: "var(--royal-lavender-light)", marginBottom: "14px" }}>
              <Sparkles size={30} />
            </div>
            <h3 style={{ fontFamily: "var(--font-royal)", fontSize: "18px", color: "var(--champagne-gold-light)", marginBottom: "8px" }}>
              Midnight Sparkler Finale
            </h3>
            <p style={{ fontSize: "14px", color: "var(--soft-blush-pink)", lineHeight: 1.6 }}>
              A breathtaking illuminated send-off with sparkling palace fountains, rose lanterns, and starry night wishes.
            </p>
          </div>
        </div>

        {/* Celebration Confetti Button */}
        <div style={{ marginBottom: "50px" }}>
          <button
            onClick={triggerConfettiExplosion}
            className="gold-button"
            style={{
              padding: "16px 36px",
              fontSize: "16px",
            }}
          >
            <Sparkles size={20} /> Shower Royal Confetti!
          </button>
        </div>

        {/* Closing Golden Quote */}
        <div
          style={{
            borderTop: "1px solid rgba(214, 179, 106, 0.35)",
            paddingTop: "40px",
            maxWidth: "680px",
            margin: "0 auto",
          }}
        >
          <Heart size={24} color="var(--dusty-rose)" style={{ margin: "0 auto 12px" }} />
          <p
            style={{
              fontFamily: "var(--font-serif)",
              fontStyle: "italic",
              fontSize: "clamp(22px, 4vw, 32px)",
              color: "var(--champagne-gold-light)",
              lineHeight: 1.4,
            }}
          >
            &ldquo;Every Princess Deserves Her Own Fairytale.&rdquo;
          </p>
          <span
            style={{
              display: "block",
              marginTop: "8px",
              fontSize: "13px",
              letterSpacing: "3px",
              color: "var(--soft-blush-pink)",
              textTransform: "uppercase",
            }}
          >
            In Honor of Princess Aurelia
          </span>
        </div>
      </div>
    </section>
  );
}
