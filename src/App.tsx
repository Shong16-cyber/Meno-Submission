import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ScreenId } from './components/nav';
import { TabSlot, RecapHeader } from './components';
import Home from './screens/Home';
import Chat, { History, type Msg } from './screens/Chat';
import { RecapIntro, RecapBody, RecapNeeds, RecapOthers } from './screens/Recap';
import Wisdom, { MyDear, Writing, Share, LETTERS } from './screens/Wisdom';
import Together, { WeeklyTalk, TalkDetail } from './screens/Together';
import Resources, { Article } from './screens/Resources';
import Lock from './demo/Lock';
import ForYou from './demo/ForYou';
import Ask from './demo/Ask';
import Replies from './demo/Replies';
import Panel, { type NoteLine } from './demo/Panel';
import { DemoCtx, type Demo } from './demo/store';
import { SCENARIOS, type ScenarioId, type GuideCard } from './demo/scenarios';

const ORDER: ScreenId[] = ['lock', 'home', 'chat', 'history', 'lockRecap', 'recapIntro', 'recapBody', 'recapNeeds', 'recapOthers', 'wisdom', 'myDear', 'writing', 'share', 'forYou', 'stories', 'ask', 'replies', 'talkDetail', 'meet', 'resources', 'article'];

const params = new URLSearchParams(location.search);
const bare = params.has('bare');
const initialScenario = (params.get('scenario') as ScenarioId) || SCENARIOS[0].id;
const initial = (params.get('screen') as ScreenId) || (location.hash.slice(1) as ScreenId) || (SCENARIOS.find((s) => s.id === initialScenario)?.entry ?? 'lock');

const DWELL: Partial<Record<ScreenId, number>> = { recapIntro: 1, recapBody: 1, recapNeeds: 2, recapOthers: 2, share: 1, replies: 2, stories: 1, ask: 1, lockRecap: 0 };

