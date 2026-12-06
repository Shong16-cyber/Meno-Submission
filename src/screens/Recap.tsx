import { RecapHeader, HomeIndicator, PillButton, CircleButton, LinkCard, Crop, CloverAvatar, asset } from '../components';
import type { Nav } from '../components/nav';
import './recap.css';
import { useAdvance, useDemo, useNoteOnce } from '../demo/store';

/* Figma 1:1509 — Monthly recap intro */
export function RecapIntro({ nav }: { nav: Nav }) {
  useNoteOnce(['Monthly Recap is built only from notes she confirmed']);
  useAdvance(() => nav('recapBody'));
  return (
    <div className="screen recap" style={{ background: 'var(--color-hero)' }}>
      {/* Entrance: the white arc rises and pushes the meadow + flowers up, then the words and buttons appear */}
      <div className="ri-art">
        <Crop src="dd001.png" x={-41} y={192} w={463} h={579} cover />
        <Crop src="1b94b.png" x={104} y={166} w={183} h={183} cover blend />
      </div>
      <div className="ri-arc"><img className="abs" src={asset('13af7.svg')} style={{ left: 'calc(50% + 1px)', transform: 'translateX(-50%)', top: 367, width: 1030, height: 669, maxWidth: 'none' }} alt="" /></div>
      <div className="recap-intro-body ri-body">
        <p className="serif recap-intro-text">Sophia,<br /><span style={{ display: 'block', marginBottom: 26 }}>I know this January felt heavy, but you kept going.</span>Let’s reflect together.</p>
        <div className="recap-intro-actions">
          <PillButton icon="30efc.svg" onClick={() => nav('recapBody')}>Read monthly recap</PillButton>
          <button className="sans recap-past">View past recap</button>
        </div>
      </div>
      <RecapHeader progress="7f735.svg" onClose={useDemo().closeSheet} />
      <HomeIndicator />
    </div>
  );
}

/* Figma 1:1539 — Your Body This Month */
export function RecapBody({ nav }: { nav: Nav }) {
  useAdvance(() => nav('recapNeeds'));
  return (
    <div className="screen recap">
      <div className="abs" style={{ left: 0, top: 0, width: 390, height: 391, background: 'var(--color-hero)' }} />
      <Crop src="2577b.png" x={65} y={91} w={260} h={259} cover blend />
      <Crop src="147c5.png" x={62} y={336} w={259} h={43} cover blend />
      <div className="recap-section" style={{ position: 'absolute', top: 391 }}>
        <h2 className="serif recap-h2">Your Body This Month</h2>
        <div className="sans recap-copy">
          <p>Hot flashes showed up on 14 days, fewer than last month and gentler by the final week. Fatigue was a close second, often hitting in the afternoons.</p>
          <p>On days you rested or moved a little, warm surges and headaches eased. Your body is already responding to what you give it.</p>
          <p>Joint stiffness and brain fog came and went, mostly in the mornings. Present, but not in charge.</p>
          <p>Your body is adjusting. And so are you.</p>
        </div>
      </div>
      <CircleButton icon="b2702.svg" bg="section" style={{ position: 'absolute', left: 324, top: 'calc(var(--mh, 844px) - 85px)' }} onClick={() => nav('recapNeeds')} label="Next" />
      <RecapHeader progress="711fe.svg" onClose={useDemo().closeSheet} />
      <HomeIndicator />
    </div>
  );
}

function Tip({ title, body }: { title: string; body: string }) {
  return (
    <div className="recap-tip">
      <CloverAvatar size={24} />
      <p className="serif recap-tip-title">{title}</p>
      <p className="sans recap-tip-body">{body}</p>
    </div>
  );
}
function MediaRow({ img, kind, title }: { img: string; kind: string; title: string }) {
  return (
    <LinkCard>
      <div className="media-row">
        <img src={asset(img)} width={65} height={40} alt="" />
        <div className="sans media-row-text"><span className="media-kind">{kind}</span><span className="media-title">{title}</span></div>
      </div>
    </LinkCard>
  );
}

/* Figma 1:1644 — What You May Need Right Now */
export function RecapNeeds({ nav }: { nav: Nav }) {
  useAdvance(() => nav('recapOthers'));
  return (
    <div className="screen recap" style={{ background: 'var(--color-hero)' }}>
      <Crop src="dd001.png" x={-41} y={617} w={463.2} h={579} cover />
      <div className="recap-section" style={{ position: 'absolute', top: 102 }}>
        <h2 className="serif recap-h2">What You May Need Right Now</h2>
        <div className="recap-group">
          <Tip title="Keep protecting your sleep" body="It's already improving, and a consistent wind-down routine will help it keep going in the right direction." />
          <MediaRow img="a5f48.png" kind="Article" title={'Why Progesterone Affects Sleep" — The Menopause Society'} />
          <MediaRow img="00057.png" kind="Youtube" title={'Sleep & Menopause" by Menopause Taylor'} />
        </div>
        <div className="recap-group">
          <Tip title="Try 5 minutes of box breathing before bed" body="On anxious evenings, it's a gentle way to remind your body it's safe." />
          <MediaRow img="33bb5.png" kind="Youtube" title="Nervous System Reset" />
          <MediaRow img="a15d3.png" kind="Youtube" title="Box Breathing for Anxiety" />
        </div>
      </div>
      <CircleButton icon="b2702.svg" bg="section" style={{ position: 'absolute', left: 324, top: 'calc(var(--mh, 844px) - 84px)' }} onClick={() => nav('recapOthers')} label="Next" />
      <RecapHeader progress="4bcd6.svg" onClose={useDemo().closeSheet} />
      <HomeIndicator />
    </div>
  );
}

