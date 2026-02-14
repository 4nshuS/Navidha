"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

/* ─────────────────────────────────────
   TILE GRID CONFIG
───────────────────────────────────── */
const COLS = 9;
const ROWS = 7;
const TOTAL_TILES = COLS * ROWS;

function buildTiles(vw, vh) {
  const tileW = vw / COLS;
  const tileH = vh / ROWS;
  return Array.from({ length: TOTAL_TILES }, (_, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    return {
      id: i,
      col,
      row,
      startX: col * tileW,
      startY: row * tileH,
      tileW,
      tileH,
      broken: false,
      stackRotate: Math.random() * 22 - 11,
    };
  });
}

export default function Home() {
  const [photos, setPhotos]           = useState([]);
  const [stage, setStage]             = useState(0);
  const [yesSize, setYesSize]         = useState(1);
  const [buttonText, setButtonText]   = useState("click me!");
  const [hearts, setHearts]           = useState([]);
  const [displayText, setDisplayText] = useState("");
  const [showButtons, setShowButtons] = useState(true);

  const [correctionText, setCorrectionText] = useState("");
  const [questionText, setQuestionText]     = useState("will you be mine?");
  const [showCorrection, setShowCorrection] = useState(false);
  const [finalStage, setFinalStage]         = useState(0);
  const [finalButtons, setFinalButtons]     = useState(false);
  const [showMemeButton, setShowMemeButton] = useState(false);

  const [showLendPrompt, setShowLendPrompt]   = useState(false);
  const [ghostActive, setGhostActive]         = useState(false);
  const [tiles, setTiles]                   = useState([]);
  const [brokenTiles, setBrokenTiles]       = useState([]);
  const [allBroken, setAllBroken]           = useState(false);

  const [ghostPos, setGhostPos]           = useState({ x: -300, y: -300 });
  const [ghostClicking, setGhostClicking] = useState(false);

  const [cursorPos, setCursorPos] = useState({ x: -300, y: -300 });
  const [isPointer, setIsPointer] = useState(false);

  const typewriterRef  = useRef(null);
  const typewriterRef2 = useRef(null);
  const typewriterRef3 = useRef(null);

  const images = [
    "/images/pic1.jpg", "/images/pic2.jpg", "/images/pic3.jpg",
    "/images/pic4.jpg", "/images/pic5.jpg", "/images/pic6.jpg",
    "/images/pic7.jpg", "/images/pic8.jpg",
  ];

  useEffect(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const built = buildTiles(vw, vh);
    setTiles(built);
    const map = {};
    built.forEach((t) => { map[t.id] = t; });
    tilesMapRef.current   = map;
    brokenSetRef.current  = new Set();
    stackCountRef.current = Array(COLS).fill(0);
  }, []);

  useEffect(() => {
    const onMove = (e) => setCursorPos({ x: e.clientX, y: e.clientY });
    const onOver = (e) => {
      const el = e.target;
      setIsPointer(
        window.getComputedStyle(el).cursor === "pointer" ||
        el.tagName === "BUTTON" || el.tagName === "A"
      );
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
    };
  }, []);

  useEffect(() => {
    setHearts(Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      duration: 8 + Math.random() * 6,
      delay: Math.random() * 5,
    })));
  }, []);

  const startType = useCallback((text, cb) => {
    clearInterval(typewriterRef.current);
    setDisplayText("");
    let i = 0;
    typewriterRef.current = setInterval(() => {
      setDisplayText(text.slice(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(typewriterRef.current);
        cb && setTimeout(cb, 0);
      }
    }, 40);
  }, []);

  const deleteType = useCallback((text, cb) => {
    clearInterval(typewriterRef.current);
    let str = text;
    typewriterRef.current = setInterval(() => {
      str = str.slice(0, -1);
      setDisplayText(str);
      if (str.length === 0) {
        clearInterval(typewriterRef.current);
        cb && cb();
      }
    }, 20);
  }, []);

  const startTypeCorrection = useCallback((text, cb) => {
    clearInterval(typewriterRef2.current);
    setCorrectionText("");
    let i = 0;
    typewriterRef2.current = setInterval(() => {
      setCorrectionText(text.slice(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(typewriterRef2.current);
        cb && setTimeout(cb, 0);
      }
    }, 45);
  }, []);

  const deleteCorrectionLine = useCallback((text, cb) => {
    clearInterval(typewriterRef2.current);
    let str = text;
    typewriterRef2.current = setInterval(() => {
      str = str.slice(0, -1);
      setCorrectionText(str);
      if (str.length === 0) {
        clearInterval(typewriterRef2.current);
        cb && cb();
      }
    }, 22);
  }, []);

  const handleMainClick = () => {
    if (stage === 0) {
      setPhotos(images.map((src, i) => ({
        id: i, src,
        rotate: Math.random() * 30 - 15,
      })));
      setStage(1);
      setTimeout(() => setButtonText("Click me again?"), 1000);
    } else if (stage === 1) {
      setStage(2);
      startType("Are you sure you wanna continue?");
    }
  };

  const handleNo = () => setYesSize((p) => p + 0.2);

  const handleYes = () => {
    if (stage === 2) {
      deleteType(displayText, () => {
        setYesSize(1);
        setStage(3);
        startType("Are you absolutely Sure?");
      });
    } else if (stage === 3) {
      deleteType(displayText, () => {
        setShowButtons(false);
        setStage(4);
        startType("YIPPEEEE", () => {
          setTimeout(afterYippee, 2000);
        });
      });
    }
  };

  const afterYippee = () => {
    deleteType("YIPPEEEE", () => {
      startType("Oh wait, I forgot what I had to ask", () => {
        setTimeout(() => {
          deleteType("Oh wait, I forgot what I had to ask", () => {
            startType("Uh, fuck!!", () => {
              setTimeout(() => {
                deleteType("Uh, fuck!!", () => {
                  startType("Give me a second, alright?", () => {
                    setTimeout(() => {
                      deleteType("Give me a second, alright?", () => {
                        setStage(5);
                        setShowLendPrompt(true);
                        setDisplayText("");
                      });
                    }, 2000);
                  });
                });
              }, 1500);
            });
          });
        }, 2500);
      });
    });
  };

  const handleLendYes = () => {
    setShowLendPrompt(false);
    setGhostActive(true);
    setStage(6);
    setTimeout(startGhostSequence, 300);
  };

  const startCorrectionSequence = useCallback(() => {
    setShowCorrection(true);

    startTypeCorrection("Oh wait, wrong question", () => {
      setTimeout(() => {
        deleteCorrectionLine("Oh wait, wrong question", () => {
          startTypeCorrection("let me correct it really quick", () => {
            setTimeout(() => {
              deleteCorrectionLine("let me correct it really quick", () => {
                setAllBroken(true);
              });
            }, 900);
          });

          setTimeout(() => {
            clearInterval(typewriterRef3.current);
            let str = "will you be mine?";
            typewriterRef3.current = setInterval(() => {
              str = str.slice(0, -1);
              setQuestionText(str);
              if (str === "will you be") {
                clearInterval(typewriterRef3.current);
                const suffix = "my valentine?";
                let j = 0;
                typewriterRef3.current = setInterval(() => {
                  setQuestionText("will you be " + suffix.slice(0, j + 1));
                  j++;
                  if (j >= suffix.length) clearInterval(typewriterRef3.current);
                }, 75);
              }
            }, 65);
          }, 300);
        });
      }, 900);
    });
  }, [startTypeCorrection, deleteCorrectionLine]);

  const handleValentineYes = useCallback(() => {
    setAllBroken(false);
    setFinalStage(1);

    const sequence = [
      { text: "YAY! YOU GENUINELY MADE ME THE HAPPIEST MAN ALIVE!", hold: 3000 },
      { text: "Oh wait, I gotta take ya out now", hold: 2200 },
      { text: "You actually willing to go out with me?", hold: 2400 },
      { text: "Please don't turn me down", hold: 1800 },
      { text: "Soo, Are you down for some coffee—and maybe a bit of love?", hold: null },
    ];

    let chainStr = "will you be my valentine?";
    let i = 0;

    const runNext = () => {
      const item = sequence[i];
      clearInterval(typewriterRef3.current);
      let cur = chainStr;
      typewriterRef3.current = setInterval(() => {
        cur = cur.slice(0, -1);
        setQuestionText(cur);
        if (cur.length === 0) {
          clearInterval(typewriterRef3.current);
          let nxt = "";
          let k = 0;
          typewriterRef3.current = setInterval(() => {
            nxt = item.text.slice(0, k + 1);
            setQuestionText(nxt);
            k++;
            if (k >= item.text.length) {
              clearInterval(typewriterRef3.current);
              chainStr = item.text;
              if (item.hold === null) {
                setTimeout(() => setFinalButtons(true), 800);
              } else {
                i++;
                setTimeout(runNext, item.hold);
              }
            }
          }, 38);
        }
      }, 22);
    };

    runNext();
  }, []);

  const stackCountRef  = useRef(Array(COLS).fill(0));
  const brokenSetRef   = useRef(new Set());
  const tilesMapRef    = useRef({});

  const breakTile = useCallback((tile) => {
    if (brokenSetRef.current.has(tile.id)) return;
    brokenSetRef.current.add(tile.id);

    const pileIndex    = stackCountRef.current[tile.col];
    stackCountRef.current[tile.col] += 1;
    const pileOffsetPx = pileIndex * tile.tileH * 0.18;
    const targetY      = window.innerHeight - tile.tileH + pileOffsetPx;
    const duration     = 0.42 + Math.random() * 0.18;

    setTiles((prev) => prev.filter((t) => t.id !== tile.id));
    setBrokenTiles((prev) => [
      ...prev,
      { ...tile, targetY, duration, uniqueKey: `b${tile.id}` },
    ]);
  }, []);

  const startGhostSequence = useCallback(() => {
    const order = Array.from({ length: TOTAL_TILES }, (_, i) => i)
      .sort(() => Math.random() - 0.5);

    let step = 0;

    const clickNext = () => {
      if (step >= order.length) {
        setTimeout(() => {
          setGhostActive(false);
          startCorrectionSequence();
        }, 600);
        return;
      }

      const id = order[step];
      const col = id % COLS;
      const row = Math.floor(id / COLS);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const tileW = vw / COLS;
      const tileH = vh / ROWS;

      setGhostPos({
        x: col * tileW + tileW / 2,
        y: row * tileH + tileH / 2,
      });

      const travel = 220 + Math.random() * 300;
      setTimeout(() => {
        setGhostClicking(true);

        const tile = tilesMapRef.current[id];
        if (tile) breakTile(tile);

        setTimeout(() => {
          setGhostClicking(false);
          step++;
          const pause = Math.max(30, 160 - step * 1.5);
          setTimeout(clickNext, pause);
        }, 100);
      }, travel);
    };

    clickNext();
  }, [breakTile, startCorrectionSequence]);

  const handleFinalYes = () => {
    setFinalButtons(false);
    setFinalStage(2);
    clearInterval(typewriterRef3.current);
    let cur = "Soo, Are you down for some coffee—and maybe a bit of love?";
    typewriterRef3.current = setInterval(() => {
      cur = cur.slice(0, -1);
      setQuestionText(cur);
      if (cur.length === 0) {
        clearInterval(typewriterRef3.current);
        let nxt = "";
        let k = 0;
        const target = "yes!! see you soon then";
        typewriterRef3.current = setInterval(() => {
          nxt = target.slice(0, k + 1);
          setQuestionText(nxt);
          k++;
          if (k >= target.length) {
            clearInterval(typewriterRef3.current);
            // After "yes!! see you soon then", add parent obstacle
            setTimeout(() => {
              let s = "yes!! see you soon then";
              typewriterRef3.current = setInterval(() => {
                s = s.slice(0, -1);
                setQuestionText(s);
                if (s.length === 0) {
                  clearInterval(typewriterRef3.current);
                  let m = "";
                  let mi = 0;
                  const msg = "Oh wait, your parents—and well my dad";
                  typewriterRef3.current = setInterval(() => {
                    m = msg.slice(0, mi + 1);
                    setQuestionText(m);
                    mi++;
                    if (mi >= msg.length) {
                      clearInterval(typewriterRef3.current);
                      // After parent message, transition to "Maybe another day then?"
                      setTimeout(() => {
                        let p = "Oh wait, your parents—and well my dad";
                        typewriterRef3.current = setInterval(() => {
                          p = p.slice(0, -1);
                          setQuestionText(p);
                          if (p.length === 0) {
                            clearInterval(typewriterRef3.current);
                            let maybe = "";
                            let maybei = 0;
                            const maybeMsg = "Maybe another day then?";
                            typewriterRef3.current = setInterval(() => {
                              maybe = maybeMsg.slice(0, maybei + 1);
                              setQuestionText(maybe);
                              maybei++;
                              if (maybei >= maybeMsg.length) {
                                clearInterval(typewriterRef3.current);
                                // Show "yessss" button
                                setTimeout(() => setFinalStage(3), 600);
                              }
                            }, 40);
                          }
                        }, 20);
                      }, 2000);
                    }
                  }, 40);
                }
              }, 20);
            }, 2200);
          }
        }, 40);
      }
    }, 20);
  };

  const handleAnotherDayYes = () => {
    setFinalStage(4);
    clearInterval(typewriterRef3.current);
    let cur = "Maybe another day then?";
    typewriterRef3.current = setInterval(() => {
      cur = cur.slice(0, -1);
      setQuestionText(cur);
      if (cur.length === 0) {
        clearInterval(typewriterRef3.current);
        // First type YIPPEEEE
        let yip = "";
        let yipi = 0;
        const yippee = "YIPPEEEE";
        typewriterRef3.current = setInterval(() => {
          yip = yippee.slice(0, yipi + 1);
          setQuestionText(yip);
          yipi++;
          if (yipi >= yippee.length) {
            clearInterval(typewriterRef3.current);
            // Hold YIPPEEEE for a moment, then transition to final message
            setTimeout(() => {
              let y = "YIPPEEEE";
              typewriterRef3.current = setInterval(() => {
                y = y.slice(0, -1);
                setQuestionText(y);
                if (y.length === 0) {
                  clearInterval(typewriterRef3.current);
                  let m = "";
                  let mi = 0;
                  const msg = "Waitttt—I got something more for you";
                  typewriterRef3.current = setInterval(() => {
                    m = msg.slice(0, mi + 1);
                    setQuestionText(m);
                    mi++;
                    if (mi >= msg.length) {
                      clearInterval(typewriterRef3.current);
                      setTimeout(() => setShowMemeButton(true), 600);
                    }
                  }, 40);
                }
              }, 20);
            }, 1800);
          }
        }, 80);
      }
    }, 20);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=Lato:wght@300;400;700&display=swap');

        *, *::before, *::after { cursor: none !important; }
        body { margin: 0; overflow: hidden; font-family: 'Lato', sans-serif; }

        .hearts-container {
          position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 25;
        }
        .heart {
          position: absolute; bottom: -30px;
          font-size: 20px;
          color: #f9a8d4;
          animation: floatUp linear infinite;
          opacity: 0.8;
        }
        @keyframes floatUp {
          0%   { transform: translateY(0); opacity: 0; }
          10%  { opacity: 0.8; }
          100% { transform: translateY(-120vh); opacity: 0; }
        }
        @keyframes ripple {
          0%   { width: 8px; height: 8px; opacity: 0.9;
                 margin-top: -4px; margin-left: -4px; border-radius: 50%; }
          100% { width: 54px; height: 54px; opacity: 0;
                 margin-top: -27px; margin-left: -27px; border-radius: 50%; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
      `}</style>

      <div style={{
        position: "fixed", inset: 0,
        background: "linear-gradient(155deg, #2a000f 0%, #580d27 50%, #2e0812 100%)",
        zIndex: 1,
        display: "flex", alignItems: "center", justifyContent: "center",
        flexDirection: "column",
        gap: "0.8rem",
      }}>
        <AnimatePresence>
          {correctionText && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              style={{
                fontFamily: "'Playfair Display', serif",
                fontStyle: "italic",
                fontSize: "clamp(0.9rem, 2vw, 1.3rem)",
                color: "white",
                letterSpacing: "0.02em",
                textAlign: "center",
                textShadow: "0 0 24px rgba(255,255,255,0.25)",
                padding: "0 1.5rem",
              }}
            >
              {correctionText}
            </motion.div>
          )}
        </AnimatePresence>

        <p style={{
          fontFamily: "'Playfair Display', serif",
          fontStyle: "italic",
          fontSize: "clamp(1.4rem, 3.2vw, 2.4rem)",
          color: "#fce7f3",
          textAlign: "center",
          textShadow: "0 0 80px rgba(251,113,133,0.4), 0 2px 6px rgba(0,0,0,0.5)",
          letterSpacing: "0.02em",
          lineHeight: 1.35,
          padding: "0 2rem",
          userSelect: "none",
          margin: 0,
          maxWidth: "700px",
        }}>
          {(showCorrection || finalStage >= 1) ? (
            <>
              {questionText}
              {((showCorrection && !allBroken) || (finalStage === 1 && !finalButtons) || (finalStage === 2 && finalStage !== 3) || (finalStage === 3) || (finalStage === 4 && !showMemeButton)) ? (
                <span style={{
                  display: "inline-block",
                  width: "3px",
                  height: "0.8em",
                  background: "#fda4af",
                  marginLeft: "5px",
                  verticalAlign: "middle",
                  animation: "blink 0.75s step-end infinite",
                }} />
              ) : null}
            </>
          ) : "will you be mine?"}
        </p>

        <AnimatePresence>
          {allBroken && !finalButtons && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 1.2, delay: 0.5, ease: "easeOut" }}
              style={{
                display: "flex", flexDirection: "column",
                alignItems: "center", gap: "0.6rem",
                marginTop: "1.6rem",
              }}
            >
              <div style={{ display: "flex", gap: "1rem" }}>
                <button
                  onClick={handleValentineYes}
                  style={{
                    fontFamily: "'Lato', sans-serif",
                    padding: "0.65rem 2.2rem",
                    background: "linear-gradient(135deg, #f472b6, #db2777)",
                    color: "white", borderRadius: "12px",
                    fontSize: "1.1rem", fontWeight: 700,
                    border: "none",
                    boxShadow: "0 4px 22px rgba(219,39,119,0.55)",
                  }}>
                  Yes
                </button>
                <button
                  onClick={handleValentineYes}
                  style={{
                    fontFamily: "'Lato', sans-serif",
                    padding: "0.65rem 2.2rem",
                    background: "rgba(255,255,255,0.07)",
                    color: "rgba(255,255,255,0.5)",
                    borderRadius: "12px",
                    fontSize: "0.9rem", fontWeight: 400,
                    border: "1px solid rgba(255,255,255,0.15)",
                  }}>
                  obviously yes
                </button>
              </div>
              <p style={{
                fontSize: "0.62rem",
                color: "rgba(255,255,255,0.25)",
                fontFamily: "'Lato', sans-serif",
                letterSpacing: "0.05em",
                margin: 0,
              }}>
                i gave you your mouse back, pick one
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {finalButtons && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
              style={{
                display: "flex", flexDirection: "column",
                alignItems: "center", gap: "0.6rem",
                marginTop: "1.6rem",
              }}
            >
              <div style={{ display: "flex", gap: "1rem" }}>
                <button
                  onClick={handleFinalYes}
                  style={{
                    fontFamily: "'Lato', sans-serif",
                    padding: "0.65rem 2.2rem",
                    background: "linear-gradient(135deg, #f472b6, #db2777)",
                    color: "white", borderRadius: "12px",
                    fontSize: "1.1rem", fontWeight: 700,
                    border: "none",
                    boxShadow: "0 4px 22px rgba(219,39,119,0.55)",
                  }}>
                  Yes
                </button>
                <button
                  onClick={handleFinalYes}
                  style={{
                    fontFamily: "'Lato', sans-serif",
                    padding: "0.65rem 2.2rem",
                    background: "rgba(255,255,255,0.07)",
                    color: "rgba(255,255,255,0.5)",
                    borderRadius: "12px",
                    fontSize: "0.9rem", fontWeight: 400,
                    border: "1px solid rgba(255,255,255,0.15)",
                  }}>
                  obviously yes
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {finalStage === 3 && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
              style={{
                display: "flex", flexDirection: "column",
                alignItems: "center", gap: "0.6rem",
                marginTop: "1.6rem",
              }}
            >
              <button
                onClick={handleAnotherDayYes}
                style={{
                  fontFamily: "'Lato', sans-serif",
                  padding: "0.65rem 2.2rem",
                  background: "linear-gradient(135deg, #f472b6, #db2777)",
                  color: "white", borderRadius: "12px",
                  fontSize: "1.1rem", fontWeight: 700,
                  border: "none",
                  boxShadow: "0 4px 22px rgba(219,39,119,0.55)",
                }}>
                yessss
              </button>
              <p style={{
                fontSize: "0.62rem",
                color: "rgba(255,255,255,0.25)",
                fontFamily: "'Lato', sans-serif",
                letterSpacing: "0.05em",
                margin: 0,
              }}>
                that's your only option btw
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showMemeButton && (
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}
            >
              <a
                href="https://www.youtube.com/watch?v=Ut-fJCc0zS4"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontFamily: "'Lato', sans-serif",
                  padding: "0.7rem 2.4rem",
                  background: "linear-gradient(135deg, #f472b6, #db2777)",
                  color: "white", borderRadius: "12px",
                  fontSize: "1.1rem", fontWeight: 700,
                  textDecoration: "none",
                  boxShadow: "0 4px 22px rgba(219,39,119,0.55)",
                  display: "inline-block",
                  letterSpacing: "0.02em",
                }}
              >
                click me
              </a>
              <p style={{
                fontSize: "0.6rem",
                color: "rgba(255,255,255,0.2)",
                fontFamily: "'Lato', sans-serif",
                letterSpacing: "0.05em",
                margin: 0,
              }}>
                i promise it's worth it
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {stage < 6 && (
        <div className="hearts-container">
          {hearts.map((h) => (
            <span key={h.id} className="heart" style={{
              left: `${h.left}%`,
              animationDuration: `${h.duration}s`,
              animationDelay: `${h.delay}s`,
            }}>
              &#10084;
            </span>
          ))}
        </div>
      )}

      {(stage >= 6 || brokenTiles.length > 0) && (
        <div style={{
          position: "fixed", inset: 0,
          display: "grid",
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
          zIndex: 10,
          pointerEvents: "none",
        }}>
          {tiles.map((tile) => (
            <div
              key={tile.id}
              style={{
                gridColumn: tile.col + 1,
                gridRow: tile.row + 1,
                background: "#fce7f3",
              }}
            />
          ))}
        </div>
      )}

      {brokenTiles.map((tile) => (
        <motion.div
          key={tile.uniqueKey}
          initial={{ x: tile.startX, y: tile.startY, rotate: 0 }}
          animate={{
            x: tile.startX,
            y: tile.targetY,
            rotate: tile.stackRotate,
          }}
          transition={{
            duration: tile.duration,
            ease: [0.6, 0, 0.98, 0.5],
          }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: tile.tileW,
            height: tile.tileH,
            background: "#fce7f3",
            boxShadow: "0 8px 22px rgba(0,0,0,0.22)",
            zIndex: 12,
            pointerEvents: "none",
            transformOrigin: "center bottom",
          }}
        />
      ))}

      <AnimatePresence>
        {stage < 6 && (
          <motion.div
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              position: "fixed", inset: 0,
              background: "#fce7f3",
              zIndex: 20,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <AnimatePresence>
              {stage === 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  style={{
                    position: "absolute",
                    top: "18%",
                    fontFamily: "'Playfair Display', serif",
                    fontStyle: "italic",
                    color: "#9d174d",
                    fontSize: "1.2rem",
                    zIndex: 40,
                  }}
                >
                  <motion.div
                    animate={{ y: [0, 6, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    tap the memories
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {stage < 2 && (
              <button
                onClick={handleMainClick}
                style={{
                  fontFamily: "'Lato', sans-serif",
                  padding: "0.75rem 1.8rem",
                  background: "linear-gradient(135deg, #f472b6, #ec4899)",
                  color: "white",
                  borderRadius: "14px",
                  fontSize: "1rem", fontWeight: 600,
                  border: "none",
                  boxShadow: "0 4px 18px rgba(236,72,153,0.4)",
                  position: "relative", zIndex: 10,
                }}
              >
                {buttonText}
              </button>
            )}

            <AnimatePresence>
              {photos.map((photo, index) => (
                <motion.div
                  key={photo.id}
                  initial={{ y: -500, opacity: 0 }}
                  animate={{ y: 0, opacity: 1, rotate: photo.rotate }}
                  exit={{ y: 500, opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  onClick={() => setPhotos((prev) => prev.filter((p) => p.id !== photo.id))}
                  style={{
                    position: "absolute",
                    top: "50%", left: "50%",
                    translateX: "-50%", translateY: "-50%",
                    zIndex: 20 + index,
                  }}
                >
                  <div style={{
                    background: "white",
                    padding: "12px 12px 32px",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
                    borderRadius: "2px",
                  }}>
                    <div style={{ position: "relative", width: 180, height: 200, overflow: "hidden" }}>
                      <Image src={photo.src} alt="" fill style={{ objectFit: "cover" }} />
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <AnimatePresence>
              {stage >= 2 && stage <= 4 && !showLendPrompt && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    style={{
                      position: "absolute", inset: 0,
                      background: "rgba(252,231,243,0.85)",
                      zIndex: 30,
                    }}
                  />
                  <motion.div style={{
                    position: "absolute", zIndex: 40,
                    color: "#9d174d", textAlign: "center",
                    padding: "0 1.5rem",
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "clamp(1.6rem, 4.5vw, 2.8rem)",
                  }}>
                    <motion.div
                      animate={{ y: [0, -4, 0] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                    >
                      {displayText}
                    </motion.div>

                    {showButtons && stage <= 3 && (
                      <div style={{ display: "flex", gap: "1.5rem", marginTop: "2rem", justifyContent: "center" }}>
                        <button
                          onClick={handleYes}
                          style={{
                            transform: `scale(${yesSize})`,
                            padding: "0.6rem 1.8rem",
                            background: "linear-gradient(135deg, #f472b6, #ec4899)",
                            color: "white", borderRadius: "10px",
                            fontFamily: "'Lato', sans-serif", fontWeight: 700,
                            fontSize: "1rem", border: "none",
                            boxShadow: "0 4px 16px rgba(236,72,153,0.5)",
                          }}
                        >
                          Yes
                        </button>
                        {yesSize < 1.6 && (
                          <button
                            onClick={handleNo}
                            style={{
                              padding: "0.6rem 1.8rem",
                              background: "#be123c",
                              color: "white", borderRadius: "10px",
                              fontFamily: "'Lato', sans-serif",
                              fontWeight: 700, fontSize: "1rem", border: "none",
                            }}
                          >
                            No
                          </button>
                        )}
                      </div>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {showLendPrompt && (
                <>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.88, y: 24 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.88 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    style={{
                      position: "absolute", zIndex: 40,
                      textAlign: "center",
                      padding: "0 1.5rem",
                      display: "flex", flexDirection: "column",
                      alignItems: "center", gap: "1.5rem",
                    }}
                  >
                    <motion.p
                      animate={{ y: [0, -5, 0] }}
                      transition={{ repeat: Infinity, duration: 2.5 }}
                      style={{
                        fontFamily: "'Playfair Display', serif",
                        fontStyle: "italic",
                        fontSize: "clamp(1.6rem, 5vw, 3rem)",
                        lineHeight: 1.35,
                        color: "#9d174d",
                        margin: 0,
                      }}
                    >
                      can you lend me your mouse<br />for a second?
                    </motion.p>

                    <div style={{
                      display: "flex", flexDirection: "column",
                      alignItems: "center", gap: "0.45rem",
                    }}>
                      <motion.button
                        onClick={handleLendYes}
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.93 }}
                        style={{
                          fontFamily: "'Lato', sans-serif",
                          padding: "0.75rem 2.8rem",
                          background: "linear-gradient(135deg, #f472b6, #db2777)",
                          color: "white",
                          borderRadius: "14px",
                          fontSize: "1.2rem", fontWeight: 700,
                          border: "none",
                          boxShadow: "0 4px 24px rgba(219,39,119,0.55)",
                        }}
                      >
                        Yes
                      </motion.button>
                      <p style={{
                        fontFamily: "'Lato', sans-serif",
                        fontSize: "0.62rem",
                        color: "rgba(157,23,77,0.45)",
                        letterSpacing: "0.04em",
                        margin: 0,
                      }}>
                        yep, you get no other option
                      </p>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {!ghostActive && (
        <div style={{
          position: "fixed",
          left: cursorPos.x,
          top: cursorPos.y,
          transform: "translate(-3px, -2px)",
          zIndex: 9999,
          pointerEvents: "none",
          filter: "drop-shadow(0 1px 4px rgba(0,0,0,0.22))",
        }}>
          <svg width={isPointer ? "28" : "22"} height={isPointer ? "28" : "22"} viewBox="0 0 24 24" fill="none">
            <path
              d="M5 2 L5 19 L9 15 L12 21 L14.2 20 L11.2 14 L17 14 Z"
              fill="#f9a8d4"
              stroke="#9d174d"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {ghostActive && (
        <div style={{
          position: "fixed",
          left: ghostPos.x,
          top: ghostPos.y,
          transform: "translate(-3px, -2px)",
          zIndex: 9999,
          pointerEvents: "none",
          transition: "left 0.24s cubic-bezier(0.22,0.1,0.35,1), top 0.24s cubic-bezier(0.22,0.1,0.35,1)",
          filter: "drop-shadow(0 2px 8px rgba(190,18,60,0.5))",
        }}>
          <svg
            width="26" height="26"
            viewBox="0 0 24 24"
            fill="none"
            style={{
              transform: ghostClicking ? "scale(0.76)" : "scale(1)",
              transition: "transform 0.08s ease",
            }}
          >
            <path
              d="M5 2 L5 19 L9 15 L12 21 L14.2 20 L11.2 14 L17 14 Z"
              fill={ghostClicking ? "#fb7185" : "#fda4af"}
              stroke="#9f1239"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>

          {ghostClicking && (
            <div style={{
              position: "absolute",
              top: "50%", left: "50%",
              width: 8, height: 8,
              border: "2px solid #fb7185",
              animation: "ripple 0.3s ease-out forwards",
            }} />
          )}
        </div>
      )}
    </>
  );
}