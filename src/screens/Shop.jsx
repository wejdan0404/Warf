import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { totals, useApp } from '../store.jsx';
import { CITIES, ORDER_STAGES, PRODUCTS, PROMO, REVIEWS, STAGE_MS, STAR_DIST, STORE_CATS, findRecipe, img, productById, sar, stageOf } from '../data.js';
import { SlideToPay, BackButton, Btn, BottomBar, Empty, Glass, Group, LargeTitle, Photo, Pills, Row, SearchField, SectionHead, Segmented, Sheet, StarInput, Stars, StatusBar, Stepper, Toolbar } from '../ui.jsx';
import Icon from '../Icon.jsx';

function CartButton() {
  const { s, push } = useApp();
  const n = Object.values(s.cart).reduce((a, b) => a + b, 0);
  return (
    <span className="badge-wrap">
      <Glass icon="bag" label={`السلة، ${n} منتجات`} onClick={() => push('cart')} />
      {n > 0 && <span className="badge">{n}</span>}
    </span>
  );
}

export function Store() {
  const { d, push, toast } = useApp();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('الكل');
  const list = useMemo(() => PRODUCTS.filter((p) => (cat === 'الكل' || p.cat === cat) && (!q || p.title.includes(q.trim()) || p.sub.includes(q.trim()))), [q, cat]);
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar start={<CartButton />} />
        <LargeTitle title="المتجر" />
        <SearchField value={q} onChange={setQ} placeholder="ابحث عن شاي أو أعشاب أو أدوات" />
        <Pills items={STORE_CATS} value={cat} onChange={setCat} />
        {!q && cat === 'الكل' && (
          <button className="banner" data-p="14 · التأثير البصري" onClick={() => push('product', { id: 'p-blackcurrant' })}>
            <img src={`${import.meta.env.BASE_URL}img/banner.jpg`} alt="" />
            <span className="banner-scrim" />
            <span className="banner-text"><small>مختارات الشتاء</small><strong>منقوعات عشبية دافئة</strong><em>تسوّق الآن</em></span>
          </button>
        )}
        <SectionHead title={q ? `النتائج (${list.length})` : cat === 'الكل' ? 'كل المنتجات' : cat} />
        {list.length ? (
          <div className="grid">
            {list.map((p) => (
              <article key={p.id} className="product-card">
                <button onClick={() => push('product', { id: p.id })} className="pc-open"><Photo src={p.photo} className="r22 tall" /><strong>{p.title}</strong></button>
                <div className="pc-foot">
                  <span className="muted strong">{sar(p.price)}</span>
                  <button className="add-dot" aria-label={`أضف ${p.title} إلى السلة`} onClick={() => { d({ type: 'cart', id: p.id, delta: 1 }); toast(`أضفنا ${p.title} للسلة`); }}><Icon name="plus" size={18} /></button>
                </div>
              </article>
            ))}
          </div>
        ) : <Empty icon="search" title="ما لقينا منتج" text="جرّب اسماً آخر، مثل «ورد» أو «ماتشا»." />}
      </div>
    </div>
  );
}

const allReviews = (s, id) => [...(s.myReviews[id] ? [{ ...s.myReviews[id], name: 'أنت', date: 'الآن', mine: true }] : []), ...(REVIEWS[id] || [])];

