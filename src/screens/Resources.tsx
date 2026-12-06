import { useState } from 'react';
import { StatusBar, TabBar, PageHeader, SearchField, asset } from '../components';
import type { Nav } from '../components/nav';
import './resources.css';

function SecHead({ label }: { label: string }) {
  return <div className="talk-sec-head sans"><span>{label}</span><span className="talk-all">View all<img src={asset('91779.svg')} width={12} height={12} alt="" /></span></div>;
}

type Media = { img: string; title: string; tag: 'Medical' | 'Tips'; crop?: boolean; noArrow?: boolean };
const ARTICLES: Media[] = [
  { img: 'e5d0c.png', title: 'Hormone Replacement Therapy (HRT)', tag: 'Medical', crop: true },
  { img: '2c80b.png', title: 'When to Talk to a Doctor', tag: 'Medical' },
  { img: 'f9f0a.png', title: 'Menopause and Bone Health (Osteoporosis Risk)', tag: 'Medical', noArrow: true },
];
const VIDEOS: Media[] = [
  { img: '0469a.png', title: 'Bedtime Relaxation for Better Sleep', tag: 'Tips' },
  { img: '590c2.png', title: 'What Happens to Your Hormones During Menopause', tag: 'Medical' },
  { img: '04eee.png', title: 'Menopause and Bone Health (Osteoporosis Risk)', tag: 'Medical', noArrow: true },
];

function MediaCard({ m }: { m: Media }) {
  return (
    <button className="rs-card">
      <div className="rs-card-top">
        <div className="rs-thumb">
          <img src={asset(m.img)} alt="" style={m.crop ? { position: 'absolute', left: 0, top: '-8.43%', width: '100%', height: '117.71%' } : undefined} />
        </div>
        <p className="sans rs-card-title">{m.title}</p>
      </div>
      <div className="rs-card-foot">
        <span className="sans rs-tag" style={{ background: m.tag === 'Tips' ? '#fee1e2' : '#ddeddd' }}>{m.tag}</span>
        {!m.noArrow && <img src={asset('4d1f5.svg')} width={12} height={12} alt="" />}
      </div>
    </button>
  );
}

/* Figma 1:2173 — Resources home */
export default function Resources({ nav }: { nav: Nav }) {
  const [q, setQ] = useState('');
  const match = (t: string) => !q || t.toLowerCase().includes(q.toLowerCase());
  return (
    <div className="screen">
      <div className="rs-wrap scroll">
        <PageHeader title="Resources" />
        <div className="rs-content">
          <SearchField placeholder="Search resources" value={q} onChange={setQ} />
          <div className="rs-sec">
            <SecHead label="Family Talk Guide" />
            <div className="rs-guides">
              {match('What I Wish You Knew About Me at Your Age daughters') && (
                <button className="rs-guide" onClick={() => nav('article')}>
                  <div className="rs-guide-img" style={{ background: '#ffe1e1' }}><img src={asset('816cc.png')} style={{ left: 0, top: 0, width: 115, height: 95, mixBlendMode: 'darken' }} alt="" /></div>
                  <div className="rs-guide-text"><p className="sans rs-card-title" style={{ width: '100%' }}>What I Wish You Knew About Me at Your Age</p><div className="rs-guide-foot"><span className="sans">Conversation prompts for daughters</span><img src={asset('4d1f5.svg')} width={12} height={12} alt="" /></div></div>
                </button>
              )}
              {match('How to Talk Through Conflict with Your Family') && (
                <button className="rs-guide">
                  <div className="rs-guide-img" style={{ background: '#d0cfff' }}><img src={asset('de630.png')} style={{ left: 0, top: 7, width: 99, height: 103, mixBlendMode: 'multiply' }} alt="" /></div>
                  <div className="rs-guide-text"><p className="sans rs-card-title" style={{ width: '100%' }}>How to Talk Through Conflict with Your Family</p><div className="rs-guide-foot"><span className="sans">Step-by-step conversation guide</span><img src={asset('4d1f5.svg')} width={12} height={12} alt="" /></div></div>
                </button>
              )}
            </div>
          </div>
          <div className="rs-sec">
            <SecHead label="Articles" />
            <div className="rs-row">{ARTICLES.filter((m) => match(m.title)).map((m) => <MediaCard key={m.img} m={m} />)}</div>
          </div>
          <div className="rs-sec">
            <SecHead label="Videos" />
            <div className="rs-row">{VIDEOS.filter((m) => match(m.title)).map((m) => <MediaCard key={m.img} m={m} />)}</div>
          </div>
        </div>
      </div>
      <StatusBar />
      <TabBar active="resources" nav={nav} white icons={{ together: '0cf5b.svg' }} />
    </div>
  );
}

const STARTERS = [
  'I’ve been going through some body changes lately. Have you ever heard about menopause before?',
  'When you think about getting older, does anything about your body or health make you curious?',
  'Is there anything about growing up or becoming a woman that you wish people talked about more openly?',
  'If you ever have questions about your body or health, would you feel comfortable asking me?',
];

/* Figma 1:2310 — Family Talk Guide article */
export function Article({ nav }: { nav: Nav }) {
  const [used, setUsed] = useState<number[]>([]);
  return (
    <div className="screen" style={{ background: 'var(--color-hero)' }}>
      <div className="td-wrap scroll" style={{ position: 'absolute', left: 0, top: 62, width: 390, bottom: 86 }}>
        <div className="ar-head">
          <div style={{ paddingTop: 12 }}><button onClick={() => nav('resources')} aria-label="Back"><img src={asset('7e572.svg')} width={24} height={24} alt="" /></button></div>
          <div className="ar-head-text"><p className="sans ar-kicker">Family Talk Guide</p><h1 className="serif ar-h1">What I Wish You Knew About Me at Your Age</h1></div>
        </div>
        <div className="ar-sheet">
          <div className="ar-hero"><img src={asset('816cc.png')} alt="" /></div>
          <div className="ar-card">
            <div className="ar-label sans"><img src={asset('769ce.svg')} width={16} height={16} alt="" />Intro</div>
            <div className="sans ar-p"><p>Menopause is something many women experience, but it’s not often talked about between mothers and daughters.</p><p>This guide can help you share your experience and open a more honest conversation.</p></div>
          </div>
          <div className="ar-card">
            <div className="ar-label sans"><img src={asset('28de0.svg')} width={16} height={16} alt="" />Conversation Starters</div>
            <div className="ar-starters">
              {STARTERS.map((s, i) => (
                <div key={i} className="ar-starter-wrap">
                  {i > 0 && <img src={asset('08143.svg')} style={{ width: '100%', height: 1 }} alt="" />}
                  <button className={`ar-starter ${used.includes(i) ? 'used' : ''}`} onClick={() => setUsed(used.includes(i) ? used.filter((x) => x !== i) : [...used, i])}>
                    <span className="ar-num sans">{used.includes(i) ? '✓' : i + 1}</span><span className="sans">{s}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="ar-card" style={{ padding: 12, gap: 8 }}>
            <div className="ar-label sans"><img src={asset('bb8a2.svg')} width={16} height={16} alt="" />Reflections</div>
            <ul className="sans ar-list"><li>What do I wish my daughter understood about what I’m experiencing?</li><li>What would help her feel comfortable asking questions?</li></ul>
          </div>
        </div>
      </div>
      <StatusBar />
      <TabBar active="resources" nav={nav} white icons={{ together: '0cf5b.svg' }} />
    </div>
  );
}
