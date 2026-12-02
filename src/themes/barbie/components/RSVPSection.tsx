"use client";

import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { Send, CheckCircle2, Crown, Sparkles, User, Mail, Users, Heart } from "lucide-react";
import { soundEffects } from "@/lib/soundEffects";

export default function RSVPSection({ websiteId }: { websiteId?: string }) {
  const [formData, setFormData] = useState({
    title: "Mr.",
    name: "",
    email: "",
    phone: "",
    guests: "1",
    attending: "yes" as "yes" | "no",
    dietary: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [existingStatus, setExistingStatus] = useState<{
    attending: 'yes' | 'no';
    fullName: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const title = params.get('title');
    const name = params.get('name') || params.get('fullName');
    const phone = params.get('phone') || params.get('mobile') || params.get('number');
    const email = params.get('email');

    if (title || name || phone || email) {
      const cleanName = name?.trim() || '';
      const cleanEmail = email?.trim() || '';
      setFormData((prev) => ({
        ...prev,
        title: title?.trim() || prev.title,
        name: cleanName || prev.name,
        phone: phone?.trim() || prev.phone,
        email: cleanEmail || prev.email,
      }));

      if (cleanEmail && websiteId) {
        fetch(`/api/rsvp?websiteId=${encodeURIComponent(websiteId)}&email=${encodeURIComponent(cleanEmail)}`)
          .then((res) => res.json())
          .then((data) => {
            if (data?.exists && data.rsvp) {
              const attending = data.rsvp.attending === 'yes';
              setExistingStatus({
                attending: attending ? 'yes' : 'no',
                fullName: data.rsvp.full_name || cleanName || 'Dear Guest',
                message: data.rsvp.message || (attending
                  ? 'This email is already confirmed on the royal guest list.'
                  : 'This email is already recorded as unable to attend.'),
              });
            }
          })
          .catch(() => {});
      }
    }
  }, [websiteId]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = "Please enter your full name.";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters.";
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Please enter your mobile phone number.";
    } else if (!/^\d[0-9+\s\-()]{6,17}$/.test(formData.phone.trim())) {
      newErrors.phone = "Please provide a valid phone number.";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please provide a valid email address.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      if (websiteId) {
        const res = await fetch('/api/rsvp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            websiteId,
            name: `${formData.title} ${formData.name}`.trim(),
            email: formData.email,
            phone: formData.phone,
            rsvpStatus: formData.attending === 'no' ? 'DECLINED' : 'ATTENDING',
            guestCount: Number(formData.guests) || 1,
            dietPreference: formData.dietary || 'No Preference',
            message: null,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          if (data.isDuplicateEmail) {
            setExistingStatus({
              attending: data.attending === 'no' ? 'no' : 'yes',
              fullName: data.fullName || formData.name,
              message: data.error || 'This RSVP is already recorded.',
            });
            setSubmitting(false);
            return;
          }
          throw new Error(data.error || 'Failed to submit RSVP');
        }
      }
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'An unexpected error occurred. Please try again.');
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    setIsSubmitted(true);
    soundEffects.playFanfare();
    confetti({
      particleCount: 100,
      spread: 90,
      origin: { y: 0.6 },
      colors: ["#D6B36A", "#8B72B9", "#F6DCE8", "#FFF9F2"],
    });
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
                  setFormData({
                    title: "Mr.",
                    name: "",
                    email: "",
                    phone: "",
                    guests: "1",
                    attending: "yes",
                    dietary: "",
                  });
                }}
                className="gold-button"
              >
                Submit Another RSVP
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
              {/* Title & Full Name */}
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                <div style={{ flex: "1 1 200px" }}>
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
                    <User size={16} color="var(--royal-lavender)" /> Title
                  </label>
                  <select
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
                    <option value="Mr.">Mr.</option>
                    <option value="Ms.">Ms.</option>
                    <option value="Mrs.">Mrs.</option>
                    <option value="Dr.">Dr.</option>
                    <option value="Prof.">Prof.</option>
                  </select>
                </div>

                <div style={{ flex: "1 1 200px" }}>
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
                {errors.phone && <span style={{ color: "#D32F2F", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.phone}</span>}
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
                {formData.attending === 'yes' && (
                  <>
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
                        value={formData.dietary}
                        onChange={(e) => setFormData({ ...formData, dietary: e.target.value })}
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
                        <option value="">Select Dietary Preference</option>
                        <option value="veg">Vegetarian</option>
                        <option value="non-veg">Non-Vegetarian</option>
                        <option value="vegan">Vegan</option>
                        <option value="gluten-free">Gluten-Free</option>
                      </select>
                    </div>
                  </>
                )}
              </div>

              {/* Attendance */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 700, color: 'var(--deep-royal-plum)', marginBottom: 10 }}>
                  <Heart size={16} /> Will You Attend? <span style={{ color: '#b91c1c' }}>*</span>
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                  {[
                    { value: 'yes', label: 'Yes, Joyfully Attending!' },
                    { value: 'no', label: 'Sadly Cannot Make It' },
                  ].map((option) => (
                    <label
                      key={option.value}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '13px 14px',
                        borderRadius: 12, border: `1.5px solid ${formData.attending === option.value ? '#D6B36A' : 'rgba(214,179,106,.35)'}`,
                        background: formData.attending === option.value ? 'rgba(214,179,106,.12)' : 'rgba(255,255,255,.9)',
                        fontWeight: 800, color: 'var(--deep-royal-plum)',
                      }}
                    >
                      <input
                        type="radio"
                        name="attending"
                        value={option.value}
                        checked={formData.attending === option.value}
                        onChange={() => setFormData({ ...formData, attending: option.value as 'yes' | 'no' })}
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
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

              {/* Error Message */}
              {submitError && <div style={{ color: "#D32F2F", fontSize: "14px", marginTop: "12px", textAlign: "center" }}>{submitError}</div>}

              {/* Existing RSVP Status */}
              {existingStatus && (
                <div style={{ marginTop: "24px", padding: "16px", borderRadius: "12px", background: "rgba(213, 47, 47, 0.1)", border: "1.5px solid rgba(213, 47, 47, 0.3)" }}>
                  <p style={{ margin: 0, fontSize: "16px", fontWeight: 500, color: "var(--deep-royal-plum)" }}>
                    <Heart size={18} color="var(--royal-lavender)" /> RSVP Already Recorded
                  </p>
                  <p style={{ margin: "8px 0 0", fontSize: "14px", color: "var(--text-secondary)" }}>
                    This email is already associated with an RSVP as <strong>{existingStatus.attending === 'yes' ? 'Attending' : 'Not Attending'}</strong>.
                  </p>
                  <p style={{ margin: "8px 0 0", fontSize: "14px", color: "var(--text-secondary)" }}>
                    Name: <strong>{existingStatus.fullName}</strong>
                  </p>
                  <p style={{ margin: "8px 0 0", fontSize: "14px", color: "var(--text-secondary)" }}>
                    Message: <em>{existingStatus.message}</em>
                  </p>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
