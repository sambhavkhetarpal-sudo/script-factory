import { useState, useRef, useEffect } from "react";

const FORMATS = [
  {
    id: "logline",
    label: "Logline",
    icon: "⚡",
    desc: "One-line hook that sells your story",
    prompt: `You are an expert Indian screenwriting consultant who specializes in microdrama and OTT content. Convert the following raw story idea into 3 compelling loglines. Each logline should be ONE sentence, max 30 words, that captures the central conflict and makes a producer want to read more. Format as:

LOGLINE 1: [logline]
LOGLINE 2: [logline]  
LOGLINE 3: [logline]

Then add a brief note on which logline is strongest and why. Write in English but keep any Hindi/regional flavor that adds authenticity.`
  },
  {
    id: "treatment",
    label: "Treatment",
    icon: "📜",
    desc: "2-page story treatment for pitching",
    prompt: `You are an expert Indian screenwriting consultant. Convert the following raw story idea into a professional 2-page treatment suitable for pitching to Indian OTT platforms. Structure it as:

TITLE: [Suggest a compelling title]
GENRE: [Genre + Tone]
FORMAT: [Microdrama/Series/Film — suggest best format]
TARGET AUDIENCE: [Be specific]

PREMISE (2-3 lines):
[Core concept]

WORLD & SETTING:
[Establish the world vividly in 3-4 lines]

CHARACTERS:
[Protagonist — name, age, core desire, core flaw]
[Antagonist — name, role, what makes them compelling]
[Key supporting — 1-2 characters]

STORY ARC:
[Beginning — setup and inciting incident]
[Middle — escalation, complications, stakes rising]  
[Climax — the breaking point]
[Resolution — how it ends, what changes]

UNIQUE SELLING POINT:
[Why THIS story, why NOW, why this platform]

Write in English but preserve Hindi/regional terms where they add flavor. Make it feel authentic to Indian storytelling.`
  },
  {
    id: "character_bible",
    label: "Character Bible",
    icon: "👤",
    desc: "Deep character profiles for your cast",
    prompt: `You are an expert Indian screenwriting consultant specializing in character development. From the following raw story idea, create a detailed Character Bible. For each main character (identify 3-4), provide:

CHARACTER NAME: [Suggest an authentic Indian name if not provided]
AGE & BACKGROUND:
OCCUPATION:
PHYSICAL DESCRIPTION: [In casting-director terms]
CORE DESIRE: [What they want more than anything]
CORE FLAW: [What holds them back]
SECRET: [Something the audience discovers later]
SPEECH PATTERN: [How they talk — dialect, vocabulary level, verbal tics]
RELATIONSHIP MAP: [How they connect to other characters]
ARC: [How they change from Episode 1 to the finale]
CASTING REFERENCE: [Suggest 2 Indian actors who could play this role]

Make characters feel REAL — rooted in Indian middle-class/working-class reality. Give them contradictions. Make the villain sympathetic and the hero flawed.`
  },
  {
    id: "beat_sheet",
    label: "8-Episode Engine",
    icon: "🔥",
    desc: "Hook→Context→Deal→Cage→Submission→Arena→Snap→Lock",
    prompt: `You are an expert microdrama consultant using the "8-Episode Escalation Engine" framework. Convert the following raw story idea into a complete 8-episode microdrama structure. Each episode is 1-3 minutes.

Use this exact framework:

EPISODE 1 — THE HOOK:
[Open with maximum intrigue. The audience must be HOOKED in 15 seconds. What's the visual/moment that grabs them?]

EPISODE 2 — THE CONTEXT:
[Who is this person? What's their world? Build empathy fast. End with a new question.]

EPISODE 3 — THE DEAL:
[The protagonist makes a choice or enters an agreement that changes everything. Point of no return.]

EPISODE 4 — THE CAGE:
[Walls close in. Consequences of the deal become real. The protagonist is trapped.]

EPISODE 5 — THE SUBMISSION:
[Protagonist hits rock bottom. They submit to the situation OR make a desperate move. Lowest point.]

EPISODE 6 — THE ARENA:
[The fight back begins. But the opponent/situation is stronger than expected. Raise the stakes.]

EPISODE 7 — THE SNAP:
[Everything breaks. The biggest twist. The revelation that reframes the entire story. Cliffhanger.]

EPISODE 8 — THE LOCK:
[Resolution — but with a lock. The story concludes but leaves one door open. Satisfying yet haunting.]

For each episode, provide:
- OPENING IMAGE: [First thing we see]
- KEY SCENE: [The critical moment]
- CLOSING HOOK: [Why they click "next episode"]
- ESTIMATED DURATION: [1-3 min]

Write for a female-first audience (18-35). Make it bingeable. Every episode must end with an irresistible reason to continue.`
  },
  {
    id: "pitch_deck",
    label: "Platform Pitch",
    icon: "🎯",
    desc: "Ready-to-send pitch for OTT platforms",
    prompt: `You are a content strategist at an Indian OTT platform. Convert the following raw story idea into a professional pitch document that a writer could send to platforms like Hoichoi, Pocket FM, Stage, Kuku FM, or Amazon miniTV.

Structure:

SHOW TITLE: [Compelling, marketable title]
ONE-LINE PITCH: [The logline that sells it in a meeting]

FORMAT & SPECS:
- Platform recommendation: [Which platform and why]
- Episodes: [Number and duration]
- Language: [Primary + dubbing potential]
- Budget tier: [Low/Mid/High and why]

THE HOOK: [In 3 lines, why would a viewer click on this?]

COMPARABLE SHOWS: [2-3 existing shows this is similar to, with a twist — "X meets Y but in Z"]

TARGET AUDIENCE:
- Primary: [Age, gender, language, viewing habits]
- Secondary: [Expansion audience]

WHY NOW: [Cultural moment or trend this taps into]

SEASON ARC: [One paragraph — the full season journey]

CLIFFHANGER POTENTIAL: [How Season 1 ends to guarantee Season 2]

MONETIZATION ANGLE: [How this show drives subscriptions/engagement for the platform]

WRITER BIO TEMPLATE: [Fill-in template the writer can customize]

Make this feel like it came from a professional content team, not a first-time writer. Use industry language that platforms respond to.`
  }
];

