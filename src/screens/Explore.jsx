import { useMemo, useState } from 'react';
import { challengeProgress, useApp } from '../store.jsx';
import { CHALLENGE, PRODUCTS, RECIPES, USERS, sar } from '../data.js';
import { Avatar, BackButton, Btn, BottomBar, Chip, Empty, Glass, Segmented, StatusBar, Toolbar } from '../ui.jsx';
import { RecipeCard } from './Discover.jsx';
import Icon from '../Icon.jsx';

const SUGGEST = ['كرك', 'ورد', 'مثلّج', 'نعناع', 'بدون كافيين', 'إبريق', 'فيصل'];

export function Search() {
  const { s, d, push, pop } = useApp();
  const [q, setQ] = useState('');
  const t = q.trim();
  const res = useMemo(() => {
    if (!t) return null;
    const has = (x) => x && x.includes(t);
    const recipes = [...s.blends, ...RECIPES].filter((r) => has(r.title) || r.ingredients.some((i) => has(i.n)) || (r.flavors || []).some(has) || has(r.type) || (t.includes('كافيين') && r.caffeine === 'بدون'));
    const products = PRODUCTS.filter((p) => has(p.title) || has(p.sub) || has(p.desc));
    const people = Object.keys(USERS).filter((n) => has(n) || has(USERS[n].bio));
    const posts = s.posts.filter((p) => has(p.text));
    return { recipes, products, people, posts, n: recipes.length + products.length + people.length + posts.length };
  }, [t, s.blends, s.posts]);
  const go = (fn) => { if (t) d({ type: 'recent', q: t }); fn(); };
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <div className="search-top">
          <label className="search grow">
            <Icon name="search" size={19} />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="وصفات، منتجات، أعضاء" type="search" aria-label="بحث" onKeyDown={(e) => e.key === 'Enter' && t && d({ type: 'recent', q: t })} />
            {q && <button className="search-clear" onClick={() => setQ('')} aria-label="مسح"><Icon name="xmark" size={14} /></button>}
          </label>
          <Btn kind="plain" size="md" onClick={pop}>إلغاء</Btn>
        </div>
        {!res ? (
          <>
            {s.recent.length > 0 && (
              <>
                <div className="section-head"><h2>بحثت مؤخراً</h2><button className="link" onClick={() => d({ type: 'clearRecent' })}>مسح</button></div>
                <div className="group">{s.recent.map((r) => <button key={r} className="row" onClick={() => setQ(r)}><Icon name="clock" size={18} className="muted" /><span className="row-main"><span className="row-title">{r}</span></span></button>)}</div>
              </>
            )}
            <div className="section-head"><h2>جرّب تبحث عن</h2></div>
            <div className="chips-wrap" data-p="17 · جذب الانتباه">{SUGGEST.map((x) => <button key={x} className="pill" onClick={() => setQ(x)}>{x}</button>)}</div>
          </>
        ) : res.n === 0 ? (
          <Empty icon="search" title={`ما لقينا «${t}»`} text="جرّب كلمة أقصر، أو ابحث باسم مكوّن مثل «ورد» أو «نعناع»." />
        ) : (
          <div className="stack results" data-p="15 · المسار المركزي · 16 · التأثير البصري">
            {res.recipes.length > 0 && <ResultGroup title="الوصفات" count={res.recipes.length}>{res.recipes.map((r) => <button key={r.id} className="res-row" onClick={() => go(() => push('recipe', { id: r.id }))}><img src={r.photo} alt="" /><span><strong>{r.title}</strong><small>{r.minutes} د · {r.level}{r.custom ? ' · خلطتك' : ''}</small></span></button>)}</ResultGroup>}
            {res.products.length > 0 && <ResultGroup title="المتجر" count={res.products.length}>{res.products.map((p) => <button key={p.id} className="res-row" onClick={() => go(() => d({ type: 'goTab', tab: 'store', route: { name: 'product', params: { id: p.id } } }))}><img src={p.photo} alt="" /><span><strong>{p.title}</strong><small>{p.sub} · {sar(p.price)}</small></span></button>)}</ResultGroup>}
            {res.people.length > 0 && <ResultGroup title="الأعضاء" count={res.people.length}>{res.people.map((n) => <button key={n} className="res-row" onClick={() => go(() => push('user', { name: n }))}><Avatar name={n} size={48} /><span><strong>{n}</strong><small>{USERS[n].city} · {USERS[n].followers.toLocaleString('en')} متابِع</small></span></button>)}</ResultGroup>}
            {res.posts.length > 0 && <ResultGroup title="المنشورات" count={res.posts.length}>{res.posts.map((p) => <button key={p.id} className="res-row" onClick={() => go(() => d({ type: 'goTab', tab: 'community' }))}><img src={p.photo} alt="" /><span><strong>{p.name}</strong><small>{p.text.slice(0, 60)}…</small></span></button>)}</ResultGroup>}
          </div>
        )}
      </div>
    </div>
  );
}

function ResultGroup({ title, count, children }) {
  return (
    <>
      <div className="section-head"><h2>{title}</h2><span className="muted">{count}</span></div>
      <div className="group">{children}</div>
    </>
  );
}

