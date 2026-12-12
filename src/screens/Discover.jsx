import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../store.jsx';
import { RECIPES, recipeById } from '../data.js';
import { BackButton, Btn, BottomBar, Empty, Glass, LargeTitle, Photo, Pills, SearchField, SectionHead, Segmented, StatusBar, Toolbar } from '../ui.jsx';
import Icon from '../Icon.jsx';

const today = () => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

export function Home() {
  const { s, push, d } = useApp();
  const hero = recipeById('butterfly');
  const cont = s.continue && recipeById(s.continue.recipe);
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar start={<Glass icon="bell" label="الإشعارات" onClick={() => push('notifications')} />} />
        <LargeTitle title="اليوم" eyebrow={today()} />
        <button className="today-card" onClick={() => push('recipe', { id: hero.id })}>
          <img src={hero.photo} alt="" />
          <span className="today-scrim" />
          <span className="today-cap">
            <small>وصفة اليوم</small>
            <strong>{hero.title}</strong>
            <em>{hero.minutes} دقائق · {hero.level} · الأكثر تجربةً في المجتمع هذا الأسبوع</em>
          </span>
        </button>
        {cont && (
          <>
            <SectionHead title="تابع من حيث وقفت" />
            <button className="continue-card card" onClick={() => push('brew', { id: cont.id, step: s.continue.step })}>
              <img src={cont.photo} alt="" />
              <span className="cc-main">
                <strong>{cont.title}</strong>
                <small>الخطوة {s.continue.step + 1} من {cont.steps.length}</small>
                <span className="progress"><i style={{ width: `${((s.continue.step + 1) / cont.steps.length) * 100}%` }} /></span>
              </span>
              <span className="play-dot"><Icon name="play" size={18} /></span>
            </button>
          </>
        )}
        <SectionHead title="تعلّم من المجتمع" action="عرض الكل" onAction={() => d({ type: 'goTab', tab: 'community' })} />
        <div className="h-scroll">
          {s.posts.slice(0, 4).map((p) => (
            <button key={p.id} className="mini-post" onClick={() => d({ type: 'goTab', tab: 'community' })}>
              <Photo src={p.photo} className="r20" />
              <strong>{p.name}</strong>
              <small>{p.text.slice(0, 38)}…</small>
            </button>
          ))}
        </div>
        <SectionHead title="من المتجر" action="تسوّق" onAction={() => d({ type: 'goTab', tab: 'store' })} />
        <button className="row-card card" onClick={() => d({ type: 'goTab', tab: 'store', route: { name: 'product', params: { id: 'p-blackcurrant' } } })}>
          <img src={`${import.meta.env.BASE_URL}img/blackcurrant.jpg`} alt="" />
          <span><strong>منقوع التوت الأسود</strong><small>مختارات الشتاء · 40 ر.س</small></span>
          <Icon name="chev" size={18} className="muted" />
        </button>
      </div>
    </div>
  );
}

const FILTERS = ['الكل', 'ساخن', 'مثلّج', 'أعشاب', 'ماتشا'];

export function Recipes() {
  const { s, d, push } = useApp();
  const [q, setQ] = useState('');
  const [f, setF] = useState('الكل');
  const list = useMemo(() => RECIPES.filter((r) => (f === 'الكل' || r.type === f) && (!q || r.title.includes(q.trim()) || r.ingredients.some(([n]) => n.includes(q.trim())))), [q, f]);
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar start={<Glass icon="bookmark" label="المحفوظات" onClick={() => push('saved')} />} />
        <LargeTitle title="الوصفات" />
        <SearchField value={q} onChange={setQ} placeholder="ابحث عن وصفة أو مكوّن" />
        <Pills items={FILTERS} value={f} onChange={setF} />
        {list.length ? (
          <div className="grid">
            {list.map((r) => <RecipeCard key={r.id} r={r} saved={s.saved.includes(r.id)} onSave={() => d({ type: 'save', id: r.id })} onOpen={() => push('recipe', { id: r.id })} />)}
          </div>
        ) : (
          <Empty icon="search" title="ما لقينا وصفة" text={`جرّب كلمة أخرى، أو اختر «الكل» بدل «${f}».`} action="عرض كل الوصفات" onAction={() => { setQ(''); setF('الكل'); }} />
        )}
      </div>
    </div>
  );
}

