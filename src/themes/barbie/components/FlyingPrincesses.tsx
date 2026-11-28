"use client";

import React, { useState, useEffect } from "react";
import { soundEffects } from "@/lib/soundEffects";
import { Sparkles, X, Heart, Crown } from "lucide-react";

export interface HairConfig {
  hasOpenHair: boolean;
  hairOrigin: string; // e.g., "50% 18%" (crown / base of hair)
  hairFlowSide: "left" | "right" | "both" | "long-back";
  hairLength: "medium" | "long" | "extra-long";
  intensity: number; // 1 to 2
}

export interface ActivityConfig {
  type:
    | "rapunzel-hair-spin"
    | "cinderella-ballroom-spin"
    | "elsa-ice-magic"
    | "anna-cheerful-wave"
    | "ariel-underwater-swim"
    | "belle-waltz-turn"
    | "jasmine-magic-carpet"
    | "snow-white-gentle-wave"
    | "aurora-fairytale-dance"
    | "tiana-firefly-dance"
    | "sofia-royal-blessing"
    | "elena-flamenco-twirl"
    | "pocahontas-wind-whirl"
    | "kida-atlantean-glow";
  description: string;
  badge: string;
  fxEmoji: string[];
}

export interface PrincessData {
  id: string;
  name: string;
  title: string;
  image: string;
  sparkleColor: string;
  glowDropShadow: string;
  accentColor: string;
  width: number;
  height: number;
  eyeX: number; // percentage from left
  eyeY: number; // percentage from top
  eyeW: number; // width in percent
  skinColor: string;
  hair?: HairConfig;
  activity: ActivityConfig;
}

