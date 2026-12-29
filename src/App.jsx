<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>새벽서랍</title>
<meta name="claude:search" content="이별 후 마음을 돌보는 모바일 커뮤니티 앱 프로토타입. 연락 참기 타이머, 하루 기록, 비공개 편지, 테마별 익명 수다방이 있다. 크림색 바탕에 라벤더와 살구색을 쓴 새벽 감성 디자인.">
<link href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&family=Gowun+Dodum&display=swap" rel="stylesheet">
<script src="https://cdn.tailwindcss.com/3.4.17"></script>
<script>tailwind.config={theme:{extend:{colors:{bg:'var(--bg)',card:'var(--card)',ink:'var(--ink)',sub:'var(--sub)',lav:'var(--lav)',soft:'var(--soft)',peach:'var(--peach)'}}}}</script>
<style>
:root{box-sizing:border-box;color-scheme:light;--bg:#fcf8f0;--card:#fffefb;--ink:#3d3550;--sub:#7d748c;--lav:#7a66a8;--soft:#eee8f7;--peach:#fbe0cf;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){color-scheme:dark;--bg:#1f1b29;--card:#2a2536;--ink:#f3edf9;--sub:#b0a6c0;--lav:#b9a5e6;--soft:#383047;--peach:#57403a}}
:root[data-theme="dark"]{color-scheme:dark;--bg:#1f1b29;--card:#2a2536;--ink:#f3edf9;--sub:#b0a6c0;--lav:#b9a5e6;--soft:#383047;--peach:#57403a}
html,body,#root{height:100%;margin:0}
body{background:var(--bg);color:var(--ink);font-family:'Gowun Dodum',system-ui,sans-serif}
h1,h2,.serif{font-family:'Gowun Batang',serif}
button:focus-visible,textarea:focus-visible,input:focus-visible{outline:2px solid var(--lav);outline-offset:2px}
</style>
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-192.png">
<meta name="theme-color" content="#fcf8f0">
</head>
<body>
<div id="root"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.26.4/babel.min.js"></script>
<script type="text/babel" data-presets="react">
const {useState,useEffect}=React;
const DAY=864e5;
function useStored(key,init){
  const [v,set]=useState(()=>{try{const s=localStorage.getItem(key);if(s)return JSON.parse(s)}catch(e){}return typeof init==='function'?init():init});
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(v))}catch(e){}},[key,v]);
  return [v,set];
}
const ROOMS={
 free:['💬 이별한 여자들 방','무슨 이야기든 편하게. 오늘 있었던 일을 나눠요.'],
 back:['🔮 재회가능성 토론방','상황과 상대의 행동을 적어 주세요. 투표와 의견은 참고만, 결정은 내가 해요.'],
 t:['🤖 T식 위로방','감정은 잠시 내려두고 현실 분석. 팩폭은 상황에만, 사람은 공격하지 않기.'],
 f:['🥺 F식 위로방','이유 불문 당신 편. 해결책 대신 공감과 토닥임만 건네요.']};
