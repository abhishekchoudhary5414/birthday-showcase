"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, X, ChevronLeft, ChevronRight, Eye, Crown } from "lucide-react";
import { PRINCESSES } from "./FlyingPrincesses";

export default function GallerySection({
  websiteId,
  isPreview = false,
}: {
  websiteId?: string;
  isPreview?: boolean;
} = {}) {
  const [filter, setFilter] = useState<string>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [uploadedItems, setUploadedItems] = useState<Array<{
    id: string | number;
    title: string;
    subtitle: string;
    category: string;
    url: string;
    accentColor: string;
    caption: string;
  }>>([]);

  useEffect(() => {
    if (!websiteId || isPreview) return;
    let active = true;
    fetch(`/api/gallery?websiteId=${encodeURIComponent(websiteId)}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const photos = Array.isArray(data?.section?.photos) ? data.section.photos : [];
        if (photos.length > 0) {
          setUploadedItems(
            photos.map((p: any, idx: number) => ({
              id: p.id || idx + 1,
              title: p.caption || p.title || `Royal Memory ${idx + 1}`,
              subtitle: "Uploaded Photo",
              category: "Uploaded Gallery",
              url: p.imageUrl || p.url,
              accentColor: "#D6B36A",
              caption: p.caption || "Uploaded birthday celebration photo.",
            }))
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [websiteId, isPreview]);

  const categories = ["All", "Royal Princesses", "Palace & Party"];

  // Royal Princesses
  const princessGalleryItems = PRINCESSES.map((p, idx) => ({
    id: idx + 1,
    title: p.name,
    subtitle: p.title,
    category: "Royal Princesses",
    url: p.image,
    accentColor: p.accentColor,
    caption: `Her Royal Highness ${p.name} attending Princess Aurelia's royal birthday celebration.`,
  }));

  const celebrationItems = [
    {
      id: 101,
      title: "Enchanted Fairytale Palace & Cherry Blossoms",
      subtitle: "The Royal Kingdom",
      category: "Palace & Party",
      url: "/fairy-castle.jpg",
      accentColor: "#D6B36A",
      caption: "The majestic fairytale palace with lilac spires, golden balconies, and enchanted cherry blossoms in full bloom.",
    },
    {
      id: 102,
      title: "Handcrafted Royal Birthday Cake",
      subtitle: "Crown & Carriage Cake",
      category: "Palace & Party",
      url: "/princess-cake.jpg",
      accentColor: "#F6A4CD",
      caption: "Delicate pastel buttercream cake with sugar florals, carriage crest, and gold sovereign crown topper.",
    },
  ];

  const allItems = uploadedItems.length > 0 ? uploadedItems : [...princessGalleryItems, ...celebrationItems];

  const filteredItems =
    filter === "All"
      ? allItems
      : allItems.filter((item) => item.category === filter);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const nextLightbox = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex + 1) % filteredItems.length);
    }
  };

  const prevLightbox = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex - 1 + filteredItems.length) % filteredItems.length);
    }
  };

  return (
    <section
      id="gallery"
      style={{
        padding: "100px 20px",
        background: "linear-gradient(180deg, var(--ivory-white) 0%, var(--soft-blush-pink-light) 50%, var(--ivory-white) 100%)",
      }}
    >
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        {/* Section Header */}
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
            <Crown size={16} /> Royal Fairytale Princesses <Crown size={16} />
          </div>
          <h2
            style={{
              fontFamily: "var(--font-royal)",
              fontSize: "clamp(28px, 5vw, 44px)",
              color: "var(--deep-royal-plum)",
              marginBottom: "14px",
            }}
          >
            The Royal Princess Gallery
          </h2>
          <p
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "19px",
              color: "var(--text-secondary)",
              maxWidth: "760px",
              margin: "0 auto",
            }}
          >
            Gathered from enchanted realms across the stars: Snow White, Cinderella, Aurora, Ariel, Belle, Jasmine, Rapunzel, Elsa, Anna, Tiana, Merida, Pocahontas, Raya, Sofia, and Elena.
          </p>

          {/* Filter Tabs */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: "10px",
              marginTop: "28px",
            }}
          >
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                style={{
                  padding: "8px 22px",
                  borderRadius: "9999px",
                  fontSize: "13px",
                  fontWeight: 600,
                  background: filter === cat ? "var(--deep-royal-plum)" : "rgba(255, 255, 255, 0.8)",
                  color: filter === cat ? "#FFF9F2" : "var(--deep-royal-plum)",
                  border: filter === cat ? "1px solid var(--champagne-gold)" : "1px solid rgba(214, 179, 106, 0.3)",
                  transition: "all 0.25s ease",
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 17 Princesses Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
            gap: "20px",
          }}
        >
          {filteredItems.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => openLightbox(idx)}
              style={{
                position: "relative",
                borderRadius: "20px",
                overflow: "hidden",
                border: "2px solid rgba(214, 179, 106, 0.4)",
                boxShadow: "var(--shadow-royal)",
                cursor: "pointer",
                background: "#FFF",
                height: "300px",
              }}
              className="gallery-item-card"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.title}
                loading="lazy"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  background: "linear-gradient(180deg, #FFFFFF 0%, #FDF4F8 100%)",
                  transition: "transform 0.4s ease",
                  padding: "16px",
                }}
                className="gallery-img"
              />

              {/* Hover Overlay */}
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: "18px 16px",
                  background: "linear-gradient(to top, rgba(56, 35, 68, 0.95) 0%, rgba(56, 35, 68, 0) 100%)",
                  color: "#FFF9F2",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                }}
              >
                <span
                  style={{
                    fontSize: "10.5px",
                    letterSpacing: "1.5px",
                    color: item.accentColor || "var(--champagne-gold)",
                    textTransform: "uppercase",
                    fontWeight: 700,
                  }}
                >
                  {item.subtitle}
                </span>
                <h4 style={{ fontFamily: "var(--font-royal)", fontSize: "17px", fontWeight: 700, margin: "2px 0 4px" }}>
                  {item.title}
                </h4>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11.5px", color: "var(--soft-blush-pink)" }}>
                  <Eye size={13} /> Click to view portrait
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Full-Screen Lightbox */}
        {lightboxIndex !== null && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(28, 15, 36, 0.96)",
              backdropFilter: "blur(20px)",
              zIndex: 999999,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
            }}
          >
            {/* Close Button */}
            <button
              onClick={closeLightbox}
              style={{
                position: "absolute",
                top: "24px",
                right: "24px",
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.15)",
                color: "#FFF9F2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid rgba(214, 179, 106, 0.5)",
              }}
            >
              <X size={26} />
            </button>

            {/* Left Nav */}
            <button
              onClick={prevLightbox}
              style={{
                position: "absolute",
                left: "24px",
                top: "50%",
                transform: "translateY(-50%)",
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.15)",
                color: "#FFF9F2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid rgba(214, 179, 106, 0.5)",
              }}
            >
              <ChevronLeft size={28} />
            </button>

            {/* Right Nav */}
            <button
              onClick={nextLightbox}
              style={{
                position: "absolute",
                right: "24px",
                top: "50%",
                transform: "translateY(-50%)",
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.15)",
                color: "#FFF9F2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid rgba(214, 179, 106, 0.5)",
              }}
            >
              <ChevronRight size={28} />
            </button>

            {/* Lightbox Media Box */}
            <div
              style={{
                maxWidth: "600px",
                maxHeight: "75vh",
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "18px",
                overflow: "hidden",
                border: "2px solid var(--champagne-gold)",
                boxShadow: "0 25px 60px rgba(0,0,0,0.6)",
                background: "#FFF",
                padding: "20px",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={filteredItems[lightboxIndex].url}
                alt={filteredItems[lightboxIndex].title}
                style={{ maxHeight: "70vh", maxWidth: "100%", width: "auto", objectFit: "contain" }}
              />
            </div>

            {/* Caption & Metadata */}
            <div style={{ textAlign: "center", marginTop: "20px", color: "#FFF9F2", maxWidth: "680px" }}>
              <h3 style={{ fontFamily: "var(--font-royal)", fontSize: "22px", color: "var(--champagne-gold)" }}>
                {filteredItems[lightboxIndex].title}
              </h3>
              <p style={{ fontFamily: "var(--font-serif)", fontSize: "16px", color: "var(--soft-blush-pink)", marginTop: "6px" }}>
                {filteredItems[lightboxIndex].caption}
              </p>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .gallery-item-card:hover .gallery-img {
          transform: scale(1.06);
        }
      `}</style>
    </section>
  );
}
