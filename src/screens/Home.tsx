import { StatusBar, TabBar, ChatInput, Crop, asset } from '../components';
import type { Nav } from '../components/nav';
import './home.css';
import { useAdvance } from '../demo/store';

/* Figma 1:1769 — Agent home */
export default function Home({ nav }: { nav: Nav }) {
  useAdvance(() => nav('chat'));
  return (
    <div className="screen home">
      <div className="home-hero" />
      <h1 className="serif home-title">Hi, Sophia!<br /><br />How’s your day?</h1>
      <button className="home-avatar sans" aria-label="Profile">S</button>
      <Crop src="9a1ca.png" x={0} y={566} w={390} h={192} il={-28.85} iw={157.71} />
      <div className="home-tip">
        <div className="home-tip-card serif">Feeling extra irritable?<br />Before reacting, pause and drink<br />a full glass of water.</div>
        <img className="home-tip-tail" src={asset('11195.svg')} width={24} height={12} alt="" />
      </div>
      <Crop src="13740.png" x={82} y={377} w={226} h={252} it={-0.11} ih={100.22} blend className="home-flowers" />
      <div className="home-input"><ChatInput readOnly onFocus={() => nav('chat')} /></div>
      <TabBar active="agent" nav={nav} />
      <StatusBar classic />
    </div>
  );
}
