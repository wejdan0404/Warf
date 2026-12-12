import { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import { POSTS, PRODUCTS, PROMO, SHIPPING, productById } from './data.js';

const KEY = 'wraf-state-v1';

const initial = {
  onboarded: false,
  theme: 'system',
  tab: 'home',
  stacks: { home: [], recipes: [], community: [], store: [], profile: [] },
  dir: 'push',
  sheet: null,
  toast: null,
  cart: { 'p-blackcurrant': 1, 'p-rose': 1 },
  promo: true,
  saved: ['butterfly'],
  liked: [],
  follows: ['نورة'],
  posts: POSTS,
  points: 1240,
  redeemed: [],
  orders: [{ id: 2041, total: 82.5, items: 2, status: 'في الطريق' }],
  notifOn: true,
  continue: { recipe: 'matcha', step: 1 },
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial;
    const s = JSON.parse(raw);
    return { ...initial, ...s, sheet: null, toast: null, stacks: initial.stacks, tab: 'home', posts: s.posts || POSTS };
  } catch {
    return initial;
  }
}

const toggle = (arr, v) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function reducer(s, a) {
  const stack = s.stacks[s.tab];
  switch (a.type) {
    case 'onboard':
      return { ...s, onboarded: true };
    case 'reset':
      return { ...initial, onboarded: false };
    case 'theme':
      return { ...s, theme: a.theme };
    case 'tab':
      if (a.tab === s.tab) return { ...s, stacks: { ...s.stacks, [s.tab]: [] }, dir: 'pop' };
      return { ...s, tab: a.tab, dir: 'fade' };
    case 'push':
      return { ...s, stacks: { ...s.stacks, [s.tab]: [...stack, { ...a.route, key: Date.now() }] }, dir: 'push' };
    case 'pop':
      return { ...s, stacks: { ...s.stacks, [s.tab]: stack.slice(0, -1) }, dir: 'pop' };
    case 'popToRoot':
      return { ...s, stacks: { ...s.stacks, [s.tab]: [] }, dir: 'pop' };
    case 'goTab':
      return { ...s, tab: a.tab, stacks: { ...s.stacks, [a.tab]: a.route ? [{ ...a.route, key: Date.now() }] : [] }, dir: 'fade' };
    case 'sheet':
      return { ...s, sheet: a.sheet };
    case 'toast':
      return { ...s, toast: a.toast ? { text: a.toast, id: Date.now() } : null };
    case 'save':
      return { ...s, saved: toggle(s.saved, a.id) };
    case 'like':
      return { ...s, liked: toggle(s.liked, a.id) };
    case 'follow':
      return { ...s, follows: toggle(s.follows, a.name) };
    case 'comment':
      return { ...s, posts: s.posts.map((p) => (p.id === a.id ? { ...p, comments: [...p.comments, { name: 'أنت', text: a.text }] } : p)) };
    case 'post':
      return { ...s, posts: [{ id: 'p' + Date.now(), name: 'أنت', time: 'الآن', likes: 0, comments: [], ...a.post }, ...s.posts], points: s.points + 10 };
    case 'cart': {
      const q = Math.max(0, (s.cart[a.id] || 0) + a.delta);
      const cart = { ...s.cart };
      if (q === 0) delete cart[a.id];
      else cart[a.id] = q;
      return { ...s, cart };
    }
    case 'cartRemove': {
      const cart = { ...s.cart };
      delete cart[a.id];
      return { ...s, cart };
    }
    case 'promo':
      return { ...s, promo: a.on };
    case 'order': {
      const t = totals(s);
      const id = 2042 + s.orders.length;
      return { ...s, orders: [{ id, total: t.total, items: t.count, status: 'قيد التجهيز' }, ...s.orders], cart: {}, promo: false, points: s.points + Math.floor(t.total), lastOrder: id };
    }
    case 'redeem':
      return { ...s, points: s.points - a.cost, redeemed: [...s.redeemed, a.id] };
    case 'brewDone':
      return { ...s, points: s.points + 10, continue: null };
    case 'progress':
      return { ...s, continue: { recipe: a.recipe, step: a.step } };
    case 'notif':
      return { ...s, notifOn: !s.notifOn };
    default:
      return s;
  }
}

export function totals(s) {
  const lines = Object.entries(s.cart).map(([id, q]) => ({ p: productById(id), q })).filter((l) => l.p);
  const subtotal = lines.reduce((n, l) => n + l.p.price * l.q, 0);
  const discount = s.promo ? +(subtotal * PROMO.pct / 100).toFixed(2) : 0;
  const shipping = subtotal ? SHIPPING : 0;
  return { lines, subtotal, discount, shipping, total: +(subtotal - discount + shipping).toFixed(2), count: lines.reduce((n, l) => n + l.q, 0) };
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const timer = useRef();
  useEffect(() => {
    const { sheet, toast, stacks, tab, dir, ...persist } = state;
    try {
      localStorage.setItem(KEY, JSON.stringify(persist));
    } catch {
      /* storage unavailable */
    }
  }, [state]);
  useEffect(() => {
    if (!state.toast) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => dispatch({ type: 'toast', toast: null }), 2200);
  }, [state.toast]);
  const api = {
    s: state,
    d: dispatch,
    push: (name, params = {}) => dispatch({ type: 'push', route: { name, params } }),
    pop: () => dispatch({ type: 'pop' }),
    toast: (t) => dispatch({ type: 'toast', toast: t }),
    sheet: (sheet) => dispatch({ type: 'sheet', sheet }),
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useApp = () => useContext(Ctx);
export { PRODUCTS };
