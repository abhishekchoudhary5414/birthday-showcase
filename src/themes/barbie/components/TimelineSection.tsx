"use client";

import React, { useState, useEffect } from "react";
import { Crown, Calendar, Sparkles, Clock } from "lucide-react";
import { Milestone } from "@/lib/db";

export default function TimelineSection() {
  const [milestones, setMilestones] = useState<Milestone[]>([]);

  useEffect(() => {
    fetch("/api/public")
      .then((res) => res.json())
      .then((json) => {
        if (json?.milestones) {
          setMilestones(json.milestones);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section
      id="timeline"
      style={{
        padding: "100px 20px",
        background: "linear-gradient(180deg, var(--ivory-white) 0%, rgba(246, 164, 205, 0.08) 50%, var(--ivory-white) 100%)",
        position: "relative",
      }}
    >
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        {/* Section Header */}
        <div style={{ textAlign: "center", marginBottom: "60px" }}>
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
            <Clock size={16} /> Memories of Growing Up <Clock size={16} />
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
            Royal Milestone Timeline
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

        {/* Timeline Path */}
        <div style={{ position: "relative" }}>
          {/* Central Vertical Spine (Desktop) */}
          <div
            style={{
              position: "absolute",
              top: "20px",
              bottom: "20px",
              left: "50%",
              width: "3px",
              background: "linear-gradient(180deg, var(--champagne-gold), var(--soft-blush-pink), var(--champagne-gold))",
              transform: "translateX(-50%)",
              opacity: 0.6,
            }}
          />

          <div style={{ display: "flex", flexDirection: "column", gap: "48px" }}>
            {milestones.map((item, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    flexDirection: isEven ? "row" : "row-reverse",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    width: "100%",
                  }}
                >
                  {/* Content Card (Half width) */}
                  <div
                    style={{
                      width: "calc(50% - 40px)",
                      background: "#FFF",
                      borderRadius: "24px",
                      padding: "28px",
                      border: "1px solid rgba(214, 179, 106, 0.35)",
                      boxShadow: "0 10px 30px rgba(56, 35, 68, 0.08)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12px",
                        fontWeight: 700,
                        letterSpacing: "1px",
                        color: "var(--champagne-gold-dark)",
                        textTransform: "uppercase",
                      }}
                    >
                      <Calendar size={13} /> {item.date}
                    </div>
                    <h3
                      style={{
                        fontFamily: "var(--font-serif)",
                        fontSize: "20px",
                        color: "var(--deep-royal-plum)",
                        margin: 0,
                      }}
                    >
                      {item.title}
                    </h3>
                    <p
                      style={{
                        fontFamily: "var(--font-sans)",
                        fontSize: "14.5px",
                        lineHeight: "1.6",
                        color: "#555",
                        margin: 0,
                      }}
                    >
                      {item.description}
                    </p>
                    {item.imageUrl && (
                      <div
                        style={{
                          borderRadius: "16px",
                          overflow: "hidden",
                          height: "160px",
                          marginTop: "6px",
                          border: "1px solid rgba(214, 179, 106, 0.2)",
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Center Node / Badge */}
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, var(--champagne-gold), var(--champagne-gold-light))",
                      border: "4px solid #FFF",
                      boxShadow: "0 0 16px rgba(214, 179, 106, 0.6)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      zIndex: 2,
                      margin: "0 16px",
                      flexShrink: 0,
                    }}
                  >
                    <Crown size={20} color="#382344" />
                  </div>

                  {/* Empty Spacer on other side */}
                  <div style={{ width: "calc(50% - 40px)" }} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
