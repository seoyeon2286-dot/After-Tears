import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';

const DAY = 864e5;
function useStored(key, init) {
  const [v, set] = useState(() => { try { const s = localStorage.getItem(key); if (s) return JSON.parse(s) } catch (e) {} return typeof init === 'function' ? init() : init });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch (e) {} }, [key, v]);
  return [v, set];
}
const ROOMS = {
  free: ['💬 이별한 여자들 방', '무슨 이야기든 편하게. 오늘 있었던 일을 나눠요.'],
  back: ['🔮 재회가능성 토론방', '상황과 상대의 행동을 적어 주세요. 투표와 의견은 참고만, 결정은 내가 해요.'],
  t: ['🤖 T식 위로방', '감정은 잠시 내려두고 현실 분석. 팩폭은 상황에만, 사람은 공격하지 않기.'],
  f: ['🥺 F식 위로방', '이유 불문 당신 편. 해결책 대신 공감과 토닥임만 건네요.']
};
const PAINS = ['연락하고 싶어요', '잠이 안 와요', '자꾸 떠올라요', '너무 외로워요', '자꾸 자책해요', '밥이 안 넘어가요'];
const toUi = row => ({
  id: row.id,
  room: row.room,
  nick: row.nick,
  d: row.days_since,
  tag: row.tag || undefined,
  body: row.body,
  hugs: row.hugs,
  v: row.room === 'back' ? row.votes : undefined,
  comments: Array.isArray(row.comments) ? row.comments : [],
  ownerKey: row.owner_key || undefined,
  hugged: false,
  my: null,
});

const toDb = p => ({
  room: p.room,
  nick: p.nick,
  days_since: p.d,
  tag: p.tag || null,
  body: p.body,
  hugs: p.hugs,
  votes: p.v || [0, 0],
  comments: p.comments,
  owner_key: p.ownerKey,
});
const WORDS = ['지금 아픈 건 그만큼 진심이었다는 뜻이에요.', '오늘은 잘 지내지 않아도 괜찮아요.', '보내지 않은 메시지만큼 당신은 단단해졌어요.', '천천히 가도 괜찮아요. 마음에는 마감일이 없어요.'];
const MOODS = { '눈물남': '💧', '화남': '🔥', '공허함': '🌫️', '담담함': '🍃', '조금 괜찮음': '🌱' };
const BADGES = [1, 3, 7, 14, 30, 100];
const Card = ({ children, className = 'bg-card' }) => <div className={'rounded-3xl p-5 border border-soft ' + className}>{children}</div>;
const input = 'flex-1 min-w-0 rounded-full bg-bg border border-soft px-4 py-2 text-base';
const btn = 'px-4 py-2 rounded-full bg-lav text-bg disabled:opacity-40';
const enterKey = fn => e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) fn() };
const today = (t = Date.now()) => new Date(t).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

