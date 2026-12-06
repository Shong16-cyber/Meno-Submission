import { useState } from 'react';
import { StatusBar, TabBar, CloverAvatar, asset } from '../components';
import type { Nav } from '../components/nav';
import { useAdvance, useDemo, useNoteOnce } from './store';
import '../screens/together.css';

export const QUESTION = 'Late peri here. I keep waking at 3 AM, and the next morning I snap at my teenage daughter. How do you get through the mornings after?';

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return <button className={`fy-toggle ${on ? 'on' : ''}`} onClick={onClick} aria-pressed={on}><span /></button>;
}

/* Figma 55:456 — Ask the circle. Draft is written from her chat; nothing posts until she taps. */
export default function Ask({ nav }: { nav: Nav }) {
  const d = useDemo();
  const [opts, setOpts] = useState([true, true, true]);
  useNoteOnce(['Draft written from her own words · names and places removed', 'Anonymous by default · nothing posts until she taps (T62)']);
  const post = () => {
    d.setPosted(true);
    d.toast('Posted anonymously · replies come back to your recap');
    d.note(['Posted to 38 matched members first', 'Replies will flow back to her Recap and chat']);
    nav('forYou');
  };
  useAdvance(post);
  const rows = ['Post anonymously', 'Hide my age and city', 'Add replies to my Monthly Recap'];
  return (
    <div className="screen" style={{ background: 'var(--color-hero)' }}>
      <div className="td-wrap scroll">
        <div className="td-head">
          <button onClick={() => nav('forYou')} aria-label="Back"><img src={asset('7e572.svg')} width={24} height={24} alt="" /></button>
          <div className="td-head-text"><p className="sans td-week">ASK THE CIRCLE</p><h1 className="serif td-h1">Ask women who’ve been there</h1></div>
        </div>
        <div className="td-sheet" style={{ gap: 20 }}>
          <div className="fy-agent">
            <CloverAvatar size={20} />
            <p className="sans fy-bubble">I turned what you told me into a question. Edit anything. Nothing is posted until you tap Post.</p>
          </div>
          <div className="fy-sec">
            <div className="fy-row"><p className="sans fy-label-o lg">Your question</p><span className="sans fy-more">Edit</span></div>
            <div className="fy-card">
              <p className="sans fy-q lg">{QUESTION}</p>
              <div className="fy-tags"><span className="sans fy-chip peach">Sleep</span><span className="sans fy-chip">Family</span><span className="sans fy-chip">Mood</span></div>
            </div>
          </div>
          <div className="fy-sec">
            <p className="sans fy-label-o lg">Who sees it first</p>
            <div className="fy-card">
              <p className="sans fy-desc">Sent first to 38 members who shared 3 AM wake-ups and teens at home. Then it opens to everyone in Together.</p>
              {rows.map((r, i) => (
                <div key={r} className="fy-row"><span className="sans fy-toggle-label">{r}</span>
                  <Toggle on={opts[i]} onClick={() => setOpts(opts.map((v, j) => (j === i ? !v : v)))} /></div>
              ))}
            </div>
          </div>
          <p className="sans fy-meta">Replies are lived experience, not medical advice. Clover flags anything about starting or stopping medication.</p>
          <button className="sans fy-fill lg" onClick={post}>Post to the circle</button>
        </div>
      </div>
      <StatusBar />
      <TabBar active="together" nav={nav} white />
    </div>
  );
}
