import { useState } from 'react';
import { challengeProgress, useApp } from '../store.jsx';
import { CHALLENGE, RECIPES, USERS } from '../data.js';
import { Avatar, Btn, Empty, LargeTitle, Photo, Segmented, Sheet, StatusBar, Toggle, Toolbar } from '../ui.jsx';
import Icon from '../Icon.jsx';

const fmtK = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

export function Community() {
  const { s, d, sheet, push, recipe } = useApp();
  const [tab, setTab] = useState('لك');
  const ch = challengeProgress(s);
  const openUser = (name) => (name === 'أنت' ? d({ type: 'goTab', tab: 'profile' }) : USERS[name] && push('user', { name }));
  const list = tab === 'لك' ? s.posts : s.posts.filter((p) => s.follows.includes(p.name));
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar start={<Btn kind="tinted" size="md" icon="plus" onClick={() => sheet({ name: 'newPost' })}>منشور جديد</Btn>} />
        <LargeTitle title="المجتمع" sub="شارك كوبك، وتعلّم من تجارب غيرك." />
        <button className="challenge-card" onClick={() => push('challenge')}>
          <img src={recipe(CHALLENGE.recipe).photo} alt="" />
          <span className="cc-scrim" />
          <span className="cc-text">
            <small><Icon name="trophy" size={14} /> تحدي الأسبوع · {CHALLENGE.endsIn}</small>
            <strong>{CHALLENGE.title}</strong>
            <em>{ch.claimed ? 'شاركت واستلمت المكافأة ✓' : `${CHALLENGE.participants} مشارك · +${CHALLENGE.reward} نقطة`}</em>
          </span>
          <span className="cc-go">{ch.joined ? 'تابِع' : 'شارك'}</span>
        </button>
        <Segmented tabs label="المنشورات" items={['لك', 'أتابعهم']} value={tab} onChange={setTab} />
        {list.length ? list.map((p) => {
          const liked = s.liked.includes(p.id);
          const rec = p.recipe && recipe(p.recipe);
          return (
            <article key={p.id} className="post card">
              <header>
                <button className="post-user" onClick={() => openUser(p.name)} aria-label={`ملف ${p.name}`}><Avatar name={p.name} /></button>
                <button className="post-who" onClick={() => openUser(p.name)}><strong>{p.name}</strong><small>{p.time}</small></button>
              </header>
              <button className="post-photo" onDoubleClick={() => !liked && d({ type: 'like', id: p.id })} aria-label="صورة المنشور"><img src={p.photo} alt="" /></button>
              <div className="post-body">
                <p>{p.text}</p>
                {(rec || p.challenge) && (
                  <div className="post-meta">
                    {rec && <button className="post-link" onClick={() => d({ type: 'goTab', tab: 'recipes', route: { name: 'recipe', params: { id: rec.id } } })}><Icon name="book" size={15} /> {rec.title}</button>}
                    {p.challenge && <button className="post-tag" onClick={() => push('challenge')}>{CHALLENGE.tag}</button>}
                  </div>
                )}
                <div className="post-actions" data-p="12 · التأثير الاجتماعي">
                  <button className={`act ${liked ? 'liked' : ''}`} onClick={() => d({ type: 'like', id: p.id })} aria-pressed={liked}><Icon name="heart" size={22} fill={liked} /> {p.likes + (liked ? 1 : 0)}</button>
                  <button className="act" onClick={() => sheet({ name: 'comments', id: p.id })}><Icon name="bubble" size={22} /> {p.comments.length}</button>
                  <span className="act views" data-p="13 · التحقق الاجتماعي"><Icon name="eye" size={18} /> {fmtK(p.likes * 4 + 137)}</span>
                  <span className="spacer" />
                  <button className="act" aria-label="حفظ" onClick={() => rec && d({ type: 'save', id: rec.id })}><Icon name="bookmark" size={22} fill={rec && s.saved.includes(rec.id)} /></button>
                </div>
              </div>
            </article>
          );
        }) : (
          <Empty icon="people" title="ما تتابع أحد للحين" text="تابع أعضاء من تبويب «لك» وبتظهر منشوراتهم هنا." action="اكتشف المجتمع" onAction={() => setTab('لك')} />
        )}
      </div>
    </div>
  );
}