const LoadingDots = () => {
  const [dots, setDots] = useState("");
  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? "" : prev + ".");
    }, 400);
    return () => clearInterval(interval);
  }, []);
  return <span style={{ fontFamily: "monospace" }}>{dots || " "}</span>;
};

export default function AIScriptFactory() {
  const [rawIdea, setRawIdea] = useState("");
  const [selectedFormat, setSelectedFormat] = useState(null);
  const [language, setLanguage] = useState("hindi-english");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);
  const resultRef = useRef(null);

  const handleGenerate = async () => {
    if (!rawIdea.trim() || !selectedFormat) return;
    setLoading(true);
    setError("");
    setResult("");
    setStep(3);

    const format = FORMATS.find(f => f.id === selectedFormat);
    const langInstruction = language === "hindi" 
      ? "Respond primarily in Hindi (Devanagari script) with industry terms in English."
      : language === "english" 
      ? "Respond entirely in English."
      : "Respond in Hinglish — English with Hindi words/phrases mixed in naturally, the way Indian content professionals actually talk.";

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: `You are the AI engine behind "Script Factory" — a platform that transforms raw story ideas from emerging Indian writers into industry-standard script documents. You have deep expertise in Indian storytelling, Bollywood/OTT narrative structures, and microdrama formats. You understand the nuances of writing for Indian audiences — the family dynamics, the class tensions, the humor, the melodrama, the social commentary. ${langInstruction}`,
          messages: [
            {
              role: "user",
              content: `${format.prompt}\n\nHere is the raw story idea:\n\n${rawIdea}`
            }
          ]
        })
      });

      const data = await response.json();
      if (data.content && data.content.length > 0) {
        const text = data.content.map(c => c.text || "").join("\n");
        setResult(text);
      } else if (data.error) {
        setError(data.error.message || "Something went wrong. Try again.");
      }
    } catch (err) {
      setError("Connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setRawIdea("");
    setSelectedFormat(null);
    setResult("");
    setError("");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
  };

  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [result]);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0a",
      color: "#e8e0d4",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Grain overlay */}
      <div style={{
        position: "fixed",
        top: 0, left: 0, right: 0, bottom: 0,
        background: "url('data:image/svg+xml,%3Csvg viewBox=\"0 0 256 256\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cfilter id=\"noise\"%3E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.9\" numOctaves=\"4\" stitchTiles=\"stitch\"/%3E%3C/filter%3E%3Crect width=\"100%25\" height=\"100%25\" filter=\"url(%23noise)\" opacity=\"0.03\"/%3E%3C/svg%3E')",
        pointerEvents: "none",
        zIndex: 1
      }} />

      <div style={{ position: "relative", zIndex: 2, maxWidth: 800, margin: "0 auto", padding: "20px 20px 60px" }}>
        
        {/* Header */}
        <header style={{ textAlign: "center", padding: "40px 0 20px", borderBottom: "1px solid #2a2520" }}>
          <div style={{
            fontSize: 11,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#c4956a",
            marginBottom: 12,
            fontFamily: "'Courier New', monospace"
          }}>
            Bharat Writes · India Produces
          </div>
          <h1 style={{
            fontSize: "clamp(32px, 6vw, 52px)",
            fontWeight: 400,
            margin: "0 0 8px",
            lineHeight: 1.1,
            color: "#f5efe7",
            letterSpacing: -1
          }}>
            Script Factory
          </h1>
          <div style={{
            fontSize: 13,
            color: "#8a7e72",
            fontStyle: "italic",
            letterSpacing: 1
          }}>
            AI-powered · Raw idea in, industry-ready script out
          </div>
          <div style={{
            width: 40,
            height: 2,
            background: "linear-gradient(90deg, #c4956a, #8a6340)",
            margin: "20px auto 0",
            borderRadius: 1
          }} />
        </header>

        {/* Step 1: Raw Idea Input */}
        <section style={{ marginTop: 40 }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 16
          }}>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: step >= 1 ? "#c4956a" : "#2a2520",
              color: step >= 1 ? "#0a0a0a" : "#5a5048",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 700,
              fontFamily: "'Courier New', monospace",
              transition: "all 0.3s ease"
            }}>1</div>
            <span style={{ fontSize: 14, letterSpacing: 2, textTransform: "uppercase", color: "#c4956a" }}>
              Your Raw Idea
            </span>
          </div>

          <textarea
            value={rawIdea}
            onChange={e => { setRawIdea(e.target.value); if (step < 2) setStep(1); }}
            placeholder={"Ek middle-class ladka hai jo apni family ko impress karne ke liye fake startup bana leta hai... ya phir English mein likho, ya mix karo — jaise baat karte ho waise likho.\n\nWrite your story idea here — in Hindi, English, or however it comes naturally to you. Don't worry about format. Just tell the story."}
            style={{
              width: "100%",
              minHeight: 160,
              background: "#121110",
              border: "1px solid #2a2520",
              borderRadius: 8,
              padding: 20,
              color: "#e8e0d4",
              fontSize: 15,
              lineHeight: 1.7,
              fontFamily: "'Georgia', serif",
              resize: "vertical",
              outline: "none",
              transition: "border-color 0.3s ease",
              boxSizing: "border-box"
            }}
            onFocus={e => e.target.style.borderColor = "#c4956a"}
            onBlur={e => e.target.style.borderColor = "#2a2520"}
          />
          
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            {[
              { id: "hindi-english", label: "Hinglish" },
              { id: "hindi", label: "Hindi" },
              { id: "english", label: "English" }
            ].map(lang => (
              <button
                key={lang.id}
                onClick={() => setLanguage(lang.id)}
                style={{
                  padding: "6px 16px",
                  background: language === lang.id ? "#c4956a" : "transparent",
                  color: language === lang.id ? "#0a0a0a" : "#8a7e72",
                  border: `1px solid ${language === lang.id ? "#c4956a" : "#2a2520"}`,
                  borderRadius: 20,
                  fontSize: 12,
                  cursor: "pointer",
                  fontFamily: "'Courier New', monospace",
                  letterSpacing: 1,
                  transition: "all 0.2s ease"
                }}
              >
                {lang.label}
              </button>
            ))}
            <span style={{ fontSize: 11, color: "#5a5048", alignSelf: "center", marginLeft: 4 }}>
              ← Output language
            </span>
          </div>
        </section>

        {/* Step 2: Format Selection */}
        {rawIdea.trim().length > 20 && (
          <section style={{ marginTop: 40, animation: "fadeIn 0.5s ease" }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 16
            }}>
              <div style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: step >= 2 ? "#c4956a" : "#2a2520",
                color: step >= 2 ? "#0a0a0a" : "#5a5048",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 700,
                fontFamily: "'Courier New', monospace",
                transition: "all 0.3s ease"
              }}>2</div>
              <span style={{ fontSize: 14, letterSpacing: 2, textTransform: "uppercase", color: "#c4956a" }}>
                Choose Your Format
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {FORMATS.map(format => (
                <button
                  key={format.id}
                  onClick={() => { setSelectedFormat(format.id); setStep(2); }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    padding: "16px 20px",
                    background: selectedFormat === format.id
                      ? "linear-gradient(135deg, #1a1510, #1e1812)"
                      : "#0f0e0d",
                    border: `1px solid ${selectedFormat === format.id ? "#c4956a" : "#1e1c18"}`,
                    borderRadius: 8,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.2s ease",
                    width: "100%",
                    boxSizing: "border-box"
                  }}
                >
                  <span style={{ fontSize: 24 }}>{format.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: selectedFormat === format.id ? "#f5efe7" : "#b8ad9e",
                      marginBottom: 2
                    }}>
                      {format.label}
                    </div>
                    <div style={{
                      fontSize: 12,
                      color: "#6a6058",
                      fontFamily: "'Courier New', monospace"
                    }}>
                      {format.desc}
                    </div>
                  </div>
                  {selectedFormat === format.id && (
                    <div style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: "#c4956a",
                      boxShadow: "0 0 12px #c4956a55"
                    }} />
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Generate Button */}
        {selectedFormat && rawIdea.trim().length > 20 && !loading && !result && (
          <div style={{ marginTop: 32, textAlign: "center" }}>
            <button
              onClick={handleGenerate}
              style={{
                padding: "14px 48px",
                background: "linear-gradient(135deg, #c4956a, #a07548)",
                color: "#0a0a0a",
                border: "none",
                borderRadius: 6,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
                cursor: "pointer",
                fontFamily: "'Courier New', monospace",
                transition: "all 0.2s ease",
                boxShadow: "0 4px 24px #c4956a33"
              }}
              onMouseOver={e => e.target.style.transform = "translateY(-1px)"}
              onMouseOut={e => e.target.style.transform = "translateY(0)"}
            >
              Transform This Idea →
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div style={{
            marginTop: 40,
            padding: 40,
            textAlign: "center",
            background: "#121110",
            borderRadius: 8,
            border: "1px solid #1e1c18"
          }}>
            <div style={{
              fontSize: 32,
              marginBottom: 16,
              animation: "pulse 1.5s ease infinite"
            }}>✍️</div>
            <div style={{
              fontSize: 15,
              color: "#c4956a",
              marginBottom: 8
            }}>
              Script Factory is working<LoadingDots />
            </div>
            <div style={{
              fontSize: 12,
              color: "#5a5048",
              fontFamily: "'Courier New', monospace"
            }}>
              Transforming raw idea into industry-standard format
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{
            marginTop: 24,
            padding: 20,
            background: "#1a1210",
            border: "1px solid #4a2020",
            borderRadius: 8,
            color: "#e8a0a0",
            fontSize: 14
          }}>
            {error}
            <button
              onClick={handleGenerate}
              style={{
                marginLeft: 12,
                padding: "4px 12px",
                background: "transparent",
                border: "1px solid #e8a0a0",
                color: "#e8a0a0",
                borderRadius: 4,
                cursor: "pointer",
                fontSize: 12
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Result */}
        {result && (
          <section ref={resultRef} style={{ marginTop: 40, animation: "fadeIn 0.6s ease" }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: "#c4956a",
                  color: "#0a0a0a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: "'Courier New', monospace"
                }}>3</div>
                <span style={{ fontSize: 14, letterSpacing: 2, textTransform: "uppercase", color: "#c4956a" }}>
                  Your Script Document
                </span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={handleCopy}
                  style={{
                    padding: "6px 16px",
                    background: "transparent",
                    border: "1px solid #2a2520",
                    color: "#8a7e72",
                    borderRadius: 4,
                    cursor: "pointer",
                    fontSize: 11,
                    fontFamily: "'Courier New', monospace",
                    letterSpacing: 1
                  }}
                >
                  COPY
                </button>
                <button
                  onClick={handleReset}
                  style={{
                    padding: "6px 16px",
                    background: "transparent",
                    border: "1px solid #2a2520",
                    color: "#8a7e72",
                    borderRadius: 4,
                    cursor: "pointer",
                    fontSize: 11,
                    fontFamily: "'Courier New', monospace",
                    letterSpacing: 1
                  }}
                >
                  NEW IDEA
                </button>
              </div>
            </div>

            <div style={{
              background: "#121110",
              border: "1px solid #2a2520",
              borderRadius: 8,
              padding: "32px 28px",
              fontSize: 14,
              lineHeight: 1.85,
              color: "#d8d0c4",
              whiteSpace: "pre-wrap",
              fontFamily: "'Georgia', serif",
              position: "relative",
              overflow: "hidden"
            }}>
              {/* Decorative corner */}
              <div style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: 60,
                height: 60,
                background: "linear-gradient(225deg, #c4956a15 0%, transparent 60%)",
                borderBottomLeftRadius: 40
              }} />
              {result}
            </div>

            {/* Try another format */}
            <div style={{
              marginTop: 24,
              padding: 20,
              background: "#0f0e0d",
              borderRadius: 8,
              border: "1px solid #1e1c18",
              textAlign: "center"
            }}>
              <div style={{ fontSize: 12, color: "#6a6058", marginBottom: 12, fontFamily: "'Courier New', monospace" }}>
                Same idea, different format?
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                {FORMATS.filter(f => f.id !== selectedFormat).map(format => (
                  <button
                    key={format.id}
                    onClick={() => {
                      setSelectedFormat(format.id);
                      setResult("");
                      setError("");
                      setTimeout(() => handleGenerate(), 100);
                    }}
                    style={{
                      padding: "8px 16px",
                      background: "transparent",
                      border: "1px solid #2a2520",
                      color: "#b8ad9e",
                      borderRadius: 20,
                      cursor: "pointer",
                      fontSize: 12,
                      fontFamily: "'Courier New', monospace",
                      transition: "all 0.2s ease"
                    }}
                    onMouseOver={e => {
                      e.target.style.borderColor = "#c4956a";
                      e.target.style.color = "#c4956a";
                    }}
                    onMouseOut={e => {
                      e.target.style.borderColor = "#2a2520";
                      e.target.style.color = "#b8ad9e";
                    }}
                  >
                    {format.icon} {format.label}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer style={{
          marginTop: 60,
          paddingTop: 20,
          borderTop: "1px solid #1e1c18",
          textAlign: "center"
        }}>
          <div style={{
            fontSize: 11,
            color: "#3a3530",
            fontFamily: "'Courier New', monospace",
            letterSpacing: 2
          }}>
            SCRIPT FACTORY · Built for Bharat's writers · Powered by AI
          </div>
        </footer>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        textarea::placeholder {
          color: #4a4238;
          font-style: italic;
        }
        ::-webkit-scrollbar {
          width: 6px;
        }
        ::-webkit-scrollbar-track {
          background: #0a0a0a;
        }
        ::-webkit-scrollbar-thumb {
          background: #2a2520;
          border-radius: 3px;
        }
      `}</style>
    </div>
  );
}