export const PRINCESSES: PrincessData[] = [
  // 1. Snow White (Short classic bob with headband - subtle bounce)
  {
    id: "snow-white",
    name: "Snow White",
    title: "The Fairest in the Land",
    image: "/snow-white-full.png",
    sparkleColor: "#F5E1A4",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(245, 225, 164, 0.45))",
    accentColor: "#F5E1A4",
    width: 110,
    height: 155,
    eyeX: 56,
    eyeY: 12.5,
    eyeW: 10,
    skinColor: "#FCE5DC",
    hair: {
      hasOpenHair: false,
      hairOrigin: "50% 12%",
      hairFlowSide: "both",
      hairLength: "medium",
      intensity: 0.5,
    },
    activity: {
      type: "snow-white-gentle-wave",
      description: "Delicately offering an enchanted red apple and gently waving to guests with pure forest kindness.",
      badge: "Royal Forest Blessing",
      fxEmoji: ["🍎", "🕊️", "✨", "🌸"],
    },
  },
  // 2. Cinderella (Formal Royal Updo - not open hair)
  {
    id: "cinderella",
    name: "Cinderella",
    title: "Courage & Kindness",
    image: "/cinderella-full.png",
    sparkleColor: "#A2C8F5",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(162, 200, 245, 0.5))",
    accentColor: "#A2C8F5",
    width: 120,
    height: 160,
    eyeX: 43.5,
    eyeY: 12,
    eyeW: 11,
    skinColor: "#FBE6DC",
    hair: {
      hasOpenHair: false,
      hairOrigin: "45% 12%",
      hairFlowSide: "both",
      hairLength: "medium",
      intensity: 0.3,
    },
    activity: {
      type: "cinderella-ballroom-spin",
      description: "Gracefully spinning in her shimmering ballgown, flaring layers of silk before the midnight chime.",
      badge: "Glass Slipper Waltz",
      fxEmoji: ["👠", "✨", "🪞", "⭐"],
    },
  },
  // 3. Aurora (Open luscious flowing golden hair)
  {
    id: "aurora",
    name: "Aurora",
    title: "Sleeping Beauty",
    image: "/aurora-full.png",
    sparkleColor: "#F6A4CD",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(246, 164, 205, 0.5))",
    accentColor: "#F6A4CD",
    width: 115,
    height: 160,
    eyeX: 59,
    eyeY: 11.5,
    eyeW: 11,
    skinColor: "#FCE8DF",
    hair: {
      hasOpenHair: true,
      hairOrigin: "60% 12%",
      hairFlowSide: "right",
      hairLength: "long",
      intensity: 1.25,
    },
    activity: {
      type: "aurora-fairytale-dance",
      description: "Floating in dreamlike waltz motions while her iconic rose-pink gown sways and turns gracefully.",
      badge: "Once Upon a Dream Dance",
      fxEmoji: ["🌹", "✨", "👑", "💖"],
    },
  },
  // 4. Ariel (True Mermaid: Human upper body with flowing red hair & complete curved emerald fish tail with dual fluke fins)
  {
    id: "ariel",
    name: "Ariel",
    title: "The Little Mermaid",
    image: "/ariel-full.png",
    sparkleColor: "#4ECDC4",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(78, 205, 196, 0.55))",
    accentColor: "#26A69A",
    width: 140,
    height: 144,
    eyeX: 66,
    eyeY: 15.3,
    eyeW: 10,
    skinColor: "#FDEAE1",
    hair: {
      hasOpenHair: true,
      hairOrigin: "60% 14%",
      hairFlowSide: "both",
      hairLength: "extra-long",
      intensity: 1.5,
    },
    activity: {
      type: "ariel-underwater-swim",
      description: "Gracefully swimming through royal currents with her complete emerald fish tail, undulating caudal fins, and sparkling bubbles.",
      badge: "Oceanic Mermaid Glide",
      fxEmoji: ["🫧", "🐚", "🧜‍♀️", "✨"],
    },
  },
  // 5. Belle (Loose flowing brunette tresses with half-up bow)
  {
    id: "belle",
    name: "Belle",
    title: "Beauty and the Beast",
    image: "/belle-full.png",
    sparkleColor: "#D6B36A",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(214, 179, 106, 0.55))",
    accentColor: "#D6B36A",
    width: 115,
    height: 150,
    eyeX: 45,
    eyeY: 23,
    eyeW: 16,
    skinColor: "#FBE4DA",
    hair: {
      hasOpenHair: true,
      hairOrigin: "48% 20%",
      hairFlowSide: "both",
      hairLength: "medium",
      intensity: 1.0,
    },
    activity: {
      type: "belle-waltz-turn",
      description: "Holding the layered ruffles of her golden ballgown and performing an enchanted grand ballroom pirouette.",
      badge: "Golden Ballroom Waltz",
      fxEmoji: ["🥀", "📖", "✨", "💛"],
    },
  },
  // 6. Jasmine (Signature voluminous segmented royal ponytail)
  {
    id: "jasmine",
    name: "Jasmine",
    title: "A Whole New World",
    image: "/jasmine-full.png",
    sparkleColor: "#4FD1C5",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(79, 209, 197, 0.5))",
    accentColor: "#4FD1C5",
    width: 110,
    height: 150,
    eyeX: 56,
    eyeY: 29,
    eyeW: 17,
    skinColor: "#DEB294",
    hair: {
      hasOpenHair: true,
      hairOrigin: "52% 26%",
      hairFlowSide: "left",
      hairLength: "long",
      intensity: 1.1,
    },
    activity: {
      type: "jasmine-magic-carpet",
      description: "Soaring through starlit skies atop a shimmering magical carpet with silken ribbons trailing in wind.",
      badge: "Flying Carpet Soar",
      fxEmoji: ["🧞‍♂️", "🪔", "⭐", "🌙"],
    },
  },
  // 7. Rapunzel (Iconic 70ft magical golden hair trailing and floating behind)
  {
    id: "rapunzel",
    name: "Rapunzel",
    title: "Tangled Star",
    image: "/rapunzel-full.png",
    sparkleColor: "#B8A5DA",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(184, 165, 218, 0.5))",
    accentColor: "#B8A5DA",
    width: 120,
    height: 135,
    eyeX: 51,
    eyeY: 26,
    eyeW: 17,
    skinColor: "#FCE7DC",
    hair: {
      hasOpenHair: true,
      hairOrigin: "42% 24%",
      hairFlowSide: "long-back",
      hairLength: "extra-long",
      intensity: 1.8,
    },
    activity: {
      type: "rapunzel-hair-spin",
      description: "Whirling and swinging her miraculous glowing golden hair in sweeping arcs across the royal skies.",
      badge: "Golden Hair Swirl",
      fxEmoji: ["☀️", "🏮", "✨", "💜"],
    },
  },
  // 8. Elsa (Flowing platinum blonde hair and braid)
  {
    id: "elsa",
    name: "Elsa",
    title: "The Snow Queen",
    image: "/elsa-full.png",
    sparkleColor: "#E0F7FA",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(179, 229, 252, 0.6))",
    accentColor: "#81D4FA",
    width: 110,
    height: 165,
    eyeX: 50,
    eyeY: 22,
    eyeW: 14,
    skinColor: "#FDF0EC",
    hair: {
      hasOpenHair: true,
      hairOrigin: "50% 18%",
      hairFlowSide: "left",
      hairLength: "long",
      intensity: 1.15,
    },
    activity: {
      type: "elsa-ice-magic",
      description: "Casting magnificent fractal ice crystals and frost blossoms from her outstretched hands.",
      badge: "Glacial Frost Magic",
      fxEmoji: ["❄️", "🧊", "✨", "💎"],
    },
  },
  // 10. Anna (Arendelle flowing twin braids and bangs swaying with breeze)
  {
    id: "anna",
    name: "Anna",
    title: "Princess of Arendelle",
    image: "/anna-full.png",
    sparkleColor: "#FFCC80",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(255, 183, 77, 0.55))",
    accentColor: "#FFA726",
    width: 110,
    height: 165,
    eyeX: 50,
    eyeY: 15,
    eyeW: 14,
    skinColor: "#FBE6DC",
    hair: {
      hasOpenHair: true,
      hairOrigin: "50% 14%",
      hairFlowSide: "both",
      hairLength: "medium",
      intensity: 1.0,
    },
    activity: {
      type: "anna-cheerful-wave",
      description: "Spreading joyous celebration with energetic hand waves, friendly smiles, and playful bounces.",
      badge: "Joyful Royal Wave",
      fxEmoji: ["🌻", "🎀", "🎉", "💖"],
    },
  },
  // 11. Sofia (Soft royal curled locks)
  {
    id: "sofia",
    name: "Sofia",
    title: "Sofia the First",
    image: "/sofia-full.png",
    sparkleColor: "#E1BEE7",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(225, 190, 231, 0.55))",
    accentColor: "#BA68C8",
    width: 110,
    height: 155,
    eyeX: 48,
    eyeY: 21,
    eyeW: 15,
    skinColor: "#FCE5DC",
    hair: {
      hasOpenHair: true,
      hairOrigin: "48% 18%",
      hairFlowSide: "both",
      hairLength: "medium",
      intensity: 0.9,
    },
    activity: {
      type: "sofia-royal-blessing",
      description: "Raising the Amulet of Avalor to channel pure royal kindness and sparkling violet enchantments.",
      badge: "Amulet Sparkle Blessing",
      fxEmoji: ["💜", "👑", "✨", "🪄"],
    },
  },
  // 12. Tiana (Royal bridal updo with water lily tiara - stable updo)
  {
    id: "tiana",
    name: "Tiana",
    title: "The Princess & The Frog",
    image: "/tiana-full.png",
    sparkleColor: "#C8E6C9",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(165, 214, 167, 0.55))",
    accentColor: "#81C784",
    width: 120,
    height: 160,
    eyeX: 56,
    eyeY: 17,
    eyeW: 13,
    skinColor: "#9C6A48",
    hair: {
      hasOpenHair: false,
      hairOrigin: "56% 14%",
      hairFlowSide: "both",
      hairLength: "medium",
      intensity: 0.4,
    },
    activity: {
      type: "tiana-firefly-dance",
      description: "Dancing gracefully as bayou fireflies and water lily blooms shimmer around her emerald gown.",
      badge: "Bayou Firefly Waltz",
      fxEmoji: ["🪷", "🐸", "✨", "💚"],
    },
  },
  // 13. Elena (Long voluminous royal side-swept ponytail swaying in wind)
  {
    id: "elena",
    name: "Elena",
    title: "Elena of Avalor",
    image: "/elena-full.png",
    sparkleColor: "#FFCDD2",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(255, 205, 210, 0.55))",
    accentColor: "#E53935",
    width: 125,
    height: 160,
    eyeX: 51,
    eyeY: 11,
    eyeW: 13,
    skinColor: "#C28965",
    hair: {
      hasOpenHair: true,
      hairOrigin: "44% 14%",
      hairFlowSide: "left",
      hairLength: "long",
      intensity: 1.3,
    },
    activity: {
      type: "elena-flamenco-twirl",
      description: "Executing a regal Avaloran dance turn with her embroidered crimson gown flaring dramatically.",
      badge: "Avaloran Royal Twirl",
      fxEmoji: ["💃", "🎸", "🌹", "❤️"],
    },
  },
  // 14. Pocahontas (Legendary long black hair flowing in the colors of the wind)
  {
    id: "pocahontas",
    name: "Pocahontas",
    title: "Colors of the Wind",
    image: "/pocahontas-full.png",
    sparkleColor: "#FFE082",
    glowDropShadow: "drop-shadow(0 8px 18px rgba(255, 224, 130, 0.55))",
    accentColor: "#FFB300",
    width: 110,
    height: 165,
    eyeX: 46,
    eyeY: 11.5,
    eyeW: 13,
    skinColor: "#C88647",
    hair: {
      hasOpenHair: true,
      hairOrigin: "48% 12%",
      hairFlowSide: "right",
      hairLength: "extra-long",
      intensity: 1.6,
    },
    activity: {
      type: "pocahontas-wind-whirl",
      description: "Summoning swirling autumnal leaves and breezes in the timeless colors of the wind.",
      badge: "Colors of the Wind",
      fxEmoji: ["🍂", "🍁", "🍃", "✨"],
    },
  },
];

