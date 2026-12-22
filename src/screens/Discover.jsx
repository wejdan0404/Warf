import { useEffect, useMemo, useState } from 'react';
import { challengeProgress, useApp } from '../store.jsx';
import { CHALLENGE, PLACES, RECIPES, SLOGAN, img, productForRecipe, recommend, sar } from '../data.js';
import { cupsText, defaultCfg, peopleText, scale } from '../brew.js';
import { Avatar, BackButton, Btn, BottomBar, Empty, Stars, Glass, Logo, LargeTitle, Photo, Pills, Row, SearchField, SectionHead, Segmented, StatusBar, StepText, Stepper, Toolbar } from '../ui.jsx';
import Icon from '../Icon.jsx';

const today = () => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

export function Home() {
  const { s, push, d, recipe } = useApp();
  const hero = recipe('butterfly');
  const cont = s.continue && recipe(s.continue.recipe);
  const picks = recommend(s.prefs, [...RECIPES, ...s.blends]).filter(({ r }) => r.id !== hero.id).slice(0, 4);
  const feed = [...s.posts.filter((p) => p.photo.includes('post-')), ...s.posts.filter((p) => !p.photo.includes('post-'))].slice(0, 4);
  const ch = challengeProgress(s);
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar start={<><Glass icon="bell" label="الإشعارات" onClick={() => push('notifications')} /><Glass icon="search" label="بحث" onClick={() => push('search')} /></>} end={<Logo height={26} />} />
        <LargeTitle title={new Date().getHours() < 12 ? 'صباح الخير' : 'مساء الخير'} eyebrow={today()} />
        <p className="slogan-line" data-p="5 · تأطير الشعار"><Icon name="leaf" size={15} /> {SLOGAN}</p>
        <nav className="services" data-p="7 · المسار المركزي" aria-label="خدمات ورف">
          {[['book', 'الوصفات', 'mint', () => d({ type: 'goTab', tab: 'recipes' })], ['people', 'المجتمع', 'post-majlis', () => d({ type: 'goTab', tab: 'community' })], ['bag', 'المتجر', 'p-teapot', () => d({ type: 'goTab', tab: 'store' })], ['mappin', 'أماكن', 'post-balcony', () => push('places')]].map(([ic, l, ph, fn]) => (
            <button key={l} onClick={fn}><span className="sv-photo"><img src={img(ph)} alt="" /><i><Icon name={ic} size={15} /></i></span>{l}</button>
          ))}
        </nav>
        {cont && (
            <button className="continue-card card" onClick={() => push('brew', { id: cont.id, step: s.continue.step, cfg: s.continue.cfg })}>
              <img src={cont.photo} alt="" />
              <span className="cc-main">
                <em>تابع من حيث وقفت</em><strong>{cont.title}</strong>
                <ContinueLine r={cont} c={s.continue} />
                <span className="progress"><i style={{ width: `${((s.continue.step + 1) / cont.steps.length) * 100}%` }} /></span>
              </span>
              <span className="play-dot"><Icon name="play" size={18} /></span>
            </button>
        )}
        <button className="today-card" onClick={() => push('recipe', { id: hero.id })} data-p="6 · التحقق الاجتماعي + الندرة">
          <img src={hero.photo} alt="" />
          <span className="today-scrim" />
          <span className="today-cap">
            <small><Countdown /></small>
            <strong>{hero.title}</strong>
            <em>جرّبها {hero.tries.toLocaleString('en')} شخص هذا الأسبوع · {hero.minutes} دقائق</em>
          </span>
        </button>

        {s.prefs && picks.length ? (
          <>
            <SectionHead title="مقترحة لك" action="تعديل" onAction={() => push('taste')} />
            <div className="h-scroll">
              {picks.map(({ r, reason }) => (
                <button key={r.id} className="pick" onClick={() => push('recipe', { id: r.id })}>
                  <Photo src={r.photo} className="r20" />
                  <strong>{r.title}</strong>
                  <small className="reason"><Icon name="sparkle" size={12} /> {reason}</small>
                </button>
              ))}
            </div>
          </>
        ) : (
          <button className="taste-cta card" onClick={() => push('taste')}>
            <span className="tc-icon"><Icon name="sparkle" size={24} /></span>
            <span><strong>خلّنا نعرف ذوقك</strong><small>4 أسئلة سريعة ونقترح لك وصفات تناسبك.</small></span>
            <Icon name="chev" size={18} className="muted" />
          </button>
        )}

        <button className="challenge-mini card" onClick={() => d({ type: 'goTab', tab: 'community', route: { name: 'challenge' } })}>
          <img src={recipe(CHALLENGE.recipe).photo} alt="" />
          <span>
            <small><Icon name="trophy" size={13} /> تحدي الأسبوع</small>
            <strong>{CHALLENGE.title}</strong>
            <em>{ch.claimed ? 'استلمت المكافأة ✓' : ch.joined ? `${[ch.joined, ch.brewed, ch.shared].filter(Boolean).length} من 3 خطوات` : `+${CHALLENGE.reward} نقطة · ${CHALLENGE.participants} مشارك`}</em>
          </span>
          <Icon name="chev" size={18} className="muted" />
        </button>

        <SectionHead title="أماكن تزورها!" action="عرض الكل" onAction={() => push('places')} />
        <div className="h-scroll" data-p="8 · التأطير بالقيمة">
          {PLACES.map((pl) => (
            <button key={pl.id} className="place-card" onClick={() => push('place', { id: pl.id })}>
              <Photo src={pl.photo} className="r20" />
              <strong>{pl.name}</strong>
              <small><Icon name="star" size={11} /> {pl.rating} · {pl.dist}</small>
            </button>
          ))}
        </div>
        <SectionHead title="تعلّم من المجتمع" action="عرض الكل" onAction={() => d({ type: 'goTab', tab: 'community' })} />
        <div className="h-scroll">
          {feed.map((p) => (
            <button key={p.id} className="mini-post" onClick={() => d({ type: 'goTab', tab: 'community' })}>
              <Photo src={p.photo} className="r20" />
              <strong>{p.name}</strong>
              <small>{p.text.slice(0, 38)}…</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const FILTERS = ['الكل', 'ساخن', 'مثلّج', 'أعشاب', 'ماتشا'];

export function Recipes() {
  const { s, d, push } = useApp();
  const [q, setQ] = useState('');
  const [f, setF] = useState('الكل');
  const all = useMemo(() => [...s.blends, ...RECIPES], [s.blends]);
  const list = useMemo(() => all.filter((r) => (f === 'الكل' || (f === 'خلطاتي' ? r.custom : r.type === f)) && (!q || r.title.includes(q.trim()) || r.ingredients.some((i) => i.n.includes(q.trim())) || (r.flavors || []).some((x) => x.includes(q.trim())))), [all, q, f]);
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar start={<Glass icon="bookmark" label="المحفوظات" onClick={() => push('saved')} />} end={<Glass icon="plus" label="خلطة جديدة" onClick={() => push('blend')} />} />
        <LargeTitle title="الوصفات" />
        <SearchField value={q} onChange={setQ} placeholder="ابحث عن وصفة أو مكوّن أو نكهة" />
        <div data-p="10 · المسار المركزي"><Pills items={s.blends.length ? [FILTERS[0], 'خلطاتي', ...FILTERS.slice(1)] : FILTERS} value={f} onChange={setF} /></div>
        {!q && f === 'الكل' && (
          <button className="blend-cta" onClick={() => push('blend')}>
            <span className="bc-art"><Icon name="sliders" size={26} /></span>
            <span><strong>اصنع خلطتك</strong><small>اختر القاعدة والإضافات، ونطلّع لك وصفة جاهزة للتحضير.</small></span>
            <Icon name="chev" size={18} />
          </button>
        )}
        {list.length ? (
          <div className="grid">
            {list.map((r) => <RecipeCard key={r.id} r={r} saved={s.saved.includes(r.id)} onSave={() => d({ type: 'save', id: r.id })} onOpen={() => push('recipe', { id: r.id })} />)}
          </div>
        ) : f === 'خلطاتي' && !q ? (
          <Empty icon="sliders" title="ما عندك خلطات للحين" text="اصنع أول خلطة لك من القاعدة والإضافات اللي تحبها." action="اصنع خلطة" onAction={() => push('blend')} />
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
        <Photo src={r.photo} className="r22 square">
          {r.custom && <span className="rc-badge">خلطتك</span>}
          {saved && <span className="rc-saved" aria-label="محفوظة"><Icon name="bookmark" size={13} fill /></span>}
        </Photo>
      </button>
      <button className="rc-text" onClick={onOpen}>
        <strong>{r.title}</strong>
        <small>{r.rating ? <><Icon name="star" size={11} className="star-i" /> {r.rating} · </> : null}{r.minutes} د · {r.level}</small>
      </button>
    </article>
  );
}

export function RecipeDetail({ id }) {
  const { s, d, push, toast, recipe, pop } = useApp();
  const r = recipe(id);
  const [tab, setTab] = useState('المكونات');
  const [people, setPeople] = useState(r?.base || 1);
  if (!r) return <div className="screen"><StatusBar /><div className="content"><Toolbar end={<BackButton />} /><Empty icon="book" title="الوصفة محذوفة" text="يمكن حذفت هذي الخلطة." action="رجوع" onAction={pop} /></div></div>;
  const saved = s.saved.includes(id);
  const sc = scale(r, defaultCfg(r, people));
  const product = productForRecipe(r.id);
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
        <header className="dt-head">
          <h1>{r.title}</h1>
          <p>{r.custom ? 'خلطتك الخاصة' : `وصفة من ${r.author} · مجتمع ورف`}</p>
          {r.rating && <span className="rating" data-p="11 · التحقق الاجتماعي"><Stars value={r.rating} /><small>{r.rating} · جرّبها {r.tries.toLocaleString('en')} شخص</small></span>}
        </header>
        <RecipeDials r={r} />
        {r.story && (
          <details className="story" data-p="9 · السرد القصصي">
            <summary><Avatar name={r.author} size={40} /><span><b>«{r.say}»</b><small>{r.author} · اقرأ الحكاية</small></span><Icon name="chev" size={16} className="story-chev" /></summary>
            <p>{r.story}</p>
          </details>
        )}
        <Segmented tabs label="محتوى الوصفة" items={['المكونات', 'الخطوات', 'الفيديو']} value={tab} onChange={setTab} />
        {tab !== 'الفيديو' && (
          <div className="serves-row">
            <span><Icon name="people" size={18} /> الكمية لـ<b>{peopleText(people)}</b><small>{cupsText(people)}</small></span>
            <Stepper value={people} onChange={(v) => setPeople(Math.min(12, v))} />
          </div>
        )}
        {tab === 'المكونات' && (
          <>
            <figure className="ing-photo">
              <img src={r.ingPhoto} alt={`مكونات ${r.title}`} loading="lazy" />
              <figcaption>كل اللي تحتاجه · {sc.ingredients.length} مكونات</figcaption>
            </figure>
            <div className="group need" key={people}>{sc.ingredients.map((i) => <div className="row" key={i.k}><span className="row-main"><span className="row-title">{i.n}</span></span><span className="row-value">{i.text}</span></div>)}</div>
            {product && (
              <div className="buy-card">
                <img src={product.photo} alt="" />
                <span><small>متوفر في متجر ورف</small><strong>{product.title}</strong><em>{sar(product.price)}</em></span>
                <Btn kind="tinted" size="md" icon="plus" onClick={() => { d({ type: 'cart', id: product.id, delta: 1 }); toast('أضفناه للسلة'); }}>للسلة</Btn>
              </div>
            )}
          </>
        )}
        {tab === 'الخطوات' && (
          <ol className="steps">{sc.steps.map((st, i) => <li key={i}><span className="num">{i + 1}</span><p><StepText parts={st.parts} />{st.seconds ? <small><Icon name="timer" size={14} /> {st.seconds < 60 ? `${st.seconds} ث` : `${Math.round(st.seconds / 60)} د`}</small> : null}</p></li>)}</ol>
        )}
        {tab === 'الفيديو' && (
          <button className="video" onClick={() => toast('الفيديو تجريبي في هذا النموذج')}>
            <img src={r.photo} alt="" /><span className="video-play"><Icon name="play" size={28} /></span><span className="video-time">1:42</span>
          </button>
        )}
        {r.custom && <Btn kind="plain" onClick={() => { d({ type: 'blendDelete', id: r.id }); pop(); toast('حذفنا الخلطة'); }}>حذف الخلطة</Btn>}
      </div>
      <BottomBar><Btn block onClick={() => push('setup', { id, people })} icon="timer">ابدأ التحضير</Btn></BottomBar>
    </div>
  );
}

// Time, heat and difficulty as three dials instead of a text pill
function RecipeDials({ r }) {
  const C = 2 * Math.PI * 19;
  const lvl = r.level === 'سهلة' ? 1 : r.level === 'متوسطة' ? 2 : 3;
  return (
    <div className="dials">
      <div>
        <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><circle cx="24" cy="24" r="19" className="dl-bg" /><circle cx="24" cy="24" r="19" className="dl-fg" strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(1, r.minutes / 20))} transform="rotate(-90 24 24)" /><path d="M24 15v9l6 4" className="dl-hand" /></svg>
        <b>{r.minutes} د</b><small>من البداية للكوب</small>
      </div>
      <div>
        <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><rect x="19" y="4" width="10" height="30" rx="5" className="th-bg" /><circle cx="24" cy="37" r="8" className="th-hot" /><rect x="21.5" y={32 - (r.temp - 60) * 0.62} width="5" height={(r.temp - 60) * 0.62 + 4} rx="2.5" className="th-hot" /></svg>
        <b>{r.temp}°</b><small>حرارة الماء</small>
      </div>
      <div>
        <span className="dl-leaves">{[1, 2, 3].map((k) => <Icon key={k} name="leaf" size={22} className={k <= lvl ? 'on' : ''} />)}</span>
        <b>{r.level}</b><small>مستوى الوصفة</small>
      </div>
    </div>
  );
}

export function Saved() {
  const { s, d, push, recipe, sheet } = useApp();
  const [tab, setTab] = useState('المحفوظات');
  const list = s.saved.map((id) => recipe(id)).filter(Boolean);
  const liked = s.posts.filter((p) => s.liked.includes(p.id));
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} />
        <LargeTitle title="المحفوظات" />
        <Segmented tabs label="المحفوظات والإعجابات" items={['المحفوظات', 'الإعجابات']} value={tab} onChange={setTab} />
        {tab === 'المحفوظات' ? (
          list.length ? (
            <div className="grid" data-p="26 · الالتزام">{list.map((r) => <RecipeCard key={r.id} r={r} saved onSave={() => d({ type: 'save', id: r.id })} onOpen={() => push('recipe', { id: r.id })} />)}</div>
          ) : (
            <Empty icon="bookmark" title="ما حفظت شي للحين" text="اضغط على علامة الحفظ في أي وصفة وبتلقاها هنا." action="تصفّح الوصفات" onAction={() => d({ type: 'goTab', tab: 'recipes' })} />
          )
        ) : liked.length ? (
          <>
            <p className="note" data-p="27 · المعاملة بالمثل"><Icon name="heart" size={15} /> أعجبك {liked.length} منشور. ردّ الإعجاب بتعليق يشجّع أصحابها يشاركون أكثر.</p>
            <div className="photo-grid">{liked.map((p) => <button key={p.id} onClick={() => sheet({ name: 'comments', id: p.id })} aria-label={p.text}><img src={p.photo} alt="" /><span className="pg-name">{p.name}</span></button>)}</div>
          </>
        ) : (
          <Empty icon="heart" title="ما أعجبك شي للحين" text="اضغط على القلب في أي منشور بالمجتمع وبتلقاه هنا." action="افتح المجتمع" onAction={() => d({ type: 'goTab', tab: 'community' })} />
        )}
      </div>
    </div>
  );
}