const PAINS=['연락하고 싶어요','잠이 안 와요','자꾸 떠올라요','너무 외로워요','자꾸 자책해요','밥이 안 넘어가요'];
const S=(id,room,nick,d,body,c,v)=>({id,room,nick,d,body,comments:[c],hugs:(id*17)%60+9,v});
const SEED=[
 S(101,'free','다정한 고양이',3,'새벽 3시만 되면 눈이 떠져요. 습관처럼 그 사람 프로필을 확인하고, 바뀐 게 없으면 안심했다가 또 서운해져요.','저도 그랬어요. 숨김 처리하고 조금 잘 자게 됐어요.'),
 S(102,'free','씩씩한 고래',112,'밥이 안 넘어가던 제가 오늘 떡볶이 2인분을 먹었어요. 진짜 지나가긴 하네요.','이 글 읽고 힘났어요!'),
 S(103,'back','수줍은 토끼',27,'4년 만나고 헤어졌는데 “잘 지내?” 한마디가 왔어요. 헤어진 이유는 잦은 거짓말이었고, 사과는 없었어요. 가능성 있을까요?','사과도 변화도 없다면 안부일 뿐일 수 있어요.',[5,23]),
 S(104,'back','느긋한 거북이',18,'서로 취업 준비로 지쳐서 헤어졌어요. 어제 제 스토리를 다 보고, 친구에게 제 안부를 물었대요.','상황이 달라진 뒤 직접 연락이 오는지 보세요.',[19,11]),
 S(105,'t','냉철한 부엉이',11,'바쁘다며 연락을 줄이더니 헤어지재요. 그런데 제 연락은 다 읽어요. 팩폭 부탁해요.','읽는 건 쉽고, 만나러 오는 건 선택이에요. 선택하지 않은 쪽을 기준으로 계획을 세워요.'),
 S(106,'t','담담한 여우',40,'헤어진 지 40일인데 아직 커플 사진을 못 지웠어요. 현실적인 방법 있나요?','백업 폴더로 옮기고 앱에서 숨기기. 삭제는 나중에 결정해도 돼요. 10분이면 끝나요.'),
 S(107,'f','여린 다람쥐',6,'제가 더 잘했으면 안 헤어졌을까요? 마지막에 화낸 게 자꾸 생각나요.','얼마나 애썼으면 화까지 났겠어요. 당신 탓만이 아니에요. 꼭 안아 줄게요.'),
 S(108,'f','포근한 펭귄',15,'퇴근길에 같이 듣던 노래가 나와서 지하철에서 펑펑 울었어요. 창피해요.','창피하긴요, 그만큼 진심이었던 거예요. 오늘 정말 고생했어요.')];
const WORDS=['지금 아픈 건 그만큼 진심이었다는 뜻이에요.','오늘은 잘 지내지 않아도 괜찮아요.','보내지 않은 메시지만큼 당신은 단단해졌어요.','천천히 가도 괜찮아요. 마음에는 마감일이 없어요.'];
const MOODS={'눈물남':'💧','화남':'🔥','공허함':'🌫️','담담함':'🍃','조금 괜찮음':'🌱'};
const BADGES=[1,3,7,14,30,100];
const Card=({children,className='bg-card'})=><div className={'rounded-3xl p-5 border border-soft '+className}>{children}</div>;
const input='flex-1 min-w-0 rounded-full bg-bg border border-soft px-4 py-2 text-base';
const btn='px-4 py-2 rounded-full bg-lav text-bg disabled:opacity-40';
const enterKey=fn=>e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing)fn()};
const today=(t=Date.now())=>new Date(t).toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'short'});

