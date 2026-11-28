"use client";

import React, { useState, useEffect } from "react";
import { Music, Volume2, VolumeX, Play, Pause, Disc } from "lucide-react";
import { soundEffects } from "@/lib/soundEffects";

const TRACKS = [
  { id: "waltz", title: "Royal Lavender Waltz", author: "Palace Chamber Orchestra" },
  { id: "fairytale", title: "Once Upon A Dream", author: "Royal Harp Ensemble" },
  { id: "starlight", title: "Starlight Princess Serenade", author: "Imperial Strings" },
];

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const togglePlay = () => {
    if (isPlaying) {
      soundEffects.stopRoyalWaltz();
      setIsPlaying(false);
    } else {
      soundEffects.startRoyalWaltz(isMuted ? 0 : volume);
      setIsPlaying(true);
    }
  };

  const handleTrackChange = (index: number) => {
    setSelectedTrack(index);
    if (isPlaying) {
      soundEffects.stopRoyalWaltz();
      soundEffects.startRoyalWaltz(isMuted ? 0 : volume);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    if (isPlaying) {
      soundEffects.stopRoyalWaltz();
      soundEffects.startRoyalWaltz(newVol);
    }
    if (newVol > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      if (isPlaying) soundEffects.startRoyalWaltz(volume);
    } else {
      setIsMuted(true);
      if (isPlaying) soundEffects.stopRoyalWaltz();
    }
  };

  useEffect(() => {
    return () => {
      soundEffects.stopRoyalWaltz();
    };
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 9000,
      }}
    >
      {/* Floating Mini Toggle */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          background: "rgba(56, 35, 68, 0.92)",
          backdropFilter: "blur(12px)",
          padding: "8px 14px",
          borderRadius: "9999px",
          border: "1px solid rgba(214, 179, 106, 0.5)",
          boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
          color: "#FFF9F2",
        }}
      >
        <button
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause Royal Music" : "Play Royal Music"}
          style={{
            width: "38px",
            height: "38px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #D6B36A, #F3DC9B)",
            color: "#382344",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 12px rgba(214, 179, 106, 0.6)",
          }}
        >
          {isPlaying ? <Pause size={18} fill="#382344" /> : <Play size={18} fill="#382344" style={{ marginLeft: "2px" }} />}
        </button>

        <div
          onClick={() => setIsExpanded(!isExpanded)}
          style={{
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            maxWidth: isExpanded ? "190px" : "110px",
            transition: "max-width 0.3s ease",
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ fontSize: "11px", color: "#D6B36A", fontWeight: 600, display: "flex", alignItems: "center", gap: "4px" }}>
            <Music size={12} /> Royal Music
          </span>
          <span style={{ fontSize: "12px", textOverflow: "ellipsis", overflow: "hidden", fontWeight: 500 }}>
            {TRACKS[selectedTrack].title}
          </span>
        </div>

        {/* Animated sound bars */}
        {isPlaying && (
          <div style={{ display: "flex", alignItems: "flex-end", gap: "3px", height: "16px", paddingLeft: "4px" }}>
            <span className="sound-bar" style={{ animationDelay: "0.1s" }} />
            <span className="sound-bar" style={{ animationDelay: "0.3s" }} />
            <span className="sound-bar" style={{ animationDelay: "0.2s" }} />
            <span className="sound-bar" style={{ animationDelay: "0.4s" }} />
          </div>
        )}

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          style={{
            color: "#D6B36A",
            padding: "4px",
            display: "flex",
            alignItems: "center",
            fontSize: "12px",
          }}
          title="Audio Controls"
        >
          <Disc size={18} style={{ animation: isPlaying ? "spin 6s linear infinite" : "none" }} />
        </button>
      </div>

      {/* Expanded Control Box */}
      {isExpanded && (
        <div
          style={{
            position: "absolute",
            bottom: "60px",
            right: "0",
            width: "280px",
            background: "rgba(56, 35, 68, 0.96)",
            backdropFilter: "blur(16px)",
            borderRadius: "16px",
            padding: "18px",
            border: "1px solid rgba(214, 179, 106, 0.5)",
            boxShadow: "0 15px 35px rgba(0,0,0,0.4)",
            color: "#FFF9F2",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span style={{ fontFamily: "var(--font-serif)", fontSize: "17px", color: "#D6B36A", fontWeight: 600 }}>
              Palace Melodies
            </span>
            <button
              onClick={() => setIsExpanded(false)}
              style={{ color: "#D89CAF", fontSize: "12px", fontWeight: 600 }}
            >
              Close
            </button>
          </div>

          <p style={{ fontSize: "12px", color: "#F6DCE8", marginBottom: "12px" }}>
            Harmonious symphony synthesized with the Royal Web Audio harp.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "16px" }}>
            {TRACKS.map((t, idx) => (
              <button
                key={t.id}
                onClick={() => handleTrackChange(idx)}
                style={{
                  textAlign: "left",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  fontSize: "12px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  background: selectedTrack === idx ? "rgba(214, 179, 106, 0.2)" : "rgba(255,255,255,0.05)",
                  border: selectedTrack === idx ? "1px solid #D6B36A" : "1px solid transparent",
                  color: selectedTrack === idx ? "#FFF9F2" : "#B8A5DA",
                }}
              >
                <span>{t.title}</span>
                {selectedTrack === idx && <span style={{ fontSize: "10px", color: "#D6B36A" }}>Active</span>}
              </button>
            ))}
          </div>

          {/* Volume Slider */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button onClick={toggleMute} style={{ color: "#D6B36A" }}>
              {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              style={{
                flex: 1,
                accentColor: "#D6B36A",
                cursor: "pointer",
              }}
            />
          </div>
        </div>
      )}

      <style jsx>{`
        .sound-bar {
          width: 3px;
          height: 14px;
          background-color: #D6B36A;
          border-radius: 2px;
          animation: barBounce 1s infinite ease-in-out;
        }

        @keyframes barBounce {
          0%, 100% { height: 4px; }
          50% { height: 16px; }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