function Record({ start, reset, now, best }) {
  const [logs, setLogs] = useStored('dc-logs', []);
  const [letters, setLetters] = useStored('dc-letters', []);
  const [mood, setMood] = useState('');
  const [item, setItem] = useState('');
  const [done, setDone] = useState([]);
  const [letter, setLetter] = useState('');
  const [ask, setAsk] = useState(false);
  const [w, setW] = useState(() => new Date().getDate() % WORDS.length);
  const t = Math.max(0, now - start), days = Math.floor(t / DAY);
  const units = [[days, '일'], [Math.floor(t / 36e5) % 24, '시간'], [Math.floor(t / 6e4) % 60, '분'], [Math.floor(t / 1e3) % 60, '초']];
  const add = () => { if (item.trim()) { setDone([...done, item.trim()]); setItem('') } };
  const save = () => {
    const date = today(), all = item.trim() ? [...done, item.trim()] : done;
    setLogs(l => { const old = l.find(x => x.date === date); return [{ date, mood: mood || old?.mood || '', done: [...(old?.done || []), ...all] }, ...l.filter(x => x.date !== date)] });
    setMood(''); setDone([]); setItem('');
  };
  const seal = () => { if (!letter.trim()) return; setLetters(l => [{ id: Date.now(), text: letter.trim() }, ...l]); setLetter('') };
  return <div className="space-y-5">
    <Card className="bg-soft text-center">
      <div aria-hidden="true" className="mx-auto w-16 h-16 rounded-full" style={{ background: 'var(--card)', boxShadow: `inset ${-64 * (0.2 + 0.8 * Math.min(days / 30, 1))}px 0 0 var(--peach), 0 0 24px var(--peach)` }} />
      <h2 className="mt-3">연락 참기, 달이 차오르는 중</h2>
      <div className="mt-2 flex justify-center gap-3" role="timer">{units.map(([n, u]) => <div key={u} className="min-w-[3rem]"><div className="serif text-3xl tabular-nums">{n}</div><div className="text-xs text-sub">{u}</div></div>)}</div>
      <div className="mt-3 flex flex-wrap justify-center gap-1 text-xs">{BADGES.map(n => <span key={n} className={'px-2 py-1 rounded-full ' + (best >= n ? 'bg-peach' : 'text-sub border border-dashed border-lav')}>{n}일{best >= n ? ' 달성' : ''}</span>)}</div>
      {ask ? <div className="mt-3 flex gap-2 justify-center items-center text-sm">다시 시작할까요?<button onClick={() => { reset(); setAsk(false) }} className={btn}>네</button><button onClick={() => setAsk(false)}>취소</button></div>
        : <button onClick={() => setAsk(true)} className="mt-3 text-sm text-sub underline">연락해 버렸어요</button>}
    </Card>
    <Card className="bg-peach">
      <p className="serif leading-relaxed">{WORDS[w]}</p>
      <button onClick={() => setW((w + 1) % WORDS.length)} className="mt-2 text-sm underline">다른 말 듣기</button>
    </Card>
    <Card>
      <h2>오늘의 기분</h2>
      <div className="grid grid-cols-5 gap-1 my-3">{Object.entries(MOODS).map(([k, e]) => <button key={k} aria-pressed={mood === k} onClick={() => setMood(k)} className={'rounded-2xl py-2 text-[11px] border-2 ' + (mood === k ? 'border-lav bg-soft' : 'border-transparent')}><div className="text-2xl">{e}</div>{k}</button>)}</div>
      <h2 className="mb-2">오늘 나를 위해 한 일</h2>
      <div className="flex gap-2 text-sm"><input value={item} onChange={e => setItem(e.target.value)} onKeyDown={enterKey(add)} placeholder="밥 한 끼 챙겨 먹기" aria-label="오늘 한 일" className={input} /><button onClick={add} className={btn}>추가</button></div>
      <ul className="mt-2 space-y-1 text-sm">{done.map((d, i) => <li key={i} className="flex justify-between">✓ {d}<button onClick={() => setDone(done.filter((_, j) => j !== i))} className="text-sub">빼기</button></li>)}</ul>
      <button disabled={!mood && !done.length && !item.trim()} onClick={save} className={'mt-3 w-full ' + btn}>오늘 기록 저장</button>
    </Card>
    <section className="space-y-2">
      <h2>나의 하루 기록</h2>
      {!logs.length && <p className="text-sm text-sub">기분이나 한 일을 저장하면 날짜별로 쌓여요.</p>}
      {logs.map(l => <Card key={l.date}><div className="text-sm">{l.date} {l.mood && `${MOODS[l.mood]} ${l.mood}`}</div>{l.done.map((d, i) => <div key={i} className="text-sm text-sub mt-1 break-words">✓ {d}</div>)}</Card>)}
    </section>
    <section className="space-y-3">
      <h2>X에게 하고 싶은 말</h2>
      <p className="text-sm text-sub">이 글은 오직 나만 볼 수 있는 감정 쓰레기통이에요. 누구에게도 전송되지 않아요.</p>
      <textarea value={letter} onChange={e => setLetter(e.target.value)} rows={4} aria-label="X에게 하고 싶은 말" placeholder="보내지 않을 말을 여기에 쏟아 주세요." className="w-full rounded-2xl bg-card border border-soft p-3 text-base" />
      <button disabled={!letter.trim()} onClick={seal} className={'w-full ' + btn}>마음 비우기(저장)</button>
      {letters.map(l => <details key={l.id} className="rounded-2xl border border-lav bg-card overflow-hidden">
        <summary className="list-none cursor-pointer">
          <div aria-hidden="true" className="h-12 bg-peach" style={{ clipPath: 'polygon(0 0,100% 0,50% 100%)' }} />
          <div className="px-4 pb-3 text-sm text-center">✉️ {today(l.id)}의 편지 · 눌러서 열기</div>
        </summary>
        <p className="px-4 pb-3 text-sm whitespace-pre-wrap break-words">{l.text}</p>
        <button onClick={() => setLetters(a => a.filter(x => x.id !== l.id))} className="px-4 pb-3 text-xs text-sub underline">이 편지 지우기</button>
      </details>)}
    </section>
  </div>;
}

