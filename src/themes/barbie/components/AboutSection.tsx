"use client";

import React, { useState, useEffect } from "react";
import { Crown, Heart, Sparkles, BookOpen, Star, Music } from "lucide-react";

export default function AboutSection({ celebrantName }: { celebrantName?: string }) {
  const [data, setData] = useState({
    birthdayPerson: "Princess Aurelia",
    ageCelebrating: 7,
    introStory:
      "From the moment Princess Aurelia stepped into the world with her radiant smile and gentle heart, she filled our kingdom with endless warmth, wonder, and starlight.",
    favouriteThings: [
      "Ballet Dancing in Silk Slippers",
      "Reading Fairytales & Storybooks",
      "Strawberry Macarons & Rose Tea",
      "Painting Starlight Skies with Watercolours",
    ],
    familyMessage:
      "To our sweetest Aurelia: May your seventh royal birthday shine with all the courage of Cinderella, the curiosity of Ariel, and the boundless love of your family. May all your dreams take flight!",
  });

  useEffect(() => {
    fetch("/api/public")
      .then((res) => res.json())
      .then((json) => {
        if (json?.eventDetails) {
          setData({
            birthdayPerson: json.eventDetails.birthdayPerson,
            ageCelebrating: json.eventDetails.ageCelebrating,
            introStory: json.eventDetails.introStory,
            favouriteThings: json.eventDetails.favouriteThings || [],
            familyMessage: json.eventDetails.familyMessage,
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section
      id="about"
      style={{
        padding: "100px 20px",
        background: "linear-gradient(180deg, var(--ivory-white) 0%, var(--soft-blush-pink-light) 50%, var(--ivory-white) 100%)",
        position: "relative",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Section Heading */}
        <div style={{ textAlign: "center", marginBottom: "50px" }}>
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
            <Crown size={16} /> Her Royal Highness Story <Crown size={16} />
          </div>
          <h2
            style={{
              fontFamily: "var(--font-royal)",
              fontSize: "clamp(30px, 4.5vw, 48px)",
              color: "var(--deep-royal-plum)",
              letterSpacing: "1px",
              margin: "0 0 16px",
            }}
          >
            About {celebrantName || "Princess Aurelia"}
          </h2>
          <div
            style={{
              width: "120px",
              height: "3px",
              background: "linear-gradient(90deg, transparent, var(--champagne-gold), transparent)",
              margin: "0 auto",
            }}
          />
        </div>

        {/* Content Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "36px",
            alignItems: "center",
          }}
        >
          {/* Portrait & Royal Frame */}
          <div
            style={{
              position: "relative",
              maxWidth: "420px",
              margin: "0 auto",
              width: "100%",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: "-14px",
                border: "2px solid var(--champagne-gold)",
                borderRadius: "32px",
                transform: "rotate(-2deg)",
                background: "linear-gradient(135deg, rgba(214, 179, 106, 0.2), transparent)",
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                position: "relative",
                borderRadius: "28px",
                overflow: "hidden",
                border: "3px solid #FFF",
                boxShadow: "0 20px 40px rgba(56, 35, 68, 0.15), 0 0 30px rgba(214, 179, 106, 0.3)",
                aspectRatio: "4/5",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/princess-aurelia.jpg"
                alt={data.birthdayPerson}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: "24px 20px",
                  background: "linear-gradient(to top, rgba(56, 35, 68, 0.9) 0%, transparent 100%)",
                  color: "#FFF",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-royal)",
                    fontSize: "22px",
                    color: "var(--champagne-gold-light)",
                  }}
                >
                  Celebrating Year 7
                </div>
                <div style={{ fontSize: "13px", color: "var(--soft-blush-pink)" }}>
                  Her Royal Highness Aurelia
                </div>
              </div>
            </div>
          </div>

          {/* Story & Royal Details */}
          <div>
            <div
              style={{
                background: "#FFF",
                borderRadius: "24px",
                padding: "36px",
                border: "1px solid rgba(214, 179, 106, 0.3)",
                boxShadow: "0 12px 35px rgba(56, 35, 68, 0.06)",
                marginBottom: "28px",
              }}
            >
              <h3
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "24px",
                  color: "var(--deep-royal-plum)",
                  marginBottom: "16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <BookOpen size={22} color="var(--champagne-gold-dark)" />
                The Fairytale Journey
              </h3>
              <p
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "15.5px",
                  lineHeight: "1.8",
                  color: "#4A4549",
                  margin: 0,
                }}
              >
                {data.introStory}
              </p>
            </div>

            {/* Favourite Things Chips */}
            <div
              style={{
                background: "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(254, 246, 240, 0.8))",
                borderRadius: "24px",
                padding: "28px",
                border: "1px solid rgba(214, 179, 106, 0.25)",
                marginBottom: "28px",
              }}
            >
              <h4
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "19px",
                  color: "var(--deep-royal-plum)",
                  marginBottom: "14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <Star size={18} color="var(--champagne-gold-dark)" />
                Princess Aurelia&apos;s Favourite Things
              </h4>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                {data.favouriteThings.map((fav, i) => (
                  <span
                    key={i}
                    style={{
                      background: "#FFF",
                      border: "1px solid rgba(214, 179, 106, 0.4)",
                      padding: "8px 16px",
                      borderRadius: "50px",
                      fontSize: "13.5px",
                      fontWeight: 600,
                      color: "var(--deep-royal-plum)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                    }}
                  >
                    ✨ {fav}
                  </span>
                ))}
              </div>
            </div>

            {/* Family Love Message */}
            <div
              style={{
                background: "linear-gradient(135deg, rgba(246, 164, 205, 0.15), rgba(214, 179, 106, 0.15))",
                borderRadius: "20px",
                padding: "24px 28px",
                borderLeft: "4px solid var(--champagne-gold)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  color: "var(--champagne-gold-dark)",
                  fontWeight: 700,
                  fontSize: "13px",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  marginBottom: "8px",
                }}
              >
                <Heart size={15} fill="var(--soft-blush-pink)" /> Royal Family Blessing
              </div>
              <p
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "16px",
                  fontStyle: "italic",
                  lineHeight: "1.7",
                  color: "var(--deep-royal-plum)",
                  margin: 0,
                }}
              >
                &ldquo;{data.familyMessage}&rdquo;
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
