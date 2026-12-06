import { useState, useEffect } from 'react';
import { StatusBar, TabBar, PageHeader, PageWash, SearchField, CloverAvatar, asset } from '../components';
import type { Nav } from '../components/nav';
import './wisdom.css';
import { useAdvance, useDemo, useNoteOnce } from '../demo/store';

type Card = { date?: string; title: string; body: string[]; kind: 'Myself' | 'My Dear'; status?: string };
const SLEEP = 'Magnesium glycinate before bed has genuinely helped my sleep. Worth telling my doctor...';
const LETTER = ['Dear Sophia,', 'I wanted to share something personal with you because....'];
const CARDS: Card[] = [
  { date: 'Feb 11, 2026', title: 'Sleep Tips', body: [SLEEP], kind: 'Myself' },
  { date: 'Feb 8, 2026', title: 'Things I Want You...', body: LETTER, kind: 'My Dear', status: 'Shared' },
  { date: 'Jan 18, 2026', title: 'Things I Want You...', body: LETTER, kind: 'My Dear', status: 'Draft' },
  { date: 'Jan 12, 2026', title: 'Sleep Tips', body: [SLEEP], kind: 'Myself' },
  { date: 'Dec 2, 2025', title: 'Sleep Tips', body: [SLEEP], kind: 'Myself' },
  { date: 'Nov 12, 2025', title: 'Sleep Tips', body: [SLEEP], kind: 'Myself' },
  { title: 'Sleep Tips', body: [SLEEP], kind: 'Myself' },
  { title: 'Sleep Tips', body: [SLEEP], kind: 'Myself' },
];
const FILTERS = [
  { label: 'Myself', icon: '543b9.svg' }, { label: 'My Dear', icon: '6ad00.svg' },
  { label: 'Shared', icon: 'd80be.svg' }, { label: 'Draft', icon: '954c1.svg' },
];

function Tag({ kind }: { kind: Card['kind'] }) {
  const mine = kind === 'Myself';
  return (
    <span className="w-tag sans" style={{ background: mine ? 'var(--color-action)' : 'var(--color-footnote)' }}>
      <img src={asset(mine ? '959b8.svg' : '00d9f.svg')} width={10} height={10} alt="" />{kind}
    </span>
  );
}

function WisdomCard({ c }: { c: Card }) {
  return (
    <div className="w-card">
      {c.date && <p className="sans w-date">{c.date}</p>}
      <p className="sans w-title">{c.title}</p>
      <div className="sans w-body">{c.body.map((b) => <p key={b}>{b}</p>)}</div>
      {c.status ? <div className="w-row"><Tag kind={c.kind} /><span className="sans w-date">{c.status}</span></div> : <Tag kind={c.kind} />}
    </div>
  );
}

/* Figma 1:1083 — Wisdom home */
export default function Wisdom({ nav }: { nav: Nav }) {
  const d = useDemo();
  const draft: Card[] = d.savedDraft ? [{ date: 'Dec 5, 2026', title: 'An Apology I Want...', body: ['Dear Grace,', 'I’m sorry for snapping at you the other day...'], kind: 'My Dear', status: 'Draft' }] : [];
  const notes: Card[] = d.memory.length ? [{ date: 'Dec 5, 2026', title: 'Today’s note', body: d.memory, kind: 'Myself', status: 'New' }] : [];
  const all: Card[] = [...notes, ...draft, ...CARDS];
  const [filter, setFilter] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const cards = all.filter((c) => (!filter || c.kind === filter || c.status === filter)
    && (!q || (c.title + c.body.join(' ')).toLowerCase().includes(q.toLowerCase())));
  const rows: Card[][] = [];
  for (let i = 0; i < cards.length; i += 2) rows.push(cards.slice(i, i + 2));
  return (
    <div className="screen wisdom">
      <PageWash />
      <div className="w-wrap scroll">
        <PageHeader title="Wisdom" />
        <div className="w-content">
          <div className="w-block">
            <p className="sans w-label">Leaving Wisdom For</p>
            <div className="w-for">
              <button className="w-for-btn"><span><img src={asset('551cc.svg')} width={16} height={16} alt="" /><b className="sans">Myself</b></span><img src={asset('f8237.svg')} width={24} height={24} style={{ padding: 1.5 }} alt="" /></button>
              <button className="w-for-btn" onClick={() => nav('myDear')}><span><img src={asset('d94e5.svg')} width={16} height={16} alt="" /><b className="sans">My Dear</b></span><img src={asset('b9b78.svg')} width={24} height={24} style={{ padding: 1.5 }} alt="" /></button>
            </div>
          </div>
          <div className="w-block">
            <p className="sans w-label">Your Wisdom</p>
            <SearchField placeholder="Search wisdoms" value={q} onChange={setQ} />
            <div className="w-filters">
              {FILTERS.map((f) => (
                <button key={f.label} className={`w-chip sans ${filter === f.label ? 'on' : ''}`} onClick={() => setFilter(filter === f.label ? null : f.label)}>
                  <img src={asset(f.icon)} width={12} height={12} alt="" />{f.label}
                </button>
              ))}
            </div>
            <div className="w-grid">
              {rows.map((r, i) => <div className="w-grid-row" key={i}>{r.map((c, j) => <WisdomCard key={j} c={c} />)}{r.length === 1 && <div style={{ flex: 1 }} />}</div>)}
            </div>
          </div>
        </div>
      </div>
      <StatusBar />
      <TabBar active="wisdom" nav={nav} white />
    </div>
  );
}

