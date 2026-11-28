"use client";

import React, { useState } from "react";
import confetti from "canvas-confetti";
import { Send, CheckCircle2, Crown, Sparkles, User, Mail, Users, MessageSquare } from "lucide-react";
import { soundEffects } from "@/lib/soundEffects";

export default function RSVPSection({ websiteId }: { websiteId?: string }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    guests: "1",
    attendance: "attending",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = "Please enter your noble name.";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Please provide an email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid royal correspondence email.";
    }
    if (!formData.message.trim()) {
      newErrors.message = "A brief birthday blessing or message is requested.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (websiteId) {
        await fetch('/api/rsvp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            websiteId,
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            rsvpStatus: formData.attendance === 'no' ? 'DECLINED' : 'ATTENDING',
            guestCount: Number(formData.guests) || 1,
            dietPreference: formData.attendance === 'attending' ? 'No Preference' : formData.attendance,
            message: formData.message,
          }),
        });
      }
    } finally {
      setSubmitting(false);
      setIsSubmitted(true);
      soundEffects.playFanfare();
      confetti({
        particleCount: 100,
        spread: 90,
        origin: { y: 0.6 },
        colors: ["#D6B36A", "#8B72B9", "#F6DCE8", "#FFF9F2"],
      });
    }
  };

  return (
    <section
      id="rsvp"
      style={{
        padding: "100px 20px",
        background: "linear-gradient(180deg, var(--ivory-white) 0%, rgba(246, 220, 232, 0.45) 50%, var(--ivory-white) 100%)",
        position: "relative",
      }}
    >
      <div style={{ maxWidth: "780px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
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
            <Crown size={16} /> Guest Registry <Crown size={16} />
          </div>
          <h2
            style={{
              fontFamily: "var(--font-royal)",
              fontSize: "clamp(28px, 5vw, 44px)",
              color: "var(--deep-royal-plum)",
              marginBottom: "14px",
            }}
          >
            Royal RSVP
          </h2>
          <p
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "19px",
              color: "var(--text-secondary)",
              maxWidth: "560px",
              margin: "0 auto",
            }}
          >
            Please confirm your attendance so our palace seneschals may reserve your royal seat and commemorative banquet gift.
          </p>
        </div>

        {/* Form Container */}
        <div
          className="card-glass"
          style={{
            padding: "clamp(28px, 6vw, 48px)",
            borderRadius: "28px",
            border: "2px solid rgba(214, 179, 106, 0.45)",
          }}
        >
          {isSubmitted ? (
            <div style={{ textAlign: "center", padding: "30px 10px" }}>
              <div
                style={{
                  width: "70px",
                  height: "70px",
                  margin: "0 auto 20px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #4CAF50, #81C784)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFF9F2",
                  boxShadow: "0 8px 24px rgba(76, 175, 80, 0.35)",
                }}
              >
                <CheckCircle2 size={40} />
              </div>
              <h3
                style={{
                  fontFamily: "var(--font-royal)",
                  fontSize: "26px",
                  color: "var(--deep-royal-plum)",
                  marginBottom: "12px",
                }}
              >
                Royal Confirmation Granted!
              </h3>
              <p
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "20px",
                  color: "var(--text-secondary)",
                  marginBottom: "24px",
                  lineHeight: 1.5,
                }}
              >
                Thank you, <strong>{formData.name}</strong>. Your place has been inscribed into the Palace Golden Registry. We look forward to welcoming you!
              </p>
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setFormData({ name: "", email: "", phone: "", guests: "1", attendance: "attending", message: "" });
                }}
                className="gold-button"
              >
                Submit Another RSVP
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
              {/* Full Name */}
              <div>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "var(--deep-royal-plum)",
                    marginBottom: "8px",
                  }}
                >
                  <User size={16} color="var(--royal-lavender)" /> Full Guest Name / Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Lady Vivienne or Count Arthur"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "14px 18px",
                    borderRadius: "12px",
                    border: errors.name ? "1.5px solid #F44336" : "1.5px solid rgba(214, 179, 106, 0.4)",
                    background: "rgba(255, 255, 255, 0.9)",
                    fontSize: "15px",
                    outline: "none",
                    fontFamily: "inherit",
                    color: "var(--deep-royal-plum)",
                  }}
                />
                {errors.name && <span style={{ color: "#D32F2F", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.name}</span>}
              </div>

              {/* Phone Number */}
              <div>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "var(--deep-royal-plum)",
                    marginBottom: "8px",
                  }}
                >
                  Phone Number (WhatsApp / Mobile)
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "14px 18px",
                    borderRadius: "12px",
                    border: "1.5px solid rgba(214, 179, 106, 0.4)",
                    background: "rgba(255, 255, 255, 0.9)",
                    fontSize: "15px",
                    color: "var(--deep-royal-plum)",
                    outline: "none",
                  }}
                />
              </div>

              {/* Email Address */}
              <div>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "var(--deep-royal-plum)",
                    marginBottom: "8px",
                  }}
                >
                  <Mail size={16} color="var(--royal-lavender)" /> Email for Royal Confirmation
                </label>
                <input
                  type="email"
                  placeholder="you@domain.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "14px 18px",
                    borderRadius: "12px",
                    border: errors.email ? "1.5px solid #F44336" : "1.5px solid rgba(214, 179, 106, 0.4)",
                    background: "rgba(255, 255, 255, 0.9)",
                    fontSize: "15px",
                    outline: "none",
                    fontFamily: "inherit",
                    color: "var(--deep-royal-plum)",
                  }}
                />
                {errors.email && <span style={{ color: "#D32F2F", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.email}</span>}
              </div>

              {/* Grid: Number of Guests & Attendance status */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "var(--deep-royal-plum)",
                      marginBottom: "8px",
                    }}
                  >
                    <Users size={16} color="var(--royal-lavender)" /> Number of Guests
                  </label>
                  <select
                    value={formData.guests}
                    onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "14px 18px",
                      borderRadius: "12px",
                      border: "1.5px solid rgba(214, 179, 106, 0.4)",
                      background: "rgba(255, 255, 255, 0.9)",
                      fontSize: "15px",
                      outline: "none",
                      fontFamily: "inherit",
                      color: "var(--deep-royal-plum)",
                    }}
                  >
                    <option value="1">1 Person (Just Me)</option>
                    <option value="2">2 Persons (Myself &amp; Escort)</option>
                    <option value="3">3 Persons (Royal Family Trio)</option>
                    <option value="4">4 Persons (Grand Entourage)</option>
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "var(--deep-royal-plum)",
                      marginBottom: "8px",
                    }}
                  >
                    <Sparkles size={16} color="var(--royal-lavender)" /> Dietary Preference
                  </label>
                  <select
                    value={formData.attendance}
                    onChange={(e) => setFormData({ ...formData, attendance: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "14px 18px",
                      borderRadius: "12px",
                      border: "1.5px solid rgba(214, 179, 106, 0.4)",
                      background: "rgba(255, 255, 255, 0.9)",
                      fontSize: "15px",
                      outline: "none",
                      fontFamily: "inherit",
                      color: "var(--deep-royal-plum)",
                    }}
                  >
                    <option value="attending">No Preference</option>
                    <option value="veg">Vegetarian</option>
                    <option value="non-veg">Non-Vegetarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="gluten-free">Gluten-Free</option>
                  </select>
                </div>
              </div>

              {/* Personal Birthday Message */}
              <div>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "var(--deep-royal-plum)",
                    marginBottom: "8px",
                  }}
                >
                  <MessageSquare size={16} color="var(--royal-lavender)" /> Personal Birthday Wish / Message
                </label>
                <textarea
                  rows={4}
                  placeholder="Write your heartfelt blessing or birthday wish for Princess Aurelia..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "14px 18px",
                    borderRadius: "12px",
                    border: errors.message ? "1.5px solid #F44336" : "1.5px solid rgba(214, 179, 106, 0.4)",
                    background: "rgba(255, 255, 255, 0.9)",
                    fontSize: "15px",
                    outline: "none",
                    fontFamily: "inherit",
                    color: "var(--deep-royal-plum)",
                    resize: "vertical",
                  }}
                />
                {errors.message && <span style={{ color: "#D32F2F", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.message}</span>}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="gold-button"
                style={{
                  padding: "16px",
                  fontSize: "16px",
                  marginTop: "8px",
                }}
              >
                {submitting ? "Inscribing Registry..." : <><Send size={18} /> Seal &amp; Deliver Royal RSVP</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
