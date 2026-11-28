"use client";

import React from "react";
import { Crown, Heart, Sparkles, ArrowUp } from "lucide-react";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      style={{
        background: "var(--deep-royal-plum)",
        color: "#FFF9F2",
        padding: "60px 20px 30px",
        borderTop: "2px solid var(--champagne-gold)",
        position: "relative",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: "24px",
        }}
      >
        {/* Crown Emblem */}
        <div
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--champagne-gold), var(--champagne-gold-light))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 20px rgba(214, 179, 106, 0.4)",
          }}
        >
          <Crown size={28} color="#382344" />
        </div>

        <div>
          <h3
            style={{
              fontFamily: "var(--font-royal)",
              fontSize: "24px",
              letterSpacing: "2px",
              color: "var(--champagne-gold-light)",
            }}
          >
            Princess Aurelia&apos;s Royal Celebration
          </h3>
          <p
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "16px",
              color: "var(--soft-blush-pink)",
              marginTop: "4px",
            }}
          >
            A Royal Fairytale Kingdom Experience • Grand Crystal Palace Pavilion
          </p>
        </div>

        {/* Quick Links */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "20px",
            fontSize: "14px",
            color: "var(--soft-blush-pink)",
          }}
        >
          <a href="#hero" style={{ transition: "color 0.2s ease" }}>Home</a>
          <a href="#about">About</a>
          <a href="#timeline">Timeline</a>
          <a href="#gallery">Gallery</a>
          <a href="#rsvp">RSVP</a>
          <a href="#gifts">Gifts</a>
          <a href="#games">Games</a>
          <a href="#interactive">Fortune Jar</a>
          <a href="#wish-wall">Wish Wall</a>
          <a href="#live-stream">Live Stream</a>
          <a href="#venue">Venue</a>
          <a
            href="/admin/login"
            style={{
              color: "var(--champagne-gold-light)",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              border: "1px solid rgba(214, 179, 106, 0.4)",
              padding: "2px 10px",
              borderRadius: "50px",
            }}
          >
            <Crown size={12} /> Admin Console
          </a>
        </div>

        {/* Divider */}
        <div
          style={{
            width: "100%",
            maxWidth: "600px",
            height: "1px",
            background: "rgba(214, 179, 106, 0.3)",
            margin: "8px 0",
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            flexWrap: "wrap",
            gap: "16px",
            fontSize: "13px",
            color: "var(--soft-blush-pink)",
          }}
        >
          <p style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            Crafted with <Heart size={14} color="var(--dusty-rose)" fill="var(--dusty-rose)" /> for Princess Aurelia&apos;s Royal Court
          </p>

          <button
            onClick={scrollToTop}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              color: "var(--champagne-gold-light)",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            <Sparkles size={14} /> Back to Top <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
