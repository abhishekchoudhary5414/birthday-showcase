"use client";

import React, { useState } from "react";
import confetti from "canvas-confetti";
import {
  Gamepad2,
  Crown,
  Trophy,
  RotateCcw,
  Sparkles,
  HelpCircle,
  Check,
  Compass,
  Puzzle,
} from "lucide-react";
import { soundEffects } from "@/lib/soundEffects";

// 1. Trivia Questions - Featuring our 8 Selected Princesses
const TRIVIA_QUESTIONS = [
  {
    q: "Which princess lost her glass slipper at the stroke of midnight?",
    options: ["Aurora", "Cinderella", "Moana", "Belle"],
    answer: 1,
  },
  {
    q: "Which princess loves books, dances in a golden ballroom gown, and befriends the Beast?",
    options: ["Belle", "Jasmine", "Snow White", "Ariel"],
    answer: 0,
  },
  {
    q: "Which ocean-voyaging princess returned the Heart of Te Fiti with her wooden oar?",
    options: ["Rapunzel", "Aurora", "Moana", "Cinderella"],
    answer: 2,
  },
  {
    q: "Which princess has 70 feet of magical glowing golden hair and a loyal chameleon named Pascal?",
    options: ["Snow White", "Rapunzel", "Jasmine", "Ariel"],
    answer: 1,
  },
];

// 2. Birthday Memories
const MEMORIES = [
  {
    hint: "The grand high-tea where Aurelia laughed so hard her tiara slipped into the lavender macaron tray!",
    options: ["The 16th Summer Garden Gala", "The Paris Fashion Tour", "The Winter Cabin Retreat"],
    answer: 0,
    reveal: "Correct! The unforgettable 16th Summer Garden Gala with lavender macarons!",
  },
  {
    hint: "The midnight surprise when the palace sky lit up with 1,000 sparkling rose lanterns.",
    options: ["The New Year Ball", "Last Year's Birthday Eve", "The Royal Graduation"],
    answer: 1,
    reveal: "Magnificent! It was Last Year's Birthday Eve celebration under the starry lanterns!",
  },
];

// 4. Fortune Wheel Segments
const WHEEL_PRIZES = [
  "✨ Royal Champagne Toast",
  "👑 Golden Tiara Honor",
  "🍰 First Slice of Birthday Cake",
  "💃 Front Row at Royal Waltz",
  "🎁 Special Mystery Gift Box",
  "🌟 A Wishing Star Blessing",
];