export default function App() {
  const [screen, setScreen] = useState<ScreenId>(ORDER.includes(initial) ? initial : 'lock');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [template, setTemplate] = useState(0);
  const [letter, setLetter] = useState(LETTERS[0]);
  const [scale, setScale] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);

  // Demo state
  const [scenario, setScenario] = useState<ScenarioId>(SCENARIOS.some((s) => s.id === initialScenario) ? initialScenario : SCENARIOS[0].id);
  const [later, setLater] = useState(false);
  const [posted, setPosted] = useState(false);
  const [savedDraft, setSavedDraft] = useState(false);
  const [notes, setNotes] = useState<NoteLine[]>([]);
  const [batch, setBatch] = useState(0);
  const [memory, setMemory] = useState<string[]>([]);
  const [toast, setToastText] = useState<{ t: string; k: number } | null>(null);
  const [auto, setAuto] = useState(false);
  const endIn = useRef(-1);
  const hold = useRef(0);
  const scenarioRef = useRef(scenario); scenarioRef.current = scenario;
  const startRef = useRef<(s: ScenarioId, keepAuto?: boolean) => void>(() => {});
  const [epoch, setEpoch] = useState(0);
  const advance = useRef<(() => void) | null>(null);
  const batchRef = useRef(0);

  /* Monthly Recap is a full-screen sheet: it slides up over the current page (tab bar included) and slides back down on close. */
  const isSheet = (s: ScreenId) => s.startsWith('recap');
  const RECAP: ScreenId[] = ['recapIntro', 'recapBody', 'recapNeeds', 'recapOthers'];
  const screenRef = useRef(screen); screenRef.current = screen;
  const keyRef = useRef('');
  const [layer, setLayer] = useState<{ screen: ScreenId; key: string; mode: 'under' | 'over' | 'fwd' | 'back' } | null>(null);
  const layerTimer = useRef(0);
  const returnTo = useRef<ScreenId>('home');
  const nav = useCallback((to: ScreenId) => {
    const cur = screenRef.current;
    if (isSheet(to) && !isSheet(cur) && cur !== 'lockRecap') returnTo.current = cur;
    if (cur !== to && isSheet(to) !== isSheet(cur)) {
      clearTimeout(layerTimer.current);
      setLayer({ screen: cur, key: keyRef.current, mode: isSheet(to) ? 'under' : 'over' });
      layerTimer.current = window.setTimeout(() => setLayer(null), isSheet(to) ? 560 : 440);
    } else if (cur !== to && isSheet(to) && isSheet(cur)) {
      /* page to page inside the recap: slide sideways like a story */
      clearTimeout(layerTimer.current);
      setLayer({ screen: cur, key: keyRef.current, mode: RECAP.indexOf(to) > RECAP.indexOf(cur) ? 'fwd' : 'back' });
      layerTimer.current = window.setTimeout(() => setLayer(null), 520);
    }
    setScreen(to); history.replaceState(null, '', `#${to}`);
  }, []);
  const pick = (i: number) => { setTemplate(i); setLetter(i >= 0 ? LETTERS[i] : 'Dear Grace,\n\n'); };

  const note = useCallback((lines?: string[]) => {
    if (!lines?.length) return;
    const b = ++batchRef.current;
    setBatch(b);
    setNotes((n) => [...n, ...lines.map((text) => ({ text, batch: b }))]);
  }, []);
  const remember = useCallback((items?: string[]) => { if (items?.length) setMemory((m) => [...m, ...items.filter((x) => !m.includes(x))]); }, []);
  const showToast = useCallback((t: string) => setToastText({ t, k: Date.now() }), []);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToastText(null), 2600); return () => clearTimeout(id); }, [toast]);

  const start = (s: ScenarioId, keepAuto = false) => {
    endIn.current = -1;
    setScenario(s); setLater(false); setPosted(false); setSavedDraft(false);
    setNotes([]); setMemory([]); setMsgs([]); setToastText(null); if (!keepAuto) setAuto(false);
    batchRef.current = 0; setBatch(0); setEpoch((e) => e + 1);
    nav(SCENARIOS.find((x) => x.id === s)!.entry);
  };
  startRef.current = start;
  const goLater = () => { setLater(true); setMsgs([]); note(['— 2 weeks later —']); nav('home'); };
  const openCard = (c: GuideCard) => {
    if (c.template !== undefined) pick(c.template);
    note([`She chose: ${c.feature}`]);
    /* autoplay: a non-recap feature is shown briefly, then the next scenario starts */
    if (scenarioRef.current !== 'A' && !c.to.startsWith('recap')) endIn.current = 3;
    /* the recap arrives as a month-end notification on the lock screen, then opens */
    if (c.to === 'recapIntro') { returnTo.current = screenRef.current; nav('lockRecap'); } else nav(c.to);
  };

  const demo: Demo = { scenario, later, posted, savedDraft, memory, note, remember, toast: showToast, setPosted, setSavedDraft, goLater, openCard, advance, closeSheet: () => nav(returnTo.current) };

  useLayoutEffect(() => {
    if (bare) return;
    const fit = () => {
      const el = stage.current; if (!el) return;
      setScale(Math.min(1, (el.clientHeight - 48) / 844, (el.clientWidth - 32 - (innerWidth > 900 ? 380 : 0)) / 390));
    };
    fit();
    const ro = new ResizeObserver(fit); if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const onHash = () => { const id = location.hash.slice(1) as ScreenId; if (ORDER.includes(id)) setScreen(id); };
    addEventListener('hashchange', onHash); return () => removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,[contenteditable],select')) return;
      const i = ORDER.indexOf(screen);
      if (e.key === ' ') { e.preventDefault(); advance.current?.(); }
      else if (e.key === 'p' || e.key === 'P') setAuto((a) => !a);
      else if (e.key === 'r' || e.key === 'R') start(scenario);
      else if (e.key === 'ArrowRight') nav(ORDER[(i + 1) % ORDER.length]);
      else if (e.key === 'ArrowLeft') nav(ORDER[(i - 1 + ORDER.length) % ORDER.length]);
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  });
  useEffect(() => { document.documentElement.dataset.auto = auto ? '1' : '0'; }, [auto]);
  /* Autoplay walks each scenario to its end, then starts the next one (stops after the last) */
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => {
      /* while a feature screen is on show, scroll it gently so the whole page is seen */
      if (endIn.current > 0) { endIn.current -= 1; document.querySelector('.device .screen-enter:last-of-type .scroll')?.scrollBy({ top: 320, behavior: 'smooth' }); return; }
      if (hold.current > 0) { hold.current -= 1; document.querySelector('.device .screen-enter:last-of-type .scroll')?.scrollBy({ top: 240, behavior: 'smooth' }); return; }
      if (endIn.current === 0 || !advance.current) {
        endIn.current = -1;
        const i = SCENARIOS.findIndex((x) => x.id === scenarioRef.current);
        if (i < SCENARIOS.length - 1) startRef.current(SCENARIOS[i + 1].id, true); else setAuto(false);
        return;
      }
      advance.current();
      /* give longer pages a little more time before moving on */
      window.setTimeout(() => { hold.current = DWELL[screenRef.current] ?? 0; }, 50);
    }, 2600);
    return () => clearInterval(id);
  }, [auto]);

  const render = (screen: ScreenId) => {
    switch (screen) {
      case 'lock': return <Lock nav={nav} />;
      case 'lockRecap': return <Lock nav={nav} kind="recap" />;
      case 'home': return <Home nav={nav} />;
      case 'chat': return <Chat nav={nav} msgs={msgs} setMsgs={setMsgs} />;
      case 'history': return <History nav={nav} />;
      case 'recapIntro': return <RecapIntro nav={nav} />;
      case 'recapBody': return <RecapBody nav={nav} />;
      case 'recapNeeds': return <RecapNeeds nav={nav} />;
      case 'recapOthers': return <RecapOthers nav={nav} onWrite={() => { pick(2); nav('writing'); }} />;
      case 'wisdom': return <Wisdom nav={nav} />;
      case 'myDear': return <MyDear nav={nav} onPick={pick} />;
      case 'writing': return <Writing nav={nav} template={template} text={letter} setText={setLetter} />;
      case 'share': return <Share nav={nav} text={letter} />;
      case 'forYou': return <ForYou nav={nav} />;
      case 'meet': return <ForYou nav={nav} initialTab={1} />;
      case 'stories': return <Together nav={nav} />;
      case 'ask': return <Ask nav={nav} />;
      case 'replies': return <Replies nav={nav} onWrite={() => { pick(2); nav('writing'); }} />;
      case 'together': return <Together nav={nav} />;
      case 'weeklyTalk': return <WeeklyTalk nav={nav} />;
      case 'talkDetail': return <TalkDetail nav={nav} />;
      case 'resources': return <Resources nav={nav} />;
      case 'article': return <Article nav={nav} />;
    }
  };
  const mainKey = `${epoch}-${later}-${screen}`;
  keyRef.current = mainKey;
  const sheetIn = layer?.mode === 'under' && isSheet(screen);
  const slide = layer?.mode === 'fwd' || layer?.mode === 'back' ? layer.mode : null;
  const closing = layer?.mode === 'over' && isSheet(layer.screen);
  const hdrScreen = isSheet(screen) ? screen : closing ? layer!.screen : null;
  const layers = [
    layer?.mode === 'under' && <div className="screen-enter sheet-under" key={layer.key}>{render(layer.screen)}</div>,
    slide && <div className={`screen-enter slide-out-${slide}`} key={layer!.key}>{render(layer!.screen)}</div>,
    <div className={`screen-enter${sheetIn ? ' sheet-up' : ''}${layer?.mode === 'over' ? ' no-fade' : ''}${slide ? ` slide-in-${slide}` : ''}`} key={mainKey}>{render(screen)}</div>,
    layer?.mode === 'over' && <div className="screen-enter sheet-down" key={layer.key}>{render(layer.screen)}</div>,
    /* one shared recap header, so the page dots glide instead of jumping */
    hdrScreen && <div className={`recap-hdr-layer${sheetIn ? ' hdr-up' : ''}${closing ? ' hdr-down' : ''}`} key="recap-hdr"><RecapHeader index={RECAP.indexOf(hdrScreen)} onClose={() => nav(returnTo.current)} /></div>,
  ];

  const phone = (
    <div className="device">
      <TabSlot.Provider value={slot}>
        {layers}
      </TabSlot.Provider>
      <div className="tab-slot" ref={setSlot} />
      <div className="island" aria-hidden />
      {toast && <div className="toast sans" key={toast.k}><span className="toast-check">✓</span>{toast.t.replace(/^Logged ✓/, 'Logged')}</div>}
    </div>
  );
  return (
    <DemoCtx.Provider value={demo}>
      {bare ? <div className="bare">{phone}</div> : (
        <div className="stage" ref={stage}>
          <div className="frame" style={{ transform: `scale(${scale})` }}>{phone}</div>
          <Panel scenario={scenario} onScenario={start} notes={notes} batch={batch} memory={memory}
            auto={auto} onAuto={() => setAuto((a) => !a)} onNext={() => advance.current?.()} onRestart={() => start(scenario)}
            canLater={scenario === 'A' && posted && !later} onLater={goLater}>
</Panel>
        </div>
      )}
    </DemoCtx.Provider>
  );
}
