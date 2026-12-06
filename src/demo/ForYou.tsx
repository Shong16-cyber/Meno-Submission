import { useState } from 'react';
import { StatusBar, TabBar, PageHeader, PageWash, SearchField, asset } from '../components';
import type { Nav } from '../components/nav';
import { Segments, Dot, TalkCard } from '../screens/Together';
import { useAdvance, useDemo, useNoteOnce } from './store';
import { QUESTION } from './Ask';
import '../screens/together.css';

export function Avatar({ letter, color, size = 36 }: { letter: string; color: string; size?: number }) {
  return <span className="fy-av" style={{ width: size, height: size, background: color, fontSize: size * 0.42 }}>{letter}</span>;
}
export function Head({ label, more, onMore }: { label: string; more?: string; onMore?: () => void }) {
  return (
    <div className="fy-head sans"><span>{label}</span>
      {more && <button className="ex-more sans" onClick={onMore}>{more}<img src={asset('91779.svg')} width={12} height={12} alt="" /></button>}
    </div>
  );
}

/* ---------- Explore (Figma 55:320 “New-Explore”) ---------- */
const PICKS = [
  { by: 'spring12', img: 'st-wake.jpg', title: '3am WAKE UPS AND ON HRT', tag: 'Sleep & Insomnia', color: '#b4e1ca',
    body: 'Night 12 of barely sleeping. I told the AI felt like a ghost - just floating through meetings. But tonight I tried that body scan and slept 4 hours straight.' },
  { by: 'willow52', img: 'st-fog.jpg', title: 'Brain fog almost cost me my job. What I did…', tag: 'Brain fog', color: '#aaccee',
    body: 'I started writing every task down the moment I got it, and told one coworker. Small win, but my manager noticed.' },
];
const MENTORS = [
  { name: 'Dr. Williams', photo: 'dr-williams.png', pill: 'Expert · OB-GYN', expert: true, lead: '', text: 'Menopause specialist · live Q&As.', match: 'is this peri?' },
  { name: 'rosa_m', color: '#e8734a', pill: 'Mentor · 5 yrs ahead', lead: 'Postmeno', text: ' · went back to work at 52.', match: 'brain fog at work.' },
  { name: 'dana.r', color: '#5fa7d9', pill: 'Mentor · 3 yrs ahead', lead: 'Postmeno', text: ' · sleeping again after two hard years.', match: '3am wake-ups.' },
  { name: 'grace.h', color: '#348d50', pill: 'Mentor · 4 yrs ahead', lead: 'Postmeno', text: ' · talked to her teens about it.', match: 'snapping at family.' },
];

function PickCard({ p, me, onMe }: { p: typeof PICKS[number]; me: boolean; onMe: () => void }) {
  const [hug, setHug] = useState(false);
  return (
    <div className="ex-pick">
      <div className="story-by sans"><img src={asset('d4c13.svg')} width={16} height={16} alt="" /><span>{p.by}</span><Dot /><span>4m</span></div>
      <img className="ex-pick-img" src={asset(p.img)} alt="" />
      <p className="sans ex-pick-title">{p.title}</p>
      <span className="sans story-tag" style={{ background: p.color }}>{p.tag}</span>
      <p className="sans ex-pick-body">{p.body}</p>
      <div className="story-react sans">
        <button className={me ? 'on' : ''} onClick={onMe}><img src={asset('2adea.svg')} width={12} height={12} alt="" />{129 + (me ? 1 : 0)} Me too</button>
        <Dot />
        <button className={hug ? 'on' : ''} onClick={() => setHug(!hug)}><img src={asset('e89c0.svg')} width={12} height={12} alt="" />{129 + (hug ? 1 : 0)} Hug</button>
      </div>
    </div>
  );
}

