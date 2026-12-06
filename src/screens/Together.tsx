import { useState } from 'react';
import { StatusBar, TabBar, PageHeader, PageWash, SearchField, CloverAvatar, asset } from '../components';
import type { Nav } from '../components/nav';
import { useAdvance, useDemo } from '../demo/store';
import './together.css';

const BODY = 'Night 12 of barely sleeping. I told the AI felt like a ghost - just floating through meetings. But tonight I tried that body scan and slept 4 hours straight. Small win.';
export type Story = { title: string; tag: string; color: string; body?: string; by?: string; when?: string; match?: string; img?: string; topic?: string };
const STORIES: Story[] = [
  { title: '3am WAKE UPS AND ON HRT', tag: 'Sleep & Insomnia', color: '#b4e1ca', img: 'st-banner-wake.jpg', topic: 'Sleep' },
  { title: 'Whole Body Pain', tag: 'Aches & Pains', color: '#aaccee', img: 'st-banner-pain.jpg', topic: 'Joint Pain' },
  { title: 'Never Realized How Easy I Had It', tag: 'Rant & Rage', color: '#f5c2c2', img: 'st-banner-fog.jpg', topic: 'Mood' },
  { title: 'Never Realized How Easy I Had It', tag: 'Rant & Rage', color: '#f5c2c2', img: 'st-banner-tired.jpg', topic: 'Mood' },
];
const TOPICS = [['Hot Flashes', 'flame'], ['Sleep', 'moon'], ['Mood', 'smile'], ['Hormones', 'molecule'], ['Night Sweats', 'droplets'], ['Brain Fog', 'cloudfog'], ['Joint Pain', 'activity'], ['Nutrition', 'leaf']];

export function Segments({ value, onChange, labels = ['Stories', 'Weekly Talk'] }: { value: 0 | 1; onChange: (v: 0 | 1) => void; labels?: [string, string] }) {
  return (
    <div className="seg serif">
      <button className={value === 0 ? 'on' : ''} onClick={() => onChange(0)}>{labels[0]}</button>
      <button className={value === 1 ? 'on' : ''} onClick={() => onChange(1)}>{labels[1]}</button>
    </div>
  );
}

export function Dot() { return <img src={asset('c84d8.svg')} width={2} height={2} alt="" />; }

export function StoryItem({ s, me: meProp, onMe }: { s: Story; me?: boolean; onMe?: () => void }) {
  const [meState, setMeState] = useState(false);
  const me = meProp ?? meState;
  const setMe = (v: boolean) => { if (onMe) onMe(); else setMeState(v); };
  const [hug, setHug] = useState(false);
  return (
    <div className="story">
      <div className="story-by sans"><img src={asset('d4c13.svg')} width={16} height={16} alt="" /><span>{s.by ?? 'spring12'}</span><Dot /><span>{s.when ?? '4m'}</span></div>
      {s.match && <p className="sans story-match">{s.match}</p>}
      {s.img && <img className="story-img" src={asset(s.img)} alt="" />}
      <div className="story-main">
        <p className="sans story-title">{s.title}</p>
        <span className="sans story-tag" style={{ background: s.color }}>{s.tag}</span>
        <p className="sans story-body">{s.body ?? BODY}</p>
        <div className="story-react sans">
          <button className={me ? 'on' : ''} onClick={() => setMe(!me)}><img src={asset('2adea.svg')} width={12} height={12} alt="" />{129 + (me ? 1 : 0)} Me too</button>
          <Dot />
          <button className={hug ? 'on' : ''} onClick={() => setHug(!hug)}><img src={asset('e89c0.svg')} width={12} height={12} alt="" />{129 + (hug ? 1 : 0)} Hug</button>
          <Dot />
          <button><img src={asset('a6e85.svg')} width={12} height={12} alt="" />129 Comments</button>
        </div>
      </div>
    </div>
  );
}

