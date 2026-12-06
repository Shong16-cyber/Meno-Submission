import { useEffect, useRef, useState } from 'react';
import { StatusBar, TabBar, ChatInput, CloverAvatar, asset } from '../components';
import type { Nav } from '../components/nav';
import { SCENARIOS, LATER, NOT_NOW, FALLBACK, type CloverMsg, type GuideCard } from '../demo/scenarios';
import { useDemo, useAdvance } from '../demo/store';
import './chat.css';

type Msg = CloverMsg | { from: 'me'; text: string };
/* Pacing of the "someone is typing" feel */
const T = { afterSend: 900, think: 2200, word: 60, paraGap: 450, char: 42, beforeSend: 450, reveal: 600 };
const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

type Live = { msg: number; para: number; word: number } | null;

const FEATURE_ICON: Record<GuideCard['feature'], string> = { Together: '909b2.svg', Wisdom: '6a633.svg', Resources: '6a806.svg', 'Monthly Recap': 'summary-active.svg' };
function Guide({ c, onOpen, i }: { c: GuideCard; onOpen: (c: GuideCard) => void; i: number }) {
  return (
    <button className="guide appear" style={{ animationDelay: `${i * 140}ms` }} onClick={() => onOpen(c)}>
      <div className="guide-text">
        <span className="sans guide-feat"><img src={asset(FEATURE_ICON[c.feature])} width={12} height={12} alt="" />{c.feature}</span>
        <span className="sans guide-title">{c.title}</span>
        <span className="sans guide-why">{c.reason}</span>
      </div>
      <img src={asset('c030e.svg')} width={20} height={20} alt="" />
    </button>
  );
}

function CloverBubble({ m, live, onChip, nav, onCard, chipsOn }: { m: CloverMsg; live: Live; onChip: (c: string) => void; nav: Nav; onCard: (c: GuideCard) => void; chipsOn: boolean }) {
  const streaming = !!live;
  return (
    <div className="msg-clover">
      <CloverAvatar size={36} />
      {m.logged && <button className="sans msg-logged appear" onClick={() => nav('wisdom')}><span className="toast-check">✓</span>Saved to your notes<span className="msg-logged-link">View note ›</span></button>}
      <div className="serif msg-clover-text">
        {m.paras.map((p, i) => {
          if (live && i > live.para) return null;
          if (live && i === live.para) {
            const words = p.split(' ').slice(0, live.word);
            return <p key={i}>{words.map((w, k) => <span key={k} className="w">{w} </span>)}</p>;
          }
          return <p key={i}>{p || '​'}</p>;
        })}
      </div>
      {!streaming && m.cards && <div className="guides">{m.cards.map((c, i) => <Guide key={c.title} c={c} i={i} onOpen={onCard} />)}</div>}
      {!streaming && chipsOn && m.chips && <div className="msg-chips">{m.chips.map((c, i) => <button key={c} className="serif msg-chip appear" style={{ animationDelay: `${i * 120}ms` }} onClick={() => onChip(c)}>{c}</button>)}</div>}
      {!streaming && m.action && <button className="pill-btn sans appear" onClick={() => nav(m.action!.to)}>{m.action.label}<img src={asset('30efc.svg')} width={16} height={16} alt="" /></button>}
    </div>
  );
}