export function RecipeCard({ r, saved, onSave, onOpen }) {
  return (
    <article className="recipe-card">
      <button className="rc-open" onClick={onOpen} aria-label={r.title}>
        <Photo src={r.photo} className="r22 square" />
      </button>
      <span className="rc-save"><Glass icon="bookmark" small active={saved} label={saved ? 'إزالة من المحفوظات' : 'حفظ'} onClick={onSave} /></span>
      <button className="rc-text" onClick={onOpen}>
        <strong>{r.title}</strong>
        <small>{r.minutes} د · {r.level}</small>
      </button>
    </article>
  );
}

export function RecipeDetail({ id }) {
  const { s, d, push, toast } = useApp();
  const r = recipeById(id);
  const [tab, setTab] = useState('المكونات');
  const saved = s.saved.includes(id);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: r.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); toast('نسخنا الرابط'); }
    } catch { /* cancelled */ }
  };
  return (
    <div className="screen bg-plain">
      <div className="hero"><img src={r.photo} alt={r.title} /></div>
      <StatusBar onMedia />
      <div className="float-toolbar">
        <div className="tb-start"><Glass icon="share" label="مشاركة" onClick={share} /><Glass icon="bookmark" active={saved} label="حفظ" onClick={() => { d({ type: 'save', id }); toast(saved ? 'أزلناها من المحفوظات' : 'انحفظت في المحفوظات'); }} /></div>
        <div className="tb-end"><BackButton /></div>
      </div>
      <div className="content-sheet">
        <header className="dt-head"><h1>{r.title}</h1><p>وصفة شاركتها {r.author} من مجتمع ورف</p></header>
        <div className="stats">
          <div><small>الوقت</small><strong>{r.minutes} د</strong></div>
          <div><small>الصعوبة</small><strong>{r.level}</strong></div>
          <div><small>الكمية</small><strong>{r.serves}</strong></div>
        </div>
        <Segmented label="محتوى الوصفة" items={['المكونات', 'الخطوات', 'الفيديو']} value={tab} onChange={setTab} />
        {tab === 'المكونات' && (
          <>
          <figure className="ing-photo">
            <img src={`${import.meta.env.BASE_URL}img/ing-${r.id}.jpg`} alt={`مكونات ${r.title}`} loading="lazy" />
            <figcaption>كل اللي تحتاجه · {r.ingredients.length} مكونات</figcaption>
          </figure>
          <div className="group">{r.ingredients.map(([n, q]) => <div className="row" key={n}><span className="row-main"><span className="row-title">{n}</span></span><span className="row-value">{q}</span></div>)}</div>
          </>
        )}
        {tab === 'الخطوات' && (
          <ol className="steps">{r.steps.map((st, i) => <li key={i}><span className="num">{i + 1}</span><p>{st.text}{st.seconds ? <small><Icon name="timer" size={14} /> {Math.round(st.seconds / 60) || 1} د</small> : null}</p></li>)}</ol>
        )}
        {tab === 'الفيديو' && (
          <button className="video" onClick={() => toast('الفيديو تجريبي في هذا النموذج')}>
            <img src={r.photo} alt="" /><span className="video-play"><Icon name="play" size={28} /></span><span className="video-time">1:42</span>
          </button>
        )}
      </div>
      <BottomBar><Btn block onClick={() => push('brew', { id })} icon="timer">ابدأ وضع التحضير</Btn></BottomBar>
    </div>
  );
}

const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