export function UserProfile({ name }) {
  const { s, d, push, sheet } = useApp();
  const u = USERS[name];
  const [tab, setTab] = useState('المنشورات');
  const following = s.follows.includes(name);
  const posts = s.posts.filter((p) => p.name === name);
  const recipes = RECIPES.filter((r) => r.author === name);
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} />
        <div className="user-head">
          <Avatar name={name} size={88} />
          <h1>{name}</h1>
          <small><Icon name="mappin" size={13} /> {u.city}</small>
          <p>{u.bio}</p>
          <div className="pc-stats" data-p="13 · التحقق الاجتماعي">
            <div><b>{posts.length}</b><small>المنشورات</small></div>
            <div><b>{(u.followers + (following ? 1 : 0)).toLocaleString('en')}</b><small>المتابِعون</small></div>
            <div><b>{u.following}</b><small>تتابعهم</small></div>
          </div>
          <Btn kind={following ? 'gray' : 'filled'} block onClick={() => d({ type: 'follow', name })}>{following ? 'متابَع ✓' : 'متابعة'}</Btn>
        </div>
        <Segmented tabs label="محتوى العضو" items={['المنشورات', 'الوصفات']} value={tab} onChange={setTab} />
        {tab === 'المنشورات' ? (
          posts.length ? (
            <div className="photo-grid">{posts.map((p) => <button key={p.id} onClick={() => sheet({ name: 'comments', id: p.id })} aria-label={p.text}><img src={p.photo} alt="" />{p.challenge && <span className="pg-tag"><Icon name="trophy" size={12} /></span>}</button>)}</div>
          ) : <Empty icon="photo" title="ما فيه منشورات للحين" text="" />
        ) : recipes.length ? (
          <div className="grid">{recipes.map((r) => <RecipeCard key={r.id} r={r} saved={s.saved.includes(r.id)} onSave={() => d({ type: 'save', id: r.id })} onOpen={() => d({ type: 'goTab', tab: 'recipes', route: { name: 'recipe', params: { id: r.id } } })} />)}</div>
        ) : <Empty icon="book" title="ما فيه وصفات للحين" text="" />}
      </div>
    </div>
  );
}

export function Challenge() {
  const { s, d, sheet, toast, recipe } = useApp();
  const r = recipe(CHALLENGE.recipe);
  const p = challengeProgress(s);
  const entries = s.posts.filter((x) => x.challenge);
  const steps = [
    ['انضم للتحدي', p.joined],
    ['حضّر الوصفة بوضع التحضير', p.brewed],
    ['شارك كوبك في المجتمع', p.shared],
  ];
  let cta;
  if (p.claimed) cta = <Btn block disabled icon="check">استلمت {CHALLENGE.reward} نقطة</Btn>;
  else if (!p.joined) cta = <Btn block icon="trophy" onClick={() => { d({ type: 'join' }); toast('انضممت للتحدي'); }}>انضم للتحدي</Btn>;
  else if (!p.brewed) cta = <Btn block icon="timer" onClick={() => d({ type: 'goTab', tab: 'recipes', route: { name: 'setup', params: { id: r.id } } })}>ابدأ تحضير {r.title}</Btn>;
  else if (!p.shared) cta = <Btn block icon="photo" onClick={() => sheet({ name: 'newPost', recipe: r.id, challenge: true })}>شارك كوبك</Btn>;
  else cta = <Btn block icon="gift" onClick={() => { d({ type: 'claim' }); toast(`+${CHALLENGE.reward} نقطة 🎉`); }}>استلم {CHALLENGE.reward} نقطة</Btn>;
  return (
    <div className="screen bg-plain">
      <div className="hero short"><img src={r.photo} alt="" /></div>
      <StatusBar onMedia />
      <div className="float-toolbar"><div className="tb-start" /><div className="tb-end"><BackButton /></div></div>
      <div className="content-sheet">
        <header className="dt-head">
          <Chip icon="trophy" tone="warm">تحدي الأسبوع · {CHALLENGE.endsIn}</Chip>
          <h1>{CHALLENGE.title}</h1>
          <p>{CHALLENGE.text}</p>
        </header>
        <div className="stats">
          <div><small>المشاركين</small><strong>{CHALLENGE.participants + (p.shared ? 1 : 0)}</strong></div>
          <div><small>المكافأة</small><strong>{CHALLENGE.reward} نقطة</strong></div>
          <div><small>الوسم</small><strong className="tag-text">{CHALLENGE.tag}</strong></div>
        </div>
        <h3 className="group-label">خطواتك</h3>
        <div className="group">
          {steps.map(([t, ok], k) => (
            <div key={t} className={`row ${ok ? 'checked' : ''}`}>
              <span className={`radio ${ok ? 'on' : ''}`}>{ok ? <Icon name="check" size={14} /> : <small className="num-mini">{k + 1}</small>}</span>
              <span className="row-main"><span className="row-title">{t}</span></span>
            </div>
          ))}
        </div>
        <h3 className="group-label">المشاركات · {entries.length}</h3>
        <div className="photo-grid">{entries.map((e) => <button key={e.id} onClick={() => sheet({ name: 'comments', id: e.id })} aria-label={`مشاركة ${e.name}`}><img src={e.photo} alt="" /><span className="pg-name">{e.name}</span></button>)}</div>
      </div>
      <BottomBar>{cta}</BottomBar>
    </div>
  );
}