function Post({ p, update, nick }) {
  const [text, setText] = useState('');
  const add = () => { if (!text.trim()) return; update(p.id, x => ({ ...x, comments: [...x.comments, nick + ': ' + text.trim()] })); setText('') };
  const vote = i => update(p.id, x => { const v = [...(x.v || [0, 0])]; if (x.my != null) v[x.my]--; const my = x.my === i ? null : i; if (my != null) v[my]++; return { ...x, v, my } });
  return <Card>
    <div className="flex items-center gap-2 text-sm"><b>{p.nick}</b><span className="px-2 py-0.5 rounded-full bg-peach text-xs">D+{p.d}</span></div>
    {p.tag && <div className="mt-2 inline-block px-3 py-1 rounded-full border border-lav text-lav text-xs">지금 가장 힘든 점: {p.tag}</div>}
    <p className="my-3 leading-relaxed whitespace-pre-wrap break-words">{p.body}</p>
    {p.room === 'back' && <div className="grid grid-cols-2 gap-2 mb-3 text-sm">{['재회 가능', '단호히 손절'].map((l, i) => <button key={l} aria-pressed={p.my === i} onClick={() => vote(i)} className={'py-2 rounded-2xl border-2 ' + (p.my === i ? 'border-lav bg-soft' : 'border-soft')}>{l} {p.v?.[i] || 0}</button>)}</div>}
    <button aria-pressed={!!p.hugged} onClick={() => update(p.id, x => ({ ...x, hugged: !x.hugged, hugs: x.hugs + (x.hugged ? -1 : 1) }))} className={'px-3 py-2 rounded-full text-sm ' + (p.hugged ? 'bg-lav text-bg' : 'bg-soft')}>🤗 안아주기 {p.hugs}</button>
    <div className="mt-3 space-y-2 text-sm">
      {p.comments.map((c, i) => <div key={i} className="rounded-2xl bg-bg px-3 py-2 break-words">{c}</div>)}
      <div className="flex gap-2"><input value={text} onChange={e => setText(e.target.value)} onKeyDown={enterKey(add)} placeholder="댓글 남기기" aria-label="댓글" className={input} /><button onClick={add} className={btn}>남기기</button></div>
    </div>
  </Card>;
}

function Write({ room, close, save }) {
  const [body, setBody] = useState('');
  const [tag, setTag] = useState('');
  return <div className="absolute inset-0 z-20 bg-black/40 flex items-end" onClick={close}>
    <div role="dialog" aria-label="새 글 쓰기" onClick={e => e.stopPropagation()} className="w-full max-h-full overflow-y-auto bg-card rounded-t-3xl p-5 space-y-3">
      <div className="flex justify-between"><h2>{ROOMS[room][0]}에 쓰기</h2><button onClick={close} className="text-sub">닫기</button></div>
      <div className="text-sm">지금 가장 힘든 점</div>
      <div className="flex flex-wrap gap-2">{PAINS.map(t => <button key={t} aria-pressed={t === tag} onClick={() => setTag(t === tag ? '' : t)} className={'px-3 py-1.5 rounded-full text-sm border ' + (t === tag ? 'border-lav bg-peach' : 'border-soft')}>{t}</button>)}</div>
      <textarea autoFocus value={body} onChange={e => setBody(e.target.value)} maxLength={500} rows={5} placeholder="이름이나 연락처는 빼고 적어 주세요." className="w-full rounded-2xl bg-bg border border-soft p-3 text-base" />
      <button disabled={!body.trim()} onClick={() => save(body.trim(), tag)} className={'w-full ' + btn}>익명으로 올리기</button>
    </div>
  </div>;
}

