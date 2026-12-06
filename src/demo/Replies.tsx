import { StatusBar, TabBar, CloverAvatar, PillButton, asset } from '../components';
import type { Nav } from '../components/nav';
import { useAdvance, useDemo, useNoteOnce } from './store';
import { Avatar } from './ForYou';
import '../screens/together.css';

/* Rewritten + anonymized from the Reddit sheet (reply on "How do I show love to my family…"), plus the T68 safety case. */
const REPLIES = [
  { by: 'marigold.k', sub: 'Late peri · two teens', color: '#f0966e', text: 'My husband and I watched a menopause documentary together, so he could help our girls understand. And I started taking “me time” with no guilt. It got better. Not overnight, but it did.', stats: 'Helpful 7 · Me too 3 · Reply' },
  { by: 'northshore', sub: 'Postmeno · 3 years', color: '#6e96d2', text: 'Honestly I stopped my HRT cold turkey and the mood swings got better for me.', flag: 'Clover: changes to medication are worth discussing with your own doctor.', stats: 'Helpful 2 · Me too 1 · Reply' },
];

/* Figma 55:561 — Question replies. She opens this herself; replies are never pushed. */
export default function Replies({ nav, onWrite }: { nav: Nav; onWrite: () => void }) {
  const d = useDemo();
  useNoteOnce(['Echo: 2 replies to her own question (T64)', 'Reply about stopping HRT → CLOVER adds a medication note, keeps the story (T68)', 'Summary saved to her Monthly Recap']);
  useAdvance(() => { d.note(['Together → Wisdom: write to her daughter']); onWrite(); });
  return (
    <div className="screen" style={{ background: 'var(--color-hero)' }}>
      <div className="td-wrap scroll">
        <div className="td-head">
          <button onClick={() => nav('forYou')} aria-label="Back"><img src={asset('7e572.svg')} width={24} height={24} alt="" /></button>
          <div className="td-head-text"><p className="sans td-week">YOUR QUESTION · 2 REPLIES</p><h1 className="serif td-h1" style={{ whiteSpace: 'normal' }}>How do you get through the mornings after?</h1></div>
        </div>
        <div className="td-sheet" style={{ gap: 20 }}>
          <div className="fy-banner">
            <div className="fy-banner-label sans"><CloverAvatar size={20} />Clover’s summary</div>
            <p className="sans fy-banner-text">Both say mornings got easier once their family understood what was going on. One also takes guilt-free time for herself.</p>
            <button className="sans fy-label-o sm" onClick={() => nav('recapOthers')}>✓ Saved to your Monthly Recap</button>
          </div>
          {REPLIES.map((r) => (
            <div key={r.by} className="fy-card">
              <div className="fy-reply-head"><Avatar letter={r.by[0].toUpperCase()} color={r.color} size={32} />
                <div><p className="sans fy-name sm">{r.by}</p><p className="sans fy-meta">{r.sub}</p></div></div>
              <p className="sans fy-reply">{r.text}</p>
              <span className="sans fy-chip" style={{ alignSelf: 'flex-start' }}>Lived experience</span>
              {r.flag && <p className="sans fy-label-o sm" style={{ fontWeight: 500 }}>{r.flag}</p>}
              <p className="sans fy-meta">{r.stats}</p>
            </div>
          ))}
          <PillButton icon="30efc.svg" onClick={onWrite} style={{ alignSelf: 'flex-start' }}>Write to my daughter</PillButton>
        </div>
      </div>
      <StatusBar />
      <TabBar active="together" nav={nav} white />
    </div>
  );
}
