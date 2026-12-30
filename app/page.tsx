"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight, BookOpen, Compass, Home, Library, MessageCircle,
  MoreHorizontal, Play, Send, Settings, Sparkles, X
} from "lucide-react";

type Message = { role: "temi" | "player"; text: string; time: string };
type Tab = "discover" | "library" | "profile";

const initialMessages: Message[] = [
  { role: "temi", text: "Tunde, the running order is still wrong. If Friday flops, I’m blaming you.", time: "9:41 AM" },
  { role: "temi", text: "…wait. Who is this?", time: "9:41 AM" },
];

const stories = [
  { id: "wrong-number", title: "Wrong Number", subtitle: "The Seven-Day Connection", genre: "ROMANCE", description: "One unexpected message. Seven days. A connection neither of you planned.", image: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=85", status: "FEATURED", progress: "Your story begins here", tone: "rose" },
  { id: "last-witness", title: "The Last Witness", subtitle: "A city full of secrets", genre: "MYSTERY", description: "A late-night message pulls you into a case someone desperately wants buried.", image: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=80", status: "COMING SOON", progress: "A mystery is waiting", tone: "blue" },
  { id: "beyond-map", title: "Beyond the Map", subtitle: "Where the road disappears", genre: "ADVENTURE", description: "An unlikely alliance. An unfinished map. A journey with no safe route home.", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80", status: "COMING SOON", progress: "An adventure is forming", tone: "gold" },
  { id: "small-hours", title: "The Small Hours", subtitle: "A friendship in progress", genre: "FRIENDSHIP", description: "Two strangers find that the best conversations happen after midnight.", image: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=80", status: "COMING SOON", progress: "A quieter kind of story", tone: "plum" },
];

const suggestions = [
  "I'm definitely not Tunde. Who are you?",
  "Wrong number, but now I'm curious.",
  "Only if you promise not to blame me."
];
const stageNames = ["Wrong Number", "Curious", "Getting Real", "The Wobble", "The Ask"];

export default function HomePage() {
  const [tab, setTab] = useState<Tab>("discover");
  const [screen, setScreen] = useState<"home" | "profile" | "chat">("home");
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [trust, setTrust] = useState(5);
  const [spark, setSpark] = useState(0);
  const [day, setDay] = useState(1);
  const [stage, setStage] = useState(0);
  const [sentCount, setSentCount] = useState(0);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [ending, setEnding] = useState("");
  const [playerName, setPlayerName] = useState("You");
  const [notice, setNotice] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("wn02-state");
      if (raw) {
        const s = JSON.parse(raw);
        if (Array.isArray(s.messages)) setMessages(s.messages);
        if (typeof s.trust === "number") setTrust(s.trust);
        if (typeof s.spark === "number") setSpark(s.spark);
        if (typeof s.day === "number") setDay(s.day);
        if (typeof s.stage === "number") setStage(s.stage);
        if (typeof s.sentCount === "number") setSentCount(s.sentCount);
        if (typeof s.playerName === "string") setPlayerName(s.playerName);
      }
    } catch {
      // Ignore damaged local save data and start a fresh story.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
      localStorage.setItem(
  "wn02-state",
  JSON.stringify({
    messages,
    trust,
    spark,
    day,
    stage,
    sentCount,
    playerName
  })
);
  }, [hydrated, messages, trust, spark, day, stage, sentCount, playerName]);

  const progress = Math.min(
    100,
    Math.round(((stage * 2 + Math.min(sentCount, 5)) / 13) * 100)
  );

  async function sendMessage(text = draft) {
    const value = text.trim();
    if (!value || ending || isSending) return;

    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

    const playerMessage: Message = {
      role: "player",
      text: value,
      time: now
    };

    const conversation = [...messages, playerMessage];
    setMessages(conversation);
    setDraft("");
    setIsSending(true);

    const nextSentCount = sentCount + 1;
    setSentCount(nextSentCount);

    setTrust(v => Math.min(100, v + (value.length > 35 ? 3 : 1)));
    if (/funny|haha|lol|joke|playful/i.test(value)) {
      setSpark(v => Math.min(100, v + 3));
    }
    if (/remember|you said|rehearsal|radio/i.test(value)) {
      setTrust(v => Math.min(100, v + 3));
    }

    if (nextSentCount >= 4 && stage === 0) setStage(1);
    if (nextSentCount >= 8 && stage === 1) setStage(2);
    if (nextSentCount >= 13 && stage === 2) setStage(3);
    if (nextSentCount >= 18 && stage === 3) setStage(4);

    try {
      // Gemini expects alternating user/model turns. Merge adjacent messages
      // from the same speaker before sending the recent conversation history.
      const apiMessages: { role: "temi" | "player"; text: string }[] = [];

      for (const message of conversation.slice(-30)) {
        const previous = apiMessages[apiMessages.length - 1];
        if (previous && previous.role === message.role) {
          previous.text += "\n" + message.text;
        } else {
          apiMessages.push({ role: message.role, text: message.text });
        }
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
       body: JSON.stringify({
  messages: apiMessages,
  storyState: {
    day,
    stage: Math.min(
      4,
      nextSentCount >= 18 ? 4 :
      nextSentCount >= 13 ? 3 :
      nextSentCount >= 8 ? 2 :
      nextSentCount >= 4 ? 1 : stage
    ),
    trust: Math.min(
      100,
      trust +
      (value.length > 35 ? 3 : 1) +
      (/remember|you said|rehearsal|radio/i.test(value) ? 3 : 0)
    ),
    spark: Math.min(
      100,
      spark + (/funny|haha|lol|joke|playful/i.test(value) ? 3 : 0)
    ),
    sentCount: nextSentCount,
        playerName
  }
})
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Chat request failed (${response.status}).`);
      }
      if (typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("Temi returned an empty reply. Please try again.");
      }

      const temiMessage: Message = {
        role: "temi",
        text: data.reply.trim(),
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit"
        })
      };

      setMessages(current => [...current, temiMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      setNotice(
        error instanceof Error
          ? error.message
          : "Connection failed. Please try again."
      );
      window.setTimeout(() => setNotice(""), 5000);
    } finally {
      setIsSending(false);
    }
  }

  function advanceDay() {
    setDay(d => Math.min(7, d + 1));
    setStage(s => Math.min(4, s + 1));
    setNotice("A new day in your story has begun.");
    window.setTimeout(() => setNotice(""), 2500);
  }

  function resetStory() {
    setMessages(initialMessages);
    setTrust(5);
    setSpark(0);
    setDay(1);
    setStage(0);
    setSentCount(0);
    setEnding("");
    setNotice("Your story has been restarted.");
    window.setTimeout(() => setNotice(""), 2500);
  }

  const chooseEnding = () => {
    if (trust >= 60 && spark >= 40) setEnding("The Date");
    else if (trust >= 35) setEnding("Just Friends");
    else setEnding("Gone Quiet");
  };

  const startStory = () => {
    setScreen("chat");
    setTab("discover");
  };

  const activeTitle =
    screen === "chat" ? "Your conversation" :
    screen === "profile" ? "Character dossier" :
    tab === "library" ? "Your stories" :
    tab === "profile" ? "Your profile" : "Discover stories";

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={e => {
          e.preventDefault();
          setScreen("home");
          setTab("discover");
        }}>
          <span className="brand-mark"><MessageCircle size={19} /></span>
          <span>WRONG<span className="brand-light">NUMBER</span><small>STORY UNIVERSE</small></span>
        </a>
        <div className="side-label">YOUR UNIVERSE</div>
        <button className={`nav-item ${tab === "discover" && screen === "home" ? "active" : ""}`} onClick={() => { setTab("discover"); setScreen("home"); }}><Compass size={17} /> Discover</button>
        <button className={`nav-item ${tab === "library" ? "active" : ""}`} onClick={() => { setTab("library"); setScreen("home"); }}><Library size={17} /> My stories</button>
        <button className={`nav-item ${screen === "profile" ? "active" : ""}`} onClick={() => setScreen("profile")}><Settings size={17} /> Profile</button>
        <div className="sidebar-bottom">
          <div className="side-feature"><span className="tiny-kicker">A STORY IS WAITING</span><strong>Every conversation leaves a trace.</strong><span>Enter a world. Change what happens.</span></div>
          <div className="user-mini"><div className="avatar-small">M</div><div><strong>Marvellous</strong><small>Story explorer</small></div><MoreHorizontal size={17} /></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="mobile-brand">WRONG<span>NUMBER</span></div>
          <div className="crumb">THE STORY UNIVERSE <span>/</span> {activeTitle.toUpperCase()}</div>
          <div className="top-actions"><span className="online-dot" /> <span>STORIES THAT ANSWER BACK</span></div>
        </header>

        {screen === "chat" ? (
          <div className="chat-layout">
            <section className="chat-main">
              <div className="chat-hero" style={{ backgroundImage: "linear-gradient(90deg,rgba(13,12,18,.96),rgba(13,12,18,.35)),url('https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1400&q=85')" }}>
                <button className="back-link" onClick={() => setScreen("home")}>← Back to stories</button>
                <div className="hero-copy"><span className="eyebrow">DAY {day} · {stageNames[stage]}</span><h1>Wrong<br /><i>Number.</i></h1><p>Some connections begin by accident.</p></div>
              </div>
              <div className="chat-heading">
                <div className="temi-avatar">T</div>
                <div><strong>Temi Alade <span className="status-dot" /></strong><small>Radio producer · Lagos, Nigeria</small></div>
                <button className="icon-button" onClick={() => setMemoryOpen(!memoryOpen)} title="Story details"><BookOpen size={18} /></button>
              </div>
              <div className="message-list">
                <div className="date-divider"><span>YOUR STORY · DAY {day}</span></div>
                {messages.map((m, i) => (
                  <div className={`message-row ${m.role}`} key={i}>
                    {m.role === "temi" && <div className="message-avatar">T</div>}
                    <div className="message-content"><div className="bubble">{m.text}</div><time>{m.time}</time></div>
                  </div>
                ))}
                {isSending && (
                  <div className="message-row temi">
                    <div className="message-avatar">T</div>
                    <div className="message-content"><div className="bubble typing-indicator">Temi is typing…</div></div>
                  </div>
                )}
              </div>

              {memoryOpen && (
                <div className="memory-panel">
                  <div><strong>Story notes</strong><button onClick={() => setMemoryOpen(false)}><X size={15} /></button></div>
                  <p><b>Temi:</b> 24 · Radio producer · Originally from Ibadan.</p>
                  <p><b>Current stage:</b> {stageNames[stage]} · Day {day}</p>
                  <p><b>Relationship:</b> {trust < 20 ? "Still getting acquainted" : trust < 50 ? "She's warming up" : "Growing trust"}</p>
                  <p><b>Remember:</b> Temi has a major Friday broadcast coming up.</p>
                </div>
              )}

              {!ending ? (
                <div className="composer-wrap">
                  <div className="suggestion-row">{suggestions.map(s => <button key={s} onClick={() => sendMessage(s)} disabled={isSending}>{s}</button>)}</div>
                  <form className="composer" onSubmit={e => { e.preventDefault(); void sendMessage(); }}>
                    <input value={draft} onChange={e => setDraft(e.target.value)} placeholder={isSending ? "Temi is typing..." : "Write your message to Temi…"} aria-label="Message Temi" disabled={isSending} />
                    <button type="submit" disabled={!draft.trim() || isSending}><Send size={17} /></button>
                  </form>
                  <div className="composer-note">YOUR WORDS SHAPE THE STORY · KEEP IT RESPECTFUL</div>
                </div>
              ) : (
                <div className="ending-panel">
                  <span className="eyebrow">YOUR STORY CONCLUDED</span><h2>{ending}</h2>
                  <p>{ending === "The Date" ? "You built a connection worth taking into the real world of the story." : ending === "Just Friends" ? "A genuine connection grew, even if romance wasn't where it landed." : "Sometimes a conversation doesn't find its way forward. This is one ending, not the only one."}</p>
                  <button className="primary-button" onClick={resetStory}>Replay story <ArrowUpRight size={16} /></button>
                </div>
              )}
            </section>

            <aside className="story-rail">
              <div className="rail-top"><span className="eyebrow">STORY STATUS</span><span className="live-pill">IN PROGRESS</span></div>
              <h3>The Seven-Day<br /><i>Connection</i></h3>
              <p className="rail-description">An unexpected message. A week that could change everything.</p>
              <div className="progress-block"><div className="progress-label"><span>STORY PROGRESS</span><b>{progress}%</b></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></div>
              <div className="rail-stats">
                <div><span>TRUST</span><strong>{trust < 20 ? "New" : trust < 50 ? "Warming" : "Growing"}</strong></div>
                <div><span>SPARK</span><strong>{spark < 15 ? "Quiet" : spark < 40 ? "A flicker" : "Electric"}</strong></div>
              </div>
              <div className="chapter-list"><span className="eyebrow">CHAPTERS</span>{stageNames.map((s, i) => (
                <div className={`chapter ${i === stage ? "current" : i < stage ? "done" : ""}`} key={s}>
                  <span className="chapter-num">{i < stage ? "✓" : `0${i + 1}`}</span><span>{s}</span>{i === stage && <span className="chapter-now">NOW</span>}
                </div>
              ))}</div>
              <button className="rail-link" onClick={advanceDay}>Advance to next day <ArrowUpRight size={15} /></button>
              <button className="rail-link muted" onClick={chooseEnding}>Test an ending <ArrowUpRight size={15} /></button>
              <button className="rail-link muted" onClick={resetStory}>Restart this story</button>
            </aside>
          </div>
        ) : screen === "profile" ? (
          <div className="content-wrap">
            <div className="page-heading"><span className="eyebrow">YOUR ACCOUNT</span><h1>Your <i>profile.</i></h1><p>Make this story universe feel like yours.</p></div>
            <div className="profile-card"><div className="profile-avatar">M</div><div><span className="eyebrow">STORY EXPLORER</span><h2>Marvellous</h2><p>Here for the stories that stay with you.</p></div></div>
            <div className="settings-card">
              <h3>Player preferences</h3>
              <label>Display name<input value={playerName} onChange={e => setPlayerName(e.target.value)} /></label>
              <div className="setting-line"><span>Story notifications</span><span className="setting-tag">Not connected</span></div>
              <div className="setting-line"><span>Memory controls</span><button onClick={() => setNotice("Memory controls will be available with account-backed memory.")}>Manage memories</button></div>
              <div className="setting-line"><span>Account status</span><span className="setting-tag">Local prototype</span></div>
            </div>
          </div>
        ) : tab === "library" ? (
          <div className="content-wrap">
            <div className="page-heading"><span className="eyebrow">YOUR PERSONAL COLLECTION</span><h1>Stories that <i>stay.</i></h1><p>Pick up where you left off, or revisit a moment.</p></div>
            <div className="library-card">
              <div className="library-image" style={{ backgroundImage: `url(${stories[0].image})` }} />
              <div className="library-info"><span className="eyebrow">ROMANCE · IN PROGRESS</span><h2>Wrong Number</h2><p>The Seven-Day Connection</p><div className="progress-track"><span style={{ width: `${progress}%` }} /></div><button className="primary-button" onClick={startStory}>Continue story <ArrowUpRight size={16} /></button></div>
            </div>
            <div className="empty-note">Your completed stories and endings will appear here.</div>
          </div>
        ) : (
          <div className="content-wrap">
            <section className="landing-hero">
              <div className="landing-image" />
              <div className="landing-overlay" />
              <div className="landing-copy">
                <span className="eyebrow">WELCOME TO THE STORY UNIVERSE</span>
                <h1>Every story<br />starts <i>somewhere.</i></h1>
                <p>Some begin with a mistake. Others change everything. Step into a world where every conversation leaves a trace.</p>
                <button className="primary-button" onClick={startStory}><Play size={15} fill="currentColor" /> Enter Wrong Number</button>
              </div>
              <div className="hero-index">01 <span>/</span> 04</div>
            </section>
            <section className="section-head">
              <div><span className="eyebrow">CURATED FOR YOU</span><h2>Stories worth <i>entering.</i></h2></div>
              <button className="text-button" onClick={() => setShowAll(!showAll)}>{showAll ? "Show featured" : "Explore universe"} <ArrowUpRight size={15} /></button>
            </section>
            <div className="story-grid">{(showAll ? stories : stories.slice(0, 3)).map((s, i) => (
              <article className={`story-card ${i === 0 ? "featured-card" : ""}`} key={s.id} onClick={() => i === 0 && setScreen("profile")}>
                <div className="story-art" style={{ backgroundImage: `linear-gradient(0deg,rgba(12,11,17,.9),transparent 65%),url('${s.image}')` }}>
                  <span className="genre-tag">{s.genre}</span><span className={`availability ${i ? "soon" : ""}`}>{s.status}</span>
                </div>
                <div className="story-card-copy"><h3>{s.title}</h3><span className="story-subtitle">{s.subtitle}</span><p>{s.description}</p>
                  <button className="card-link" onClick={e => {
                    e.stopPropagation();
                    if (i === 0) startStory();
                    else setNotice("This story is coming soon. Temi's story is ready to play.");
                  }}>{i === 0 ? "Begin story" : "Coming soon"} <ArrowUpRight size={15} /></button>
                </div>
              </article>
            ))}</div>
            <section className="universe-note"><Sparkles size={18} /><div><strong>More worlds are taking shape.</strong><p>Romance is only the beginning. Mystery, friendship and adventure are on the horizon.</p></div></section>
          </div>
        )}

        {notice && <div className="toast">{notice}</div>}
      </section>

      <nav className="mobile-nav">
        <button onClick={() => { setTab("discover"); setScreen("home"); }} className={tab === "discover" ? "selected" : ""}><Home size={18} />Discover</button>
        <button onClick={() => { setTab("library"); setScreen("home"); }} className={tab === "library" ? "selected" : ""}><Library size={18} />Stories</button>
        <button onClick={() => setScreen("profile")} className={screen === "profile" ? "selected" : ""}><Settings size={18} />Profile</button>
      </nav>
    </main>
  );
}
