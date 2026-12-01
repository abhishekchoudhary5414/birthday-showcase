"use client";

import React, { useState, useEffect } from "react";
import { MessageSquareHeart, Sparkles, Send, Crown, Heart } from "lucide-react";
import { WishRecord } from "@/lib/db";
import { soundEffects } from "@/lib/soundEffects";

const STICKERS = ["👑", "✨", "🌸", "💖", "🏰", "🕊️", "🌹", "💎", "🎀", "⭐"];

const DUMMY_ROYAL_WISHES: any[] = [
  {
    id: "dummy-1",
    name: "Queen Victoria",
    relation: "Grandparent",
    message: "Wishing our little Princess a magical birthday filled with joy, laughter, and fairy-tale dreams!",
    avatar: "👑",
  },
  {
    id: "dummy-2",
    name: "Auntie Clara",
    relation: "Aunt / Uncle",
    message: "Happy Birthday, sweetheart! May your year ahead sparkle brighter than a royal tiara!",
    avatar: "✨",
  },
  {
    id: "dummy-3",
    name: "Uncle Leo & Family",
    relation: "Family Friend",
    message: "Sending warm royal blessings and endless hugs on your special celebration day!",
    avatar: "💖",
  },
  {
    id: "dummy-4",
    name: "Princess Maya",
    relation: "Cousin",
    message: "Can't wait to celebrate with cake, games, and dancing at the palace!",
    avatar: "🌸",
  },
];

