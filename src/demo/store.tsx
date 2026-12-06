import { createContext, useContext, useEffect, useRef } from 'react';
import type { ScenarioId, GuideCard } from './scenarios';

export type Demo = {
  scenario: ScenarioId;
  later: boolean;            // "2 weeks later" part of the story
  posted: boolean;           // she posted her anonymous question
  savedDraft: boolean;       // a My Dear draft was saved
  memory: string[];          // notes she confirmed in chat
  note: (lines?: string[]) => void;
  remember: (items?: string[]) => void;
  toast: (t: string) => void;
  setPosted: (b: boolean) => void;
  setSavedDraft: (b: boolean) => void;
  goLater: () => void;
  closeSheet: () => void;
  openCard: (c: GuideCard) => void;
  advance: React.MutableRefObject<(() => void) | null>;
};
export const DemoCtx = createContext<Demo>(null as unknown as Demo);
export const useDemo = () => useContext(DemoCtx);

/* Each screen registers what "next" (Space / autoplay) means while it is on screen. */
export function useAdvance(fn: () => void) {
  const { advance } = useDemo();
  const f = useRef(fn);
  f.current = fn;
  useEffect(() => {
    const h = () => f.current();
    advance.current = h;
    return () => { if (advance.current === h) advance.current = null; };
  }, [advance]);
}

/* Annotate the side panel once when a screen opens. */
export function useNoteOnce(lines: string[], when = true) {
  const { note } = useDemo();
  const done = useRef(false);
  useEffect(() => { if (when && !done.current) { done.current = true; note(lines); } });
}