export function Product({ id }) {
  const { s, d, push, toast, sheet } = useApp();
  const p = productById(id);
  const [q, setQ] = useState(1);
  const [tab, setTab] = useState('الوصف');
  const reviews = allReviews(s, id);
  const rec = findRecipe(p.recipe);
  const gallery = [...new Set([p.photo, ...(p.gallery ? p.gallery.map(img) : [rec?.ingPhoto, rec?.photo])].filter(Boolean))];
  const tabs = p.temp ? ['الوصف', 'طريقة التحضير', 'التقييمات'] : ['الوصف', 'التقييمات'];
  return (
    <div className="screen bg-plain">
      <Gallery photos={gallery} title={p.title} />
      <StatusBar onMedia />
      <div className="float-toolbar"><div className="tb-start"><CartButton /></div><div className="tb-end"><BackButton /></div></div>
      <div className="content-sheet">
        <header className="dt-head">
          <h1>{p.title}</h1><p>{p.sub}</p>
          <button className="rating" onClick={() => setTab('التقييمات')}><Stars value={p.rating} /><small>{p.rating} · {p.reviews + (s.myReviews[id] ? 1 : 0)} تقييم</small></button>
        </header>
        <div className="price-row"><strong className="price">{sar(p.price)}</strong><Stepper value={q} onChange={(v) => setQ(Math.min(p.stock, v))} /></div>
        <div className="proof-row">
          <span data-p="18 · التحقق الاجتماعي"><Icon name="people" size={15} /> طلبه {p.weekly} شخص هذا الأسبوع</span>
          {p.stock <= 5 && <span className="low" data-p="21 · التأطير بالخسارة"><Icon name="clock" size={15} /> باقي {p.stock} فقط</span>}
        </div>
        <Segmented tabs label="معلومات المنتج" items={tabs} value={tab} onChange={setTab} />
        {tab === 'الوصف' && (
          <>
            <p className="body-text">{p.desc}</p>
            <div className="group"><Row icon="book" title={p.temp ? 'حضّره مع وصفة خطوة بخطوة' : `جرّبه مع: ${rec?.title}`} sub="بكميات محسوبة لعدد الأشخاص" onClick={() => d({ type: 'goTab', tab: 'recipes', route: { name: 'recipe', params: { id: p.recipe } } })} /></div>
          </>
        )}
        {tab === 'التقييمات' && (
          <>
            <div className="rv-summary">
              <div className="rv-score"><b>{p.rating}</b><Stars value={p.rating} /><small>{p.reviews} تقييم</small></div>
              <div className="rv-bars">{STAR_DIST.map((f, k) => <div key={k}><span>{5 - k}</span><i><b style={{ width: `${f * 100}%` }} /></i></div>)}</div>
            </div>
            <Btn kind="tinted" block icon="pencil" onClick={() => sheet({ name: 'review', id })}>{s.myReviews[id] ? 'عدّل تقييمك' : 'اكتب تقييمك'}</Btn>
            <div className="reviews">
              {reviews.map((r, k) => (
                <article key={k} className={`review ${r.mine ? 'mine' : ''}`}>
                  <header><strong>{r.name}</strong><Stars value={r.stars} size={13} /><small>{r.date}</small></header>
                  {r.text && <p>{r.text}</p>}
                </article>
              ))}
            </div>
          </>
        )}
        {tab === 'طريقة التحضير' && (
          <div className="group">
            <Row icon="thermo" title="حرارة الماء" value={p.temp} />
            <Row icon="timer" title="مدة النقع" value={p.steep} />
            <Row icon="cup" title="التقديم" value={p.serve} />
          </div>
        )}
      </div>
      <BottomBar>
        <Btn block onClick={() => { d({ type: 'cart', id, delta: q }); toast('أضفناه للسلة'); push('cart'); }}>أضف إلى السلة · {sar(p.price * q)}</Btn>
      </BottomBar>
    </div>
  );
}