export default function WishWallSection({ websiteId }: { websiteId?: string } = {}) {
  const [wishes, setWishes] = useState<any[]>(DUMMY_ROYAL_WISHES);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [phone, setPhone] = useState("");
  const [avatar, setAvatar] = useState("👑");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const loadWishes = () => {
    fetch(websiteId ? `/api/wishes?websiteId=${websiteId}` : "/api/wishes")
      .then((res) => res.json())
      .then((json) => {
        if (json?.wishes) {
          setWishes(json.wishes);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadWishes();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          websiteId,
          name: name.trim(),
          relation: relation.trim(),
          phone: phone.trim(),
          avatar,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.wish) {
        soundEffects.playMagicSparkle();
        setSubmittedNotice(true);
        setName("");
        setRelation("");
        setPhone("");
        setMessage("");
        loadWishes();
        setTimeout(() => setSubmittedNotice(false), 3500);
      }
    } catch {
      // Error handling
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="wish-wall"
      style={{
        padding: "100px 20px",
        background: "linear-gradient(180deg, var(--ivory-white) 0%, rgba(246, 164, 205, 0.12) 50%, var(--ivory-white) 100%)",
        position: "relative",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Section Header */}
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
            <MessageSquareHeart size={16} /> Kingdom Blessings <MessageSquareHeart size={16} />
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
            The Royal Wish Wall
          </h2>
          <p
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "16px",
              color: "#6B5876",
              maxWidth: "600px",
              margin: "0 auto",
            }}
          >
            Pen a heartfelt birthday wish or blessing for Princess Aurelia! Your words will illuminate the palace walls.
          </p>
        </div>

        {/* 2-Column Layout: Form Left, Wishes Right */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: "32px",
            alignItems: "start",
          }}
        >
        {/* Wish Submission Box */}
        <div
          style={{
            background: "#FFF",
            borderRadius: "28px",
            padding: "36px",
            border: "2px solid rgba(214, 179, 106, 0.35)",
            boxShadow: "0 15px 40px rgba(56, 35, 68, 0.08)",
          }}
        >
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "var(--deep-royal-plum)", marginBottom: "6px" }}>
                Your Name / Family Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Duke William & Duchess Eleanor"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: "14px",
                  border: "1px solid rgba(214, 179, 106, 0.4)",
                  fontSize: "14.5px",
                  outline: "none",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "var(--deep-royal-plum)", marginBottom: "6px" }}>
                Your Fairytale Birthday Wish *
              </label>
              <textarea
                required
                rows={3}
                placeholder="Write your sweet message or royal blessing..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: "14px",
                  border: "1px solid rgba(214, 179, 106, 0.4)",
                  fontSize: "14.5px",
                  outline: "none",
                  resize: "vertical",
                  fontFamily: "var(--font-sans)",
                }}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: "14px",
              }}
            >
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "var(--deep-royal-plum)", marginBottom: "6px" }}>
                  Your Relationship to the Princess *
                </label>
                <select
                  required
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  style={{ width: "100%", padding: "12px 16px", borderRadius: "14px", border: "1px solid rgba(214, 179, 106, 0.4)", fontSize: "14.5px", outline: "none", background: "#FFF" }}
                >
                  <option value="">Select relation...</option>
                  <option value="Grandparent">Grandparent</option>
                  <option value="Aunt / Uncle">Aunt / Uncle</option>
                  <option value="Cousin">Cousin</option>
                  <option value="Family Friend">Family Friend</option>
                  <option value="Friend">Friend</option>
                  <option value="Neighbor">Neighbor</option>
                  <option value="Godparent">Godparent</option>
                  <option value="Well-Wisher">Well-Wisher</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "var(--deep-royal-plum)", marginBottom: "6px" }}>
                  Your Contact Number *
                </label>
                <input
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ width: "100%", padding: "12px 16px", borderRadius: "14px", border: "1px solid rgba(214, 179, 106, 0.4)", fontSize: "14.5px", outline: "none" }}
                />
              </div>
            </div>

            {submittedNotice && (
              <div
                style={{
                  background: "rgba(78, 205, 196, 0.15)",
                  border: "1px solid #4ECDC4",
                  borderRadius: "12px",
                  padding: "12px",
                  color: "#2B7A78",
                  textAlign: "center",
                  fontSize: "14px",
                  fontWeight: 600,
                }}
              >
                ✨ Thank you! Your blessing has been lovingly pinned to the Wish Wall!
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                background: "linear-gradient(135deg, var(--champagne-gold), var(--champagne-gold-dark))",
                color: "#382344",
                border: "none",
                borderRadius: "50px",
                padding: "14px 28px",
                fontSize: "15px",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                boxShadow: "0 6px 20px rgba(214, 179, 106, 0.4)",
              }}
            >
              <Send size={16} /> Send Birthday Blessing
            </button>
          </form>
        </div>

        {/* Wishes Card (Right) */}
        <div
          style={{
            background: "#FFF",
            borderRadius: "28px",
            padding: "28px",
            border: "2px solid rgba(214, 179, 106, 0.35)",
            boxShadow: "0 15px 40px rgba(56, 35, 68, 0.08)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
            <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 800, color: "var(--deep-royal-plum)" }}>
              {wishes.length} Royal Wishes
            </h3>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr",
              gap: "16px",
              maxHeight: "360px",
              overflowY: "auto",
              paddingRight: "6px",
              scrollbarWidth: "thin",
              scrollbarColor: "#d6b36a #fdf5f8",
            }}
          >
          {wishes.map((item) => (
            <div
              key={item.id}
              style={{
                background: "#FFF",
                borderRadius: "22px",
                padding: "24px",
                border: "1px solid rgba(214, 179, 106, 0.28)",
                boxShadow: "0 8px 24px rgba(56, 35, 68, 0.05)",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                position: "relative",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, rgba(246, 164, 205, 0.25), rgba(214, 179, 106, 0.25))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "22px",
                    flexShrink: 0,
                  }}
                >
                  {item.avatar || "👑"}
                </div>
                <div style={{ minWidth: 0 }}>
                  <h4
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontSize: "17px",
                      color: "var(--deep-royal-plum)",
                      margin: 0,
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.name}
                  </h4>
                  <span style={{ fontSize: "11px", color: "#999" }}>
                    {item.relation ? `${item.relation} • ` : ""}
                    {item.createdAt || item.submittedAt
                      ? new Date(item.createdAt || item.submittedAt).toLocaleDateString()
                      : "Just now"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    setWishes((prev) =>
                      prev.map((w) =>
                        w.id === item.id ? { ...w, likes: (w.likes ?? 0) + 1 } : w
                      )
                    );
                    if (!String(item.id).startsWith("dummy-")) {
                      await fetch("/api/wishes", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: item.id }),
                      }).catch(() => {});
                    }
                  }}
                  style={{
                    marginLeft: "auto",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "5px 11px",
                    borderRadius: "999px",
                    border: "1px solid rgba(216, 27, 96, 0.25)",
                    background: "rgba(216, 27, 96, 0.06)",
                    color: "#d81b60",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <Heart size={13} fill="#d81b60" /> {item.likes ?? 0}
                </button>
              </div>

              <p
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "15px",
                  lineHeight: "1.65",
                  color: "#4A4549",
                  fontStyle: "italic",
                  margin: 0,
                }}
              >
                &ldquo;{item.message}&rdquo;
              </p>
            </div>
          ))}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