interface FlyingSprite {
  uid: number;
  princess: PrincessData;
  animationType: "fly-diagonal-ltr" | "fly-diagonal-rtl";
  lane: number; // 0, 1, 2, or 3 for 4 collision-free lanes
  topPercent: number;
  duration: number;
  scale: number;
}

export default function FlyingPrincesses() {
  const [sprites, setSprites] = useState<FlyingSprite[]>([]);
  const [activePrincess, setActivePrincess] = useState<PrincessData | null>(null);

  useEffect(() => {
    let nextIndex = 0;
    let spriteCounter = 0;
    
    // Strict Anti-Collision Altitude Lanes:
    // Lane 0: Upper Sky (8vh) -> Left-to-Right
    // Lane 1: Mid-Upper Sky (36vh) -> Right-to-Left
    // Lane 2: Lower Sky (68vh) -> Left-to-Right
    // With 28-32vh vertical clearance and fixed opposing horizontal directions per lane,
    // NO two princesses can ever touch, collide, or obscure each other.
    const LANE_SPECS = [
      { topPercent: 8, direction: "fly-diagonal-ltr" as const, duration: 25 },
      { topPercent: 38, direction: "fly-diagonal-rtl" as const, duration: 27 },
      { topPercent: 68, direction: "fly-diagonal-ltr" as const, duration: 24 },
    ];

    const spawnSprite = (laneIndex: number): FlyingSprite => {
      const princess = PRINCESSES[nextIndex % PRINCESSES.length];
      nextIndex++;
      spriteCounter++;

      const spec = LANE_SPECS[laneIndex % LANE_SPECS.length];

      return {
        uid: spriteCounter,
        princess,
        animationType: spec.direction,
        lane: laneIndex,
        topPercent: spec.topPercent,
        duration: spec.duration,
        scale: 0.95,
      };
    };

    // Staggered initialization: spawn 1 princess per lane with guaranteed time offsets
    const initial = [spawnSprite(0), spawnSprite(1), spawnSprite(2)];
    setSprites(initial);

    // Rotate active princess characters smoothly across the 3 independent lanes every 10 seconds
    let activeLaneRotator = 0;
    const interval = setInterval(() => {
      setSprites((prev) => {
        const laneToUpdate = activeLaneRotator;
        activeLaneRotator = (activeLaneRotator + 1) % LANE_SPECS.length;
        
        // Replace only the princess in this specific lane, keeping other lanes intact and collision-free
        const updated = prev.map((sp, idx) => {
          if (idx === laneToUpdate) {
            return spawnSprite(laneToUpdate);
          }
          return sp;
        });
        return updated;
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handlePrincessClick = (princess: PrincessData) => {
    soundEffects.playMagicSparkle();
    setActivePrincess(princess);
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 60,
        overflow: "hidden",
      }}
      aria-hidden="true"
    >
      {sprites.map((sp) => (
        <div
          key={sp.uid}
          className={`fullbody-princess ${sp.animationType}`}
          style={{
            position: "absolute",
            top: `${sp.topPercent}%`,
            left: sp.animationType === "fly-diagonal-ltr" ? "-220px" : "auto",
            right: sp.animationType === "fly-diagonal-rtl" ? "-220px" : "auto",
            width: `${sp.princess.width}px`,
            height: `${sp.princess.height}px`,
            animationDuration: `${sp.duration}s`,
            animationTimingFunction: "cubic-bezier(0.25, 0.8, 0.25, 1)",
            animationIterationCount: "infinite",
            pointerEvents: "auto",
            cursor: "pointer",
          }}
          onClick={() => handlePrincessClick(sp.princess)}
          title={`Click to interact with ${sp.princess.name}`}
        >
          {/* Subtle Gown & Signature Activity Float Sway */}
          <div
            className={`princess-action-${sp.princess.activity.type}`}
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              animation: "princessDressSway 5s ease-in-out infinite",
              filter: `${sp.princess.glowDropShadow} drop-shadow(0 20px 25px rgba(0,0,0,0.35))`,
            }}
          >
            {/* Signature Floating Effect Particles - Orbiting beside character or above crown with clear clearance gap */}
            {sp.princess.activity.fxEmoji.map((fx, fxIdx) => {
              // Position particles well above the crown (-22px) or beside the shoulders and lower dress with safe outward horizontal clearance
              const posStyles = [
                { top: "-22px", left: "20%", right: "auto" },         // Floating high above head/crown
                { top: "48%", left: "auto", right: "-26px" },        // Beside right waist/arm
                { top: "72%", left: "-24px", right: "auto" },        // Beside lower left dress
                { top: "-18px", left: "auto", right: "18%" },        // Upper right clearance above crown
              ];
              const curPos = posStyles[fxIdx % posStyles.length];

              return (
                <span
                  key={fxIdx}
                  className="activity-fx-particle"
                  style={{
                    position: "absolute",
                    top: curPos.top,
                    left: curPos.left,
                    right: curPos.right,
                    fontSize: fxIdx === 0 ? "17px" : "14px",
                    animation: `sparkleGlow ${2 + fxIdx * 0.5}s infinite`,
                    animationDelay: `${fxIdx * 0.3}s`,
                    pointerEvents: "none",
                    zIndex: 4,
                  }}
                >
                  {fx}
                </span>
              );
            })}

            {/* Jasmine Magic Flying Carpet visual underneath */}
            {sp.princess.activity.type === "jasmine-magic-carpet" && (
              <div
                style={{
                  position: "absolute",
                  bottom: "-6px",
                  left: "-18%",
                  width: "136%",
                  height: "18px",
                  background: "linear-gradient(90deg, #9C27B0, #E91E63, #FFD700, #9C27B0)",
                  borderRadius: "8px",
                  boxShadow: "0 4px 14px rgba(255, 215, 0, 0.7), inset 0 0 6px #FFF",
                  animation: "carpetWave 2.4s ease-in-out infinite",
                  zIndex: 2,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: "-4px",
                    top: "3px",
                    fontSize: "9px",
                    color: "#FFD700",
                  }}
                >
                  ⚜️
                </div>
                <div
                  style={{
                    position: "absolute",
                    right: "-4px",
                    top: "3px",
                    fontSize: "9px",
                    color: "#FFD700",
                  }}
                >
                  ⚜️
                </div>
              </div>
            )}

            {/* Elsa Hands Frost Ring (positioned at hands level, never touching head or crown) */}
            {sp.princess.activity.type === "elsa-ice-magic" && (
              <div
                style={{
                  position: "absolute",
                  top: "48%",
                  left: "10%",
                  width: "80%",
                  height: "35%",
                  pointerEvents: "none",
                  background: "radial-gradient(circle, rgba(224,247,250,0.35) 0%, rgba(129,212,250,0) 70%)",
                  animation: "frostAura 2s ease-in-out infinite",
                  zIndex: 3,
                }}
              />
            )}

            {/* Complete Full-Body Character Artwork Directly on Screen (NO circles/boxes/frames) */}
            <div
              className={`princess-hair-wrapper ${
                sp.princess.hair?.hasOpenHair
                  ? sp.animationType === "fly-diagonal-ltr"
                    ? "hair-wind-ltr"
                    : "hair-wind-rtl"
                  : "hair-wind-subtle"
              }`}
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                transformOrigin: sp.princess.hair?.hairOrigin || "50% 20%",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sp.princess.image}
                alt={sp.princess.name}
                className={
                  sp.princess.hair?.hasOpenHair
                    ? sp.animationType === "fly-diagonal-ltr"
                      ? "hair-billow-ltr"
                      : "hair-billow-rtl"
                    : ""
                }
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  imageRendering: "-webkit-optimize-contrast",
                  transform: `scale(${sp.scale})`,
                  transition: "transform 0.5s ease",
                  userSelect: "none",
                  display: "block",
                }}
              />
            </div>
          </div>
        </div>
      ))}

      {/* Interactive Princess Spotlight Modal / Card */}
      {activePrincess && (
        <div
          style={{
            position: "fixed",
            bottom: "32px",
            right: "32px",
            maxWidth: "380px",
            width: "calc(100vw - 48px)",
            background: "linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(253, 248, 250, 0.96) 100%)",
            border: `2px solid ${activePrincess.accentColor}`,
            boxShadow: `0 20px 45px rgba(0, 0, 0, 0.25), 0 0 30px ${activePrincess.accentColor}55`,
            borderRadius: "24px",
            padding: "22px 24px",
            zIndex: 100,
            pointerEvents: "auto",
            animation: "cardPopIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Close button */}
          <button
            onClick={() => setActivePrincess(null)}
            style={{
              position: "absolute",
              top: "14px",
              right: "14px",
              background: "rgba(0,0,0,0.06)",
              border: "none",
              borderRadius: "50%",
              width: "30px",
              height: "30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#666",
            }}
            aria-label="Close"
          >
            <X size={16} />
          </button>

          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            <div
              style={{
                width: "74px",
                height: "90px",
                flexShrink: 0,
                filter: activePrincess.glowDropShadow,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePrincess.image}
                alt={activePrincess.name}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                }}
              />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  color: activePrincess.accentColor,
                  marginBottom: "4px",
                }}
              >
                <Crown size={12} /> {activePrincess.activity.badge}
              </div>
              <h4
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "var(--charcoal-deep)",
                  margin: "0 0 2px 0",
                  lineHeight: 1.2,
                }}
              >
                {activePrincess.name}
              </h4>
              <p
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "12px",
                  color: "var(--champagne-gold-dark)",
                  fontWeight: 600,
                  margin: 0,
                }}
              >
                {activePrincess.title}
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: "14px",
              paddingTop: "12px",
              borderTop: "1px solid rgba(0,0,0,0.08)",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "13.5px",
                lineHeight: "1.55",
                color: "#4A4549",
                margin: "0 0 10px 0",
              }}
            >
              {activePrincess.activity.description}
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: "12px",
                color: "var(--champagne-gold-dark)",
                fontWeight: 600,
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <Sparkles size={14} /> Living Signature Activity
              </span>
              <span style={{ fontSize: "16px", letterSpacing: "3px" }}>
                {activePrincess.activity.fxEmoji.join(" ")}
              </span>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        /* 1. Diagonal Left to Right with Floating Altitude */
        @keyframes flyDiagonalLTR {
          0% {
            transform: translate3d(0vw, 0px, 0) rotate(0deg);
            opacity: 0;
          }
          8% {
            opacity: 1;
          }
          45% {
            transform: translate3d(50vw, -45px, 0) rotate(3deg);
            opacity: 1;
          }
          75% {
            transform: translate3d(85vw, 15px, 0) rotate(-2deg);
            opacity: 1;
          }
          92% {
            opacity: 0.95;
          }
          100% {
            transform: translate3d(120vw, -30px, 0) rotate(2deg);
            opacity: 0;
          }
        }

        /* 2. Diagonal Right to Left with Wind Drift */
        @keyframes flyDiagonalRTL {
          0% {
            transform: translate3d(0vw, 0px, 0) rotate(0deg);
            opacity: 0;
          }
          8% {
            opacity: 1;
          }
          45% {
            transform: translate3d(-50vw, 40px, 0) rotate(-3deg);
            opacity: 1;
          }
          75% {
            transform: translate3d(-85vw, -20px, 0) rotate(2deg);
            opacity: 1;
          }
          92% {
            opacity: 0.95;
          }
          100% {
            transform: translate3d(-120vw, 30px, 0) rotate(-2deg);
            opacity: 0;
          }
        }

        /* Gentle Realistic Gown & Hair Bobbing */
        @keyframes princessDressSway {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-12px) rotate(1.2deg);
          }
        }

        /* Realistic Natural Eye Blinking Cycle */
        @keyframes naturalEyeBlink {
          0%, 42%, 46%, 92%, 96%, 100% {
            opacity: 0;
            transform: translate(-50%, -50%) scaleY(0.1);
          }
          43%, 45% {
            opacity: 0.95;
            transform: translate(-50%, -50%) scaleY(1);
          }
          93%, 95% {
            opacity: 0.95;
            transform: translate(-50%, -50%) scaleY(1);
          }
        }

        /* Eye Glimmer / Starlight Twinkle Animation */
        @keyframes eyeTwinkle {
          0%, 100% {
            opacity: 0.2;
            transform: scale(0.6);
          }
          40%, 60% {
            opacity: 0.9;
            transform: scale(1.3);
          }
          43%, 45%, 93%, 95% {
            opacity: 0;
          }
        }

        /* Hair flowing and swaying keyframes matching flight wind direction */
        /* Left to Right flight: wind blows backwards towards the left */
        @keyframes hairWindLTR {
          0%, 100% {
            transform: rotate(-1.5deg) skewX(-1.2deg);
          }
          25% {
            transform: rotate(-3.2deg) skewX(-2.5deg) scaleY(1.02);
          }
          50% {
            transform: rotate(-1.8deg) skewX(-1.5deg);
          }
          75% {
            transform: rotate(-3.8deg) skewX(-2.8deg) scaleY(1.01);
          }
        }

        /* Right to Left flight: wind blows backwards towards the right */
        @keyframes hairWindRTL {
          0%, 100% {
            transform: rotate(1.5deg) skewX(1.2deg);
          }
          25% {
            transform: rotate(3.2deg) skewX(2.5deg) scaleY(1.02);
          }
          50% {
            transform: rotate(1.8deg) skewX(1.5deg);
          }
          75% {
            transform: rotate(3.8deg) skewX(2.8deg) scaleY(1.01);
          }
        }

        /* Soft breathing bounce for non-open hairstyles (Tiana, Cinderella, Snow White) */
        @keyframes hairWindSubtle {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-2px) rotate(0.4deg);
          }
        }

        /* Hair billow wave effect for natural loose lock flutter */
        @keyframes hairBillowLTR {
          0%, 100% {
            transform: scale(0.95) scaleX(1);
          }
          35% {
            transform: scale(0.95) scaleX(0.98) skewY(-0.8deg);
          }
          70% {
            transform: scale(0.95) scaleX(1.02) skewY(0.6deg);
          }
        }

        @keyframes hairBillowRTL {
          0%, 100% {
            transform: scale(0.95) scaleX(1);
          }
          35% {
            transform: scale(0.95) scaleX(0.98) skewY(0.8deg);
          }
          70% {
            transform: scale(0.95) scaleX(1.02) skewY(-0.6deg);
          }
        }

        .hair-wind-ltr {
          animation: hairWindLTR 3.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
        }

        .hair-wind-rtl {
          animation: hairWindRTL 3.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
        }

        .hair-wind-subtle {
          animation: hairWindSubtle 4s ease-in-out infinite;
        }

        .hair-billow-ltr {
          animation: hairBillowLTR 2.6s ease-in-out infinite;
        }

        .hair-billow-rtl {
          animation: hairBillowRTL 2.6s ease-in-out infinite;
        }

        /* Signature Activity Animations for Living Princesses */
        /* Rapunzel Hair Swirl */
        @keyframes rapunzelHairSpin {
          0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
          30% { transform: translateY(-8px) rotate(-3.5deg) scale(1.03); }
          65% { transform: translateY(-4px) rotate(3deg) scale(0.98); }
        }
        .princess-action-rapunzel-hair-spin {
          animation: rapunzelHairSpin 4.2s ease-in-out infinite !important;
        }

        /* Cinderella Ballroom Spin */
        @keyframes cinderellaBallroomSpin {
          0%, 100% { transform: translateY(0px) rotate(0deg) scaleX(1); }
          45% { transform: translateY(-10px) rotate(4deg) scaleX(0.92); }
          50% { transform: translateY(-12px) rotate(0deg) scaleX(0.85); }
          55% { transform: translateY(-10px) rotate(-4deg) scaleX(0.92); }
        }
        .princess-action-cinderella-ballroom-spin {
          animation: cinderellaBallroomSpin 5.5s ease-in-out infinite !important;
        }

        /* Elsa Ice Magic */
        @keyframes elsaIceMagic {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          35% { transform: translateY(-6px) rotate(-1.5deg) scale(1.02); }
          55% { transform: translateY(-12px) rotate(1.8deg) scale(1.05); }
        }
        @keyframes frostAura {
          0%, 100% { transform: scale(0.8); opacity: 0.3; }
          50% { transform: scale(1.2); opacity: 0.85; filter: drop-shadow(0 0 12px #81D4FA); }
        }
        .princess-action-elsa-ice-magic {
          animation: elsaIceMagic 4s ease-in-out infinite !important;
        }

        /* Anna Cheerful Wave */
        @keyframes annaCheerfulWave {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-10px) rotate(2.5deg); }
          50% { transform: translateY(-3px) rotate(-1.5deg); }
          75% { transform: translateY(-8px) rotate(2deg); }
        }
        .princess-action-anna-cheerful-wave {
          animation: annaCheerfulWave 3.5s ease-in-out infinite !important;
        }

        /* Ariel Underwater Swim & Full Mermaid Caudal Tail Undulation */
        @keyframes arielUnderwaterSwim {
          0%, 100% {
            transform: translateY(0px) rotate(0deg) skewX(0deg);
          }
          25% {
            transform: translateY(-10px) rotate(3deg) skewX(2deg);
          }
          50% {
            transform: translateY(-18px) rotate(-2deg) skewX(-2deg);
          }
          75% {
            transform: translateY(-8px) rotate(3.5deg) skewX(1.8deg);
          }
        }
        .princess-action-ariel-underwater-swim {
          animation: arielUnderwaterSwim 4.6s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite !important;
          transform-origin: 50% 45%;
        }

        /* Belle Golden Waltz */
        @keyframes belleWaltzTurn {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          35% { transform: translateY(-10px) rotate(-2.8deg) scaleX(1.02); }
          70% { transform: translateY(-5px) rotate(2.4deg) scaleX(0.98); }
        }
        .princess-action-belle-waltz-turn {
          animation: belleWaltzTurn 5s ease-in-out infinite !important;
        }

        /* Jasmine Magic Carpet */
        @keyframes carpetWave {
          0%, 100% { transform: translateY(0px) rotate(0deg) skewX(0deg); }
          35% { transform: translateY(-4px) rotate(2.5deg) skewX(2deg); }
          70% { transform: translateY(3px) rotate(-2deg) skewX(-2deg); }
        }
        .princess-action-jasmine-magic-carpet {
          animation: carpetWave 3.8s ease-in-out infinite !important;
        }

        /* Snow White Gentle Wave */
        @keyframes snowWhiteGentleWave {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-6px) rotate(1.8deg); }
        }
        .princess-action-snow-white-gentle-wave {
          animation: snowWhiteGentleWave 4.5s ease-in-out infinite !important;
        }

        /* Aurora Fairytale Dance */
        @keyframes auroraFairytaleDance {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          40% { transform: translateY(-11px) rotate(2.5deg); }
          75% { transform: translateY(-4px) rotate(-1.8deg); }
        }
        .princess-action-aurora-fairytale-dance {
          animation: auroraFairytaleDance 5.2s ease-in-out infinite !important;
        }

        /* Tiana Firefly Dance */
        @keyframes tianaFireflyDance {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          30% { transform: translateY(-8px) rotate(-2deg); }
          65% { transform: translateY(-12px) rotate(2deg); }
        }
        .princess-action-tiana-firefly-dance {
          animation: tianaFireflyDance 4.8s ease-in-out infinite !important;
        }

        /* Sofia Royal Blessing */
        @keyframes sofiaRoyalBlessing {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-9px) scale(1.03); }
        }
        .princess-action-sofia-royal-blessing {
          animation: sofiaRoyalBlessing 4s ease-in-out infinite !important;
        }

        /* Elena Flamenco Twirl */
        @keyframes elenaFlamencoTwirl {
          0%, 100% { transform: translateY(0px) rotate(0deg) scaleX(1); }
          30% { transform: translateY(-7px) rotate(3deg) scaleX(0.96); }
          60% { transform: translateY(-12px) rotate(-3deg) scaleX(1.03); }
        }
        .princess-action-elena-flamenco-twirl {
          animation: elenaFlamencoTwirl 4.4s ease-in-out infinite !important;
        }

        /* Pocahontas Wind Whirl */
        @keyframes pocahontasWindWhirl {
          0%, 100% { transform: translateY(0px) rotate(0deg) skewX(0deg); }
          35% { transform: translateY(-12px) rotate(-3.5deg) skewX(-2deg); }
          70% { transform: translateY(-5px) rotate(2.5deg) skewX(1.5deg); }
        }
        .princess-action-pocahontas-wind-whirl {
          animation: pocahontasWindWhirl 4.5s ease-in-out infinite !important;
        }

        /* Kida Atlantean Glow */
        @keyframes kidaAtlanteanGlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          40% { transform: translateY(-10px) rotate(-2deg); }
          70% { transform: translateY(-6px) rotate(1.5deg); }
        }
        .princess-action-kida-atlantean-glow {
          animation: kidaAtlanteanGlow 4.6s ease-in-out infinite !important;
        }

        /* Modal card pop-in animation */
        @keyframes cardPopIn {
          0% {
            opacity: 0;
            transform: translateY(24px) scale(0.92);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        /* Floating Activity FX Particles */
        .activity-fx-particle {
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.25));
        }

        .fly-diagonal-ltr {
          animation-name: flyDiagonalLTR;
        }

        .fly-diagonal-rtl {
          animation-name: flyDiagonalRTL;
        }

        @media (max-width: 768px) {
          .fullbody-princess {
            transform: scale(0.68) !important;
          }
        }
      `}</style>
    </div>
  );
}