/* Figma 84:526 — Explore / Stories picked for you */
export default function Together({ nav }: { nav: Nav }) {
  const d = useDemo();
  const [topic, setTopic] = useState<string | null>(null);
  const list = STORIES.filter((s) => (!topic || s.topic === topic));
  const ask = () => { d.note(['She taps + → “Ask a question”', 'CLOVER drafts it from her own words (T62)']); nav('ask'); };
  useAdvance(ask);
  return (
    <div className="screen" style={{ background: 'var(--color-hero)' }}>
      <div className="td-wrap scroll">
        <div className="td-head">
          <button onClick={() => nav('forYou')} aria-label="Back"><img src={asset('7e572.svg')} width={24} height={24} alt="" /></button>
          <div className="td-head-text"><p className="sans td-week">EXPLORE</p><h1 className="serif td-h1">Stories picked for you</h1></div>
        </div>
        <div className="td-sheet st-sheet">
          <div className="st-chips">
            {TOPICS.map(([t, ic]) => (
              <button key={t} className={`st-chip sans ${topic === t ? 'on' : ''}`} onClick={() => setTopic(topic === t ? null : t)}>
                <img src={asset(`topic-${ic}.png`)} width={12} height={12} alt="" />{t}
              </button>
            ))}
          </div>
          <div className="tg-list">
            {list.map((s, i) => (
              <div key={i} className="tg-item">
                {i > 0 && <img src={asset('0c114.svg')} style={{ width: '100%', height: 1 }} alt="" />}
                <StoryItem s={s} />
              </div>
            ))}
            {!list.length && <p className="sans fy-meta">No stories on this yet. Tap + to ask the circle.</p>}
          </div>
        </div>
      </div>
      <button className="host-bubble fab" onClick={ask} aria-label="Share or ask">
        <svg width="18" height="18" viewBox="0 0 24 24" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
      </button>
      <StatusBar />
      <TabBar active="together" nav={nav} white />
    </div>
  );
}

export function TalkCard({ week, title, desc, onClick }: { week?: string; title: string; desc: string; onClick?: () => void }) {
  return (
    <button className="talk-card" onClick={onClick}>
      <div className="talk-card-head" style={week ? { background: 'var(--color-hero)', gap: 8 } : undefined}>
        {week && <div className="talk-week sans"><img src={asset('6c2e3.svg')} width={12} height={12} alt="" />{week}</div>}
        <p className="talk-title">{title}</p>
      </div>
      <div className="talk-card-body">
        <p className="sans talk-desc">{desc}</p>
        <div className="talk-meta sans"><img src={asset('a6e85.svg')} width={12} height={12} alt="" /><span>675 sharing</span></div>
      </div>
    </button>
  );
}
function SectionHead({ label }: { label: string }) {
  return (
    <div className="talk-sec-head sans"><span>{label}</span><span className="talk-all">View all<img src={asset('91779.svg')} width={12} height={12} alt="" /></span></div>
  );
}

/* Figma 1:1962 — Together / Weekly Talk */
export function WeeklyTalk({ nav }: { nav: Nav }) {
  const [q, setQ] = useState('');
  return (
    <div className="screen">
      <PageWash />
      <div className="tg-wrap scroll">
        <div className="tg-top">
          <PageHeader title="Together" />
          <Segments value={1} onChange={(v) => v === 0 && nav('stories')} />
        </div>
        <div className="tg-content">
          <SearchField placeholder="Search talks" value={q} onChange={setQ} />
          <div className="talk-sec">
            <SectionHead label="Weekly Talk" />
            <TalkCard week="January Week 2" title="Words I Wish I Had" onClick={() => nav('talkDetail')}
              desc="How do you explain what you're going through to the people who matter most? Let's explore together." />
          </div>
          <div className="talk-sec">
            <SectionHead label="Open Talk" />
            <TalkCard title="The Body I’m Getting to Know Again" desc="Your body is changing in ways you didn’t expect. What has surprised you the most?" />
            <TalkCard title="The Conversations We Avoid" desc="Is menopause something you talk about with family or friends? What makes it easy or difficult?" />
            <TalkCard title="The Conversations We Avoid" desc="Is menopause something you talk about with family or friends? What makes it easy or difficult?" />
          </div>
        </div>
      </div>
      <StatusBar />
      <TabBar active="together" nav={nav} white />
    </div>
  );
}