function Explore({ nav, me, setMe }: { nav: Nav; me: boolean; setMe: (b: boolean) => void }) {
  const d = useDemo();
  const [q, setQ] = useState('');
  const [me2, setMe2] = useState(false);
  return (
    <div className="ex-content">
      <SearchField ai filter={false} placeholder="Search or Ask Clover" value={q} onChange={setQ} />
      {d.posted && (
        <button className="fy-card" onClick={() => nav('replies')}>
          <div className="fy-row"><p className="sans fy-label-o">Your question · anonymous</p><span className="sans fy-meta">{d.later ? '3 replies' : 'just now'}</span></div>
          <p className="sans fy-q">{QUESTION}</p>
          <p className="sans fy-meta">{d.later ? 'Saved to your Monthly Recap · tap to read' : 'Sent first to 38 women with the same pattern'}</p>
        </button>
      )}
      <div className="fy-sec">
        <Head label="Stories picked for you" more="View more" onMore={() => nav('stories')} />
        <div className="ex-hscroll ex-picks">
          {PICKS.map((p, i) => <PickCard key={p.by} p={p} me={i === 0 ? me : me2} onMe={() => (i === 0 ? setMe(!me) : setMe2(!me2))} />)}
        </div>
      </div>
      <div className="fy-sec">
        <Head label="People you can learn from" more="See all" />
        <div className="ex-hscroll">
          {MENTORS.map((m) => (
            <div key={m.name} className="ex-mentor">
              <div className="ex-mentor-top">
                {m.photo ? <img src={asset(m.photo)} width={24} height={24} style={{ borderRadius: '50%' }} alt="" /> : <Avatar letter={m.name[0].toUpperCase()} color={m.color!} size={24} />}
                <p className="sans ex-mentor-name">{m.name}</p>
              </div>
              <span className={`sans ex-pill ${m.expert ? 'green' : 'peach'}`}>{m.pill}</span>
              <p className="sans ex-mentor-text">
                {m.lead ? <><b>{m.lead}</b>{m.text}</> : <b>{m.text}</b>}<br /><b>Matched on:</b> {m.match}
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="fy-sec">
        <Head label="Weekly talk" more="View all" onMore={() => nav('talkDetail')} />
        <TalkCard week="THIS WEEK" title="Words I Wish I Had" onClick={() => nav('talkDetail')}
          desc="How do you explain what you're going through to the people who matter most? Let's explore together." />
      </div>
    </div>
  );
}

/* ---------- Meet (Figma 90:394 “New-Meet”) ---------- */
const Clock = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#81776f" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
const Pin = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#81776f" strokeWidth="2" strokeLinejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
type Ev = { img: string; host: string; title: string; time: string; place: string };
type Day = { day: string; dow: string; evs: Ev[] };
const NEAR: Day[] = [
  { day: 'Dec 10', dow: 'Thursday', evs: [{ img: 'ev-mountaineers', host: 'The Mountaineers', title: 'Confident & Unstoppable: Navigating All Stages of Menopause on the Trail', time: '6:30 PM', place: 'Seattle Program Center' }] },
  { day: 'Dec 13', dow: 'Sunday', evs: [{ img: 'ev-mimosas', host: 'Lumina Vascular Health & Laser Clinic', title: 'Mimosas & Menopause', time: '10:00 AM', place: 'Admiral Theater · West Seattle' }] },
];
const ONLINE: Day[] = [
  { day: 'Dec 7', dow: 'Monday', evs: [{ img: 'ev-lunch', host: 'Virtual Perimenopause Lunch', title: 'The Virtual Perimenopause Lunch Series', time: '9:00 AM', place: 'Online · Meetup' }] },
  { day: 'Dec 17', dow: 'Thursday', evs: [{ img: 'ev-cafe', host: 'Menopause Café', title: 'Healthy Working Lives Scottish Borders – Online Menopause Cafe', time: '12:00 PM GMT', place: 'Online' }] },
  { day: 'Replay', dow: 'Watch anytime', evs: [
    { img: 'ev-notalone', host: 'Let’s Talk Menopause', title: 'You Are Not Alone: Navigating Menopause and Breast Cancer', time: 'Panel replay', place: 'Online' },
    { img: 'ev-isthis', host: 'Let’s Talk Menopause', title: 'Wait, Is This Menopause?', time: 'Q&A replay', place: 'Online' },
  ] },
];
function Days({ days }: { days: Day[] }) {
  return (
    <div className="mt-days">
      {days.map((dd, i) => (
        <div key={dd.day} className="mt-day">
          {i > 0 && <div className="mt-rule" />}
          <p className="sans mt-date">{dd.day} <span>/ {dd.dow}</span></p>
          {dd.evs.map((e) => (
            <button key={e.title} className="mt-ev">
              <img className="mt-ev-img" src={asset(e.img + '.jpg')} alt="" />
              <div className="mt-ev-text sans">
                <p className="mt-host"><img src={asset(e.img + '-host.png')} width={14} height={14} alt="" />{e.host}</p>
                <p className="mt-title">{e.title}</p>
                <p className="mt-meta"><Clock />{e.time}</p>
                <p className="mt-meta"><Pin />{e.place}</p>
              </div>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
function Meet() {
  const [q, setQ] = useState('');
  return (
    <div className="ex-content">
      <SearchField ai filter={false} placeholder="Search or Ask Clover" value={q} onChange={setQ} />
      <div className="fy-sec">
        <Head label="Your events" more="View calendar" />
        {[
          { img: 'ev-mentor.jpg', t: 'Mentor check-in · Late peri working moms', m: 'Due Thu, Dec 10 · 6 PM PT · Online · 4 participants', s: 'Ongoing', c: 'blue' },
          { img: 'ev-coffee.jpg', t: 'Coffee & candor', m: 'Sun, Dec 13 · 10 AM PT · Capitol Hill · 16 going', s: 'Planned', c: 'green' },
        ].map((e) => (
          <button key={e.t} className="mt-mine">
            <img src={asset(e.img)} width={64} height={64} alt="" />
            <div className="sans mt-mine-text"><p className="mt-mine-title">{e.t}</p><p className="mt-mine-meta">{e.m}</p><span className={`ex-pill ${e.c}`}>{e.s}</span></div>
          </button>
        ))}
      </div>
      <div className="fy-sec">
        <div className="fy-head sans"><span>Near you</span><span className="mt-loc"><img src={asset('pin.png')} width={13} height={13} alt="" />Seattle</span></div>
        <Days days={NEAR} />
      </div>
      <div className="fy-sec">
        <Head label="Discover online" more="See all" />
        <Days days={ONLINE} />
      </div>
    </div>
  );
}

/* Figma 100:563 “Host bubble”: 40px collapsed, expands to “Host a meetup?” on hover */
function HostBubble() {
  const d = useDemo();
  return (
    <button className="host-bubble sans" onClick={() => d.toast('Clover will help you plan it · food is on us')}>
      <span>Host a meetup?</span>
      <svg width="18" height="18" viewBox="0 0 24 24" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
    </button>
  );
}

/* Together · Explore / Meet */
export default function ForYou({ nav, initialTab = 0 }: { nav: Nav; initialTab?: 0 | 1 }) {
  const d = useDemo();
  const [tab, setTab] = useState<0 | 1>(initialTab);
  const [me, setMe] = useState(false);
  useNoteOnce(['Together · stories picked from what she said in chat: 3 AM wakes, snapping at her daughter', 'Stories are real posts from our Reddit sheet, rewritten + anonymized']);

  useAdvance(() => {
    if (tab === 1) return setTab(0);
    if (!me) { setMe(true); d.note(['She taps “Me too” on a story like hers']); return; }
    if (!d.posted) { d.note(['She opens “Stories picked for you”']); return nav('stories'); }
    if (d.scenario === 'A' && !d.later) return d.goLater();
    nav('replies');
  });

  return (
    <div className="screen">
      <PageWash />
      <div className="tg-wrap scroll">
        <div className="tg-top">
          <PageHeader title="Together" />
          <Segments value={tab} onChange={setTab} labels={['Explore', 'Meet']} />
        </div>
        {tab === 0 ? <Explore nav={nav} me={me} setMe={setMe} /> : <Meet />}
      </div>
      {tab === 1 && <HostBubble />}
      <StatusBar />
      <TabBar active="together" nav={nav} white />
    </div>
  );
}