export function Cart() {
  const { s, d, push, toast } = useApp();
  const t = totals(s);
  const remove = (p) => { const before = s.cart; d({ type: 'cartRemove', id: p.id }); toast(`شلنا ${p.title}`, { cart: before }); };
  const [code, setCode] = useState(s.promo ? PROMO.code : '');
  const [err, setErr] = useState('');
  const apply = () => {
    if (code.trim().toUpperCase() === PROMO.code) { d({ type: 'promo', on: true }); setErr(''); }
    else setErr('الرمز غير صحيح. جرّب WRAF10');
  };
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar title="السلة" end={<BackButton />} />
        {t.lines.length === 0 ? (
          <Empty icon="bag" title="سلتك فاضية" text="أضف شاياً من المتجر وبيظهر هنا." action="تسوّق" onAction={() => d({ type: 'popToRoot' })} />
        ) : (
          <>
            <div className="group">
              {t.lines.map(({ p, q }) => (
                <div className="cart-line" key={p.id}>
                  <img src={p.photo} alt="" />
                  <span className="cl-main">
                    <strong>{p.title}</strong>
                    <small><Icon name="star" size={11} className="star-i" /> {p.rating} · {p.sub}</small>
                    {p.stock <= 5 && <em className="low" data-p="21 · التأطير بالخسارة">باقي {p.stock} فقط في المخزون</em>}
                    <span className="cl-foot"><b>{sar(p.price * q)}</b><Stepper value={q} min={0} onChange={(v) => (v < 1 ? remove(p) : d({ type: 'cart', id: p.id, delta: v - q }))} /></span>
                  </span>
                  <button className="cl-del" aria-label={`حذف ${p.title}`} onClick={() => remove(p)}><Icon name="trash" size={17} /></button>
                </div>
              ))}
            </div>
            <div className="group">
              <div className="row promo" data-p="الحافز (المرحلة الأولى)">
                <span className="tile"><Icon name="gift" size={18} /></span>
                <input value={code} onChange={(e) => { setCode(e.target.value); setErr(''); if (s.promo) d({ type: 'promo', on: false }); }} placeholder="رمز الخصم" aria-label="رمز الخصم" dir="ltr" />
                <Btn kind="plain" size="md" onClick={apply} disabled={!code.trim() || s.promo}>{s.promo ? 'مُطبّق' : 'تطبيق'}</Btn>
              </div>
            </div>
            {s.promo && <p className="note ok"><Icon name="check" size={15} /> تم تطبيق خصم {PROMO.pct}%</p>}
            {err && <p className="note err" role="alert">{err}</p>}
            <Summary t={t} />
            <p className="note" data-p="19 · المعاملة بالمثل · 20 · الرموز"><Icon name="rosette" size={15} /> ستحصل على {Math.floor(t.total)} نقطة في مكافآت ورف</p>
            <p className="note" data-p="18 · التحقق الاجتماعي"><Icon name="people" size={15} /> {t.lines.reduce((n, l) => n + l.p.weekly, 0)} شخص طلبوا هذي المنتجات هذا الأسبوع</p>
          </>
        )}
      </div>
      {t.lines.length > 0 && <BottomBar><Btn block onClick={() => push('checkout')}>إتمام الطلب · {sar(t.total)}</Btn></BottomBar>}
    </div>
  );
}

function Summary({ t }) {
  return (
    <div className="group summary">
      <div className="sum-row"><span>المجموع الفرعي</span><span>{sar(t.subtotal)}</span></div>
      <div className="sum-row"><span>الشحن</span><span>{sar(t.shipping)}</span></div>
      {t.discount > 0 && <div className="sum-row accent"><span>الخصم ({PROMO.pct}%)</span><span>− {sar(t.discount)}</span></div>}
      <div className="sum-row total"><span>الإجمالي</span><span>{sar(t.total)}</span></div>
    </div>
  );
}

