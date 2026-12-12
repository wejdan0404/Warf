import { useMemo, useState } from 'react';
import { totals, useApp } from '../store.jsx';
import { PRODUCTS, PROMO, productById, sar } from '../data.js';
import { BackButton, Btn, BottomBar, Empty, Glass, LargeTitle, Photo, Row, SearchField, SectionHead, Segmented, StatusBar, Stepper, Toolbar } from '../ui.jsx';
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
  const list = useMemo(() => PRODUCTS.filter((p) => !q || p.title.includes(q.trim()) || p.sub.includes(q.trim())), [q]);
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar start={<CartButton />} />
        <LargeTitle title="المتجر" />
        <SearchField value={q} onChange={setQ} placeholder="ابحث عن شاي أو أعشاب" />
        {!q && (
          <button className="banner" onClick={() => push('product', { id: 'p-blackcurrant' })}>
            <img src={`${import.meta.env.BASE_URL}img/banner.jpg`} alt="" />
            <span className="banner-scrim" />
            <span className="banner-text"><small>مختارات الشتاء</small><strong>منقوعات عشبية دافئة</strong><em>تسوّق الآن</em></span>
          </button>
        )}
        <SectionHead title={q ? `النتائج (${list.length})` : 'الأكثر طلباً'} />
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

export function Product({ id }) {
  const { d, push, toast } = useApp();
  const p = productById(id);
  const [q, setQ] = useState(1);
  const [tab, setTab] = useState('الوصف');
  return (
    <div className="screen bg-plain">
      <div className="hero"><img src={p.photo} alt={p.title} /></div>
      <StatusBar onMedia />
      <div className="float-toolbar"><div className="tb-start"><CartButton /></div><div className="tb-end"><BackButton /></div></div>
      <div className="content-sheet">
        <header className="dt-head">
          <h1>{p.title}</h1><p>{p.sub}</p>
          <span className="rating"><span className="stars">{[...Array(5)].map((_, i) => <Icon key={i} name="star" size={15} />)}</span><small>{p.reviews} تقييم</small></span>
        </header>
        <div className="price-row"><strong className="price">{sar(p.price)}</strong><Stepper value={q} onChange={setQ} /></div>
        <Segmented label="معلومات المنتج" items={['الوصف', 'طريقة التحضير', 'الوصفات']} value={tab} onChange={setTab} />
        {tab === 'الوصف' && <p className="body-text">{p.desc}</p>}
        {tab === 'طريقة التحضير' && (
          <div className="group">
            <Row icon="thermo" title="حرارة الماء" value={p.temp} />
            <Row icon="timer" title="مدة النقع" value={p.steep} />
            <Row icon="cup" title="التقديم" value={p.serve} />
          </div>
        )}
        {tab === 'الوصفات' && (
          <div className="group"><Row icon="book" title="افتح الوصفة خطوة بخطوة" sub="مع مؤقّت النقع" onClick={() => d({ type: 'goTab', tab: 'recipes', route: { name: 'recipe', params: { id: p.recipe } } })} /></div>
        )}
      </div>
      <BottomBar>
        <Btn block onClick={() => { d({ type: 'cart', id, delta: q }); toast('أضفناه للسلة'); push('cart'); }}>أضف إلى السلة · {sar(p.price * q)}</Btn>
      </BottomBar>
    </div>
  );
}

export function Cart() {
  const { s, d, push } = useApp();
  const t = totals(s);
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
                  <span className="cl-main"><strong>{p.title}</strong><small>{p.sub}</small><b>{sar(p.price * q)}</b></span>
                  <span className="cl-ctl">
                    <Stepper value={q} min={0} onChange={(v) => d({ type: 'cart', id: p.id, delta: v - q })} />
                    <button className="link danger small" onClick={() => d({ type: 'cartRemove', id: p.id })}><Icon name="trash" size={15} /> حذف</button>
                  </span>
                </div>
              ))}
            </div>
            <div className="group">
              <div className="row promo">
                <span className="tile"><Icon name="gift" size={18} /></span>
                <input value={code} onChange={(e) => { setCode(e.target.value); setErr(''); if (s.promo) d({ type: 'promo', on: false }); }} placeholder="رمز الخصم" aria-label="رمز الخصم" dir="ltr" />
                <Btn kind="plain" size="md" onClick={apply} disabled={!code.trim() || s.promo}>{s.promo ? 'مُطبّق' : 'تطبيق'}</Btn>
              </div>
            </div>
            {s.promo && <p className="note ok"><Icon name="check" size={15} /> تم تطبيق خصم {PROMO.pct}%</p>}
            {err && <p className="note err" role="alert">{err}</p>}
            <Summary t={t} />
            <p className="note"><Icon name="rosette" size={15} /> ستحصل على {Math.floor(t.total)} نقطة في مكافآت ورف</p>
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
  const { s, d, push } = useApp();
  const t = totals(s);
  const [pay, setPay] = useState('apple');
  const [slot, setSlot] = useState('اليوم، 6–9 مساءً');
  const [busy, setBusy] = useState(false);
  const place = () => { setBusy(true); setTimeout(() => { d({ type: 'order' }); push('success'); }, 900); };
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar title="الدفع" end={<BackButton />} />
        <h3 className="group-label">التوصيل إلى</h3>
        <div className="group"><Row icon="mappin" title="المنزل" sub="جدة، حي الروضة، شارع الأمير سلطان" onClick={() => {}} /></div>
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
        {pay === 'apple'
          ? <button className="btn btn-lg block btn-black" onClick={place} disabled={busy}><span>{busy ? 'جارٍ الدفع…' : `ادفع ${sar(t.total)} باستخدام Apple Pay`}</span></button>
          : <Btn block onClick={place} disabled={busy}>{busy ? 'جارٍ الطلب…' : `تأكيد الطلب · ${sar(t.total)}`}</Btn>}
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
        <Btn block onClick={() => d({ type: 'goTab', tab: 'profile', route: { name: 'orders' } })}>تتبّع الطلب</Btn>
        <Btn kind="plain" block onClick={() => d({ type: 'popToRoot' })}>متابعة التسوّق</Btn>
      </div>
    </div>
  );
}
