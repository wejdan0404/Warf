import { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import { CHALLENGE, POSTS, PRODUCTS, PROMO, SHIPPING, findRecipe, productById } from './data.js';

const KEY = 'wraf-state-v3';
const now = Date.now();
const DAY = 86400000;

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
  orders: [{ id: 2041, total: 82.5, items: 2, at: now - 45000, lines: [['p-blackcurrant', 1], ['p-rose', 1]], address: 'المنزل', pay: 'Apple Pay' }],
  notifOn: true,
  continue: { recipe: 'matcha', step: 2, cfg: { people: 1, vessel: 'bowl', strength: 'متوسط', sweet: 'عادي' } },
  prefs: null,
  log: [
    { id: 'l1', recipe: 'matcha', at: now - DAY, cfg: { people: 1, vessel: 'bowl', strength: 'متوسط', sweet: 'عادي' }, rating: 4, note: 'الرغوة أحسن لما خفقت أسرع.' },
    { id: 'l2', recipe: 'butterfly', at: now - 3 * DAY, cfg: { people: 2, vessel: 'cup', strength: 'متوسط', sweet: 'خفيف' }, rating: 5, note: '' },
  ],
  blends: [],
  myReviews: {},
  addresses: [{ id: 'home', label: 'المنزل', city: 'جدة', line: 'حي الروضة، شارع الأمير سلطان' }],
  addressId: 'home',
  recent: ['ورد'],
  challenge: { joined: null, claimed: false },
  sound: true,
  privateAcct: false,
  persuade: false,
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial;
    const s = JSON.parse(raw);
    return { ...initial, ...s, sheet: null, toast: null, stacks: initial.stacks, tab: 'home' };
  } catch {
    return initial;
  }
}

const toggle = (arr, v) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function reducer(s, a) {
  const stack = s.stacks[s.tab];
  switch (a.type) {
    case 'onboard':
      return { ...s, onboarded: true, prefs: a.prefs ?? s.prefs };
    case 'reset':
      return { ...initial, orders: initial.orders.map((o) => ({ ...o, at: Date.now() - 45000 })), onboarded: false };
    case 'theme':
      return { ...s, theme: a.theme };
    case 'tab':
      if (a.tab === s.tab) return { ...s, stacks: { ...s.stacks, [s.tab]: [] }, dir: 'pop' };
      return { ...s, tab: a.tab, dir: 'fade' };
    case 'push':
      return { ...s, stacks: { ...s.stacks, [s.tab]: [...stack, { ...a.route, key: Date.now() + Math.random() }] }, dir: 'push' };
    case 'replace':
      return { ...s, stacks: { ...s.stacks, [s.tab]: [...stack.slice(0, -1), { ...a.route, key: Date.now() + Math.random() }] }, dir: 'push' };
    case 'pop':
      return { ...s, stacks: { ...s.stacks, [s.tab]: stack.slice(0, -1) }, dir: 'pop' };
    case 'popBrew': {
      let st = stack;
      while (st.length && ['brew', 'setup'].includes(st[st.length - 1].name)) st = st.slice(0, -1);
      return { ...s, stacks: { ...s.stacks, [s.tab]: st }, dir: 'pop' };
    }
    case 'popToRoot':
      return { ...s, stacks: { ...s.stacks, [s.tab]: [] }, dir: 'pop' };
    case 'goTab':
      return { ...s, tab: a.tab, stacks: { ...s.stacks, [a.tab]: a.route ? [{ ...a.route, key: Date.now() }] : [] }, dir: 'fade' };
    case 'sheet':
      return { ...s, sheet: a.sheet };
    case 'toast':
      return { ...s, toast: a.toast ? { text: a.toast, undo: a.undo, id: Date.now() } : null };
    case 'restore':
      return { ...s, ...a.patch, toast: null };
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
    case 'reorder': {
      const cart = { ...s.cart };
      a.lines.forEach(([id, q]) => { cart[id] = (cart[id] || 0) + q; });
      return { ...s, cart };
    }
    case 'promo':
      return { ...s, promo: a.on };
    case 'order': {
      const t = totals(s);
      const id = 2042 + s.orders.length;
      const addr = s.addresses.find((x) => x.id === s.addressId);
      const order = { id, total: t.total, items: t.count, at: Date.now(), lines: t.lines.map((l) => [l.p.id, l.q]), address: addr?.label, pay: a.pay };
      return { ...s, orders: [order, ...s.orders], cart: {}, promo: false, points: s.points + Math.floor(t.total), lastOrder: id };
    }
    case 'redeem':
      return { ...s, points: s.points - a.cost, redeemed: [...s.redeemed, a.id] };
    case 'brewDone':
      return { ...s, points: s.points + 10, continue: null, log: [{ id: 'l' + Date.now(), at: Date.now(), ...a.entry }, ...s.log] };
    case 'progress':
      return { ...s, continue: { recipe: a.recipe, step: a.step, cfg: a.cfg, endsAt: a.endsAt || null, left: a.left ?? null } };
    case 'notif':
      return { ...s, notifOn: !s.notifOn };
    case 'prefs':
      return { ...s, prefs: a.prefs };
    case 'blend':
      return { ...s, blends: [a.recipe, ...s.blends], points: s.points + 10 };
    case 'blendDelete':
      return { ...s, blends: s.blends.filter((b) => b.id !== a.id), saved: s.saved.filter((x) => x !== a.id) };
    case 'review':
      return { ...s, myReviews: { ...s.myReviews, [a.id]: a.review }, points: s.points + 5 };
    case 'addAddress':
      return { ...s, addresses: [...s.addresses, a.address], addressId: a.address.id };
    case 'pickAddress':
      return { ...s, addressId: a.id };
    case 'recent':
      return { ...s, recent: [a.q, ...s.recent.filter((x) => x !== a.q)].slice(0, 6) };
    case 'clearRecent':
      return { ...s, recent: [] };
    case 'join':
      return { ...s, challenge: { ...s.challenge, joined: Date.now() } };
    case 'claim':
      return { ...s, challenge: { ...s.challenge, claimed: true }, points: s.points + CHALLENGE.reward };
    case 'private':
      return { ...s, privateAcct: !s.privateAcct };
    case 'persuade':
      return { ...s, persuade: !s.persuade };
    case 'sound':
      return { ...s, sound: !s.sound };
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

export function challengeProgress(s) {
  const joined = !!s.challenge.joined;
  const brewed = joined && s.log.some((e) => e.recipe === CHALLENGE.recipe && e.at >= s.challenge.joined);
  const shared = joined && s.posts.some((p) => p.name === 'أنت' && p.challenge);
  return { joined, brewed, shared, done: joined && brewed && shared, claimed: s.challenge.claimed };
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
    timer.current = setTimeout(() => dispatch({ type: 'toast', toast: null }), state.toast.undo ? 10000 : 2600);
  }, [state.toast]);
  const api = {
    s: state,
    d: dispatch,
    push: (name, params = {}) => dispatch({ type: 'push', route: { name, params } }),
    replace: (name, params = {}) => dispatch({ type: 'replace', route: { name, params } }),
    pop: () => dispatch({ type: 'pop' }),
    toast: (t, undo) => dispatch({ type: 'toast', toast: t, undo }),
    sheet: (sheet) => dispatch({ type: 'sheet', sheet }),
    recipe: (id) => findRecipe(id, state.blends),
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useApp = () => useContext(Ctx);
export { PRODUCTS };
