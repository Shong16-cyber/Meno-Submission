import { createContext, useContext, type ReactNode, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { tabTarget, type Nav, type TabId } from './nav';

const A = (n: string) => `${import.meta.env.BASE_URL}assets/${n}`;
export const asset = A;

/* Home + Chat frames use the classic iOS status bar; every other frame uses the iOS 26 one (wider insets, 62px tall). */
export function StatusBar({ style, classic }: { style?: CSSProperties; classic?: boolean }) {
  return (
    <div className={classic ? 'status-bar' : 'status-bar ios26'} style={style}>
      <span className="status-time">9:41</span>
      <img src={A('c3937.svg')} width={79.67} height={13} alt="" />
    </div>
  );
}

export function HomeIndicator({ style }: { style?: CSSProperties }) {
  return <div className="home-indicator" style={style}><div /></div>;
}

/* Tab icons: [inactive, active] per tab, exported from the Figma frames */
const TAB_ICONS: Record<TabId, [string, string]> = {
  summary: ['be40a.svg', 'summary-active.svg'],
  wisdom: ['35a1b.svg', '6a633.svg'],
  agent: ['0e25f.svg', '69d19.svg'],
  together: ['141d8.svg', '909b2.svg'],
  resources: ['0c1da.svg', '6a806.svg'],
};
export function setTabIcon(tab: TabId, inactive: string, active: string) { TAB_ICONS[tab] = [inactive, active]; }
const TAB_LABEL: Record<TabId, string> = { summary: 'Summary', wisdom: 'Wisdom', agent: 'Agent', together: 'Together', resources: 'Resources' };

/* The tab bar is portalled into a slot outside the animated screen, so it stays perfectly still when switching tabs. */
export const TabSlot = createContext<HTMLElement | null>(null);

export function TabBar({ active, nav, icons, white }: { active: TabId; nav: Nav; icons?: Partial<Record<TabId, string>>; white?: boolean }) {
  const slot = useContext(TabSlot);
  const bar = (
    <div className="tab-bar" style={white ? { background: 'var(--color-white)' } : undefined}>
      <div className="tab-row">
        {(Object.keys(TAB_LABEL) as TabId[]).map((t) => {
          const on = t === active;
          return (
            <button key={t} className={`tab ${on ? 'is-active' : ''}`} onClick={() => { if (!on) nav(tabTarget[t]); }}>
              <span className="tab-ic">
                <img className="ic-off" src={A(icons?.[t] ?? TAB_ICONS[t][on ? 1 : 0])} width={24} height={24} alt="" />
                {!on && <img className="ic-on" src={A(TAB_ICONS[t][1])} width={24} height={24} alt="" />}
              </span>
              <span className="serif tab-label">{TAB_LABEL[t]}</span>
            </button>
          );
        })}
      </div>
      <HomeIndicator style={{ position: 'relative' }} />
    </div>
  );
  return slot ? createPortal(bar, slot) : bar;
}

export function ChatInput({ value, onChange, onSubmit, onFocus, readOnly, placeholder = 'I’m always here to help.' }: {
  value?: string; onChange?: (v: string) => void; onSubmit?: () => void; onFocus?: () => void; readOnly?: boolean; placeholder?: string;
}) {
  return (
    <form className="chat-input" onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }}>
      <button type="button" className="chat-plus"><img src={A('f9ffc.svg')} width={24} height={24} alt="" /></button>
      <div className="chat-field">
        <input className="serif" value={value ?? ''} placeholder={placeholder} readOnly={readOnly}
          onFocus={onFocus} onClick={onFocus} onChange={(e) => onChange?.(e.target.value)} />
        {value
          ? <button type="submit" className="chat-mic send" aria-label="Send"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 12V2M7 2L2.5 6.5M7 2l4.5 4.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
          : <button type="submit" className="chat-mic" aria-label="Voice"><img src={A('5ff93.svg')} width={18} height={18} alt="" /></button>}
      </div>
    </form>
  );
}

export function CloverAvatar({ size = 36 }: { size?: number }) {
  return (
    <div className="clover-avatar" style={{ width: size, height: size }}>
      <img src={A('13740.png')} alt="" />
      <div className="tint" />
    </div>
  );
}