function Record({start,reset,now,best}){
  const [logs,setLogs]=useStored('dc-logs',[]);
  const [letters,setLetters]=useStored('dc-letters',[]);
  const [mood,setMood]=useState('');
  const [item,setItem]=useState('');
  const [done,setDone]=useState([]);
  const [letter,setLetter]=useState('');
  const [ask,setAsk]=useState(false);
  const [w,setW]=useState(()=>new Date().getDate()%WORDS.length);
  const t=Math.max(0,now-start), days=Math.floor(t/DAY);
  const units=[[days,'일'],[Math.floor(t/36e5)%24,'시간'],[Math.floor(t/6e4)%60,'분'],[Math.floor(t/1e3)%60,'초']];
  const add=()=>{if(item.trim()){setDone([...done,item.trim()]);setItem('')}};
  const save=()=>{
    const date=today(), all=item.trim()?[...done,item.trim()]:done;
    setLogs(l=>{const old=l.find(x=>x.date===date);return [{date,mood:mood||old?.mood||'',done:[...(old?.done||[]),...all]},...l.filter(x=>x.date!==date)]});
    setMood('');setDone([]);setItem('');
  };
  const seal=()=>{if(!letter.trim())return;setLetters(l=>[{id:Date.now(),text:letter.trim()},...l]);setLetter('')};
  return <div className="space-y-5">
    <Card className="bg-soft text-center">
      <div aria-hidden="true" className="mx-auto w-16 h-16 rounded-full" style={{background:'var(--card)',boxShadow:`inset ${-64*(0.2+0.8*Math.min(days/30,1))}px 0 0 var(--peach), 0 0 24px var(--peach)`}}/>
      <h2 className="mt-3">연락 참기, 달이 차오르는 중</h2>
      <div className="mt-2 flex justify-center gap-3" role="timer">{units.map(([n,u])=><div key={u} className="min-w-[3rem]"><div className="serif text-3xl tabular-nums">{n}</div><div className="text-xs text-sub">{u}</div></div>)}</div>
      <div className="mt-3 flex flex-wrap justify-center gap-1 text-xs">{BADGES.map(n=><span key={n} className={'px-2 py-1 rounded-full '+(best>=n?'bg-peach':'text-sub border border-dashed border-lav')}>{n}일{best>=n?' 달성':''}</span>)}</div>
      {ask?<div className="mt-3 flex gap-2 justify-center items-center text-sm">다시 시작할까요?<button onClick={()=>{reset();setAsk(false)}} className={btn}>네</button><button onClick={()=>setAsk(false)}>취소</button></div>
      :<button onClick={()=>setAsk(true)} className="mt-3 text-sm text-sub underline">연락해 버렸어요</button>}
    </Card>
    <Card className="bg-peach">
      <p className="serif leading-relaxed">{WORDS[w]}</p>
      <button onClick={()=>setW((w+1)%WORDS.length)} className="mt-2 text-sm underline">다른 말 듣기</button>
    </Card>
    <Card>
      <h2>오늘의 기분</h2>
      <div className="grid grid-cols-5 gap-1 my-3">{Object.entries(MOODS).map(([k,e])=><button key={k} aria-pressed={mood===k} onClick={()=>setMood(k)} className={'rounded-2xl py-2 text-[11px] border-2 '+(mood===k?'border-lav bg-soft':'border-transparent')}><div className="text-2xl">{e}</div>{k}</button>)}</div>
      <h2 className="mb-2">오늘 나를 위해 한 일</h2>
      <div className="flex gap-2 text-sm"><input value={item} onChange={e=>setItem(e.target.value)} onKeyDown={enterKey(add)} placeholder="밥 한 끼 챙겨 먹기" aria-label="오늘 한 일" className={input}/><button onClick={add} className={btn}>추가</button></div>
      <ul className="mt-2 space-y-1 text-sm">{done.map((d,i)=><li key={i} className="flex justify-between">✓ {d}<button onClick={()=>setDone(done.filter((_,j)=>j!==i))} className="text-sub">빼기</button></li>)}</ul>
      <button disabled={!mood&&!done.length&&!item.trim()} onClick={save} className={'mt-3 w-full '+btn}>오늘 기록 저장</button>
    </Card>
    <section className="space-y-2">
      <h2>나의 하루 기록</h2>
      {!logs.length&&<p className="text-sm text-sub">기분이나 한 일을 저장하면 날짜별로 쌓여요.</p>}
      {logs.map(l=><Card key={l.date}><div className="text-sm">{l.date} {l.mood&&`${MOODS[l.mood]} ${l.mood}`}</div>{l.done.map((d,i)=><div key={i} className="text-sm text-sub mt-1 break-words">✓ {d}</div>)}</Card>)}
    </section>
    <section className="space-y-3">
      <h2>X에게 하고 싶은 말</h2>
      <p className="text-sm text-sub">이 글은 오직 나만 볼 수 있는 감정 쓰레기통이에요. 누구에게도 전송되지 않아요.</p>
      <textarea value={letter} onChange={e=>setLetter(e.target.value)} rows={4} aria-label="X에게 하고 싶은 말" placeholder="보내지 않을 말을 여기에 쏟아 주세요." className="w-full rounded-2xl bg-card border border-soft p-3 text-base"/>
      <button disabled={!letter.trim()} onClick={seal} className={'w-full '+btn}>마음 비우기(저장)</button>
      {letters.map(l=><details key={l.id} className="rounded-2xl border border-lav bg-card overflow-hidden">
        <summary className="list-none cursor-pointer">
          <div aria-hidden="true" className="h-12 bg-peach" style={{clipPath:'polygon(0 0,100% 0,50% 100%)'}}/>
          <div className="px-4 pb-3 text-sm text-center">✉️ {today(l.id)}의 편지 · 눌러서 열기</div>
        </summary>
        <p className="px-4 pb-3 text-sm whitespace-pre-wrap break-words">{l.text}</p>
        <button onClick={()=>setLetters(a=>a.filter(x=>x.id!==l.id))} className="px-4 pb-3 text-xs text-sub underline">이 편지 지우기</button>
      </details>)}
    </section>
  </div>;
}