export function Checkout() {
  const { s, d, push, sheet } = useApp();
  const t = totals(s);
  const addr = s.addresses.find((x) => x.id === s.addressId);
  const [pay, setPay] = useState('apple');
  const [slot, setSlot] = useState('اليوم، 6–9 مساءً');
  const [busy, setBusy] = useState(false);
  const PAY = { apple: 'Apple Pay', mada: 'مدى ••••4417', cod: 'الدفع عند الاستلام' };
  const place = () => { setBusy(true); setTimeout(() => { d({ type: 'order', pay: PAY[pay] }); push('success'); }, 900); };
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar title="الدفع" end={<BackButton />} />
        <h3 className="group-label">التوصيل إلى</h3>
        <div className="group"><Row icon="mappin" title={addr ? addr.label : 'أضف عنواناً'} sub={addr ? `${addr.city}، ${addr.line}` : 'ما عندك عنوان محفوظ'} value="تغيير" onClick={() => sheet({ name: 'address' })} /></div>
        <h3 className="group-label">وقت التوصيل</h3>
        <Segmented label="وقت التوصيل" items={['اليوم، 6–9 مساءً', 'بكرة، صباحاً']} value={slot} onChange={setSlot} />
        <h3 className="group-label">طريقة الدفع</h3>
        <div className="group" role="radiogroup">
          {[['apple', 'Apple Pay', 'card'], ['mada', 'مدى ••••4417', 'card'], ['cod', 'الدفع عند الاستلام', 'truck']].map(([k, label, ic]) => (
            <button key={k} className="row" role="radio" aria-checked={pay === k} onClick={() => setPay(k)}>
              <span className="tile"><Icon name={ic} size={18} /></span>
              <span className="row-main"><span className="row-title">{label}</span></span>
              <span className={`radio ${pay === k ? 'on' : ''}`}>{pay === k && <Icon name="check" size={14} />}</span>
            </button>
          ))}
        </div>
        <Summary t={t} />
      </div>
      <BottomBar>
        <SlideToPay key={pay} label={pay === 'cod' ? `اسحب لتأكيد الطلب · ${sar(t.total)}` : `اسحب للدفع · ${sar(t.total)}`} onDone={place} disabled={busy} />
      </BottomBar>
    </div>
  );
}

export function Success() {
  const { s, d } = useApp();
  return (
    <div className="screen bg-plain success">
      <StatusBar />
      <span className="success-mark"><Icon name="check" size={44} /></span>
      <h1>تم الطلب!</h1>
      <p>رقم الطلب {s.lastOrder}. بنرسل لك إشعار أول ما يطلع للتوصيل.</p>
      <div className="card points-earned"><Icon name="rosette" size={22} /><span>أُضيفت نقاط لرصيدك. رصيدك الآن <b>{s.points.toLocaleString('en')}</b> نقطة.</span></div>
      <div className="stack wide">
        <Btn block icon="truck" onClick={() => d({ type: 'goTab', tab: 'profile', route: { name: 'order', params: { id: s.lastOrder } } })}>تتبّع الطلب</Btn>
        <Btn kind="plain" block onClick={() => d({ type: 'popToRoot' })}>متابعة التسوّق</Btn>
      </div>
    </div>
  );
}

export function ReviewSheet({ id }) {
  const { s, d, sheet, toast } = useApp();
  const p = productById(id);
  const mine = s.myReviews[id];
  const [stars, setStars] = useState(mine?.stars || 0);
  const [text, setText] = useState(mine?.text || '');
  const send = () => { d({ type: 'review', id, review: { stars, text: text.trim() } }); sheet(null); toast(mine ? 'حدّثنا تقييمك' : 'شكراً على تقييمك · +5 نقاط'); };
  return (
    <Sheet title="تقييمك" onClose={() => sheet(null)} detent="medium" action={<Btn size="md" disabled={!stars} onClick={send}>نشر</Btn>}>
      <div className="review-head"><img src={p.photo} alt="" /><span><strong>{p.title}</strong><small>{p.sub}</small></span></div>
      <StarInput value={stars} onChange={setStars} size={40} />
      <p className="muted center">{['اضغط على النجوم', 'ما عجبني', 'عادي', 'جيد', 'حلو', 'ممتاز'][stars]}</p>
      <div className="textarea card"><textarea rows={3} value={text} onChange={(e) => setText(e.target.value.slice(0, 300))} placeholder="وش عجبك؟ وش ممكن يتحسّن؟ (اختياري)" aria-label="نص التقييم" /><small>{text.length} / 300</small></div>
    </Sheet>
  );
}

const EMPTY_ADDR = { label: 'المنزل', city: 'جدة', district: '', street: '', notes: '' };