function Onboard({ initial, enter }) {
  const [name, setName] = useState(initial);
  const [photo, setPhoto] = useState('');
  const pick = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setPhoto(r.result); r.readAsDataURL(f) };
  return <div className="mx-auto h-full max-w-[430px] overflow-y-auto px-6 py-8 space-y-4">
    <div className="text-center text-4xl">🌙</div>
    <h1 className="text-xl text-center leading-relaxed">이곳은 이별의 아픔을 겪는<br />여성들만의 안전한 공간입니다</h1>
    <label className="block text-sm">닉네임
      <input value={name} onChange={e => setName(e.target.value)} maxLength={12} className="mt-1 w-full rounded-full bg-card border border-soft px-4 py-3 text-base" />
    </label>
    <Card>
      <h2 className="text-base">여성 전용 안심 인증</h2>
      <p className="text-sm text-sub my-2 leading-relaxed">주민등록번호 뒷자리 첫 숫자(2 또는 4)만 보이게 하고 <b>사진, 이름, 주소, 나머지 번호는 모두 가려 주세요.</b></p>
      <p className="text-xs text-sub mb-3">체험판이라 실제 신분증은 올리지 마세요. 사진은 전송하거나 저장하지 않고, 본인 확인도 하지 않아요.</p>
      <label className="block rounded-2xl border-2 border-dashed border-lav p-3 text-center text-sm cursor-pointer focus-within:ring-2">
        {photo ? <img src={photo} alt="선택한 인증 사진 미리보기" className="mx-auto max-h-32 rounded-xl" /> : '📷 인증 사진 선택'}
        <input type="file" accept="image/*" onChange={pick} className="sr-only" />
      </label>
    </Card>
    <button disabled={!name.trim() || !photo} onClick={() => enter(name.trim(), true)} className="w-full py-3 rounded-full bg-lav text-bg disabled:opacity-40">체험 인증하고 시작하기</button>
    <button onClick={() => enter(name.trim() || initial, false)} className="block mx-auto text-xs text-sub underline">인증 건너뛰고 둘러보기</button>
  </div>;
}

const OWNER_KEY = 'dc-owner-key';
function getOwnerKey() {
  try {
    let k = localStorage.getItem(OWNER_KEY);
    if (!k) {
      k = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2));
      localStorage.setItem(OWNER_KEY, k);
    }
    return k;
  } catch (e) { return 'anon' }
}

