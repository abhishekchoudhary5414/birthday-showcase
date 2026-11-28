"use client";

import React, { useState, useEffect } from "react";
import { Crown, Menu, X, Sparkles, Heart } from "lucide-react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "#hero" },
    { name: "About", href: "#about" },
    { name: "Timeline", href: "#timeline" },
    { name: "Gallery", href: "#gallery" },
    { name: "RSVP", href: "#rsvp" },
    { name: "Gifts", href: "#gifts" },
    { name: "Games", href: "#games" },
    { name: "Fortune Jar", href: "#interactive" },
    { name: "Wish Wall", href: "#wish-wall" },
    { name: "Live Stream", href: "#live-stream" },
    { name: "Venue", href: "#venue" },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 8000,
        transition: "all 0.35s ease",
        background: scrolled
          ? "rgba(255, 249, 242, 0.94)"
          : "linear-gradient(to bottom, rgba(56, 35, 68, 0.45) 0%, rgba(56, 35, 68, 0) 100%)",
        backdropFilter: scrolled ? "blur(14px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(214, 179, 106, 0.3)" : "none",
        boxShadow: scrolled ? "0 4px 25px rgba(56, 35, 68, 0.08)" : "none",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Brand / Logo */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, "#hero")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            textDecoration: "none",
          }}
        >
          <div
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, var(--champagne-gold), var(--champagne-gold-light))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 14px rgba(214, 179, 106, 0.5)",
            }}
          >
            <Crown size={22} color="#382344" />
          </div>
          <div>
            <div
              style={{
                fontFamily: "var(--font-royal)",
                fontSize: "19px",
                fontWeight: 800,
                color: scrolled ? "var(--deep-royal-plum)" : "#FFF9F2",
                letterSpacing: "1.5px",
                textShadow: scrolled ? "none" : "0 2px 4px rgba(0,0,0,0.5)",
              }}
            >
              AURELIA
            </div>
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "11px",
                letterSpacing: "2.5px",
                color: "var(--champagne-gold)",
                textTransform: "uppercase",
              }}
            >
              Royal Birthday
            </div>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav
          style={{
            display: "none",
            alignItems: "center",
            gap: "28px",
          }}
          className="desktop-nav"
        >
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "13.5px",
                fontWeight: 600,
                letterSpacing: "0.5px",
                color: scrolled ? "var(--deep-royal-plum)" : "#FFF9F2",
                transition: "color 0.25s ease, transform 0.2s ease",
                position: "relative",
              }}
              className="nav-item"
            >
              {link.name}
            </a>
          ))}
          <a
            href="#rsvp"
            onClick={(e) => handleLinkClick(e, "#rsvp")}
            className="gold-button"
            style={{
              padding: "9px 20px",
              fontSize: "13px",
              letterSpacing: "0.5px",
            }}
          >
            <Sparkles size={14} /> RSVP Now
          </a>
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Navigation"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "42px",
            height: "42px",
            borderRadius: "10px",
            background: scrolled ? "rgba(139, 114, 185, 0.12)" : "rgba(255, 255, 255, 0.18)",
            color: scrolled ? "var(--deep-royal-plum)" : "#FFF9F2",
          }}
          className="mobile-hamburger-btn"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          style={{
            position: "fixed",
            top: "74px",
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(56, 35, 68, 0.98)",
            backdropFilter: "blur(20px)",
            padding: "36px 24px",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            zIndex: 8500,
            animation: "fadeIn 0.3s ease",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "12px" }}>
            <Crown size={32} color="var(--champagne-gold)" style={{ margin: "0 auto 8px" }} />
            <h3 style={{ color: "#FFF9F2", fontFamily: "var(--font-royal)", fontSize: "18px" }}>
              The Royal Celebration
            </h3>
            <p style={{ color: "var(--soft-blush-pink)", fontSize: "13px" }}>Princess Aurelia&apos;s Royal Realm</p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                style={{
                  color: "#FFF9F2",
                  fontSize: "17px",
                  fontWeight: 500,
                  fontFamily: "var(--font-serif)",
                  padding: "10px 16px",
                  borderRadius: "10px",
                  borderLeft: "3px solid var(--champagne-gold)",
                  background: "rgba(255, 255, 255, 0.05)",
                }}
              >
                {link.name}
              </a>
            ))}
          </div>

          <div style={{ marginTop: "auto", textAlign: "center" }}>
            <a
              href="#rsvp"
              onClick={(e) => handleLinkClick(e, "#rsvp")}
              className="gold-button"
              style={{ width: "100%", padding: "14px" }}
            >
              <Heart size={16} fill="var(--deep-royal-plum)" /> Confirm Attendance
            </a>
          </div>
        </div>
      )}

      <style jsx>{`
        @media (min-width: 900px) {
          .desktop-nav {
            display: flex !important;
          }
          .mobile-hamburger-btn {
            display: none !important;
          }
        }
        .nav-item:hover {
          color: var(--champagne-gold) !important;
          transform: translateY(-1px);
        }
      `}</style>
    </header>
  );
}
