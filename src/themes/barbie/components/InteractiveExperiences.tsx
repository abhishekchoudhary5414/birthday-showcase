"use client";

import React, { useState } from "react";
import confetti from "canvas-confetti";
import { Sparkles, Gift, Wand2, Star, Flame, RefreshCw, Heart } from "lucide-react";
import { soundEffects } from "@/lib/soundEffects";

const FORTUNES = [
  "May your year shine with the brilliance of a thousand golden crowns and infinite joy!",
  "A magnificent adventure awaits you under the starlight of the Lavender Kingdom.",
  "Your kindness and graceful spirit illuminate every room you enter like royalty.",
  "Fortune decrees that your deepest birthday wish is already on its royal path to you.",
  "May laughter ring through your halls and true friendships blossom like royal roses.",
  "The crown of wisdom, health, and limitless prosperity rests gently upon you this year.",
  "Every star in the celestial realm aligns today to celebrate your extraordinary existence!",
];

const SURPRISE_GIFTS = [
  {
    title: "A Golden Royal Tiara",
    desc: "Crafted by the master jewelers of the realm, studded with lavender amethyst & diamonds.",
    icon: "👑",
  },
  {
    title: "Enchanted Fairytale Mirror",
    desc: "Reflecting only kindness, inner glow, and boundless courage wherever you go.",
    icon: "🪞",
  },
  {
    title: "The Key to the Secret Rose Garden",
    desc: "Unlocking hidden palace fountains, fragrant jasmine paths, and eternal springtime.",
    icon: "🗝️",
  },
  {
    title: "A Celestial Pegasus Carriage",
    desc: "Guaranteed to sweep you off to dreamy adventures whenever life demands wonder.",
    icon: "🎠",
  },
];

