import { SCENARIOS, type ScenarioId } from './scenarios';

export type NoteLine = { text: string; batch: number };

/* Right-hand annotation panel. Everything a viewer needs to read lives here, never on the phone,
   so a recording can crop the panel away and keep only the prototype. */
export default function Panel({ scenario, onScenario, auto, onAuto, onNext, onRestart, canLater, onLater }: {
  scenario: ScenarioId; onScenario: (s: ScenarioId) => void; notes?: NoteLine[]; batch?: number; memory?: string[];
  auto: boolean; onAuto: () => void; onNext: () => void; onRestart: () => void; canLater: boolean; onLater: () => void; children?: React.ReactNode;
}) {
  return (
    <aside className="panel">
      <p className="panel-title">CLOVER demo</p>

      <section>
        <p className="panel-label">Scenario</p>
        <div className="panel-scen">
          {SCENARIOS.map((s, i) => (
            <button key={s.id} className={s.id === scenario ? 'on' : ''} onClick={() => onScenario(s.id)}>
              <b>{String.fromCharCode(65 + i)}</b><span>{s.category}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel-ctrl">
        <button className="primary" onClick={onNext}>Next <kbd>Space</kbd></button>
        <button className={auto ? 'on' : ''} onClick={onAuto}>{auto ? 'Pause' : 'Autoplay'}</button>
        <button onClick={onRestart}>Restart</button>
        {canLater && <button onClick={onLater}>2 weeks later →</button>}
      </section>
    </aside>
  );
}