export function AddressList({ inSheet }) {
  const { s, d, sheet, toast } = useApp();
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState(EMPTY_ADDR);
  const [err, setErr] = useState('');
  const add = (e) => {
    e.preventDefault();
    if (f.district.trim().length < 2) return setErr('اكتب اسم الحي.');
    if (f.street.trim().length < 2) return setErr('اكتب اسم الشارع أو رقم المبنى.');
    d({ type: 'addAddress', address: { id: 'a' + Date.now(), label: f.label, city: f.city, line: `حي ${f.district.trim()}، ${f.street.trim()}${f.notes.trim() ? ` · ${f.notes.trim()}` : ''}` } });
    setAdding(false); setF(EMPTY_ADDR); setErr('');
    toast('أضفنا العنوان');
    if (inSheet) sheet(null);
  };
  return (
    <>
      <div className="group" role="radiogroup" aria-label="العناوين">
        {s.addresses.map((a) => (
          <button key={a.id} className="row" role="radio" aria-checked={s.addressId === a.id} onClick={() => { d({ type: 'pickAddress', id: a.id }); if (inSheet) sheet(null); }}>
            <span className="tile"><Icon name="mappin" size={18} /></span>
            <span className="row-main"><span className="row-title">{a.label}</span><span className="row-sub">{a.city}، {a.line}</span></span>
            <span className={`radio ${s.addressId === a.id ? 'on' : ''}`}>{s.addressId === a.id && <Icon name="check" size={14} />}</span>
          </button>
        ))}
      </div>
      {adding ? (
        <form className="stack addr-form fade-up" onSubmit={add} noValidate>
          <Segmented label="نوع العنوان" items={['المنزل', 'العمل', 'أخرى']} value={f.label} onChange={(v) => setF({ ...f, label: v })} />
          <div className="fields">
            <label className="field-row"><span>المدينة</span><select value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
            <input placeholder="الحي" aria-label="الحي" value={f.district} onChange={(e) => { setF({ ...f, district: e.target.value }); setErr(''); }} />
            <input placeholder="الشارع ورقم المبنى" aria-label="الشارع" value={f.street} onChange={(e) => { setF({ ...f, street: e.target.value }); setErr(''); }} />
            <input placeholder="ملاحظة للمندوب (اختياري)" aria-label="ملاحظة للمندوب" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
          </div>
          {err && <p className="form-error" role="alert"><Icon name="help" size={16} /> {err}</p>}
          <Btn block type="submit">حفظ العنوان</Btn>
          <Btn kind="plain" block onClick={() => { setAdding(false); setErr(''); }}>إلغاء</Btn>
        </form>
      ) : (
        <Btn kind="tinted" block icon="plus" onClick={() => setAdding(true)}>إضافة عنوان جديد</Btn>
      )}
    </>
  );
}

export function AddressSheet() {
  const { sheet } = useApp();
  return <Sheet title="التوصيل إلى" onClose={() => sheet(null)} closeLabel="تم"><AddressList inSheet /></Sheet>;
}

export function Addresses() {
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} />
        <LargeTitle title="عناويني" />
        <AddressList />
      </div>
    </div>
  );
}

const hhmm = (t) => new Intl.DateTimeFormat('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' }).format(new Date(t));

export function useNow(ms = 1000) {
  const [n, setN] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setN(Date.now()), ms); return () => clearInterval(t); }, [ms]);
  return n;
}

const STOPS = [0, 33.33, 66.66, 100];
const ROAD = 'M284 88 C 240 88, 244 40, 200 40 S 164 88, 120 88 S 80 40, 36 40';
const ROAD_PTS = [[284, 88], [200, 40], [120, 88], [36, 40]];
const minutesText = (n) => (n === 1 ? 'دقيقة' : n === 2 ? 'دقيقتين' : n <= 10 ? `${n} دقائق` : `${n} دقيقة`);