export default function InteractiveExperiences() {
  // Fortune Jar state
  const [currentFortune, setCurrentFortune] = useState<string | null>(null);
  const [isJarShaking, setIsJarShaking] = useState(false);

  // Surprise Box state
  const [isBoxOpen, setIsBoxOpen] = useState(false);
  const [surpriseIndex, setSurpriseIndex] = useState(0);

  // Birthday Cake candles state (5 candles)
  const [candles, setCandles] = useState<boolean[]>([true, true, true, true, true]);
  const [allCandlesBlown, setAllCandlesBlown] = useState(false);

  // Handle Fortune Draw
  const handleDrawFortune = () => {
    soundEffects.playMagicSparkle();
    setIsJarShaking(true);
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * FORTUNES.length);
      setCurrentFortune(FORTUNES[randomIndex]);
      setIsJarShaking(false);
    }, 600);
  };

  // Handle Surprise Box
  const handleOpenBox = () => {
    if (!isBoxOpen) {
      soundEffects.playFanfare();
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#D6B36A", "#8B72B9", "#F6DCE8", "#FFF9F2"],
      });
    }
    setIsBoxOpen(!isBoxOpen);
    if (!isBoxOpen) {
      setSurpriseIndex((prev) => (prev + 1) % SURPRISE_GIFTS.length);
    }
  };

  // Handle Candle Click
  const handleBlowCandle = (index: number) => {
    if (!candles[index]) return;
    soundEffects.playCandleBlow();

    const newCandles = [...candles];
    newCandles[index] = false;
    setCandles(newCandles);

    // Check if all blown
    if (newCandles.every((c) => !c)) {
      setAllCandlesBlown(true);
      setTimeout(() => {
        soundEffects.playFanfare();
        confetti({
          particleCount: 120,
          spread: 100,
          origin: { y: 0.5 },
          colors: ["#D6B36A", "#8B72B9", "#F6DCE8", "#FFF9F2", "#D89CAF"],
        });
      }, 300);
    }
  };

  // Reset Candles
  const handleRelightCandles = () => {
    soundEffects.playMagicSparkle();
    setCandles([true, true, true, true, true]);
    setAllCandlesBlown(false);
  };

  return (
    <section
      id="interactive"
      style={{
        padding: "100px 20px",
        background: "linear-gradient(180deg, var(--ivory-white) 0%, rgba(246, 220, 232, 0.45) 50%, var(--ivory-white) 100%)",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto", textAlign: "center" }}>
        {/* Section Header */}
        <div style={{ marginBottom: "50px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--champagne-gold-dark)",
              fontFamily: "var(--font-sans)",
              fontSize: "13px",
              letterSpacing: "3px",
              textTransform: "uppercase",
              fontWeight: 700,
              marginBottom: "12px",
            }}
          >
            <Wand2 size={16} /> Interactive Enchantments <Wand2 size={16} />
          </div>
          <h2
            style={{
              fontFamily: "var(--font-royal)",
              fontSize: "clamp(28px, 5vw, 44px)",
              color: "var(--deep-royal-plum)",
              marginBottom: "14px",
            }}
          >
            Magical Royal Experiences
          </h2>
          <p
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "19px",
              color: "var(--text-secondary)",
              maxWidth: "650px",
              margin: "0 auto",
            }}
          >
            Tap into fairytale wonders: draw mystical fortunes, unbox royal surprises, and make your wish on the birthday cake.
          </p>
        </div>

        {/* 3 Major Interactive Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "32px",
            alignItems: "stretch",
          }}
        >
          {/* EXPERIENCE 1: The Royal Fortune Jar */}
          <div
            className="card-glass"
            style={{
              padding: "36px 24px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              position: "relative",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "14px",
                letterSpacing: "2px",
                color: "var(--champagne-gold-dark)",
                textTransform: "uppercase",
                fontWeight: 700,
                marginBottom: "8px",
              }}
            >
              Enchanted Oracle
            </div>
            <h3
              style={{
                fontFamily: "var(--font-royal)",
                fontSize: "22px",
                color: "var(--deep-royal-plum)",
                marginBottom: "18px",
              }}
            >
              The Royal Fortune Jar
            </h3>

            {/* Glass Jar Graphic */}
            <div
              onClick={handleDrawFortune}
              style={{
                cursor: "pointer",
                width: "150px",
                height: "170px",
                background: "linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(216, 156, 175, 0.25) 100%)",
                borderRadius: "30px 30px 40px 40px",
                border: "3px solid rgba(214, 179, 106, 0.6)",
                boxShadow: "0 10px 30px rgba(139, 114, 185, 0.25), inset 0 0 20px rgba(255,255,255,0.6)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                marginBottom: "20px",
                transform: isJarShaking ? "rotate(-5deg) scale(1.05)" : "rotate(0) scale(1)",
                transition: "transform 0.2s ease",
              }}
            >
              {/* Jar Lid */}
              <div
                style={{
                  position: "absolute",
                  top: "-14px",
                  width: "100px",
                  height: "16px",
                  background: "linear-gradient(135deg, var(--champagne-gold), var(--champagne-gold-light))",
                  borderRadius: "8px 8px 3px 3px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: "-22px",
                  width: "20px",
                  height: "10px",
                  background: "var(--champagne-gold-dark)",
                  borderRadius: "6px 6px 0 0",
                }}
              />

              {/* Glowing Stars Inside Jar */}
              <div style={{ display: "flex", gap: "10px", animation: "sparkleGlow 2.5s infinite" }}>
                <Star size={24} fill="#D6B36A" color="#D6B36A" />
                <Sparkles size={28} color="#8B72B9" />
                <Star size={20} fill="#D89CAF" color="#D89CAF" />
              </div>
              <span style={{ fontSize: "12px", color: "var(--deep-royal-plum)", fontWeight: 600, marginTop: "10px" }}>
                Click to Shake
              </span>
            </div>

            <button onClick={handleDrawFortune} className="royal-button" style={{ marginBottom: "16px", fontSize: "13px" }}>
              <Sparkles size={16} /> Draw Royal Blessing
            </button>

            {/* Revealed Fortune Display */}
            {currentFortune ? (
              <div
                style={{
                  marginTop: "auto",
                  padding: "16px",
                  background: "rgba(255, 255, 255, 0.85)",
                  borderRadius: "14px",
                  border: "1px dashed var(--champagne-gold)",
                  fontFamily: "var(--font-serif)",
                  fontSize: "16px",
                  fontStyle: "italic",
                  color: "var(--deep-royal-plum)",
                  lineHeight: 1.5,
                  animation: "fadeIn 0.4s ease",
                }}
              >
                &ldquo;{currentFortune}&rdquo;
              </div>
            ) : (
              <p style={{ marginTop: "auto", fontSize: "13px", color: "var(--text-light)" }}>
                Touch the crystal jar to reveal today&apos;s royal fortune.
              </p>
            )}
          </div>

          {/* EXPERIENCE 2: Interactive Princess Birthday Cake */}
          <div
            className="card-glass"
            style={{
              padding: "36px 24px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              position: "relative",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "14px",
                letterSpacing: "2px",
                color: "var(--champagne-gold-dark)",
                textTransform: "uppercase",
                fontWeight: 700,
                marginBottom: "8px",
              }}
            >
              Make A Wish
            </div>
            <h3
              style={{
                fontFamily: "var(--font-royal)",
                fontSize: "22px",
                color: "var(--deep-royal-plum)",
                marginBottom: "18px",
              }}
            >
              The Royal Cake Celebration
            </h3>

            {/* Cake Visual representation */}
            <div
              style={{
                position: "relative",
                width: "220px",
                height: "170px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                marginBottom: "20px",
              }}
            >
              {/* Interactive Royal Cake Photo & Candles overlay */}
              <div
                style={{
                  position: "relative",
                  width: "180px",
                  height: "180px",
                  borderRadius: "20px",
                  overflow: "hidden",
                  border: "3px solid var(--champagne-gold)",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.25)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/princess-cake.jpg"
                  alt="Princess Royal Birthday Cake"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />

                {/* Candles Row overlay atop the cake */}
                <div
                  style={{
                    position: "absolute",
                    top: "12px",
                    left: 0,
                    right: 0,
                    display: "flex",
                    justifyContent: "center",
                    gap: "14px",
                    zIndex: 10,
                    background: "rgba(0,0,0,0.35)",
                    padding: "6px 0",
                    backdropFilter: "blur(4px)",
                  }}
                >
                  {candles.map((isLit, i) => (
                    <div
                      key={i}
                      onClick={() => handleBlowCandle(i)}
                      title={isLit ? "Click candle to blow it out!" : "Candle blown out"}
                      style={{
                        cursor: isLit ? "pointer" : "default",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                      }}
                    >
                      {/* Flame */}
                      <div
                        style={{
                          height: "16px",
                          opacity: isLit ? 1 : 0,
                          transform: isLit ? "scale(1)" : "scale(0)",
                          transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                        }}
                      >
                        <Flame size={16} color="#FF9900" fill="#FFCC00" className="sparkle-element" />
                      </div>
                      {/* Candle body */}
                      <div
                        style={{
                          width: "6px",
                          height: "18px",
                          background: "repeating-linear-gradient(45deg, #D6B36A, #D6B36A 3px, #FFF9F2 3px, #FFF9F2 6px)",
                          borderRadius: "2px",
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Cake Status */}
            {allCandlesBlown ? (
              <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px", alignItems: "center" }}>
                <p style={{ color: "var(--deep-royal-plum)", fontWeight: 700, fontSize: "15px" }}>
                  🎉 All Wishes Granted! Happy Birthday! 🎉
                </p>
                <button onClick={handleRelightCandles} className="gold-button" style={{ fontSize: "13px", padding: "8px 18px" }}>
                  <RefreshCw size={14} /> Relight Royal Candles
                </button>
              </div>
            ) : (
              <div style={{ marginTop: "auto" }}>
                <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", marginBottom: "8px" }}>
                  Blow out all {candles.filter((c) => c).length} candles to trigger the celebration!
                </p>
                <button
                  onClick={() => {
                    candles.forEach((_, i) => handleBlowCandle(i));
                  }}
                  className="royal-button"
                  style={{ fontSize: "12px", padding: "8px 16px" }}
                >
                  Blow Out All Together
                </button>
              </div>
            )}
          </div>

          {/* EXPERIENCE 3: Princess Surprise Box */}
          <div
            className="card-glass"
            style={{
              padding: "36px 24px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              position: "relative",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "14px",
                letterSpacing: "2px",
                color: "var(--champagne-gold-dark)",
                textTransform: "uppercase",
                fontWeight: 700,
                marginBottom: "8px",
              }}
            >
              Royal Gift Vault
            </div>
            <h3
              style={{
                fontFamily: "var(--font-royal)",
                fontSize: "22px",
                color: "var(--deep-royal-plum)",
                marginBottom: "18px",
              }}
            >
              Princess Surprise Box
            </h3>

            {/* Gift Box Graphic */}
            <div
              onClick={handleOpenBox}
              style={{
                cursor: "pointer",
                width: "150px",
                height: "170px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                marginBottom: "20px",
              }}
            >
              {/* Ribbon Bow */}
              <div
                style={{
                  position: "absolute",
                  top: isBoxOpen ? "2px" : "18px",
                  fontSize: "36px",
                  transition: "all 0.4s ease",
                  transform: isBoxOpen ? "scale(1.2) translateY(-10px)" : "scale(1)",
                  zIndex: 20,
                }}
              >
                🎀
              </div>

              {/* Box Lid */}
              <div
                style={{
                  width: "140px",
                  height: "30px",
                  background: "linear-gradient(135deg, #D89CAF, #BE7389)",
                  borderRadius: "8px",
                  border: "2px solid #D6B36A",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
                  transform: isBoxOpen ? "translateY(-24px) rotate(-6deg)" : "translateY(0) rotate(0)",
                  transition: "all 0.4s ease",
                  zIndex: 15,
                }}
              />

              {/* Box Body */}
              <div
                style={{
                  width: "125px",
                  height: "90px",
                  background: "linear-gradient(180deg, #F6DCE8 0%, #D89CAF 100%)",
                  borderRadius: "0 0 16px 16px",
                  border: "2px solid #D6B36A",
                  boxShadow: "0 10px 24px rgba(56, 35, 68, 0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* Vertical Gold Ribbon */}
                <div
                  style={{
                    position: "absolute",
                    width: "22px",
                    height: "100%",
                    background: "linear-gradient(180deg, #D6B36A, #F3DC9B)",
                  }}
                />
                <Gift size={32} color="#FFF9F2" style={{ zIndex: 5 }} />
              </div>
            </div>

            <button onClick={handleOpenBox} className="gold-button" style={{ marginBottom: "16px", fontSize: "13px" }}>
              <Heart size={16} fill="var(--deep-royal-plum)" /> {isBoxOpen ? "Close Gift Box" : "Unwrap Royal Surprise"}
            </button>

            {/* Revealed Surprise */}
            {isBoxOpen ? (
              <div
                style={{
                  marginTop: "auto",
                  padding: "16px",
                  background: "rgba(255, 255, 255, 0.9)",
                  borderRadius: "14px",
                  border: "1px solid var(--champagne-gold)",
                  textAlign: "center",
                  animation: "fadeIn 0.3s ease",
                }}
              >
                <div style={{ fontSize: "28px", marginBottom: "4px" }}>{SURPRISE_GIFTS[surpriseIndex].icon}</div>
                <h4 style={{ fontFamily: "var(--font-royal)", fontSize: "15px", color: "var(--deep-royal-plum)" }}>
                  {SURPRISE_GIFTS[surpriseIndex].title}
                </h4>
                <p style={{ fontSize: "12.5px", color: "var(--text-secondary)", marginTop: "4px" }}>
                  {SURPRISE_GIFTS[surpriseIndex].desc}
                </p>
              </div>
            ) : (
              <p style={{ marginTop: "auto", fontSize: "13px", color: "var(--text-light)" }}>
                Click to unlock royal treasures prepared for Princess Aurelia.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