export const TEMPLATES = [
  { title: 'What I Want You to Know About Menopause', desc: 'Share what menopause has been like for you and what you wish others understood.' },
  { title: 'What This Time in My Life Feels Like', desc: 'Describe your experiences, emotions, and changes during this stage of life.' },
  { title: 'An Apology I Want to Share', desc: 'Express regret and explain moments when menopause may have affected your reactions.' },
];

/* Figma 1:1438 — My Dear (templates) */
export function MyDear({ nav, onPick }: { nav: Nav; onPick: (i: number) => void }) {
  return (
    <div className="screen">
      <div className="md-wrap">
        <div className="md-head">
          <button onClick={() => nav('wisdom')} aria-label="Back"><img src={asset('7e572.svg')} width={24} height={24} alt="" /></button>
          <h1 className="serif md-h1">My Dear</h1>
        </div>
        <div className="md-content">
          <div className="md-hero"><img src={asset('816cc.png')} alt="" /></div>
          <div className="md-intro">
            <p className="sans md-intro-title">Transfer knowledge to your Loved one</p>
            <p className="sans md-intro-desc">Share what menopause feels like, what you've learned, and what you hope they will know one day.</p>
          </div>
          <button className="md-own sans" onClick={() => { onPick(-1); nav('writing'); }}>Write on your own</button>
          <div className="md-list">
            <p className="sans w-label">Template</p>
            {TEMPLATES.map((t, i) => (
              <button key={t.title} className="md-tpl" style={i === 0 ? { height: 100 } : undefined} onClick={() => { onPick(i); nav('writing'); }}>
                <div className="md-tpl-text"><p className="md-tpl-title">{t.title}</p><p className="sans md-tpl-desc">{t.desc}</p></div>
                <img src={asset('e07f9.svg')} width={24} height={24} style={{ transform: 'rotate(180deg)' }} alt="" />
              </button>
            ))}
          </div>
        </div>
      </div>
      <StatusBar />
      <div className="home-indicator"><div /></div>
    </div>
  );
}

export const LETTERS = [
  'Dear Grace,\n\nI wanted to share something personal with you because you mean so much to me.\n\nLately, I may seem more tired or emotional — my body is going through menopause, and I’m still learning how to adjust to these changes. If I seem quiet or sensitive sometimes, please know it’s not because of you.\n\nThank you for always being my daughter. I love you very much.\n\n\u200b\n\nYour Mom',
  'Dear Grace,\n\nThis stage of my life has been full of changes I didn’t expect. Some nights I wake up at 3 AM, and some afternoons I feel foggy and drained.\n\nI’m learning to be patient with my body, and I’m telling you so you know what’s going on with me.\n\n\nYour Mom',
  'Dear Grace,\n\nI’m sorry for snapping at you the other day. I was exhausted, and my body has been going through a lot with menopause. That’s not an excuse, but I want you to understand.\n\nYou deserve patience from me, and I’m working on it.\n\n\nYour Mom',
];

/* iOS keyboard: PNG for the frame/icons, letter keys redrawn so every letter sits centered (the source art was off-center) */
const KB_ROWS: [string, number, number, number][] = [['qwertyuiop', 8.5, 22, 38], ['asdfghjkl', 28.5, 78, 37.75], ['zxcvbnm', 67.5, 134, 37.6]];
function Keyboard() {
  return (
    <div className="kb abs">
      <img src={asset('keyboard.png')} width={390} alt="" />
      <span className="kb-band" />
      {KB_ROWS.map(([keys, x0, y, pitch]) => keys.split('').map((k, i) => (
        <span key={k} className="kb-key" style={{ left: x0 + i * pitch, top: y }}>{k}</span>
      )))}
    </div>
  );
}

/* Figma 1:1252 — Writing a letter (keyboard up) */
export function Writing({ nav, template, text, setText }: { nav: Nav; template: number; text: string; setText: (s: string) => void }) {
  useNoteOnce(['Wisdom: draft starts from her own words; she edits everything']);
  useAdvance(() => nav('share'));
  const title = template >= 0 ? TEMPLATES[template].title : 'A Letter to My Dear';
  return (
    <div className="screen">
      <div className="wr-wrap">
        <div className="wr-head">
          <button onClick={() => nav('myDear')} aria-label="Back"><img src={asset('7e572.svg')} width={24} height={24} alt="" /></button>
          <p className="sans wr-head-label">My Dear</p>
          <button className="wr-done" onClick={() => nav('share')} aria-label="Done"><img src={asset('be133.svg')} width={24} height={24} alt="" /></button>
        </div>
        <div className="wr-body">
          <p className="serif wr-title">{title}</p>
          <img src={asset('0c114.svg')} style={{ width: '100%', height: 1 }} alt="" />
          <div className="sans wr-text" contentEditable suppressContentEditableWarning
            onBlur={(e) => setText(e.currentTarget.innerText)}
            dangerouslySetInnerHTML={{ __html: text.split('\n\n').map((p) => `<p>${p.replace(/\n/g, '<br>') || '<br>'}</p>`).join('') }} />
        </div>
      </div>
      <Keyboard />
      <StatusBar />
    </div>
  );
}

