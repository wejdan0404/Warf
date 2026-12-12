import { useApp } from '../store.jsx';
import { NOTIFICATIONS, ORDER_STAGES, REWARDS, TIERS, sar, stageOf } from '../data.js';
import { useNow } from './Shop.jsx';
import { Avatar, BackButton, Btn, Empty, Glass, LargeTitle, Row, Segmented, StatusBar, Toggle, Toolbar } from '../ui.jsx';
import Icon from '../Icon.jsx';

export const tierOf = (pts) => {
  let i = 0;
  TIERS.forEach((t, k) => { if (pts >= t.min) i = k; });
  return i;
};

export function Profile() {
  const { s, d, push } = useApp();
  const myPosts = s.posts.filter((p) => p.name === 'أنت').length;
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar start={<Glass icon="bell" label="الإشعارات" onClick={() => push('notifications')} />} />
        <LargeTitle title="حسابي" />
        <div className="card profile-card">
          <div className="pc-top"><Avatar name="نور" size={64} /><span><strong>نور</strong><small>عضو منذ 2025 · {TIERS[tierOf(s.points)].name}</small></span></div>
          <div className="pc-stats">
            <div><b>{12 + myPosts}</b><small>المنشورات</small></div>
            <div><b>230</b><small>المتابِعون</small></div>
            <div><b>{85 + s.follows.length - 1}</b><small>أتابعهم</small></div>
          </div>
        </div>
        <div className="group">
          <Row icon="rosette" title="مكافآت ورف" value={`${s.points.toLocaleString('en')} نقطة`} onClick={() => push('loyalty')} />
          <Row icon="bookmark" title="المحفوظات" value={String(s.saved.length)} onClick={() => push('saved')} />
          <Row icon="bag" title="طلباتي" value={String(s.orders.length)} onClick={() => push('orders')} />
        </div>
        <div className="group">
          <Row icon="cup" title="سجل التحضير" value={String(s.log.length)} onClick={() => push('journal')} />
          <Row icon="sliders" title="خلطاتي" value={String(s.blends.length)} onClick={() => push('blends')} />
          <Row icon="sparkle" title="ذوقي" sub={s.prefs ? [s.prefs.serve, ...(s.prefs.flavors || [])].join(' · ') : 'جاوب 4 أسئلة ونقترح لك وصفات'} onClick={() => push('taste')} />
        </div>
        <div className="group">
          <Row icon="bell" title="الإشعارات"><Toggle on={s.notifOn} label="الإشعارات" onChange={() => d({ type: 'notif' })} /></Row>
          <Row icon="moon" title="المظهر" value={{ system: 'تلقائي', light: 'فاتح', dark: 'داكن' }[s.theme]} onClick={() => push('appearance')} />
          <Row icon="mappin" title="عناويني" value={String(s.addresses.length)} onClick={() => push('addresses')} />
          <Row icon="lock" title="الخصوصية والبيانات" onClick={() => push('privacy')} />
        </div>
        <div className="group">
          <Row icon="help" title="ابدأ التجربة من البداية" sub="يرجعك لشاشة الترحيب ويمسح بيانات التجربة" onClick={() => d({ type: 'reset' })} />
        </div>
      </div>
    </div>
  );
}

