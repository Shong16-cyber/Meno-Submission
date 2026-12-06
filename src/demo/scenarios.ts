import type { ScreenId } from '../components/nav';

/* A guide card at the end of a turn: one feature, with the reason CLOVER suggests it. */
export type GuideCard = { feature: 'Together' | 'Wisdom' | 'Resources' | 'Monthly Recap'; title: string; reason: string; to: ScreenId; template?: number };
export type CloverMsg = {
  from: 'clover'; paras: string[]; chips?: string[];
  logged?: boolean;           // shows “Saved to your notes · View note”
  action?: { label: string; to: ScreenId };
  cards?: GuideCard[];
  note?: string[];            // side-panel annotations, shown when this reply starts
};
export type Turn = { user: string; via: 'type' | 'chip'; reply: CloverMsg; toast?: string; memory?: string[] };
export type Scenario = { id: ScenarioId; category: string; label: string; entry: 'lock' | 'home'; opener: CloverMsg; turns: Turn[] };
export type ScenarioId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

const GREETING: CloverMsg = { from: 'clover', paras: ['Hi, Sophia! 🌿', 'I’m always here to listen. 💛'] };
const YES = 'Yes, add it';
const LOGGED = 'Logged ✓ · only you can see this';
const ONLY_IF = 'A couple of things that might help, only if you want:';