export function CommentsSheet({ id }) {
  const { s, d, sheet } = useApp();
  const p = s.posts.find((x) => x.id === id);
  const [text, setText] = useState('');
  if (!p) return null;
  const send = (e) => { e.preventDefault(); if (!text.trim()) return; d({ type: 'comment', id, text: text.trim() }); setText(''); };
  return (
    <Sheet title="التعليقات" onClose={() => sheet(null)} detent="medium" closeLabel="تم">
      <div className="comments">
        {p.comments.length ? p.comments.map((c, i) => (
          <div className="comment" key={i}><Avatar name={c.name} size={34} /><p><strong>{c.name}</strong>{c.text}</p></div>
        )) : <p className="muted center">كن أول من يعلّق.</p>}
      </div>
      <form className="composer" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب تعليقًا…" aria-label="تعليق" />
        <button type="submit" disabled={!text.trim()} aria-label="إرسال"><Icon name="send" size={20} /></button>
      </form>
    </Sheet>
  );
}

const PHOTOS = ['jars', 'matcha', 'butterfly', 'rose', 'blackcurrant', 'karak', 'mint', 'ginger', 'hibiscus', 'post-balcony', 'post-book', 'post-iced', 'post-breakfast', 'post-majlis', 'post-desert'];

export function NewPostSheet({ recipe, challenge }) {
  const { s, d, sheet, toast, recipe: getRecipe } = useApp();
  const fromRecipe = recipe && getRecipe(recipe)?.photo.split('/').pop().replace('.jpg', '');
  const [photo, setPhoto] = useState(PHOTOS.includes(fromRecipe) ? fromRecipe : 'jars');
  const canChallenge = !!s.challenge.joined && !s.challenge.claimed;
  const [inChallenge, setInChallenge] = useState(!!challenge || (canChallenge && recipe === CHALLENGE.recipe));
  const [text, setText] = useState('');
  const [rec, setRec] = useState(recipe || '');
  const B = import.meta.env.BASE_URL;
  const publish = () => {
    d({ type: 'post', post: { text: text.trim(), photo: `${B}img/${photo}.jpg`, recipe: rec || null, challenge: inChallenge } });
    sheet(null);
    toast('نُشر منشورك · +10 نقاط');
  };
  return (
    <Sheet title="منشور جديد" onClose={() => sheet(null)} action={<Btn size="md" disabled={!text.trim()} onClick={publish}>نشر</Btn>}>
      <Photo src={`${B}img/${photo}.jpg`} className="r22 np-photo" />
      <div className="thumbs" role="radiogroup" aria-label="اختر صورة">
        {PHOTOS.map((p) => <button key={p} role="radio" aria-checked={p === photo} className={p === photo ? 'on' : ''} onClick={() => setPhoto(p)}><img src={`${B}img/${p}.jpg`} alt="" /></button>)}
      </div>
      <div className="textarea card">
        <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, 500))} placeholder="وش حضّرت اليوم؟ شاركنا الطريقة والنتيجة." rows={4} aria-label="نص المنشور" />
        <small>{text.length} / 500</small>
      </div>
      <div className="group">
        <label className="row">
          <span className="tile"><Icon name="book" size={18} /></span>
          <span className="row-main"><span className="row-title">ربط بوصفة</span></span>
          <select value={rec} onChange={(e) => setRec(e.target.value)} className="row-select">
            <option value="">بدون</option>
            {[...s.blends, ...RECIPES].map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
          </select>
        </label>
        {(canChallenge || inChallenge) && <div className="row"><span className="tile warm"><Icon name="trophy" size={18} /></span><span className="row-main"><span className="row-title">مشاركة في {CHALLENGE.title}</span><span className="row-sub">يُضاف الوسم {CHALLENGE.tag}</span></span><Toggle on={inChallenge} label="مشاركة في التحدي" onChange={setInChallenge} /></div>}
        <div className="row"><span className="tile"><Icon name="globe" size={18} /></span><span className="row-main"><span className="row-title">من يرى المنشور</span></span><span className="row-value">الجميع</span></div>
      </div>
      <p className="fine">المنشورات المرتبطة بوصفة تظهر لمن يتصفّح الوصفة نفسها.</p>
    </Sheet>
  );
}
