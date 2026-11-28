"use client";

import React, { useState, useEffect } from "react";
import { Gift, CheckCircle, ExternalLink, Sparkles, Crown } from "lucide-react";
import { GiftItem } from "@/lib/db";
import { soundEffects } from "@/lib/soundEffects";

export default function GiftRegistrySection({
  websiteId,
  gifts: propGifts,
}: {
  websiteId?: string;
  gifts?: GiftItem[];
} = {}) {
  const [gifts, setGifts] = useState<GiftItem[]>(propGifts || []);
  const [reservingGift, setReservingGift] = useState<GiftItem | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    if (propGifts) {
      setGifts(propGifts);
    }
  }, [propGifts]);

  const loadGifts = () => {
    if (propGifts) return;
    fetch("/api/public")
      .then((res) => res.json())
      .then((json) => {
        if (json?.gifts) {
          setGifts(json.gifts);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!propGifts) {
      loadGifts();
    }
  }, []);

  const handleReserveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservingGift || !guestName.trim()) return;

    try {
      if (websiteId) {
        const res = await fetch("/api/gifts/reserve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            websiteId,
            giftId: reservingGift.id,
            guestName: guestName.trim(),
            guestEmail: guestEmail.trim(),
          }),
        });
        const data = await res.json();
        if (data.ok) {
          soundEffects.playMagicSparkle();
          setGifts((prev) =>
            prev.map((g) =>
              String(g.id) === String(reservingGift.id)
                ? {
                    ...g,
                    reserved: true,
                    reservedBy: guestName.trim(),
                    reservedEmail: guestEmail.trim(),
                    reservedAt: new Date().toISOString(),
                  }
                : g
            )
          );
          setStatusMessage("Thank you! This royal gift has been reserved in your name.");
          setTimeout(() => {
            setReservingGift(null);
            setStatusMessage("");
            setGuestName("");
            setGuestEmail("");
          }, 2200);
        } else {
          setStatusMessage(data.error || "Could not reserve gift. Please try again.");
        }
        return;
      }

      const res = await fetch("/api/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "reserve-gift",
          giftId: reservingGift.id,
          reservedBy: guestName.trim(),
          reservedEmail: guestEmail.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        soundEffects.playMagicSparkle();
        setStatusMessage("Thank you! This royal gift has been reserved in your name.");
        setTimeout(() => {
          setReservingGift(null);
          setStatusMessage("");
          setGuestName("");
          setGuestEmail("");
          loadGifts();
        }, 2200);
      }
    } catch {
      setStatusMessage("Could not reserve gift. Please try again.");
    }
  };

  return (
    <section
      id="gifts"
      style={{
        padding: "100px 20px",
        background: "linear-gradient(180deg, var(--ivory-white) 0%, rgba(214, 179, 106, 0.08) 50%, var(--ivory-white) 100%)",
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
            <Gift size={16} /> Birthday Wishlist <Gift size={16} />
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
            Royal Gift Registry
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
            Your warm presence and blessings are the greatest gifts. If you wish to delight Princess Aurelia with a keepsake, here are her treasured dreams!
          </p>
        </div>

        {/* Gift Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))",
            gap: "28px",
          }}
        >
          {gifts.map((item) => (
            <div
              key={item.id}
              style={{
                background: "#FFF",
                borderRadius: "24px",
                overflow: "hidden",
                border: "1px solid rgba(214, 179, 106, 0.3)",
                boxShadow: "0 10px 25px rgba(56, 35, 68, 0.06)",
                display: "flex",
                flexDirection: "column",
                position: "relative",
                transition: "transform 0.3s ease",
              }}
            >
              {/* Image Container */}
              <div
                style={{
                  height: "200px",
                  position: "relative",
                  background: "linear-gradient(135deg, #FDF7FA, #FFF)",
                  overflow: "hidden",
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
                {item.isReserved && (
                  <div
                    style={{
                      position: "absolute",
                      top: "12px",
                      right: "12px",
                      background: "rgba(56, 35, 68, 0.9)",
                      color: "var(--champagne-gold-light)",
                      fontSize: "11px",
                      fontWeight: 700,
                      padding: "6px 12px",
                      borderRadius: "50px",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      backdropFilter: "blur(6px)",
                    }}
                  >
                    <CheckCircle size={13} color="#4ECDC4" /> Reserved
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div style={{ padding: "22px", display: "flex", flexDirection: "column", flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    marginBottom: "8px",
                  }}
                >
                  <h3
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontSize: "18px",
                      color: "var(--deep-royal-plum)",
                      margin: 0,
                      fontWeight: 700,
                    }}
                  >
                    {item.title}
                  </h3>
                  <span
                    style={{
                      fontFamily: "var(--font-sans)",
                      fontSize: "14px",
                      fontWeight: 700,
                      color: "var(--champagne-gold-dark)",
                    }}
                  >
                    {item.priceEstimate}
                  </span>
                </div>

                <p
                  style={{
                    fontFamily: "var(--font-sans)",
                    fontSize: "13.5px",
                    lineHeight: "1.55",
                    color: "#666",
                    margin: "0 0 16px 0",
                    flex: 1,
                  }}
                >
                  {item.description}
                </p>

                <div style={{ display: "flex", gap: "10px", marginTop: "auto" }}>
                  {!item.isReserved ? (
                    <button
                      onClick={() => setReservingGift(item)}
                      style={{
                        flex: 1,
                        background: "linear-gradient(135deg, var(--champagne-gold), var(--champagne-gold-dark))",
                        color: "#382344",
                        border: "none",
                        borderRadius: "50px",
                        padding: "10px 16px",
                        fontSize: "13px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                      }}
                    >
                      <Gift size={14} /> Reserve Gift
                    </button>
                  ) : (
                    <div
                      style={{
                        flex: 1,
                        background: "rgba(0,0,0,0.04)",
                        color: "#888",
                        borderRadius: "50px",
                        padding: "10px 16px",
                        fontSize: "13px",
                        fontWeight: 600,
                        textAlign: "center",
                      }}
                    >
                      Reserved by {item.reservedBy}
                    </div>
                  )}

                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        width: "38px",
                        height: "38px",
                        borderRadius: "50%",
                        border: "1px solid rgba(214, 179, 106, 0.4)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--deep-royal-plum)",
                      }}
                      title="View item link"
                    >
                      <ExternalLink size={15} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Reserve Modal */}
        {reservingGift && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(56, 35, 68, 0.65)",
              backdropFilter: "blur(8px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9000,
              padding: "20px",
            }}
          >
            <div
              style={{
                background: "#FFF",
                borderRadius: "24px",
                maxWidth: "440px",
                width: "100%",
                padding: "32px",
                boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
                border: "2px solid var(--champagne-gold)",
                position: "relative",
              }}
            >
              <h3
                style={{
                  fontFamily: "var(--font-royal)",
                  fontSize: "22px",
                  color: "var(--deep-royal-plum)",
                  margin: "0 0 8px 0",
                  textAlign: "center",
                }}
              >
                Reserve Royal Gift
              </h3>
              <p
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "14px",
                  color: "#666",
                  textAlign: "center",
                  margin: "0 0 20px 0",
                }}
              >
                {reservingGift.title}
              </p>

              {statusMessage ? (
                <div
                  style={{
                    background: "rgba(78, 205, 196, 0.15)",
                    border: "1px solid #4ECDC4",
                    borderRadius: "14px",
                    padding: "16px",
                    color: "#2B7A78",
                    textAlign: "center",
                    fontWeight: 600,
                    fontSize: "14px",
                  }}
                >
                  <Sparkles size={16} /> {statusMessage}
                </div>
              ) : (
                <form onSubmit={handleReserveSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--deep-royal-plum)", marginBottom: "4px" }}>
                      Your Royal Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Lady Genevieve"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: "1px solid rgba(214, 179, 106, 0.5)",
                        fontSize: "14px",
                        outline: "none",
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--deep-royal-plum)", marginBottom: "4px" }}>
                      Your Email (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="genevieve@kingdom.com"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: "1px solid rgba(214, 179, 106, 0.5)",
                        fontSize: "14px",
                        outline: "none",
                      }}
                    />
                  </div>

                  <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                    <button
                      type="button"
                      onClick={() => setReservingGift(null)}
                      style={{
                        flex: 1,
                        padding: "12px",
                        borderRadius: "50px",
                        border: "1px solid #CCC",
                        background: "#FFF",
                        color: "#666",
                        fontSize: "14px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{
                        flex: 1,
                        padding: "12px",
                        borderRadius: "50px",
                        border: "none",
                        background: "linear-gradient(135deg, var(--champagne-gold), var(--champagne-gold-dark))",
                        color: "#382344",
                        fontSize: "14px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Confirm
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