function App() {
  const [entered, setEntered] = useStored('dc-entered', false);
  const [born] = useStored('dc-born', () => Date.now() - 14 * DAY);
  const [start, setStart] = useStored('dc-start', () => Date.now() - 14 * DAY);
  const [nick, setNick] = useStored('dc-nick', () => ['포근한 ', '느긋한 ', '반짝이는 '][Math.floor(Math.random() * 3)] + ['여우', '펭귄', '다람쥐'][Math.floor(Math.random() * 3)]);
  const [posts, setPosts] = useState([]);
  const [myKeys, setMyKeys] = useStored('dc-my-keys', {});
  const [best, setBest] = useStored('dc-best', 14);
  const [tab, setTab] = useState('rec');
  const [room, setRoom] = useState('free');
  const [writing, setWriting] = useState(false);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i) }, []);
  const days = Math.floor((now - start) / DAY), myDay = Math.floor((now - born) / DAY);
  useEffect(() => { if (days > best) setBest(days) }, [days]);
  useEffect(() => {
    let alive = true;
    supabase.from('posts').select('*').order('created_at', { ascending: true }).order('id', { ascending: true }).then(({ data, error }) => {
      if (!alive) return;
      if (error || !Array.isArray(data)) return;
      setPosts(data.map(toUi).reverse());
    });
    const channel = supabase.channel('posts-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
        supabase.from('posts').select('*').order('created_at', { ascending: true }).order('id', { ascending: true }).then(({ data }) => {
          if (!alive || !Array.isArray(data)) return;
          setPosts(data.map(toUi).reverse());
        });
      })
      .subscribe();
    return () => { alive = false; supabase.removeChannel(channel) };
  }, []);
  const ownerKeyRef = useRef(getOwnerKey());
  const mineFilter = p => p.mine || p.ownerKey === ownerKeyRef.current;
  const update = (id, fn) => {
    let next;
    setPosts(ps => ps.map(p => {
      if (p.id !== id) return p;
      next = fn(p);
      return next;
    }));
    if (!next) return;
    const payload = {};
    if (next.comments !== undefined) payload.comments = next.comments;
    if (next.v !== undefined) payload.votes = next.v;
    if (next.hugs !== undefined) payload.hugs = next.hugs;
    if (!Object.keys(payload).length) return;
    supabase.from('posts').update(payload).eq('id', id);
  };
  const save = (body, tag) => {
    const post = { room, nick, d: myDay, tag: tag || null, body, hugs: 0, votes: [0, 0], comments: [] };
    supabase.from('posts').insert({ ...post, owner_key: ownerKeyRef.current }).select().then(({ data, error }) => {
      if (error || !data || !data.length) return;
      const row = data[0];
      setMyKeys(k => ({ ...k, [row.id]: { ownerKey: ownerKeyRef.current } }));
      setPosts(ps => [{ ...toUi(row), mine: true }, ...ps]);
      setWriting(false);
      document.querySelector('main')?.scrollTo(0, 0);
    });
  };
  if (!entered) return <Onboard initial={nick} enter={(n, ok) => { setNick(n); try { localStorage.setItem('dc-verified', ok ? '1' : '') } catch (e) {} setEntered(true) }} />;
  const mine = posts.filter(mineFilter);
  const comments = posts.reduce((s, p) => s + p.comments.filter(c => c.startsWith(nick + ': ')).length, 0);
  let secrets = 0, verified = false; try { secrets = (JSON.parse(localStorage.getItem('dc-letters')) || []).length; verified = !!localStorage.getItem('dc-verified') } catch (e) {}
  return <div className="relative mx-auto h-full max-w-[430px] flex flex-col overflow-hidden">
    <header className="px-5 pt-5 pb-3"><h1 className="text-xl leading-snug">{tab === 'rec' ? <>이별 후 D+{myDay}일째,<br />오늘도 잘 버텼어요</> : tab === 'talk' ? '수다방' : '마이'}</h1></header>
    {tab === 'talk' && <div className="px-5 pb-3 space-y-2">
      <div className="flex gap-2 overflow-x-auto py-1">{Object.entries(ROOMS).map(([k, [name]]) => <button key={k} aria-pressed={k === room} onClick={() => { setRoom(k); document.querySelector('main')?.scrollTo(0, 0) }} className={'shrink-0 px-4 py-2 rounded-full text-sm ' + (k === room ? 'bg-lav text-bg' : 'bg-soft')}>{name}</button>)}</div>
      <div className="rounded-2xl bg-peach px-4 py-2 text-sm" role="status">{ROOMS[room][1]}</div>
    </div>}
    <main key={tab} className="flex-1 overflow-y-auto px-5 pb-24">
      {tab === 'rec' && <Record start={start} now={now} best={best} reset={() => setStart(Date.now())} />}
      {tab === 'talk' && <div className="space-y-4">{posts.filter(p => p.room === room).map(p => <Post key={p.id} p={p} update={update} nick={nick} />)}</div>}
      {tab === 'me' && <div className="space-y-4">
        <Card className="bg-soft text-center">
          <div className="text-3xl">🌷</div>
          <h2 className="mt-1">{nick}</h2>
          <span className="inline-block mt-2 px-3 py-1 rounded-full bg-peach text-xs">{verified ? '✓ 여성 인증 완료 (체험)' : '미인증 둘러보기'}</span>
          {!verified && <button onClick={() => setEntered(false)} className="block mx-auto mt-2 text-sm underline">인증하러 가기</button>}
        </Card>
        <div className="grid grid-cols-3 gap-2 text-center">{[['내가 쓴 글', mine.length], ['내가 쓴 댓글', comments], ['X에게 남긴 기록', secrets]].map(([l, n]) => <div key={l} className="rounded-2xl bg-card border border-soft py-4"><div className="serif text-2xl">{n}</div><div className="text-xs text-sub">{l}</div></div>)}</div>
        <h2>내가 쓴 글</h2>
        {mine.length ? mine.map(p => <Post key={p.id} p={p} update={update} nick={nick} />) : <p className="text-sm text-sub">수다방에서 첫 마음을 남겨 보세요.</p>}
      </div>}
    </main>
    {tab === 'talk' && <button aria-label="새 글 쓰기" onClick={() => setWriting(true)} className="absolute right-5 bottom-20 w-14 h-14 rounded-full bg-lav text-bg text-3xl shadow-lg">+</button>}
    <nav className="grid grid-cols-3 bg-card border-t border-soft">{[['rec', '📔', '나만의 기록'], ['talk', '💬', '수다방'], ['me', '🌷', '마이']].map(([k, e, l]) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)} className={'py-2 text-xs ' + (tab === k ? 'text-lav font-bold' : 'text-sub')}><div className={'mx-auto w-12 rounded-full text-lg ' + (tab === k ? 'bg-soft' : '')}>{e}</div>{l}</button>)}</nav>
    {writing && <Write room={room} close={() => setWriting(false)} save={save} />}
  </div>;
}

export default App;
