import { CloverAvatar, asset } from '../components';
import type { Nav } from '../components/nav';
import { useAdvance, useNoteOnce } from './store';

/* Real iPhone lock screen (Suzy's screenshot, iOS 26). Its own notification glass (rim and all) was lifted from
   the AirDrop card, re-composited over the tree under the clock (lock-card.png), and CLOVER's text sits on it. */
const COPY = {
  checkin: { to: 'chat' as const, text: 'Good morning, Sophia 🌿 How’s your mood today? Did you sleep okay?' },
  recap: { to: 'recapIntro' as const, text: 'Your monthly recap is ready 🌿 See how this month went for you.' },
};
export default function Lock({ nav, kind = 'checkin' }: { nav: Nav; kind?: 'checkin' | 'recap' }) {
  useNoteOnce(kind === 'recap' ? ['Month end: CLOVER lets her know her recap is ready'] : ['Proactive check-in at the time Sophia picked', 'Push is only used for proactive check-ins', 'Asks one or two direct questions from what she tracks: mood, sleep, hot flashes, period']);
  const open = () => nav(COPY[kind].to);
  useAdvance(open);
  return (
    <div className="screen lock">
      <img className="lock-shot" src={asset('lock-screen.jpg')} alt="" />
      <button className="lock-notif" onClick={open}>
        <img className="lock-card" src={asset('lock-card.png')} alt="" />
        <div className="lock-app"><CloverAvatar size={40} /></div>
        <div className="lock-notif-text">
          <div className="lock-notif-top"><b>Clover</b><span>now</span></div>
          <p>{COPY[kind].text}</p>
        </div>
      </button>
    </div>
  );
}