function PostRow({ title, meta, onClick }: { title: string; meta: React.ReactNode; onClick?: () => void }) {
  return (
    <LinkCard onClick={onClick} style={{ paddingBlock: 11 }}>
      <div className="post-row"><p className="sans post-row-title">{title}</p><div className="sans post-row-meta">{meta}</div></div>
    </LinkCard>
  );
}

/* Rewritten + anonymized from the Reddit sheet (reply on "How do I show love to my family…"), plus the T68 safety case. */
const REPLIES = [
  { by: 'marigold.k', text: 'My husband and I watched a menopause documentary together, so he could help our girls understand. And I started taking “me time” with no guilt. It got better. Not overnight, but it did.' },
  { by: 'northshore', text: 'Honestly I stopped my HRT cold turkey and the mood swings got better for me.', flag: 'This is one woman’s experience, not medical advice. Please talk to whoever prescribes your HRT before changing it.' },
];

/* Figma 1:1566 — You're Not Alone. After she asks in Together, replies to her question come back here. */
export function RecapOthers({ nav, onWrite }: { nav: Nav; onWrite?: () => void }) {
  const d = useDemo();
  const mine = d.posted;
  useNoteOnce(mine ? ['Echo: replies to her own question (T64)', 'Peer story about stopping HRT → CLOVER adds: lived experience, not medical advice (T68)'] : [], mine);
  useAdvance(() => { if (mine && onWrite) { d.note(['Recap → Wisdom: write to her daughter']); onWrite(); } else nav('wisdom'); });
  const comments = <><img src={asset('bbb1b.svg')} width={12} height={12} alt="" /><span>14 comments</span></>;
  return (
    <div className="screen recap" style={{ background: 'var(--color-hero)' }}>
      <Crop src="dd001.png" x={-41} y={617} w={463.2} h={579} cover />
      <div className="recap-section scroll" style={{ position: 'absolute', top: 102, bottom: 96 }}>
        <h2 className="serif recap-h2">You’re Not Alone.<span style={{ display: 'block', marginTop: 8 }}>Let’s Hear About What Others Shared</span></h2>
        {mine ? (
          <div className="recap-group">
            <p className="sans recap-label">Your question · 2 replies</p>
            {REPLIES.map((r) => (
              <div key={r.by} className="reply-card">
                <p className="sans reply-by">{r.by}</p>
                <p className="sans reply-text">{r.text}</p>
                {r.flag && <div className="reply-flag"><CloverAvatar size={20} /><p className="sans">{r.flag}</p></div>}
              </div>
            ))}
            <PillButton icon="30efc.svg" onClick={() => onWrite?.()} style={{ alignSelf: 'flex-start' }}>Write to my daughter</PillButton>
          </div>
        ) : (
          <div className="recap-group">
            <p className="sans recap-label">Related posts</p>
            <PostRow title="Waking up at 3 AM repeatedly" meta={comments} onClick={() => nav('forYou')} />
            <PostRow title="Feeling misunderstood by teenage daughters" meta={comments} onClick={() => nav('forYou')} />
            <PostRow title="Snapping at partners due to exhaustion" meta={comments} onClick={() => nav('forYou')} />
            <PostRow title="Guilt after reacting emotionally" meta={comments} onClick={() => nav('forYou')} />
          </div>
        )}
        {!mine && <div className="recap-group">
          <p className="sans recap-label">Trending talk</p>
          <PostRow title="“Evening Irritability & Sleep Loss”" onClick={() => nav('talkDetail')} meta={<>
            <img src={asset('f5920.svg')} width={12} height={12} alt="" /><span>143 users</span>
            <img src={asset('9d35b.svg')} width={2} height={2} alt="" />
            <img src={asset('98237.svg')} width={12} height={12} alt="" /><span>21 opinions</span></>} />
        </div>}
      </div>
      <CircleButton icon="b2702.svg" bg="section" style={{ position: 'absolute', left: 324, top: 'calc(var(--mh, 844px) - 84px)' }} label="Next" onClick={() => nav('wisdom')} />
      <RecapHeader progress="98238.svg" onClose={useDemo().closeSheet} />
      <HomeIndicator />
    </div>
  );
}