export default function GamesSection({
  websiteId,
  quizQuestions: customQuiz,
}: {
  websiteId?: string;
  quizQuestions?: { q: string; a?: string; options?: string[]; answer?: number }[];
}) {
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [scoreSaved, setScoreSaved] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const activeTrivia =
    customQuiz && customQuiz.length > 0
      ? customQuiz.map((item) => ({
          q: item.q,
          options:
            Array.isArray(item.options) && item.options.length > 0
              ? item.options
              : [item.a || "Option A", "Option B", "Option C", "Option D"],
          answer: typeof item.answer === "number" ? item.answer : 0,
        }))
      : TRIVIA_QUESTIONS;
  const [activeTab, setActiveTab] = useState<"trivia" | "memory" | "hidden" | "wheel" | "puzzle">("trivia");

  // Game 1: Trivia State
  const [triviaIndex, setTriviaIndex] = useState(0);
  const [triviaScore, setTriviaScore] = useState(0);
  const [selectedTriviaOption, setSelectedTriviaOption] = useState<number | null>(null);
  const [isTriviaFinished, setIsTriviaFinished] = useState(false);

  // Game 2: Memory State
  const [memoryIndex, setMemoryIndex] = useState(0);
  const [memoryResult, setMemoryResult] = useState<string | null>(null);

  // Game 3: Find the Crown State (starts at slot 2 by default, randomized on resets or first check)
  const [crownHidingSpot, setCrownHidingSpot] = useState<number>(2);
  const [chosenSpot, setChosenSpot] = useState<number | null>(null);
  const [crownFound, setCrownFound] = useState(false);
  const [crownAttempts, setCrownAttempts] = useState(0);

  // Game 4: Fortune Wheel State
  const [spinning, setSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wonPrize, setWonPrize] = useState<string | null>(null);

  // Game 5: Royal Puzzle Challenge State (3x3 slider tile puzzle)
  const initialTiles = [1, 2, 3, 4, 5, 6, 7, 0, 8]; // 0 is empty slot
  const [tiles, setTiles] = useState<number[]>(initialTiles);
  const [isPuzzleSolved, setIsPuzzleSolved] = useState(false);

  // --- TRIVIA LOGIC ---
  const handleSelectTrivia = (index: number) => {
    if (selectedTriviaOption !== null) return;
    setSelectedTriviaOption(index);

    if (index === activeTrivia[triviaIndex].answer) {
      soundEffects.playMagicSparkle();
      setTriviaScore((prev) => prev + 1);
    }
  };

  const resetTrivia = () => {
    setTriviaIndex(0);
    setTriviaScore(0);
    setSelectedTriviaOption(null);
    setIsTriviaFinished(false);
  };

  // --- MEMORY LOGIC ---
  const handleGuessMemory = (optionIndex: number) => {
    if (optionIndex === MEMORIES[memoryIndex].answer) {
      soundEffects.playFanfare();
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      setMemoryResult(MEMORIES[memoryIndex].reveal);
    } else {
      setMemoryResult("A noble attempt! But that wasn't that memory. Try another option!");
    }
  };

  const nextMemory = () => {
    setMemoryResult(null);
    setMemoryIndex((prev) => (prev + 1) % MEMORIES.length);
  };

  // --- FIND THE CROWN LOGIC ---
  const handleCheckSpot = (index: number) => {
    if (crownFound) return;
    setChosenSpot(index);
    setCrownAttempts((prev) => prev + 1);

    if (index === crownHidingSpot) {
      setCrownFound(true);
      soundEffects.playFanfare();
      confetti({
        particleCount: 100,
        spread: 90,
        origin: { y: 0.5 },
        colors: ["#D6B36A", "#8B72B9", "#F6DCE8"],
      });
    } else {
      soundEffects.playMagicSparkle();
    }
  };

  const resetCrownGame = () => {
    setCrownHidingSpot(Math.floor(Math.random() * 6));
    setChosenSpot(null);
    setCrownFound(false);
    setCrownAttempts(0);
  };

  // --- WHEEL LOGIC ---
  const spinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    setWonPrize(null);
    soundEffects.playMagicSparkle();

    const extraSpins = 5 + Math.floor(Math.random() * 5);
    const targetSlice = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const degreesPerSlice = 360 / WHEEL_PRIZES.length;
    const finalDegree = wheelRotation + extraSpins * 360 + targetSlice * degreesPerSlice;

    setWheelRotation(finalDegree);

    setTimeout(() => {
      setSpinning(false);
      setWonPrize(WHEEL_PRIZES[targetSlice]);
      soundEffects.playFanfare();
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#D6B36A", "#8B72B9", "#FFF9F2"],
      });
    }, 3500);
  };

  // --- PUZZLE LOGIC ---
  const handleTileClick = (index: number) => {
    if (isPuzzleSolved) return;
    const emptyIndex = tiles.indexOf(0);
    const validMoves = [
      index - 1, // left
      index + 1, // right
      index - 3, // up
      index + 3, // down
    ];

    // Check boundaries
    const isAdjacent =
      (index % 3 !== 0 && index - 1 === emptyIndex) ||
      ((index + 1) % 3 !== 0 && index + 1 === emptyIndex) ||
      index - 3 === emptyIndex ||
      index + 3 === emptyIndex;

    if (isAdjacent && validMoves.includes(emptyIndex)) {
      soundEffects.playMagicSparkle();
      const newTiles = [...tiles];
      newTiles[emptyIndex] = tiles[index];
      newTiles[index] = 0;
      setTiles(newTiles);

      // Check if solved: [1, 2, 3, 4, 5, 6, 7, 8, 0]
      const solvedPattern = [1, 2, 3, 4, 5, 6, 7, 8, 0];
      if (newTiles.every((val, i) => val === solvedPattern[i])) {
        setIsPuzzleSolved(true);
        soundEffects.playFanfare();
        confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
      }
    }
  };

  const solveInstantly = () => {
    soundEffects.playFanfare();
    setTiles([1, 2, 3, 4, 5, 6, 7, 8, 0]);
    setIsPuzzleSolved(true);
    confetti({ particleCount: 80, spread: 80, origin: { y: 0.5 } });
  };

  const resetPuzzle = () => {
    setTiles([1, 2, 3, 4, 5, 6, 7, 0, 8]);
    setIsPuzzleSolved(false);
  };

  return (
    <section
      id="games"
      style={{
        padding: "100px 20px",
        background: "linear-gradient(180deg, var(--ivory-white) 0%, #F9EDF3 50%, var(--ivory-white) 100%)",
      }}
    >
      <div style={{ maxWidth: "1080px", margin: "0 auto", textAlign: "center" }}>
        {/* Header */}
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
            <Gamepad2 size={16} /> Royal Court Entertainment <Gamepad2 size={16} />
          </div>
          <h2
            style={{
              fontFamily: "var(--font-royal)",
              fontSize: "clamp(28px, 5vw, 44px)",
              color: "var(--deep-royal-plum)",
              marginBottom: "14px",
            }}
          >
            Royal Games &amp; Surprises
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
            Play all 5 interactive court challenges, score points, and win glorious celebratory accolades!
          </p>
        </div>

        {/* Tab Selectors */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "36px",
          }}
        >
          {[
            { id: "trivia", label: "Princess Trivia", icon: HelpCircle },
            { id: "memory", label: "Guess Memory", icon: Sparkles },
            { id: "hidden", label: "Find Hidden Crown", icon: Crown },
            { id: "wheel", label: "Fortune Wheel", icon: Compass },
            { id: "puzzle", label: "Royal Puzzle", icon: Puzzle },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 20px",
                  borderRadius: "9999px",
                  fontSize: "14px",
                  fontWeight: 600,
                  transition: "all 0.25s ease",
                  background: isActive
                    ? "linear-gradient(135deg, var(--champagne-gold-dark), var(--champagne-gold))"
                    : "rgba(255, 255, 255, 0.8)",
                  color: isActive ? "#382344" : "var(--deep-royal-plum)",
                  border: isActive ? "1px solid var(--champagne-gold-light)" : "1px solid rgba(214, 179, 106, 0.3)",
                  boxShadow: isActive ? "0 6px 18px rgba(214, 179, 106, 0.4)" : "none",
                }}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content Panels */}
        <div
          className="card-glass"
          style={{
            maxWidth: "760px",
            margin: "0 auto",
            padding: "clamp(24px, 5vw, 44px)",
            minHeight: "420px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {/* TAB 1: PRINCESS TRIVIA */}
          {activeTab === "trivia" && (
            <div style={{ width: "100%" }}>
              {!isTriviaFinished ? (
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "16px",
                      fontSize: "13px",
                      color: "var(--champagne-gold-dark)",
                      fontWeight: 700,
                    }}
                  >
                    <span>QUESTION {triviaIndex + 1} OF {activeTrivia.length}</span>
                    <span>SCORE: {triviaScore}</span>
                  </div>

                  <h3
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontSize: "22px",
                      color: "var(--deep-royal-plum)",
                      marginBottom: "24px",
                      fontWeight: 700,
                    }}
                  >
                    {activeTrivia[triviaIndex].q}
                  </h3>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
                    {activeTrivia[triviaIndex].options.map((opt, i) => {
                      const isSelected = selectedTriviaOption === i;
                      const isCorrect = i === activeTrivia[triviaIndex].answer;
                      let btnBg = "rgba(255, 255, 255, 0.85)";
                      let borderCol = "rgba(214, 179, 106, 0.35)";

                      if (selectedTriviaOption !== null) {
                        if (isCorrect) {
                          btnBg = "rgba(139, 185, 114, 0.25)";
                          borderCol = "#4CAF50";
                        } else if (isSelected) {
                          btnBg = "rgba(216, 114, 114, 0.25)";
                          borderCol = "#F44336";
                        }
                      }

                      return (
                        <button
                          key={i}
                          onClick={() => handleSelectTrivia(i)}
                          style={{
                            padding: "14px 20px",
                            borderRadius: "12px",
                            textAlign: "left",
                            background: btnBg,
                            border: `1.5px solid ${borderCol}`,
                            fontSize: "15px",
                            fontWeight: 500,
                            color: "var(--deep-royal-plum)",
                            transition: "all 0.2s ease",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <span>{opt}</span>
                          {selectedTriviaOption !== null && isCorrect && <Check size={18} color="#2E7D32" />}
                        </button>
                      );
                    })}
                  </div>
                  {selectedTriviaOption !== null && (
                    <div style={{ marginTop: "20px", textAlign: "right" }}>
                      {triviaIndex + 1 < activeTrivia.length ? (
                        <button
                          onClick={() => {
                            setSelectedTriviaOption(null);
                            setTriviaIndex((prev) => prev + 1);
                          }}
                          className="gold-button"
                        >
                          Next Question →
                        </button>
                      ) : (
                        <button
                          onClick={() => setShowQuizModal(true)}
                          className="gold-button"
                        >
                          Submit Quiz
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: "center" }}>
                  <Trophy size={54} color="var(--champagne-gold)" style={{ margin: "0 auto 16px" }} />
                  <h3 style={{ fontFamily: "var(--font-royal)", fontSize: "26px", color: "var(--deep-royal-plum)", marginBottom: "8px" }}>
                    Quiz Complete!
                  </h3>
                  <p style={{ fontFamily: "var(--font-serif)", fontSize: "20px", color: "var(--text-secondary)", marginBottom: "20px" }}>
                    You scored {triviaScore} out of {activeTrivia.length}! You possess true Royal Wisdom.
                  </p>
                  {!scoreSaved ? (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!guestName.trim()) return;
                        if (websiteId) {
                          await fetch('/api/quiz/submit', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              websiteId,
                              guestName,
                              email: guestEmail,
                              phone: guestPhone,
                              score: triviaScore,
                              totalQuestions: activeTrivia.length,
                            }),
                          });
                        }
                        setScoreSaved(true);
                      }}
                      style={{ maxWidth: 420, margin: "0 auto 20px", display: "flex", flexDirection: "column", gap: "10px" }}
                    >
                      <input
                        type="text"
                        placeholder="Your Name *"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid rgba(214,179,106,0.5)" }}
                      />
                      <input
                        type="email"
                        placeholder="Email Address"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid rgba(214,179,106,0.5)" }}
                      />
                      <input
                        type="tel"
                        placeholder="Phone Number"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid rgba(214,179,106,0.5)" }}
                      />
                      <button type="submit" className="gold-button">
                        Save My Score
                      </button>
                    </form>
                  ) : (
                    <p style={{ color: "#2E7D32", fontWeight: 600, marginBottom: "16px" }}>
                      Score saved! Thank you, {guestName}.
                    </p>
                  )}
                  <button
                    onClick={() => {
                      setScoreSaved(false);
                      resetTrivia();
                    }}
                    className="gold-button"
                  >
                    <RotateCcw size={16} /> Play Trivia Again
                  </button>
                </div>
              )}

              {showQuizModal && (
                <div
                  style={{
                    position: "fixed",
                    inset: 0,
                    zIndex: 9999,
                    background: "rgba(0,0,0,0.55)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "20px",
                  }}
                >
                  <div
                    style={{
                      background: "#ffffff",
                      borderRadius: "20px",
                      padding: "28px",
                      maxWidth: "420px",
                      width: "100%",
                      boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
                    }}
                  >
                    <h3 style={{ fontFamily: "var(--font-royal)", fontSize: "22px", color: "var(--deep-royal-plum)", marginBottom: "8px" }}>
                      Save Your Royal Quiz Score
                    </h3>
                    <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "16px" }}>
                      Enter your details to record your score ({triviaScore} / {activeTrivia.length}).
                    </p>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!guestName.trim()) return;
                        if (websiteId) {
                          await fetch('/api/quiz/submit', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              websiteId,
                              guestName,
                              email: guestEmail,
                              phone: guestPhone,
                              score: triviaScore,
                              totalQuestions: activeTrivia.length,
                            }),
                          });
                        }
                        setScoreSaved(true);
                        setShowQuizModal(false);
                        setIsTriviaFinished(true);
                      }}
                      style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                    >
                      <input
                        type="text"
                        placeholder="Your Name *"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid rgba(214,179,106,0.5)" }}
                      />
                      <input
                        type="email"
                        placeholder="Email Address"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid rgba(214,179,106,0.5)" }}
                      />
                      <input
                        type="tel"
                        placeholder="Phone Number"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid rgba(214,179,106,0.5)" }}
                      />
                      <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "6px" }}>
                        <button
                          type="button"
                          onClick={() => setShowQuizModal(false)}
                          style={{ padding: "10px 16px", borderRadius: "10px", border: "1px solid #e2e8f0", background: "#f8fafc" }}
                        >
                          Cancel
                        </button>
                        <button type="submit" className="gold-button">
                          Submit &amp; Save
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: GUESS THE BIRTHDAY MEMORY */}
          {activeTab === "memory" && (
            <div style={{ width: "100%", textAlign: "center" }}>
              <span style={{ fontSize: "12px", color: "var(--champagne-gold-dark)", letterSpacing: "2px", fontWeight: 700 }}>
                MEMORY VAULT #{memoryIndex + 1}
              </span>
              <p
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "20px",
                  fontStyle: "italic",
                  color: "var(--deep-royal-plum)",
                  margin: "18px 0 28px",
                  lineHeight: 1.6,
                }}
              >
                &ldquo;{MEMORIES[memoryIndex].hint}&rdquo;
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "460px", margin: "0 auto 24px" }}>
                {MEMORIES[memoryIndex].options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleGuessMemory(i)}
                    className="royal-button"
                    style={{
                      padding: "12px 18px",
                      background: "rgba(255, 255, 255, 0.85)",
                      color: "var(--deep-royal-plum)",
                      border: "1px solid var(--champagne-gold)",
                      fontSize: "14px",
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {memoryResult && (
                <div
                  style={{
                    padding: "14px",
                    background: "rgba(246, 220, 232, 0.6)",
                    borderRadius: "12px",
                    border: "1px dashed var(--royal-lavender)",
                    marginBottom: "16px",
                    fontWeight: 600,
                    color: "var(--deep-royal-plum)",
                  }}
                >
                  {memoryResult}
                </div>
              )}

              <button onClick={nextMemory} className="gold-button" style={{ fontSize: "13px" }}>
                Next Palace Memory
              </button>
            </div>
          )}

          {/* TAB 3: FIND THE HIDDEN CROWN */}
          {activeTab === "hidden" && (
            <div style={{ width: "100%", textAlign: "center" }}>
              <h3 style={{ fontFamily: "var(--font-royal)", fontSize: "20px", color: "var(--deep-royal-plum)", marginBottom: "8px" }}>
                Where Did the Court Magician Hide the Tiara?
              </h3>
              <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "24px" }}>
                Click one of the 6 velvet treasure chests below to reveal the crown!
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "16px",
                  maxWidth: "460px",
                  margin: "0 auto 24px",
                }}
              >
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const isSpotClicked = chosenSpot === i;
                  const isWinner = i === crownHidingSpot && crownFound;

                  return (
                    <button
                      key={i}
                      onClick={() => handleCheckSpot(i)}
                      style={{
                        height: "90px",
                        borderRadius: "16px",
                        background: isWinner
                          ? "linear-gradient(135deg, #D6B36A, #F3DC9B)"
                          : "rgba(255, 255, 255, 0.9)",
                        border: "2px solid rgba(214, 179, 106, 0.5)",
                        boxShadow: "0 6px 16px rgba(0,0,0,0.06)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "28px",
                        transition: "all 0.25s ease",
                      }}
                    >
                      {isWinner ? "👑" : isSpotClicked ? "✨" : "🎁"}
                      <span style={{ fontSize: "10px", color: "var(--deep-royal-plum)", fontWeight: 700, marginTop: "4px" }}>
                        Vault #{i + 1}
                      </span>
                    </button>
                  );
                })}
              </div>

              {crownFound ? (
                <div>
                  <p style={{ color: "var(--deep-royal-plum)", fontWeight: 700, fontSize: "16px", marginBottom: "12px" }}>
                    🎉 Hail! You discovered Princess Aurelia&apos;s Crown in {crownAttempts} attempts!
                  </p>
                  <button onClick={resetCrownGame} className="gold-button">
                    <RotateCcw size={16} /> Play Again
                  </button>
                </div>
              ) : (
                <p style={{ fontSize: "13px", color: "var(--text-light)" }}>
                  Attempts made: {crownAttempts}
                </p>
              )}
            </div>
          )}

          {/* TAB 4: SPIN THE ROYAL FORTUNE WHEEL */}
          {activeTab === "wheel" && (
            <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <h3 style={{ fontFamily: "var(--font-royal)", fontSize: "20px", color: "var(--deep-royal-plum)", marginBottom: "6px" }}>
                The Royal Wheel of Celebration
              </h3>
              <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "20px" }}>
                Spin to receive a celebratory honor from Her Royal Highness!
              </p>

              {/* Wheel Graphic Container */}
              <div style={{ position: "relative", width: "240px", height: "240px", marginBottom: "24px" }}>
                {/* Pointer Arrow */}
                <div
                  style={{
                    position: "absolute",
                    top: "-12px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    zIndex: 20,
                    width: 0,
                    height: 0,
                    borderLeft: "12px solid transparent",
                    borderRight: "12px solid transparent",
                    borderTop: "20px solid #D6B36A",
                    filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))",
                  }}
                />

                {/* Rotating Wheel */}
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    border: "6px solid var(--champagne-gold)",
                    boxShadow: "0 10px 30px rgba(56, 35, 68, 0.25)",
                    transform: `rotate(${wheelRotation}deg)`,
                    transition: spinning ? "transform 3.5s cubic-bezier(0.15, 0.9, 0.25, 1)" : "none",
                    background: `conic-gradient(
                      #8B72B9 0deg 60deg,
                      #F6DCE8 60deg 120deg,
                      #D6B36A 120deg 180deg,
                      #D89CAF 180deg 240deg,
                      #FFF9F2 240deg 300deg,
                      #685094 300deg 360deg
                    )`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {/* Wheel Center Button */}
                  <div
                    style={{
                      width: "60px",
                      height: "60px",
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #FFF9F2, #F3DC9B)",
                      border: "3px solid #D6B36A",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
                    }}
                  >
                    <Crown size={24} color="#382344" />
                  </div>
                </div>
              </div>

              {wonPrize && (
                <div
                  style={{
                    padding: "12px 24px",
                    background: "rgba(214, 179, 106, 0.25)",
                    border: "1px solid var(--champagne-gold)",
                    borderRadius: "12px",
                    fontWeight: 700,
                    color: "var(--deep-royal-plum)",
                    marginBottom: "16px",
                    animation: "fadeIn 0.3s ease",
                  }}
                >
                  🎉 You Won: {wonPrize}!
                </div>
              )}

              <button onClick={spinWheel} disabled={spinning} className="gold-button">
                <Sparkles size={16} /> {spinning ? "Spinning Court Wheel..." : "Spin the Royal Wheel"}
              </button>
            </div>
          )}

          {/* TAB 5: BIRTHDAY PUZZLE CHALLENGE */}
          {activeTab === "puzzle" && (
            <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <h3 style={{ fontFamily: "var(--font-royal)", fontSize: "20px", color: "var(--deep-royal-plum)", marginBottom: "6px" }}>
                Royal Tiara Tile Puzzle
              </h3>
              <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "20px" }}>
                Slide tiles into ascending sequence 1 through 8 to solve the royal mosaic.
              </p>

              {/* Puzzle 3x3 Grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 75px)",
                  gap: "6px",
                  background: "rgba(56, 35, 68, 0.15)",
                  padding: "10px",
                  borderRadius: "16px",
                  border: "2px solid var(--champagne-gold)",
                  marginBottom: "20px",
                }}
              >
                {tiles.map((num, i) => (
                  <button
                    key={i}
                    onClick={() => handleTileClick(i)}
                    style={{
                      width: "75px",
                      height: "75px",
                      borderRadius: "10px",
                      background:
                        num === 0
                          ? "transparent"
                          : "linear-gradient(135deg, var(--soft-blush-pink), var(--ivory-white))",
                      border: num === 0 ? "none" : "1.5px solid var(--champagne-gold)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: "var(--font-royal)",
                      fontSize: "22px",
                      fontWeight: 800,
                      color: "var(--deep-royal-plum)",
                      boxShadow: num === 0 ? "none" : "0 4px 10px rgba(0,0,0,0.1)",
                      cursor: num === 0 ? "default" : "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {num !== 0 ? num : ""}
                  </button>
                ))}
              </div>

              {isPuzzleSolved ? (
                <div style={{ marginBottom: "16px" }}>
                  <p style={{ color: "var(--deep-royal-plum)", fontWeight: 700, fontSize: "16px", marginBottom: "8px" }}>
                    🏆 Brilliant! The Royal Mosaic is Restored!
                  </p>
                  <button onClick={resetPuzzle} className="gold-button">
                    <RotateCcw size={16} /> Reset Puzzle
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", gap: "10px" }}>
                  <button onClick={resetPuzzle} className="royal-button" style={{ fontSize: "12px", padding: "8px 16px" }}>
                    <RotateCcw size={14} /> Reset
                  </button>
                  <button onClick={solveInstantly} className="gold-button" style={{ fontSize: "12px", padding: "8px 16px" }}>
                    Auto-Solve (Court Magic)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
