export type ScreenId =
  | 'home' | 'chat' | 'history'
  | 'recapIntro' | 'recapBody' | 'recapNeeds' | 'recapOthers'
  | 'wisdom' | 'myDear' | 'writing' | 'share'
  | 'together' | 'weeklyTalk' | 'talkDetail' | 'forYou' | 'meet' | 'stories' | 'ask' | 'replies' | 'lock' | 'lockRecap'
  | 'resources' | 'article';
export type Nav = (to: ScreenId) => void;
export type TabId = 'summary' | 'wisdom' | 'agent' | 'together' | 'resources';
export const tabTarget: Record<TabId, ScreenId> = {
  summary: 'recapIntro', wisdom: 'wisdom', agent: 'home', together: 'forYou', resources: 'resources',
};