export function CircleButton({ icon, onClick, bg = 'white', size = 40, iconSize = 24, style, label }: {
  icon: string; onClick?: () => void; bg?: 'white' | 'section'; size?: number; iconSize?: number; style?: CSSProperties; label?: string;
}) {
  return (
    <button aria-label={label} className={`circle-btn bg-${bg}`} style={{ width: size, height: size, ...style }} onClick={onClick}>
      <img src={A(icon)} width={iconSize} height={iconSize} alt="" />
    </button>
  );
}

export function PillButton({ children, icon, onClick, style }: { children: ReactNode; icon?: string; onClick?: () => void; style?: CSSProperties }) {
  return (
    <button className="pill-btn sans" style={style} onClick={onClick}>
      <span>{children}</span>
      {icon && <img src={A(icon)} width={16} height={16} alt="" />}
    </button>
  );
}

/** Recap page dots: the active pill slides smoothly between pages (index 0–3) */
const PROGRESS_INDEX: Record<string, number> = { '7f735.svg': 0, '711fe.svg': 1, '4bcd6.svg': 2, '98238.svg': 3 };
export function RecapDots({ index, count = 4 }: { index: number; count?: number }) {
  return <div className="rdots">{Array.from({ length: count }, (_, i) => <span key={i} className={i === index ? 'on' : ''} />)}</div>;
}
export function RecapHeader({ progress, index, onClose }: { progress?: string; index?: number; onClose: () => void }) {
  return (
    <div className="recap-header">
      <StatusBar style={{ position: 'relative' }} />
      <div className="recap-bar">
        <div style={{ width: 40 }} />
        <RecapDots index={index ?? PROGRESS_INDEX[progress ?? ''] ?? 0} />
        <CircleButton icon="2ecd5.svg" onClick={onClose} label="Close" />
      </div>
    </div>
  );
}

export function LinkCard({ children, onClick, style }: { children: ReactNode; onClick?: () => void; style?: CSSProperties }) {
  return (
    <button className="link-card" style={style} onClick={onClick}>
      {children}
      <img src={A('c030e.svg')} width={20} height={20} alt="" />
    </button>
  );
}

export function Screen({ children, bg, className = '' }: { children: ReactNode; bg?: string; className?: string }) {
  return <div className={`screen ${className}`} style={bg ? { background: bg } : undefined}>{children}</div>;
}

/** Image clipped inside a box, mirroring Figma's image-fill crop (inner offsets/sizes in %) */
export function Crop({ src, x, y, w, h, il = 0, it = 0, iw = 100, ih = 100, blend, radius, cover, className }: {
  src: string; x: number; y: number; w: number; h: number; il?: number; it?: number; iw?: number; ih?: number;
  blend?: boolean; radius?: number; cover?: boolean; className?: string;
}) {
  return (
    <div className={className} style={{ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', borderRadius: radius, mixBlendMode: blend ? 'darken' : undefined, pointerEvents: 'none' }}>
      <img src={A(src)} alt="" style={cover
        ? { width: '100%', height: '100%', objectFit: 'cover' }
        : { position: 'absolute', left: `${il}%`, top: `${it}%`, width: `${iw}%`, height: `${ih}%`, maxWidth: 'none' }} />
    </div>
  );
}

/** Top of tab pages (Wisdom, Together, Resources): peach wash, title, bell, avatar */
export function PageHeader({ title }: { title: string }) {
  return (
    <div className="page-head">
      <h1 className="serif page-h1">{title}</h1>
      <div className="page-head-right">
        <img src={A('75e43.svg')} width={24} height={24} style={{ padding: '2px 4px' }} alt="" />
        <div className="page-avatar sans">S</div>
      </div>
    </div>
  );
}
export function PageWash() {
  return <img src={A('180e7.svg')} style={{ position: 'absolute', left: 0, top: 0, width: 390, height: 154 }} alt="" />;
}
export function SearchField({ placeholder, value, onChange, ai, filter = true }: { placeholder: string; value?: string; onChange?: (v: string) => void; ai?: boolean; filter?: boolean }) {
  return (
    <div className="search-row">
      <label className={`ios-search ${ai ? 'ai' : ''}`}>
        <span className="glyph">{ai ? <img src={A('ai-search.svg')} width={20} height={20} alt="" /> : <img src={A('search-glyph.svg')} width={15} height={15} alt="" />}</span>
        <input placeholder={placeholder} value={value ?? ''} onChange={(e) => onChange?.(e.target.value)} />
      </label>
      {filter && <img src={A('1fcea.svg')} width={20} height={20} alt="" />}
    </div>
  );
}