function Post({p,update,nick}){
  const [text,setText]=useState('');
  const add=()=>{if(!text.trim())return;update(p.id,x=>({...x,comments:[...x.comments,nick+': '+text.trim()]}));setText('')};
  const vote=i=>update(p.id,x=>{const v=[...(x.v||[0,0])];if(x.my!=null)v[x.my]--;const my=x.my===i?null:i;if(my!=null)v[my]++;return {...x,v,my}});
  return <Card>
    <div className="flex items-center gap-2 text-sm"><b>{p.nick}</b><span className="px-2 py-0.5 rounded-full bg-peach text-xs">D+{p.d}</span></div>
    {p.tag&&<div className="mt-2 inline-block px-3 py-1 rounded-full border border-lav text-lav text-xs">지금 가장 힘든 점: {p.tag}</div>}
    <p className="my-3 leading-relaxed whitespace-pre-wrap break-words">{p.body}</p>
    {p.room==='back'&&<div className="grid grid-cols-2 gap-2 mb-3 text-sm">{['재회 가능','단호히 손절'].map((l,i)=><button key={l} aria-pressed={p.my===i} onClick={()=>vote(i)} className={'py-2 rounded-2xl border-2 '+(p.my===i?'border-lav bg-soft':'border-soft')}>{l} {p.v?.[i]||0}</button>)}</div>}
    <button aria-pressed={!!p.hugged} onClick={()=>update(p.id,x=>({...x,hugged:!x.hugged,hugs:x.hugs+(x.hugged?-1:1)}))} className={'px-3 py-2 rounded-full text-sm '+(p.hugged?'bg-lav text-bg':'bg-soft')}>🤗 안아주기 {p.hugs}</button>
    <div className="mt-3 space-y-2 text-sm">
      {p.comments.map((c,i)=><div key={i} className="rounded-2xl bg-bg px-3 py-2 break-words">{c}</div>)}
      <div className="flex gap-2"><input value={text} onChange={e=>setText(e.target.value)} onKeyDown={enterKey(add)} placeholder="댓글 남기기" aria-label="댓글" className={input}/><button onClick={add} className={btn}>남기기</button></div>
    </div>
  </Card>;
}

function Write({room,close,save}){
  const [body,setBody]=useState('');
  const [tag,setTag]=useState('');
  return <div className="absolute inset-0 z-20 bg-black/40 flex items-end" onClick={close}>
    <div role="dialog" aria-label="새 글 쓰기" onClick={e=>e.stopPropagation()} className="w-full max-h-full overflow-y-auto bg-card rounded-t-3xl p-5 space-y-3">
      <div className="flex justify-between"><h2>{ROOMS[room][0]}에 쓰기</h2><button onClick={close} className="text-sub">닫기</button></div>
      <div className="text-sm">지금 가장 힘든 점</div>
      <div className="flex flex-wrap gap-2">{PAINS.map(t=><button key={t} aria-pressed={t===tag} onClick={()=>setTag(t===tag?'':t)} className={'px-3 py-1.5 rounded-full text-sm border '+(t===tag?'border-lav bg-peach':'border-soft')}>{t}</button>)}</div>
      <textarea autoFocus value={body} onChange={e=>setBody(e.target.value)} maxLength={500} rows={5} placeholder="이름이나 연락처는 빼고 적어 주세요." className="w-full rounded-2xl bg-bg border border-soft p-3 text-base"/>
      <button disabled={!body.trim()} onClick={()=>save(body.trim(),tag)} className={'w-full '+btn}>익명으로 올리기</button>
    </div>
  </div>;
}