const ENVELOPES = [
  { label: 'Floral', img: '5f484.png', w: 73, iw: 111.58, ih: 99.18, it: 0.41 },
  { label: 'Leaf', img: '5de45.png', w: 75, iw: 120.2, ih: 100.8, it: -0.29 },
  { label: 'Heart', img: '54964.png', w: 76, iw: 100, ih: 100, it: 0 },
];

/* Figma 1:1304 — Finish writing → share sheet */
export function Share({ nav, text }: { nav: Nav; text: string }) {
  const d = useDemo();
  const save = () => { d.setSavedDraft(true); d.toast('Draft saved to Wisdom › My Dear'); d.note(['Saved as a draft · nothing is sent until she shares']); nav('wisdom'); };
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 2200); return () => clearTimeout(t); }, []);
  useAdvance(() => (ready ? save() : setReady(true)));
  const [env, setEnv] = useState(0);
  const [link, setLink] = useState(false);
  const paras = text.split('\n\n').filter((p) => p.trim() && p.trim() !== '​');
  return (
    <div className="screen">
      <div className="wr-wrap">
        <div className="wr-head">
          <img src={asset('7e572.svg')} width={24} height={24} alt="" />
          <p className="sans wr-head-label">My Dear</p>
          <div className="wr-done"><img src={asset('be133.svg')} width={24} height={24} alt="" /></div>
        </div>
        <div className="wr-body" style={{ height: 'auto' }}>
          <div style={{ height: 40, display: 'flex', alignItems: 'center' }}><p className="serif" style={{ fontSize: 20, lineHeight: 1, color: 'var(--color-label)' }}>Things I want you to know</p></div>
          <img src={asset('0c114.svg')} style={{ width: '100%', height: 1 }} alt="" />
          <div className="sans wr-text">{text.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}</div>
        </div>
      </div>
      <Keyboard />
      <StatusBar />
      <div className="sh-dim">
        {!ready && (
          <div className="sh-making">
            <div className="sh-making-icon"><CloverAvatar size={44} /></div>
            <p className="serif sh-making-title">Creating your letter<span className="sh-dots"><i>.</i><i>.</i><i>.</i></span></p>
            <p className="sans sh-making-sub">Turning your words into a letter for Grace</p>
          </div>
        )}
        {ready && <div className="sh-letter sh-in">
          <div className="sh-letter-meta sans"><span>A Letter from Mom</span><span>Tue, Mar 03 2026</span></div>
          <p className="serif sh-letter-title">Things I want you to know</p>
          <div className="sans sh-letter-body">{paras.map((p, i) => <p key={i}>{p}</p>)}</div>
          <img className="sh-letter-grass" src={asset('dd001.png')} alt="" />
        </div>}
      </div>
      {ready && <div className="sh-sheet sh-up">
        <div className="sh-sheet-head">
          <div className="sans sh-send"><span>Send to Grace</span><button className="sh-edit" onClick={() => nav('writing')}>Edit</button></div>
          <button onClick={() => nav('writing')} aria-label="Close"><img src={asset('bfaa5.svg')} width={16} height={16} alt="" /></button>
        </div>
        <div className="sh-sheet-body">
          <div className="sh-env-block">
            <p className="sans sh-small">Choose an envelope</p>
            <div className="sh-envs">
              {ENVELOPES.map((e, i) => (
                <button key={e.label} className={`sh-env ${env === i ? 'on' : ''}`} onClick={() => setEnv(i)}>
                  <div style={{ position: 'relative', width: e.w, height: 40, overflow: 'hidden' }}>
                    <img src={asset(e.img)} alt="" style={{ position: 'absolute', left: 0, top: `${e.it}%`, width: `${e.iw}%`, height: `${e.ih}%`, maxWidth: 'none' }} />
                  </div>
                  <span className="sans">{e.label}</span>
                </button>
              ))}
              <img src={asset('18a38.svg')} width={24} height={24} alt="" />
            </div>
          </div>
          <p className="sans sh-note">{link ? 'Link copied! clover.app/l/grace-7f3k — Grace can open it on any device.' : 'A personal link will be generated for Grace to open on any device.'}</p>
          <div className="sh-actions">
            <button className="sh-btn primary sans" onClick={() => setLink(true)}>{link ? 'Link generated ✓' : 'Generate the link'}</button>
            <button className="sh-btn sans" style={{ width: '100%' }} onClick={save}>Save draft</button>
          </div>
        </div>
        <div className="sh-home"><div /></div>
      </div>}
    </div>
  );
}
