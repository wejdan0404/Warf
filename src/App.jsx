import { useEffect, useState } from 'react';
import { StoreProvider, useApp } from './store.jsx';
import Icon from './Icon.jsx';
import { Onboarding } from './screens/Onboarding.jsx';
import { Brew, Home, RecipeDetail, Recipes, Saved } from './screens/Discover.jsx';
import { CommentsSheet, Community, NewPostSheet } from './screens/Community.jsx';
import { Cart, Checkout, Product, Store, Success } from './screens/Shop.jsx';
import { Appearance, Loyalty, Notifications, Orders, Privacy, Profile } from './screens/Me.jsx';

const ROOTS = { home: Home, recipes: Recipes, community: Community, store: Store, profile: Profile };
const ROUTES = { recipe: RecipeDetail, brew: Brew, saved: Saved, product: Product, cart: Cart, checkout: Checkout, success: Success, loyalty: Loyalty, notifications: Notifications, orders: Orders, appearance: Appearance, privacy: Privacy };
const NO_TABS = new Set(['recipe', 'brew', 'product', 'cart', 'checkout', 'success']);
const TABS = [
  ['home', 'الرئيسية', 'house'],
  ['recipes', 'الوصفات', 'book'],
  ['community', 'المجتمع', 'people'],
  ['store', 'المتجر', 'bag'],
  ['profile', 'حسابي', 'person'],
];

function useResolvedTheme(theme) {
  const [sys, setSys] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const m = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!m) return;
    const f = (e) => setSys(e.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return theme === 'system' ? (sys ? 'dark' : 'light') : theme;
}

function TabBar() {
  const { s, d } = useApp();
  return (
    <nav className="tabbar glass" aria-label="التنقل الرئيسي">
      {TABS.map(([k, label, icon]) => (
        <button key={k} className={s.tab === k ? 'on' : ''} aria-current={s.tab === k ? 'page' : undefined} onClick={() => d({ type: 'tab', tab: k })}>
          <Icon name={icon} size={24} fill={s.tab === k && k === 'home'} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

function Phone() {
  const { s } = useApp();
  const theme = useResolvedTheme(s.theme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#000000' : '#F2F2F7');
  }, [theme]);
  const stack = s.stacks[s.tab];
  const top = stack[stack.length - 1];
  const Screen = top ? ROUTES[top.name] : ROOTS[s.tab];
  const key = top ? 'route-' + top.key : 'root-' + s.tab;
  const showTabs = s.onboarded && !(top && NO_TABS.has(top.name));
  return (
    <div className="device">
      <div className="viewport">
        {!s.onboarded ? (
          <Onboarding />
        ) : (
          <div className={`page anim-${s.dir}`} key={key}>
            <Screen {...(top?.params || {})} />
          </div>
        )}
        {showTabs && <TabBar />}
        {s.sheet?.name === 'comments' && <CommentsSheet id={s.sheet.id} />}
        {s.sheet?.name === 'newPost' && <NewPostSheet recipe={s.sheet.recipe} />}
        {s.toast && <div className="toast glass" role="status" key={'toast-' + s.toast.id}>{s.toast.text}</div>}
        <span className="home-indicator" aria-hidden="true" />
      </div>
    </div>
  );
}

function Aside() {
  const { s, d } = useApp();
  return (
    <aside className="aside">
      <p className="aside-eyebrow">دراسة حالة · وجدان المالكي</p>
      <h1>ورف</h1>
      <p className="aside-lead">تطبيق يساعد محبي الشاي على تعلّم التحضير خطوة بخطوة، مع مجتمع يشاركهم الكوب ومتجر مختار.</p>
      <ul className="aside-list">
        <li><b>2024</b> مشروع جامعي لفريق من أربع طالبات في تخصص تفاعل الإنسان مع الحاسب، قدت فيه البحث والنماذج والاختبار.</li>
        <li><b>2026</b> إعادة تصميم فردية بأسلوب Apple (iOS 26) مبنية على نتائج اختبار قابلية الاستخدام.</li>
      </ul>
      <p className="aside-hint">جرّب: افتح «وصفة اليوم» ← «ابدأ وضع التحضير» ← شغّل المؤقّت. أو أضف شاياً للسلة واطلب برمز <code dir="ltr">WRAF10</code>.</p>
      <div className="aside-actions">
        <button onClick={() => d({ type: 'theme', theme: s.theme === 'dark' ? 'light' : 'dark' })}><Icon name="moon" size={18} /> {s.theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}</button>
        <button onClick={() => d({ type: 'reset' })}><Icon name="reset" size={18} /> ابدأ من جديد</button>
      </div>
      <p className="aside-fine">نموذج تفاعلي للعرض. الأسعار والمحتوى تجريبية، وما فيه دفع حقيقي.</p>
    </aside>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <div className="stage">
        <Phone />
        <Aside />
      </div>
    </StoreProvider>
  );
}