const POLL = [
  { t: 'Say “I’m fine” and change the subject.', p: 42, w: 152 },
  { t: 'Want to explain but don’t know how.', p: 28, w: 82 },
  { t: 'Try to be honest about it.', p: 19, w: 40 },
  { t: 'Make a joke to deflect.', p: 11, w: 23 },
];
type Resp = { who: string; say: string };

function Response({ r }: { r: Resp }) {
  const [me, setMe] = useState(false);
  const [hug, setHug] = useState(false);
  return (
    <div className="td-resp">
      <p className="sans td-resp-text">When <span className="o">{r.who}</span> asks if I’m okay, I wish I could say <span className="o">{r.say}</span></p>
      <div className="story-react sans">
        <button className={me ? 'on' : ''} onClick={() => setMe(!me)}><img src={asset('2adea.svg')} width={12} height={12} alt="" />{129 + (me ? 1 : 0)} Me too</button>
        <Dot />
        <button className={hug ? 'on' : ''} onClick={() => setHug(!hug)}><img src={asset('e89c0.svg')} width={12} height={12} alt="" />{129 + (hug ? 1 : 0)} Hug</button>
      </div>
    </div>
  );
}

/* Figma 1:2068 — Weekly talk detail: poll + fill in the blank */
export function TalkDetail({ nav }: { nav: Nav }) {
  const [vote, setVote] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const base: Resp = { who: 'my daughter', say: '“my body is changing and sometimes it makes me cry, but it’s not your fault.”' };
  const [resps, setResps] = useState<Resp[]>([base, base]);
  const submit = () => {
    if (!draft.trim()) return;
    const m = draft.match(/^\s*(?:when\s+)?(.+?)\s*(?:,|\/|\|)\s*(.+)$/i);
    setResps([{ who: m ? m[1] : 'my partner', say: `“${m ? m[2] : draft}”` }, ...resps]);
    setDraft('');
  };
  return (
    <div className="screen" style={{ background: 'var(--color-hero)' }}>
      <div className="td-wrap scroll">
        <div className="td-head">
          <button onClick={() => nav('forYou')} aria-label="Back"><img src={asset('7e572.svg')} width={24} height={24} alt="" /></button>
          <div className="td-head-text"><p className="sans td-week">THIS WEEK</p><h1 className="serif td-h1">Words I Wish I Had</h1></div>
        </div>
        <div className="td-sheet">
          <div className="td-sec">
            <div className="td-sec-head sans"><span className="td-sec-title"><img src={asset('3585b.svg')} width={20} height={20} alt="" />Quick Poll</span><span>{283 + (vote !== null ? 1 : 0)} voted</span></div>
            <div className="td-card">
              <div className="td-q"><CloverAvatar size={20} /><p className="sans">When someone asks “are you okay?”, you usually <span className="o">____</span></p></div>
              <div className="td-opts">
                {POLL.map((o, i) => (
                  <button key={o.t} className={`td-opt sans ${vote === i ? 'on' : ''}`} onClick={() => setVote(i)}>
                    <div className="td-bar" style={{ width: o.w }} />
                    <span className="td-opt-t">{o.t}</span><span className="o">{o.p}%</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="td-sec">
            <div className="td-sec-head sans"><span className="td-sec-title"><img src={asset('9d915.svg')} width={20} height={20} alt="" />Fill in the blank</span><span>{92 + resps.length} responses</span></div>
            <div className="td-card" style={{ width: 358 }}>
              <div className="td-q"><CloverAvatar size={20} /><p className="sans">When <span className="o">____ </span>asks if I’m okay, I wish I could say <span className="o">____</span></p></div>
              <form className="td-input" onSubmit={(e) => { e.preventDefault(); submit(); }}>
                <input className="sans" placeholder="Tap to write yours..." value={draft} onChange={(e) => setDraft(e.target.value)} />
                <button type="submit" className="td-send"><img src={asset('75570.svg')} width={18} height={18} alt="" /></button>
              </form>
              {resps.map((r, i) => <Response key={resps.length - i} r={r} />)}
            </div>
          </div>
        </div>
      </div>
      <StatusBar />
      <TabBar active="together" nav={nav} white />
    </div>
  );
}
