"use client";

import React, { useState } from "react";
import confetti from "canvas-confetti";
import { Crown, Sparkles, MapPin, Clock, Calendar, Shirt, Mail, CheckCircle } from "lucide-react";
import { soundEffects } from "@/lib/soundEffects";

export default function RoyalInvitation({
  celebrantName = "Princess Aurelia",
  eventDate = "Saturday, December 12th, 2026",
  eventTime = "6:00 PM",
  venueName = "The Grand Crystal Palace Pavilion",
  venueAddress = "Royal Gardens, Lavender Valley",
  dressCode = "Lavender, Rose Gold, or Imperial Ball Attire. Tiara & crowns welcome!",
}: {
  celebrantName?: string;
  eventDate?: string;
  eventTime?: string;
  venueName?: string;
  venueAddress?: string;
  dressCode?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenEnvelope = () => {
    if (!isOpen) {
      soundEffects.playFanfare();
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.5 },
        colors: ["#D6B36A", "#8B72B9", "#F6DCE8", "#FFF9F2"],
      });
    }
    setIsOpen(!isOpen);
  };

  return (
    <section
      id="invitation"
      style={{
        padding: "100px 20px",
        background: "linear-gradient(180deg, var(--ivory-white) 0%, var(--soft-blush-pink-light) 50%, var(--ivory-white) 100%)",
        position: "relative",
      }}
    >
      <div
        style={{
          maxWidth: "880px",
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        {/* Section Header */}
        <div style={{ marginBottom: "40px" }}>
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
            <Sparkles size={16} /> Official Royal Proclamation <Sparkles size={16} />
          </div>
          <h2
            style={{
              fontFamily: "var(--font-royal)",
              fontSize: "clamp(28px, 5vw, 46px)",
              color: "var(--deep-royal-plum)",
              marginBottom: "14px",
            }}
          >
            The Royal Invitation
          </h2>
          <p
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "19px",
              color: "var(--text-secondary)",
              maxWidth: "600px",
              margin: "0 auto",
            }}
          >
            By decree of the Royal House, you are cordially invited to celebrate the birthday of Princess Aurelia.
          </p>
        </div>

        {/* Envelope / Interactive Card Opener */}
        <div style={{ marginBottom: "30px" }}>
          <button
            onClick={handleOpenEnvelope}
            className="gold-button"
            style={{
              padding: "12px 28px",
              fontSize: "14px",
            }}
          >
            <Mail size={18} /> {isOpen ? "Fold Invitation Envelope" : "Unseal Royal Wax Seal & Open"}
          </button>
        </div>

        {/* Royal Invitation Card Preview & Parchment Frame */}
        <div
          style={{
            position: "relative",
            background: "#FFFDF9",
            borderRadius: "24px",
            padding: "clamp(24px, 5vw, 56px)",
            boxShadow: "0 20px 50px rgba(56, 35, 68, 0.15), 0 0 0 1px rgba(214, 179, 106, 0.4)",
            border: "8px solid #FFF8EE",
            transition: "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
            transform: isOpen ? "scale(1.02)" : "scale(1)",
            marginBottom: "20px",
            overflow: "hidden",
          }}
        >
          {/* Subtle Textured Background of the card element */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage: "url('/invitation-card.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center center",
              opacity: 0.15,
              pointerEvents: "none",
            }}
          />
          {/* Decorative Corner Filigree (SVGs) */}
          <div style={{ position: "absolute", top: "14px", left: "14px", width: "40px", height: "40px", color: "var(--champagne-gold)" }}>
            <svg viewBox="0 0 50 50" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5,5 L45,5 M5,5 L5,45 M5,5 Q25,25 45,5 M5,5 Q25,25 5,45" />
            </svg>
          </div>
          <div style={{ position: "absolute", top: "14px", right: "14px", width: "40px", height: "40px", color: "var(--champagne-gold)", transform: "rotate(90deg)" }}>
            <svg viewBox="0 0 50 50" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5,5 L45,5 M5,5 L5,45 M5,5 Q25,25 45,5 M5,5 Q25,25 5,45" />
            </svg>
          </div>
          <div style={{ position: "absolute", bottom: "14px", left: "14px", width: "40px", height: "40px", color: "var(--champagne-gold)", transform: "rotate(270deg)" }}>
            <svg viewBox="0 0 50 50" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5,5 L45,5 M5,5 L5,45 M5,5 Q25,25 45,5 M5,5 Q25,25 5,45" />
            </svg>
          </div>
          <div style={{ position: "absolute", bottom: "14px", right: "14px", width: "40px", height: "40px", color: "var(--champagne-gold)", transform: "rotate(180deg)" }}>
            <svg viewBox="0 0 50 50" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5,5 L45,5 M5,5 L5,45 M5,5 Q25,25 45,5 M5,5 Q25,25 5,45" />
            </svg>
          </div>

          {/* Inner Golden Border */}
          <div
            style={{
              border: "1.5px solid rgba(214, 179, 106, 0.4)",
              borderRadius: "16px",
              padding: "clamp(20px, 4vw, 40px)",
              position: "relative",
            }}
          >
            {/* Crown Emblem */}
            <div
              style={{
                width: "64px",
                height: "64px",
                margin: "0 auto 20px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, var(--champagne-gold), var(--champagne-gold-light))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 6px 18px rgba(214, 179, 106, 0.4)",
              }}
            >
              <Crown size={32} color="#382344" />
            </div>

            <div
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "12px",
                letterSpacing: "4px",
                color: "var(--champagne-gold-dark)",
                textTransform: "uppercase",
                fontWeight: 700,
                marginBottom: "8px",
              }}
            >
              Imperial Kingdom Announcement
            </div>

            <h3
              style={{
                fontFamily: "var(--font-royal)",
                fontSize: "clamp(24px, 4.5vw, 38px)",
                color: "var(--deep-royal-plum)",
                marginBottom: "6px",
              }}
            >
              {celebrantName}
            </h3>

            <p
              style={{
                fontFamily: "var(--font-serif)",
                fontStyle: "italic",
                fontSize: "20px",
                color: "var(--dusty-rose-deep)",
                marginBottom: "24px",
              }}
            >
              Requests the Honor of Your Royal Presence
            </p>

            <div
              style={{
                width: "120px",
                height: "2px",
                background: "linear-gradient(90deg, transparent, var(--champagne-gold), transparent)",
                margin: "0 auto 32px",
              }}
            />

            {/* Event Details Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "24px",
                textAlign: "left",
                marginBottom: "36px",
              }}
            >
              {/* Date */}
              <div
                style={{
                  background: "rgba(246, 220, 232, 0.25)",
                  padding: "18px 20px",
                  borderRadius: "14px",
                  border: "1px solid rgba(214, 179, 106, 0.25)",
                  display: "flex",
                  gap: "14px",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ color: "var(--royal-lavender)", marginTop: "2px" }}>
                  <Calendar size={22} />
                </div>
                <div>
                  <h4 style={{ fontFamily: "var(--font-serif)", fontSize: "16px", color: "var(--deep-royal-plum)", fontWeight: 700 }}>
                    Date of Gala
                  </h4>
                  <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginTop: "3px" }}>
                    {eventDate}
                  </p>
                </div>
              </div>

              {/* Time */}
              <div
                style={{
                  background: "rgba(246, 220, 232, 0.25)",
                  padding: "18px 20px",
                  borderRadius: "14px",
                  border: "1px solid rgba(214, 179, 106, 0.25)",
                  display: "flex",
                  gap: "14px",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ color: "var(--royal-lavender)", marginTop: "2px" }}>
                  <Clock size={22} />
                </div>
                <div>
                  <h4 style={{ fontFamily: "var(--font-serif)", fontSize: "16px", color: "var(--deep-royal-plum)", fontWeight: 700 }}>
                    Event Timing
                  </h4>
                  <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginTop: "3px" }}>
                    {eventTime}
                  </p>
                </div>
              </div>

              {/* Venue */}
              <div
                style={{
                  background: "rgba(246, 220, 232, 0.25)",
                  padding: "18px 20px",
                  borderRadius: "14px",
                  border: "1px solid rgba(214, 179, 106, 0.25)",
                  display: "flex",
                  gap: "14px",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ color: "var(--royal-lavender)", marginTop: "2px" }}>
                  <MapPin size={22} />
                </div>
                <div>
                  <h4 style={{ fontFamily: "var(--font-serif)", fontSize: "16px", color: "var(--deep-royal-plum)", fontWeight: 700 }}>
                    Palace Venue
                  </h4>
                  <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginTop: "3px" }}>
                    {venueName}<br />
                    {venueAddress}
                  </p>
                </div>
              </div>

              {/* Dress Code */}
              <div
                style={{
                  background: "rgba(246, 220, 232, 0.25)",
                  padding: "18px 20px",
                  borderRadius: "14px",
                  border: "1px solid rgba(214, 179, 106, 0.25)",
                  display: "flex",
                  gap: "14px",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ color: "var(--royal-lavender)", marginTop: "2px" }}>
                  <Shirt size={22} />
                </div>
                <div>
                  <h4 style={{ fontFamily: "var(--font-serif)", fontSize: "16px", color: "var(--deep-royal-plum)", fontWeight: 700 }}>
                    Royal Dress Code
                  </h4>
                  <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginTop: "3px" }}>
                    {dressCode}
                  </p>
                </div>
              </div>
            </div>

            {/* RSVP Call-to-action */}
            <div style={{ textAlign: "center" }}>
              <a
                href="#rsvp"
                className="gold-button"
                style={{
                  padding: "14px 34px",
                  fontSize: "15px",
                }}
              >
                <CheckCircle size={18} /> Confirm Your Royal RSVP
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