function Onboard({initial,enter}){
  const [name,setName]=useState(initial);
  const [photo,setPhoto]=useState('');
  const pick=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>setPhoto(r.result);r.readAsDataURL(f)};
  return <div className="mx-auto h-full max-w-[430px] overflow-y-auto px-6 py-8 space-y-4">
    <div className="text-center text-4xl">🌙</div>
    <h1 className="text-xl text-center leading-relaxed">이곳은 이별의 아픔을 겪는<br/>여성들만의 안전한 공간입니다</h1>
    <label className="block text-sm">닉네임
      <input value={name} onChange={e=>setName(e.target.value)} maxLength={12} className="mt-1 w-full rounded-full bg-card border border-soft px-4 py-3 text-base"/>
    </label>
    <Card>
      <h2 className="text-base">여성 전용 안심 인증</h2>
      <p className="text-sm text-sub my-2 leading-relaxed">주민등록번호 뒷자리 첫 숫자(2 또는 4)만 보이게 하고 <b>사진, 이름, 주소, 나머지 번호는 모두 가려 주세요.</b></p>
      <p className="text-xs text-sub mb-3">체험판이라 실제 신분증은 올리지 마세요. 사진은 전송하거나 저장하지 않고, 본인 확인도 하지 않아요.</p>
      <label className="block rounded-2xl border-2 border-dashed border-lav p-3 text-center text-sm cursor-pointer focus-within:ring-2">
        {photo?<img src={photo} alt="선택한 인증 사진 미리보기" className="mx-auto max-h-32 rounded-xl"/>:'📷 인증 사진 선택'}
        <input type="file" accept="image/*" onChange={pick} className="sr-only"/>
      </label>
    </Card>
    <button disabled={!name.trim()||!photo} onClick={()=>enter(name.trim(),true)} className="w-full py-3 rounded-full bg-lav text-bg disabled:opacity-40">체험 인증하고 시작하기</button>
    <button onClick={()=>enter(name.trim()||initial,false)} className="block mx-auto text-xs text-sub underline">인증 건너뛰고 둘러보기</button>
  </div>;
}