export function Loyalty() {
  const { s, d, toast } = useApp();
  const ti = tierOf(s.points);
  const next = TIERS[ti + 1];
  const pct = next ? (s.points - TIERS[ti].min) / (next.min - TIERS[ti].min) : 1;
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} />
        <LargeTitle title="مكافآت ورف" />
        <div className="points-card">
          <span className="pts-level"><Icon name="leaf" size={18} /> المستوى {ti + 1} · {TIERS[ti].name}</span>
          <span className="pts-num"><b>{s.points.toLocaleString('en')}</b> نقطة</span>
          <span className="pts-bar"><i style={{ width: `${Math.min(100, pct * 100)}%` }} /></span>
          <small>{next ? `باقي ${(next.min - s.points).toLocaleString('en')} نقطة للوصول إلى المستوى ${ti + 2} · ${next.name}` : 'وصلت لأعلى مستوى 🌳'}</small>
        </div>
        <h2 className="h2">المستويات</h2>
        <div className="tiers">
          {TIERS.map((t, k) => (
            <div key={t.name} className={`tier ${k === ti ? 'current' : ''} ${k > ti ? 'locked' : ''}`}>
              <Icon name={k > ti ? 'lock' : 'leaf'} size={22} />
              <strong>{t.name}</strong>
              <small>{t.min.toLocaleString('en')}{k === TIERS.length - 1 ? '+' : ''}</small>
            </div>
          ))}
        </div>
        <h2 className="h2">استبدل نقاطك</h2>
        <div className="group">
          {REWARDS.map((r) => {
            const locked = r.tier && ti < r.tier;
            const done = s.redeemed.includes(r.id);
            const can = !locked && !done && s.points >= r.cost;
            return (
              <Row key={r.id} icon={locked ? 'lock' : r.icon} title={r.title} sub={locked ? `يُفتح في المستوى ${r.tier + 1}` : `${r.cost.toLocaleString('en')} نقطة`} dim={locked}>
                {!locked && <Btn kind={done ? 'gray' : 'tinted'} size="md" disabled={!can} onClick={() => { d({ type: 'redeem', id: r.id, cost: r.cost }); toast('استبدلت المكافأة 🎉'); }}>{done ? 'مستبدلة' : 'استبدال'}</Btn>}
              </Row>
            );
          })}
        </div>
        <p className="fine">تكسب نقطة لكل ريال تنفقه في المتجر، و10 نقاط لكل وصفة تكملها أو منشور تشاركه.</p>
      </div>
    </div>
  );
}

export function Notifications() {
  const { s, d } = useApp();
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} />
        <LargeTitle title="الإشعارات" />
        {s.notifOn ? (
          <div className="group">{NOTIFICATIONS.map((n, i) => <Row key={i} icon={n.icon} title={n.text} sub={n.time} />)}</div>
        ) : (
          <Empty icon="bell" title="الإشعارات مطفية" text="فعّلها عشان يوصلك تنبيه لما يتجهز طلبك أو يعلّق أحد على منشورك." action="تفعيل الإشعارات" onAction={() => d({ type: 'notif' })} />
        )}
      </div>
    </div>
  );
}

export function Orders() {
  const { s, push } = useApp();
  const now = useNow();
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} />
        <LargeTitle title="طلباتي" />
        <div className="group">{s.orders.map((o) => { const st = stageOf(o, now); return <Row key={o.id} icon={st >= 3 ? 'check' : 'truck'} title={`طلب رقم ${o.id}`} sub={`${o.items} منتجات · ${sar(o.total)}`} value={ORDER_STAGES[st]} onClick={() => push('order', { id: o.id })} />; })}</div>
      </div>
    </div>
  );
}

export function Appearance() {
  const { s, d } = useApp();
  const map = { 'تلقائي': 'system', 'فاتح': 'light', 'داكن': 'dark' };
  const inv = { system: 'تلقائي', light: 'فاتح', dark: 'داكن' };
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} />
        <LargeTitle title="المظهر" />
        <Segmented label="المظهر" items={['تلقائي', 'فاتح', 'داكن']} value={inv[s.theme]} onChange={(v) => d({ type: 'theme', theme: map[v] })} />
        <p className="fine">«تلقائي» يتبع إعداد جهازك. كل الألوان مبنية على متغيرات لها قيمتان: فاتحة وداكنة.</p>
      </div>
    </div>
  );
}

export function Privacy() {
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} />
        <LargeTitle title="الخصوصية والبيانات" />
        <div className="group">
          <Row icon="lock" title="بياناتك محفوظة على جهازك" sub="هذا نموذج تجريبي، وما يرسل أي بيانات لخادم." />
          <Row icon="globe" title="حسابك عام" sub="أي أحد يقدر يشوف منشوراتك في المجتمع." />
        </div>
      </div>
    </div>
  );
}