export function OrderTrack({ id }) {
  const { s, d, push, toast } = useApp();
  const now = useNow();
  const o = s.orders.find((x) => x.id === id);
  const pathRef = useRef(null);
  const [pt, setPt] = useState({ x: 284, y: 88 });
  const st = o ? stageOf(o, now) : 0;
  useLayoutEffect(() => {
    const el = pathRef.current;
    if (!el) return;
    const q = el.getPointAtLength((el.getTotalLength() * STOPS[st]) / 100);
    setPt({ x: q.x, y: q.y });
  }, [st]);
  if (!o) return null;
  const left = Math.max(0, Math.ceil((o.at + 3 * STAGE_MS - now) / 1000));
  const eta = st >= 3 ? 'وصل طلبك' : st === 2 ? `يوصل خلال ${minutesText(Math.max(1, Math.ceil(left / 10)))}` : 'يوصل اليوم بين 6 و9 مساءً';
  const lines = (o.lines || []).map(([pid, q]) => ({ p: productById(pid), q })).filter((l) => l.p);
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar title={`طلب رقم ${o.id}`} end={<BackButton />} />
        <div className="track-card card">
          <div className="track-text"><small>{ORDER_STAGES[st]}</small><strong>{eta}</strong></div>
          <div className="route-wrap">
            <svg className="route" width="320" height="128" viewBox="0 0 320 128" aria-hidden="true">
              <path ref={pathRef} d={ROAD} className="route-bg" />
              <path d={ROAD} className="route-fg" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - STOPS[st]} />
              {ROAD_PTS.map(([x, y], k) => <circle key={k} cx={x} cy={y} r="8" className={`route-stop ${k <= st ? 'on' : ''}`} />)}
            </svg>
            <span className="track-parcel" style={{ transform: `translate(${pt.x}px, ${pt.y}px)` }}>
              {lines[0] && <img src={lines[0].p.photo} alt="" />}
              <i><Icon name={st >= 3 ? 'check' : st === 2 ? 'truck' : 'bag'} size={13} /></i>
            </span>
          </div>
          <ol className="track-stops">
            {ORDER_STAGES.map((name, k) => (
              <li key={name} className={k < st ? 'done' : k === st ? 'now' : ''} aria-current={k === st ? 'step' : undefined}><strong>{name}</strong><small>{k <= st ? hhmm(o.at + k * STAGE_MS) : ''}</small></li>
            ))}
          </ol>
        </div>
        <h3 className="group-label">المنتجات · {o.items}</h3>
        <div className="group">
          {lines.map(({ p, q }) => <Row key={p.id} title={p.title} sub={`${q} × ${sar(p.price)}`} value={sar(p.price * q)} onClick={() => d({ type: 'goTab', tab: 'store', route: { name: 'product', params: { id: p.id } } })} />)}
        </div>
        <div className="group">
          <Row icon="mappin" title="التوصيل إلى" value={o.address || 'المنزل'} />
          <Row icon="card" title="الدفع" value={o.pay || 'Apple Pay'} />
          <Row icon="bag" title="الإجمالي" value={sar(o.total)} />
        </div>
        <div className="stack">
          <Btn block icon="reset" onClick={() => { d({ type: 'reorder', lines: o.lines || [] }); toast('أضفنا المنتجات للسلة'); d({ type: 'goTab', tab: 'store', route: { name: 'cart' } }); }}>اطلبه مرة ثانية</Btn>
          <Btn kind="gray" block icon="phone" onClick={() => toast('خدمة العملاء تجريبية في هذا النموذج')}>تواصل مع الدعم</Btn>
          {st >= 3 && lines[0] && <Btn kind="plain" block icon="star" onClick={() => d({ type: 'goTab', tab: 'store', route: { name: 'product', params: { id: lines[0].p.id } } })}>قيّم المنتجات</Btn>}
        </div>
      </div>
    </div>
  );
}

function Gallery({ photos, title }) {
  const [i, setI] = useState(0);
  const onScroll = (e) => { const el = e.currentTarget; setI(Math.round(Math.abs(el.scrollLeft) / el.clientWidth)); };
  return (
    <div className="hero gallery">
      <div className="gal-track" onScroll={onScroll}>
        {photos.map((src, k) => <img key={src} src={src} alt={k ? '' : title} loading={k ? 'lazy' : 'eager'} />)}
      </div>
      {photos.length > 1 && <div className="gal-dots" aria-hidden="true">{photos.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>}
    </div>
  );
}