export function Brew({ id, step: startStep = 0 }) {
  const { d, pop } = useApp();
  const r = recipeById(id);
  const [i, setI] = useState(startStep);
  const [done, setDone] = useState(false);
  const st = r.steps[i];
  const [left, setLeft] = useState(st.seconds || 0);
  const [running, setRunning] = useState(false);
  useEffect(() => { setLeft(r.steps[i].seconds || 0); setRunning(false); d({ type: 'progress', recipe: id, step: i }); }, [i]); // eslint-disable-line
  useEffect(() => {
    if (!running) return;
    if (left <= 0) { setRunning(false); navigator.vibrate?.(200); return; }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left]);
  if (done) {
    return (
      <div className="screen bg-plain brew-done">
        <StatusBar />
        <div className="done-art"><img src={r.photo} alt="" /></div>
        <h1>بالعافية!</h1>
        <p>خلّصت {r.title}. كسبت 10 نقاط في مكافآت ورف.</p>
        <div className="stack wide">
          <Btn block onClick={() => { d({ type: 'brewDone' }); d({ type: 'popToRoot' }); d({ type: 'goTab', tab: 'community' }); d({ type: 'sheet', sheet: { name: 'newPost', recipe: id } }); }} icon="share">شارك كوبك في المجتمع</Btn>
          <Btn kind="plain" block onClick={() => { d({ type: 'brewDone' }); pop(); }}>رجوع للوصفة</Btn>
        </div>
      </div>
    );
  }
  const total = st.seconds || 0;
  const pct = total ? left / total : 0;
  const R = 116, CIRC = 2 * Math.PI * R;
  return (
    <div className="screen bg-plain">
      <StatusBar />
      <div className="content brew">
        <Toolbar start={<span className="muted strong">الخطوة {i + 1} من {r.steps.length}</span>} end={<Glass icon="xmark" label="إغلاق" onClick={pop} />} />
        <div className="seg-progress">{r.steps.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
        <div className="brew-text fade-up" key={i}><h1>{st.text}</h1>{st.tip && <p>{st.tip}</p>}</div>
        {total ? (
          <div className="timer">
            <svg viewBox="0 0 248 248" width="248" height="248" aria-hidden="true">
              <circle cx="124" cy="124" r={R} className="ring-bg" />
              <circle cx="124" cy="124" r={R} className="ring" strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - pct)} />
            </svg>
            <div className="timer-text" role="timer" aria-live="off"><b>{mmss(left)}</b><small>{left === 0 ? 'خلص الوقت ✓' : `من ${mmss(total)}`}</small></div>
            <div className="timer-ctl">
              <Btn kind="tinted" size="md" icon={running ? 'pause' : 'play'} onClick={() => { if (left === 0) setLeft(total); setRunning(!running); }}>{running ? 'إيقاف مؤقت' : left === total ? 'ابدأ المؤقّت' : left === 0 ? 'من جديد' : 'استئناف'}</Btn>
              <Btn kind="gray" size="md" icon="reset" onClick={() => { setRunning(false); setLeft(total); }}>إعادة</Btn>
            </div>
          </div>
        ) : (
          <div className="brew-photo"><img src={`${import.meta.env.BASE_URL}img/ing-${r.id}.jpg`} alt="" /></div>
        )}
      </div>
      <div className="brew-nav">
        <Btn block onClick={() => (i < r.steps.length - 1 ? setI(i + 1) : setDone(true))}>{i < r.steps.length - 1 ? 'الخطوة التالية' : 'انتهيت'}</Btn>
        <Btn kind="gray" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>السابقة</Btn>
      </div>
    </div>
  );
}

export function Saved() {
  const { s, d, push } = useApp();
  const list = RECIPES.filter((r) => s.saved.includes(r.id));
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} />
        <LargeTitle title="المحفوظات" />
        {list.length ? (
          <div className="grid">{list.map((r) => <RecipeCard key={r.id} r={r} saved onSave={() => d({ type: 'save', id: r.id })} onOpen={() => push('recipe', { id: r.id })} />)}</div>
        ) : (
          <Empty icon="bookmark" title="ما حفظت شي للحين" text="اضغط على علامة الحفظ في أي وصفة وبتلقاها هنا." action="تصفّح الوصفات" onAction={() => d({ type: 'goTab', tab: 'recipes' })} />
        )}
      </div>
    </div>
  );
}
