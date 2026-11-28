"use client";

import React, { useState, useEffect } from "react";
import { MapPin, Phone, Mail, Clock, Car, Copy, Check, Crown } from "lucide-react";
import { soundEffects } from "@/lib/soundEffects";

export default function ContactVenueSection() {
  const [copiedHashtag, setCopiedHashtag] = useState(false);
  const [details, setDetails] = useState({
    venueName: "The Grand Crystal Palace Pavilion",
    venueAddress: "777 Fairytale Royal Way, Enchanted Kingdom, Orlando, FL 32830",
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d112323.36709825488!2d-81.65063065664063!3d28.374695000000008!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88e77e2ff841eb9d%3A0xb366b886292b6a95!2sCinderella%20Castle!5e0!3m2!1sen!2sus!4v1716298192839!5m2!1sen!2sus",
    parkingInfo: "Complimentary Royal Carriage & Valet Parking at the Main Castle Gate",
    contactPhone: "+1 (407) 555-ROYAL (7692)",
    contactEmail: "concierge@princessaurelia.kingdom",
    eventDate: "December 18, 2026",
    eventTime: "4:00 PM - 8:00 PM EST",
    hashtag: "#PrincessAureliaRoyalCelebration",
  });

  useEffect(() => {
    fetch("/api/public")
      .then((res) => res.json())
      .then((json) => {
        if (json?.eventDetails) {
          setDetails({
            venueName: json.eventDetails.venueName,
            venueAddress: json.eventDetails.venueAddress,
            mapEmbedUrl: json.eventDetails.mapEmbedUrl,
            parkingInfo: json.eventDetails.parkingInfo,
            contactPhone: json.eventDetails.contactPhone,
            contactEmail: json.eventDetails.contactEmail,
            eventDate: json.eventDetails.eventDate,
            eventTime: json.eventDetails.eventTime,
            hashtag: json.eventDetails.hashtag,
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleCopyHashtag = () => {
    navigator.clipboard.writeText(details.hashtag);
    soundEffects.playMagicSparkle();
    setCopiedHashtag(true);
    setTimeout(() => setCopiedHashtag(false), 2500);
  };

  return (
    <section
      id="venue"
      style={{
        padding: "100px 20px",
        background: "linear-gradient(180deg, var(--ivory-white) 0%, rgba(214, 179, 106, 0.12) 50%, var(--ivory-white) 100%)",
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
            <MapPin size={16} /> Royal Venue & Concierge <MapPin size={16} />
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
            Palace Location & Details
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
            We eagerly look forward to welcoming you to Her Royal Highness Aurelia&apos;s grand celebration pavilion!
          </p>
        </div>

        {/* Content Layout */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "36px",
            alignItems: "stretch",
          }}
        >
          {/* Info Card */}
          <div
            style={{
              background: "#FFF",
              borderRadius: "28px",
              padding: "36px",
              border: "1px solid rgba(214, 179, 106, 0.35)",
              boxShadow: "0 12px 35px rgba(56, 35, 68, 0.08)",
              display: "flex",
              flexDirection: "column",
              gap: "24px",
            }}
          >
            <div>
              <h3
                style={{
                  fontFamily: "var(--font-royal)",
                  fontSize: "22px",
                  color: "var(--deep-royal-plum)",
                  margin: "0 0 6px 0",
                }}
              >
                {details.venueName}
              </h3>
              <p
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "14.5px",
                  color: "#666",
                  margin: 0,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "8px",
                }}
              >
                <MapPin size={18} color="var(--champagne-gold-dark)" style={{ flexShrink: 0, marginTop: "2px" }} />
                {details.venueAddress}
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div
                style={{
                  background: "rgba(214, 179, 106, 0.1)",
                  padding: "16px",
                  borderRadius: "16px",
                  border: "1px solid rgba(214, 179, 106, 0.2)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 700, color: "var(--champagne-gold-dark)", marginBottom: "4px" }}>
                  <Clock size={14} /> Celebration Date
                </div>
                <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--deep-royal-plum)" }}>
                  {details.eventDate}
                </div>
                <div style={{ fontSize: "12px", color: "#666" }}>{details.eventTime}</div>
              </div>

              <div
                style={{
                  background: "rgba(246, 164, 205, 0.12)",
                  padding: "16px",
                  borderRadius: "16px",
                  border: "1px solid rgba(246, 164, 205, 0.25)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 700, color: "#D85B9A", marginBottom: "4px" }}>
                  <Car size={14} /> Carriage Parking
                </div>
                <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--deep-royal-plum)" }}>
                  {details.parkingInfo}
                </div>
              </div>
            </div>

            {/* Concierge Contact */}
            <div
              style={{
                borderTop: "1px solid rgba(0,0,0,0.08)",
                paddingTop: "20px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                fontSize: "14px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#555" }}>
                <Phone size={16} color="var(--champagne-gold-dark)" />
                <a href={`tel:${details.contactPhone}`} style={{ color: "var(--deep-royal-plum)", fontWeight: 600 }}>
                  {details.contactPhone}
                </a>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#555" }}>
                <Mail size={16} color="var(--champagne-gold-dark)" />
                <a href={`mailto:${details.contactEmail}`} style={{ color: "var(--deep-royal-plum)", fontWeight: 600 }}>
                  {details.contactEmail}
                </a>
              </div>
            </div>

            {/* Royal Hashtag Box */}
            <div
              style={{
                background: "linear-gradient(135deg, var(--deep-royal-plum), #2C1836)",
                borderRadius: "18px",
                padding: "18px 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                color: "#FFF",
              }}
            >
              <div>
                <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: "var(--champagne-gold)" }}>
                  Official Birthday Hashtag
                </div>
                <div style={{ fontSize: "15px", fontWeight: 700, color: "#FFF", fontFamily: "var(--font-royal)" }}>
                  {details.hashtag}
                </div>
              </div>
              <button
                onClick={handleCopyHashtag}
                style={{
                  background: copiedHashtag ? "#4ECDC4" : "var(--champagne-gold)",
                  color: "#382344",
                  border: "none",
                  borderRadius: "50px",
                  padding: "8px 16px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                {copiedHashtag ? <Check size={14} /> : <Copy size={14} />}
                {copiedHashtag ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          {/* Interactive Google Map Embed */}
          <div
            style={{
              borderRadius: "28px",
              overflow: "hidden",
              border: "3px solid #FFF",
              boxShadow: "0 15px 40px rgba(56, 35, 68, 0.12)",
              minHeight: "380px",
              position: "relative",
            }}
          >
            <iframe
              src={details.mapEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: "380px" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Palace Location Map"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