// Says what is waiting, not only a step number
function ContinueLine({ r, c }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (!c.endsAt) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [c.endsAt]);
  const left = c.endsAt ? Math.max(0, Math.ceil((c.endsAt - now) / 1000)) : null;
  if (left === 0 || c.left === 0) return <small className="now">خلص الوقت، كوبك ينتظرك</small>;
  if (left) return <small className="now">ينقع الآن · باقي {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</small>;
  const next = scale(r, c.cfg || defaultCfg(r)).steps[c.step];
  return <small>{next?.text}</small>;
}

function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const end = new Date(now); end.setHours(24, 0, 0, 0);
  const left = Math.max(0, Math.floor((end - now) / 1000));
  const hh = String(Math.floor(left / 3600)).padStart(2, '0'), mm = String(Math.floor((left % 3600) / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
  return <>وصفة اليوم! · تتغيّر بعد <b className="num" dir="ltr">{hh}:{mm}:{ss}</b></>;
}

export function Places() {
  const { push } = useApp();
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} />
        <LargeTitle title="أماكن تزورها" sub="مقاهي وجلسات شاي اختارها مجتمع ورف." />
        <div className="stack" data-p="8 · التأطير بالقيمة">
          {PLACES.map((pl) => (
            <button key={pl.id} className="place-row card" onClick={() => push('place', { id: pl.id })}>
              <img src={pl.photo} alt="" />
              <span><strong>{pl.name}</strong><small>{pl.area} · {pl.dist}</small><em><Icon name="star" size={12} /> {pl.rating} ({pl.reviews})</em></span>
            </button>
          ))}
        </div>
        <p className="fine">الأماكن في هذا النموذج تجريبية.</p>
      </div>
    </div>
  );
}

export function Place({ id }) {
  const { toast } = useApp();
  const pl = PLACES.find((x) => x.id === id);
  return (
    <div className="screen bg-plain">
      <div className="hero short"><img src={pl.photo} alt={pl.name} /></div>
      <StatusBar onMedia />
      <div className="float-toolbar"><div className="tb-start" /><div className="tb-end"><BackButton /></div></div>
      <div className="content-sheet">
        <header className="dt-head"><h1>{pl.name}</h1><p>{pl.area}</p><span className="rating"><Stars value={pl.rating} /><small>{pl.rating} · {pl.reviews} تقييم</small></span></header>
        <p className="body-text">{pl.desc}</p>
        <div className="chips-wrap">{pl.tags.map((t) => <span key={t} className="pill static">{t}</span>)}</div>
        <div className="group">
          <Row icon="clock" title="أوقات العمل" sub={pl.hours} />
          <Row icon="mappin" title="المسافة" value={pl.dist} />
        </div>
        <p className="fine">مكان تجريبي في هذا النموذج.</p>
      </div>
      <BottomBar><Btn block icon="mappin" onClick={() => toast('الخرائط غير مفعّلة في النموذج')}>الاتجاهات</Btn></BottomBar>
    </div>
  );
}