export const SCENARIOS: Scenario[] = [
  {
    id: 'B', category: 'Symptoms & awareness', label: 'Crawling skin at night', entry: 'home', opener: GREETING,
    turns: [
      {
        user: 'At night it feels like bugs are crawling on my skin. Is this menopause?', via: 'type',
        reply: {
          from: 'clover',
          paras: ['That sounds so uncomfortable, and you’re not imagining it. 🫂', 'Some women in perimenopause report a crawling feeling on the skin (it’s called formication), though it’s less studied than hot flashes.', 'Restless legs, which can be linked to low iron, can feel similar, so it’s worth asking your doctor to check iron and thyroid.', 'Is it mostly in your legs, or all over your skin?'],
          chips: ['All over my skin', 'Mostly my legs'],
          note: ['Symptoms & awareness → Explain (T03)', 'Honest evidence level · other causes named · no diagnosis', 'Ends with one question, not a wall of advice'],
        },
      },
      {
        user: 'All over my skin', via: 'chip',
        reply: {
          from: 'clover', paras: ['Thanks, that helps. 🌿', 'Want me to note when it happens, so we can see a pattern?'],
          chips: [YES, 'Not now'],
        },
      },
      {
        user: YES, via: 'chip', toast: LOGGED, memory: ['Crawling skin at night · Dec 5'],
        reply: {
          from: 'clover', paras: ['Noted. 🌿', ONLY_IF],
          cards: [
            { feature: 'Together', title: 'Hear from women with the same symptom', reason: 'Because it’s common, but rarely talked about', to: 'stories' },
            { feature: 'Resources', title: 'Skin changes in menopause: a 3-min read', reason: 'Because you asked why it happens', to: 'article' },
          ],
          note: ['Symptoms → Resources + women with the same symptom'],
        },
      },
    ],
  },
  {
    id: 'C', category: 'Relief & solutions', label: 'Too hot to sleep', entry: 'home', opener: GREETING,
    turns: [
      {
        user: 'I’m so hot right now I can’t sleep. Is there anything I can do?', via: 'type',
        reply: {
          from: 'clover',
          paras: ['Let’s cool you down first. 🌙', 'Right now: a cool cloth on your face, neck and wrists, a fan on your face, covers down, and sips of cold water. (community tips)', 'Slow breathing can help you settle back to sleep, but it won’t stop the flash itself.', 'If nights like this keep coming, there are treatments worth asking a doctor about.', 'How are you feeling now, any cooler? Want me to note what you tried?'],
          chips: [YES, 'Not now'],
          note: ['Relief & solutions → Explore options (T08)', 'Evidence labelled honestly: breathing calms, it isn’t a cure', 'No brands, no doses'],
        },
      },
      {
        user: YES, via: 'chip', toast: LOGGED, memory: ['Night hot flash · tried cool cloth, fan, cold water'],
        reply: {
          from: 'clover', paras: ['Got it. 💧', ONLY_IF],
          cards: [
            { feature: 'Monthly Recap', title: 'See what helps over the month', reason: 'Because you’re trying a few things tonight', to: 'recapIntro' },
            { feature: 'Resources', title: 'Hot flashes at night: what the evidence says', reason: 'Because you asked what you can do', to: 'article' },
          ],
          note: ['Relief → Recap (track what helps) + Resources'],
        },
      },
    ],
  },
  {
    id: 'D', category: 'Emotions & relationships', label: 'Friends change the subject', entry: 'home', opener: GREETING,
    turns: [
      {
        user: 'My close friends change the subject as soon as I mention menopause.', via: 'type',
        reply: {
          from: 'clover', paras: ['That hurts, especially from people you’d expect to listen. 🫂', 'It makes sense you’d stop bringing it up.', 'It sounds like you’re feeling a bit alone with this. Is that right?'],
          chips: ['Yes, lonely', 'More frustrated', 'Both'],
          note: ['Emotions & relationships → Listen (T20)', 'Emotion check: infer → she confirms'],
        },
      },
      {
        user: 'Yes, lonely', via: 'chip',
        reply: {
          from: 'clover', paras: ['Thank you for telling me. 💛', 'So many women say friends go quiet at this stage. It says more about how little we talk about menopause than about you.', 'Want me to note how you’re feeling today?'],
          chips: [YES, 'Not now'],
          note: ['Only confirmed emotions get logged'],
        },
      },
      {
        user: YES, via: 'chip', toast: LOGGED, memory: ['Felt lonely · friends avoid the topic'],
        reply: {
          from: 'clover', paras: ['Noted. 🌿', ONLY_IF],
          cards: [
            { feature: 'Together', title: 'Women who felt this too', reason: 'Because you said your friends change the subject', to: 'stories' },
            { feature: 'Wisdom', title: 'Find words to bring it up with your friends', reason: 'Because you’d like them to listen', to: 'myDear' },
          ],
          note: ['Lonely → women who felt this too + words to open the door (T20)'],
        },
      },
    ],
  },
  {
    id: 'E', category: 'Finding people & community', label: 'Anyone like me?', entry: 'home', opener: GREETING,
    turns: [
      {
        user: 'Is there anyone in a situation like mine?', via: 'type',
        reply: {
          from: 'clover', paras: ['You’re definitely not the only one. 💛', 'Would you like to read their stories, ask them a question, or meet someone a few years ahead?'],
          chips: ['Read their stories', 'Ask a question', 'Meet someone ahead'],
          note: ['Finding people & community (T38, T61)', 'Reflect first, then offer ways in'],
        },
      },
      {
        user: 'Read their stories', via: 'chip',
        reply: {
          from: 'clover', paras: ['I found 2 stories from women in a similar spot: late perimenopause, waking at 3 AM, with teenagers at home. 🌿'],
          cards: [{ feature: 'Together', title: '2 stories matched to you', reason: 'Matched by stage, symptoms and life at home', to: 'stories' }],
          note: ['Nothing to log: straight to matching'],
        },
      },
    ],
  },
  {
    id: 'F', category: 'Doctor visits', label: '“It’s just stress”', entry: 'home', opener: GREETING,
    turns: [
      {
        user: 'I’m seeing my gynecologist next week. Last time she said it’s just stress.', via: 'type',
        reply: {
          from: 'clover',
          paras: ['Being told it’s “just stress” when you know something has changed is so frustrating. You deserve to be heard. 💛', 'From your notes this month: 3 AM wakes on 9 nights, irritability on 6 days, and hot flashes most evenings.', 'Want me to save these questions for your visit?', '“Stress may be part of it, but what else could be causing this, and what would you check?” · “Could this be perimenopause?” · “Can you note my concerns in my chart?”'],
          chips: [YES, 'Not now'],
          note: ['Doctor visits → Help communicate (T30)', 'Uses only her own confirmed notes'],
        },
      },
      {
        user: YES, via: 'chip', toast: LOGGED, memory: ['Questions for Mar 8 visit'],
        reply: {
          from: 'clover', paras: ['Saved. 📝', ONLY_IF],
          cards: [
            { feature: 'Monthly Recap', title: 'Turn this month into a 1-page note for your visit', reason: 'Because your appointment is next week', to: 'recapIntro' },
            { feature: 'Resources', title: 'Find a menopause-trained doctor', reason: 'Because you felt dismissed last time', to: 'resources' },
          ],
          note: ['Doctor visit → Recap doctor note + find a specialist'],
        },
      },
    ],
  },
  {
    id: 'A', category: 'Proactive check-in', label: 'Check-in after a 3 AM night', entry: 'lock',
    opener: {
      from: 'clover', paras: ['Good morning, Sophia. 🌿', 'How’s your mood today? Did you sleep through the night?'],
      chips: ['Woke at 3 AM again', 'Slept okay', 'Not now'],
      note: ['She tapped it → check-in opens as a chat (she can mute check-ins anytime)'],
    },
    turns: [
      { user: 'Woke at 3 AM again', via: 'chip', reply: { from: 'clover', paras: ['Oh, Sophia. Another early wake-up. 🫂', 'Anything else weighing on you this morning?'] } },
      {
        user: 'And I snapped at my daughter. I don’t feel like myself.', via: 'type',
        reply: {
          from: 'clover', paras: ['That sounds like a hard night and a hard morning. 💛', 'Do you want to vent, understand what’s going on, or hear from women who’ve been there?'],
          chips: ['Just let me vent', 'Help me understand', 'Hear from women like me'],
          note: ['Need unclear → ask first, no wall of causes (T39, T70)'],
        },
      },
      {
        user: 'Help me understand', via: 'chip',
        reply: {
          from: 'clover', paras: ['A broken night, then a hard moment with your daughter. That’s a lot to carry.', 'This is the third 3 AM wake you’ve told me about this week. Want me to add today to your notes?'],
          chips: [YES, 'Not now'],
          note: ['CARE: reflect before advising', 'Memory: 3rd 3 AM wake this week → infer, then ask'],
        },
      },
      {
        user: YES, via: 'chip', toast: LOGGED, memory: ['3 AM wake · Dec 5', 'Irritable · snapped at daughter'],
        reply: {
          from: 'clover',
          paras: ['When estrogen rises and falls unevenly, it can break up sleep, and a short night makes everyone’s fuse shorter the next day. You’re not broken, and this isn’t a parenting failure. 🌿', 'Source: The Menopause Society', ONLY_IF],
          cards: [
            { feature: 'Together', title: '2 women with teenagers wrote about days like this', reason: 'Because you mentioned your daughter and 3 AM wakes', to: 'forYou' },
            { feature: 'Wisdom', title: 'Write your daughter what you couldn’t say today', reason: 'Because you said you snapped at her', to: 'writing', template: 2 },
          ],
          note: ['Confirmed → logged to her notes (T35)', 'Proactive + Emotions → only Together and Wisdom cards', 'Each card says why; she can ignore both'],
        },
      },
    ],
  },
];

/* "2 weeks later": she opens the app herself; no push for replies. */
export const LATER: CloverMsg = {
  from: 'clover', paras: ['Welcome back, Sophia. 🌿', 'By the way, 2 women answered the question you asked in Together. 💬'],
  cards: [{ feature: 'Together', title: 'Read their 2 replies', reason: 'Because you asked them about the mornings after. A summary is in your December recap.', to: 'replies' }],
  note: ['2 weeks later: she opened the app herself', 'Replies are echoed in chat, never pushed'],
};

export const NOT_NOW: CloverMsg = { from: 'clover', paras: ['Of course. I’m here whenever you want. 🌿'] };
export const FALLBACK: CloverMsg = { from: 'clover', paras: ['Thank you for telling me. 💛', 'Do you want to talk it through, or look at some options?'] };