function App(){
  const [entered,setEntered]=useStored('dc-entered',false);
  const [born]=useStored('dc-born',()=>Date.now()-14*DAY);
  const [start,setStart]=useStored('dc-start',()=>Date.now()-14*DAY);
  const [nick,setNick]=useStored('dc-nick',()=>['포근한 ','느긋한 ','반짝이는 '][Math.floor(Math.random()*3)]+['여우','펭귄','다람쥐'][Math.floor(Math.random()*3)]);
  const [posts,setPosts]=useStored('dc-posts2',()=>{
    let old=[];try{old=JSON.parse(localStorage.getItem('dc-posts'))||[]}catch(e){}
    return [...old.filter(p=>p.mine||p.comments.some(c=>c.startsWith(nick+': '))).map(p=>({...p,room:p.cat==='재회고민'?'back':'free'})),...SEED];
  });
  const [best,setBest]=useStored('dc-best',14);
  const [tab,setTab]=useState('rec');
  const [room,setRoom]=useState('free');
  const [writing,setWriting]=useState(false);
  const [now,setNow]=useState(Date.now());
  useEffect(()=>{const i=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(i)},[]);
  const days=Math.floor((now-start)/DAY), myDay=Math.floor((now-born)/DAY);
  useEffect(()=>{if(days>best)setBest(days)},[days]);
  const update=(id,fn)=>setPosts(ps=>ps.map(p=>p.id===id?fn(p):p));
  const save=(body,tag)=>{setPosts(ps=>[{id:Date.now(),room,nick,d:myDay,tag,body,hugs:0,comments:[],mine:true},...ps]);setWriting(false);document.querySelector('main')?.scrollTo(0,0)};
  if(!entered)return <Onboard initial={nick} enter={(n,ok)=>{setNick(n);try{localStorage.setItem('dc-verified',ok?'1':'')}catch(e){}setEntered(true)}}/>;
  const mine=posts.filter(p=>p.mine);
  const comments=posts.reduce((s,p)=>s+p.comments.filter(c=>c.startsWith(nick+': ')).length,0);
  let secrets=0,verified=false;try{secrets=(JSON.parse(localStorage.getItem('dc-letters'))||[]).length;verified=!!localStorage.getItem('dc-verified')}catch(e){}
  return <div className="relative mx-auto h-full max-w-[430px] flex flex-col overflow-hidden">
    <header className="px-5 pt-5 pb-3"><h1 className="text-xl leading-snug">{tab==='rec'?<>이별 후 D+{myDay}일째,<br/>오늘도 잘 버텼어요</>:tab==='talk'?'수다방':'마이'}</h1></header>
    {tab==='talk'&&<div className="px-5 pb-3 space-y-2">
      <div className="flex gap-2 overflow-x-auto py-1">{Object.entries(ROOMS).map(([k,[name]])=><button key={k} aria-pressed={k===room} onClick={()=>{setRoom(k);document.querySelector('main')?.scrollTo(0,0)}} className={'shrink-0 px-4 py-2 rounded-full text-sm '+(k===room?'bg-lav text-bg':'bg-soft')}>{name}</button>)}</div>
      <div className="rounded-2xl bg-peach px-4 py-2 text-sm" role="status">{ROOMS[room][1]}</div>
    </div>}
    <main key={tab} className="flex-1 overflow-y-auto px-5 pb-24">
      {tab==='rec'&&<Record start={start} now={now} best={best} reset={()=>setStart(Date.now())}/>}
      {tab==='talk'&&<div className="space-y-4">{posts.filter(p=>p.room===room).map(p=><Post key={p.id} p={p} update={update} nick={nick}/>)}</div>}
      {tab==='me'&&<div className="space-y-4">
        <Card className="bg-soft text-center">
          <div className="text-3xl">🌷</div>
          <h2 className="mt-1">{nick}</h2>
          <span className="inline-block mt-2 px-3 py-1 rounded-full bg-peach text-xs">{verified?'✓ 여성 인증 완료 (체험)':'미인증 둘러보기'}</span>
          {!verified&&<button onClick={()=>setEntered(false)} className="block mx-auto mt-2 text-sm underline">인증하러 가기</button>}
        </Card>
        <div className="grid grid-cols-3 gap-2 text-center">{[['내가 쓴 글',mine.length],['내가 쓴 댓글',comments],['X에게 남긴 기록',secrets]].map(([l,n])=><div key={l} className="rounded-2xl bg-card border border-soft py-4"><div className="serif text-2xl">{n}</div><div className="text-xs text-sub">{l}</div></div>)}</div>
        <h2>내가 쓴 글</h2>
        {mine.length?mine.map(p=><Post key={p.id} p={p} update={update} nick={nick}/>):<p className="text-sm text-sub">수다방에서 첫 마음을 남겨 보세요.</p>}
      </div>}
    </main>
    {tab==='talk'&&<button aria-label="새 글 쓰기" onClick={()=>setWriting(true)} className="absolute right-5 bottom-20 w-14 h-14 rounded-full bg-lav text-bg text-3xl shadow-lg">+</button>}
    <nav className="grid grid-cols-3 bg-card border-t border-soft">{[['rec','📔','나만의 기록'],['talk','💬','수다방'],['me','🌷','마이']].map(([k,e,l])=><button key={k} aria-current={tab===k?'page':undefined} onClick={()=>setTab(k)} className={'py-2 text-xs '+(tab===k?'text-lav font-bold':'text-sub')}><div className={'mx-auto w-12 rounded-full text-lg '+(tab===k?'bg-soft':'')}>{e}</div>{l}</button>)}</nav>
    {writing&&<Write room={room} close={()=>setWriting(false)} save={save}/>}
  </div>;
}
ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
</script>
<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')</script>
</body>
</html>
