import { useEffect, useRef, useState } from "react";
import { api } from "../api/client.js";
import { useLang } from "../lib/i18n.jsx";

const SR =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;
const TTS = typeof window !== "undefined" ? window.speechSynthesis : null;

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
      <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
    </svg>
  );
}
function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  );
}
function SpeakerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 010 7M19 5a9 9 0 010 14" />
    </svg>
  );
}
function MuteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" />
    </svg>
  );
}

const PROMPTS = [
  { q: "What can I cook today?", tone: "or", icon: <path d="M3 17h18M5 17a7 7 0 0114 0M12 8V6M10 6h4" /> },
  { q: "Suggest ingredient swaps", tone: "pu", icon: <path d="M17 3l4 4-4 4M3 11V9a2 2 0 012-2h16M7 21l-4-4 4-4M21 13v2a2 2 0 01-2 2H3" /> },
  { q: "Help me reduce grocery cost", tone: "pu", icon: <><path d="M3 4h2.5l2 11h10l2-8H7" /><circle cx="9.5" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></> },
  { q: "How to make a dish?", tone: "or", icon: <path d="M7 3v8a2 2 0 002 2v8M11 3v8M7 7h4M17 3c-2 2-3 5-3 8h3v10" /> },
];

export default function VoiceAssistant({ householdId, planId }) {
  const { t, langObj } = useLang();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => [
    { role: "assistant", content: t("va.greeting"), greeting: true },
  ]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [speak, setSpeak] = useState(true);
  const recRef = useRef(null);
  const scrollRef = useRef(null);
  const sendRef = useRef(null);
  const [micError, setMicError] = useState("");
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    if (!TTS) return;
    const load = () => setVoices(TTS.getVoices() || []);
    load();
    TTS.addEventListener?.("voiceschanged", load);
    return () => TTS.removeEventListener?.("voiceschanged", load);
  }, []);

  function pickVoice() {
    const want = (langObj.voice || "").toLowerCase();
    const base = want.split("-")[0];
    return (
      voices.find((v) => v.lang.toLowerCase().replace("_", "-") === want) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(base)) ||
      null
    );
  }
  const hasVoice = langObj.code === "en" || !!pickVoice();

  // Re-create the SpeechRecognition object whenever the language changes so
  // the mic correctly targets the active language (not just en-IN).
  useEffect(() => {
    if (!SR) return;
    // Clean up any existing instance before creating a fresh one.
    try { recRef.current?.abort(); } catch {}

    const r = new SR();
    // KEY FIX: use the active language code, not hardcoded "en-IN".
    r.lang = langObj.voice;
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || "";
      if (text) sendRef.current?.(text);
    };
    r.onend = () => setListening(false);
    r.onerror = (e) => {
      setListening(false);
      const map = {
        "not-allowed": "Microphone is blocked. Allow mic access for this site in the browser address bar.",
        "service-not-allowed": "Microphone is blocked. Allow mic access for this site in the browser address bar.",
        "language-not-supported": "This browser/device cannot recognise " + langObj.native + " speech. Please type instead.",
        "no-speech": "I didn't hear anything. Tap the mic and speak again.",
        "audio-capture": "No microphone found.",
        network: "Speech service unreachable. Check your internet connection.",
      };
      if (e.error !== "aborted") setMicError(map[e.error] || "Mic error: " + e.error);
    };
    recRef.current = r;

    return () => {
      try { r.abort(); } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [langObj.voice]); // re-create when language changes

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, thinking]);

  function speakText(text) {
    if (!speak || !TTS) return;
    try {
      TTS.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = pickVoice();
      if (v) u.voice = v;
      u.lang = v ? v.lang : langObj.voice;
      TTS.speak(u);
    } catch {}
  }

  function startListening() {
    if (!recRef.current || listening) return;
    try {
      TTS?.cancel();
      // Re-set lang just before start as a belt-and-suspenders measure.
      recRef.current.lang = langObj.voice;
      setMicError("");
      setListening(true);
      recRef.current.start();
    } catch {
      setListening(false);
    }
  }

  function stopListening() {
    try { recRef.current?.stop(); } catch {}
    setListening(false);
  }

  async function send(text) {
    const msg = (text ?? input).trim();
    if (!msg || thinking) return;
    setInput("");
    const nextMessages = [...messages, { role: "user", content: msg }];
    setMessages(nextMessages);
    setThinking(true);
    try {
      const history = nextMessages
        .filter((m) => !m.greeting)
        .slice(-6)
        .map(({ role, content }) => ({ role, content }));
      const body = { message: msg, history, language: langObj.name };
      if (householdId) body.householdId = householdId;
      if (planId) body.planId = planId;
      const { reply } = await api.assistant(body);
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
      speakText(reply);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Sorry, I couldn't reach the kitchen just now. Please try again." },
      ]);
    } finally {
      setThinking(false);
    }
  }

  sendRef.current = send;

  return (
    <>
      {!open && (
        <button className="va-fab" onClick={() => setOpen(true)} aria-label="Open Rasoi assistant">
          <MicIcon />
          <span>Ask Rasoi</span>
        </button>
      )}

      {open && (
        <div className="va-panel" role="dialog" aria-label="Rasoi assistant">
          <div className="va-head">
            <div className="va-titlebox">
              <div className="va-title">Ask <b>Rasoi</b> ✨</div>
              <div className="va-sub">Your AI kitchen assistant</div>
            </div>
            <div className="va-head-actions">
              {TTS && (
                <button
                  className="va-icon"
                  onClick={() => setSpeak((s) => { if (s) TTS.cancel(); return !s; })}
                  title={speak ? "Mute voice" : "Unmute voice"}
                  aria-label="Toggle voice"
                >
                  {speak ? <SpeakerIcon /> : <MuteIcon />}
                </button>
              )}
              <button
                className="va-icon va-close"
                onClick={() => { TTS?.cancel(); setOpen(false); }}
                aria-label="Close assistant"
              >
                &times;
              </button>
            </div>
          </div>

          <div className="va-msgs" ref={scrollRef}>
            {messages.length === 1 && (
              <div className="va-welcome">
                <div className="va-intro">
                  <img src="/assistant/robot.png" alt="" />
                  <div>{messages[0].content}</div>
                </div>
                <div className="va-try"><span>Try asking me…</span></div>
                <div className="va-prompts">
                  {PROMPTS.map((p) => (
                    <button key={p.q} className={"va-prompt " + p.tone} onClick={() => send(p.q)} disabled={thinking}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{p.icon}</svg>
                      <span>{p.q}</span>
                      <i aria-hidden>›</i>
                    </button>
                  ))}
                </div>
                <img className="va-bowl" src="/assistant/bowl.png" alt="" />
              </div>
            )}
            {messages.length > 1 && messages.map((m, i) => (
              <div key={i} className={"va-msg " + m.role}>
                {m.content}
              </div>
            ))}
            {thinking && (
              <div className="va-msg assistant va-typing">
                <span /><span /><span />
              </div>
            )}
          </div>

          <div className="va-input">
            {SR && (
              <button
                className={"va-mic" + (listening ? " on" : "")}
                onClick={listening ? stopListening : startListening}
                title={listening ? t("va.listening") : langObj.native + " mic"}
                aria-label={listening ? "Stop listening" : "Speak in " + langObj.name}
              >
                <MicIcon />
              </button>
            )}
            <input
              type="text"
              placeholder={listening ? t("va.listening") : t("va.placeholder")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") send(); }}
            />
            <button
              className="va-send"
              onClick={() => send()}
              disabled={thinking || !input.trim()}
              aria-label="Send"
            >
              <SendIcon />
            </button>
          </div>

          {!SR && (
            <div className="va-note">
              Voice input needs Chrome or Edge. You can type on any browser.
            </div>
          )}
          {micError && <div className="va-note va-err">{micError}</div>}
          {TTS && speak && !hasVoice && (
            <div className="va-note">
              No {langObj.native} voice is installed on this device, so replies will be text only.
              Install the language voice in your system settings (Windows: Settings &gt; Time &amp; language &gt; Speech).
            </div>
          )}
          {SR && langObj.code !== "en" && (
            <div className="va-note">
              Mic listening in {langObj.native}. If mis-heard, speak slowly or switch to typing.
            </div>
          )}
        </div>
      )}
    </>
  );
}
