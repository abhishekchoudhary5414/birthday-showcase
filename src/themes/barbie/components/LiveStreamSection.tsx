"use client";

import React, { useState, useEffect } from "react";
import { Video, Radio, Sparkles, Crown, Bell } from "lucide-react";

export default function LiveStreamSection() {
  const [streamInfo, setStreamInfo] = useState({
    url: "https://www.youtube.com/embed/live_stream?channel=UC4R8DWoMoI7CAwX8_BQOrMg",
    enabled: true,
    announcement: "The Grand Royal Procession and Candle Lighting will be broadcast live for distant kingdom friends!",
    eventTime: "4:00 PM - 8:00 PM EST",
  });

  useEffect(() => {
    fetch("/api/public")
      .then((res) => res.json())
      .then((json) => {
        if (json?.eventDetails) {
          setStreamInfo({
            url: json.eventDetails.liveStreamUrl,
            enabled: json.eventDetails.isLiveStreamEnabled,
            announcement: json.eventDetails.streamAnnouncement,
            eventTime: json.eventDetails.eventTime,
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section
      id="live-stream"
      style={{
        padding: "100px 20px",
        background: "linear-gradient(180deg, var(--deep-royal-plum) 0%, #2A1734 100%)",
        color: "#FFF9F2",
        position: "relative",
      }}
    >
      <div style={{ maxWidth: "1000px", margin: "0 auto", textAlign: "center" }}>
        {/* Section Header */}
        <div style={{ marginBottom: "40px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255, 75, 75, 0.2)",
              border: "1px solid rgba(255, 75, 75, 0.6)",
              color: "#FF8E8E",
              fontFamily: "var(--font-sans)",
              fontSize: "12px",
              letterSpacing: "2px",
              textTransform: "uppercase",
              fontWeight: 700,
              padding: "6px 14px",
              borderRadius: "50px",
              marginBottom: "14px",
            }}
          >
            <Radio size={14} className="animate-pulse" /> Royal Kingdom Live Stream
          </div>
          <h2
            style={{
              fontFamily: "var(--font-royal)",
              fontSize: "clamp(28px, 4.5vw, 46px)",
              color: "var(--champagne-gold-light)",
              letterSpacing: "1px",
              margin: "0 0 14px",
            }}
          >
            Watch the Royal Coronation Live
          </h2>
          <p
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "16px",
              color: "var(--soft-blush-pink)",
              maxWidth: "600px",
              margin: "0 auto",
            }}
          >
            {streamInfo.announcement}
          </p>
        </div>

        {/* Video Player Card */}
        <div
          style={{
            background: "rgba(255, 255, 255, 0.05)",
            border: "2px solid var(--champagne-gold)",
            borderRadius: "28px",
            padding: "16px",
            boxShadow: "0 25px 60px rgba(0,0,0,0.5), 0 0 40px rgba(214, 179, 106, 0.25)",
            backdropFilter: "blur(12px)",
          }}
        >
          {streamInfo.enabled ? (
            <div
              style={{
                position: "relative",
                paddingBottom: "56.25%", // 16:9 aspect ratio
                height: 0,
                borderRadius: "20px",
                overflow: "hidden",
                background: "#000",
              }}
            >
              <iframe
                src={streamInfo.url}
                title="Princess Aurelia Royal Live Stream"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  border: "none",
                }}
              />
            </div>
          ) : (
            <div
              style={{
                padding: "80px 20px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}
            >
              <Video size={48} color="var(--champagne-gold)" />
              <h3 style={{ fontFamily: "var(--font-royal)", fontSize: "22px", margin: 0 }}>
                Live Stream Opens on Royal Celebration Day
              </h3>
              <p style={{ color: "var(--soft-blush-pink)", margin: 0, fontSize: "14px" }}>
                Scheduled broadcast: {streamInfo.eventTime}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