/* Figma 1:1711 — Agent chat. CLOVER "thinks" (typing dots), then streams its answer word by word, paragraph by paragraph. */
export default function Chat({ nav, msgs, setMsgs }: { nav: Nav; msgs: Msg[]; setMsgs: (m: Msg[]) => void }) {
  const d = useDemo();
  const sc = SCENARIOS.find((x) => x.id === d.scenario)!;
  const turns = d.later ? [] : sc.turns;
  const opener = d.later ? LATER : sc.opener;
  const [draft, setDraft] = useState('');
  const [rec, setRec] = useState<number[] | null>(null);
  const [thinking, setThinking] = useState(false);
  const [live, setLive] = useState<Live>(null);
  const [busy, setBusyState] = useState(false);
  const busyRef = useRef(false);
  const setBusy = (b: boolean) => { busyRef.current = b; setBusyState(b); };
  const [fresh] = useState(msgs.length === 0);
  const scroller = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const list = useRef<Msg[]>(msgs);
  const commit = (m: Msg[]) => { list.current = m; setMsgs(m); };

  useEffect(() => { const el = scroller.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs.length, thinking, live]);

  const stream = async (reply: CloverMsg, token: number, think = T.think) => {
    setThinking(true);
    await sleep(think);
    if (token !== run.current) return;
    setThinking(false);
    d.note(reply.note);
    const next = [...list.current, reply];
    const idx = next.length - 1;
    setLive({ msg: idx, para: 0, word: 0 });
    commit(next);
    for (let p = 0; p < reply.paras.length; p++) {
      const n = reply.paras[p] ? reply.paras[p].split(' ').length : 0;
      for (let w = 1; w <= n; w++) {
        if (token !== run.current) return;
        setLive({ msg: idx, para: p, word: w });
        await sleep(T.word);
      }
      setLive({ msg: idx, para: p + 1, word: 0 });
      await sleep(T.paraGap);
    }
    if (token !== run.current) return;
    setLive(null);
  };

  // First open: date line, then CLOVER greets.
  useEffect(() => {
    const token = ++run.current;
    if (list.current.length === 0) {
      setBusy(true);
      (async () => { await sleep(T.reveal); await stream(opener, token, 1400); if (token === run.current) setBusy(false); })();
    }
    return () => {
      // Leaving mid-answer: keep the full answer in the thread.
      run.current++;
      setLive(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const send = async (text: string) => {
    const token = ++run.current;
    setBusy(true);
    setDraft('');
    const n = list.current.filter((m) => m.from === 'me').length;
    const turn = turns[n]?.user === text ? turns[n] : undefined;
    commit([...list.current, { from: 'me', text }]);
    if (turn?.toast) { await sleep(500); d.toast(turn.toast); d.remember(turn.memory); }
    await sleep(T.afterSend);
    await stream(turn?.reply ? (turn.toast ? { ...turn.reply, logged: true } : turn.reply) : (text === 'Not now' ? NOT_NOW : FALLBACK), token);
    if (token === run.current) setBusy(false);
  };

  /* Demo helper: with an empty box, tapping the field (or Enter) types the next scripted line for you, then sends it. */
  const nextTurn = () => turns[list.current.filter((m) => m.from === 'me').length];
  const autoType = async () => {
    const t = nextTurn();
    if (!t || t.via !== 'type') return;
    const line = t.user;
    const token = ++run.current;
    setBusy(true);
    /* She speaks instead of typing: show a live waveform for roughly the time it takes to say the line, then send the transcript. */
    const bars = 30, dur = Math.min(3200, 900 + line.length * 28);
    let lvl: number[] = Array(bars).fill(4);
    setRec(lvl);
    for (let ms = 0; ms < dur; ms += 90) {
      if (token !== run.current) { setRec(null); return; }
      const v = 4 + Math.round(Math.abs(Math.sin(ms / 140) * Math.sin(ms / 53)) * 14 + Math.random() * 4);
      lvl = [...lvl.slice(1), v];
      setRec(lvl);
      await sleep(90);
    }
    await sleep(T.beforeSend);
    if (token !== run.current) { setRec(null); return; }
    setRec(null);
    send(line);
  };

  /* Space / autoplay: type the next line, tap the next chip, or open the first suggested feature. */
  useAdvance(() => {
    if (busyRef.current) return;
    const t = nextTurn();
    if (t) { if (t.via === 'type') autoType(); else send(t.user); return; }
    const last = list.current[list.current.length - 1];
    if (last && last.from === 'clover') {
      if (last.cards?.length) d.openCard(last.cards[0]);
      else if (last.action) nav(last.action.to);
    }
  });

  const onSubmit = () => {
    if (busyRef.current) return;
    const t = draft.trim();
    if (t) send(t); else autoType();
  };
  const onFieldTap = (e: React.MouseEvent) => { if ((e.target as HTMLElement).closest('button')) return; if (!busyRef.current && !draft) autoType(); };

  return (
    <div className="screen">
      <div className="chat-scroll scroll" ref={scroller}>
        <div className="chat-thread">
          <div className={fresh ? 'chat-date appear' : 'chat-date'}><img src={asset('c6609.svg')} alt="" /><span className="serif">{d.later ? 'Sat, December 19, 2026' : 'Sat, December 05, 2026'}</span><img src={asset('c6609.svg')} alt="" /></div>
          {msgs.map((m, i) => m.from === 'me'
            ? <div key={i} className="msg-me appear"><div className="serif">{m.text}</div></div>
            : <CloverBubble key={i} m={m} live={live && live.msg === i ? live : null} onChip={(c) => { if (!busyRef.current) send(c); }} nav={nav} onCard={d.openCard} chipsOn={i === msgs.length - 1} />)}
          {thinking && <div className="msg-typing appear"><CloverAvatar size={36} /><div className="dots"><i /><i /><i /></div></div>}
        </div>
      </div>
      <div className="chat-top">
        <button onClick={() => nav('home')} aria-label="Back"><img src={asset('7e572.svg')} width={24} height={24} alt="" /></button>
        <button onClick={() => nav('history')} aria-label="History"><img src={asset('cecee.svg')} width={24} height={24} alt="" /></button>
      </div>
      <div className="chat-bottom" onClick={onFieldTap}>
        {rec ? (
          <div className="voice-bar">
            <button className="voice-btn" aria-label="Cancel" onClick={() => { run.current++; setRec(null); setBusy(false); }}><svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12" stroke="#4e4945" strokeWidth="1.8" strokeLinecap="round" /></svg></button>
            <div className="voice-wave">{rec.map((h, i) => <i key={i} style={{ height: h }} />)}</div>
            <span className="voice-btn" aria-hidden><span style={{ width: 12, height: 12, borderRadius: 3, background: '#4e4945' }} /></span>
            <span className="voice-btn send" aria-hidden><svg width="16" height="16" viewBox="0 0 14 14" fill="none"><path d="M7 12V2M7 2L2.5 6.5M7 2l4.5 4.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
          </div>
        ) : <ChatInput value={draft} onChange={(v) => { if (!busy) setDraft(v); }} onSubmit={onSubmit} />}
      </div>
      <TabBar active="agent" nav={nav} />
      <StatusBar classic />
    </div>
  );
}
export type { Msg };

const HISTORY = ['Woke Up at 3AM Again', 'Argument With My Daughter', 'Sleep Feels Different', 'Trying to Be a Better Mom', 'Brain Fog Day', 'Low Energy Week'];
/* Figma 18:439 — chat history (earlier AI Agent flow) */
export function History({ nav }: { nav: Nav }) {
  return (
    <div className="screen">
      <div className="chat-top" style={{ justifyContent: 'flex-start', gap: 12 }}>
        <button onClick={() => nav('chat')} aria-label="Back"><img src={asset('7e572.svg')} width={24} height={24} alt="" /></button>
        <h1 className="serif" style={{ fontSize: 24, fontWeight: 500, color: '#1a1a1a' }}>History</h1>
      </div>
      <div className="hist-list">
        {HISTORY.map((h) => (
          <button key={h} className="hist-item" onClick={() => nav('chat')}>
            <span className="sans hist-date">Sat, December 05, 2026</span><span className="serif hist-title">{h}</span>
          </button>
        ))}
      </div>
      <StatusBar classic />
      <div className="home-indicator"><div /></div>
    </div>
  );
}
