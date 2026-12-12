// Scales a recipe for people, vessel, strength and sweetness.
export const STRENGTHS = ['خفيف', 'متوسط', 'قوي'];
export const SWEETS = ['بدون', 'خفيف', 'عادي'];
const TEA_F = { 'خفيف': 0.75, 'متوسط': 1, 'قوي': 1.3 };
const STEEP_F = { 'خفيف': 0.8, 'متوسط': 1, 'قوي': 1.2 };
const SWEET_F = { 'بدون': 0, 'خفيف': 0.5, 'عادي': 1 };

const FR = { 0.25: '¼', 0.5: '½', 0.75: '¾' };

export function cupsText(n) {
  if (n === 1) return 'كوب واحد';
  if (n === 2) return 'كوبان';
  if (n <= 10) return `${n} أكواب`;
  return `${n} كوب`;
}
export function peopleText(n) {
  if (n === 1) return 'شخص واحد';
  if (n === 2) return 'شخصين';
  if (n <= 10) return `${n} أشخاص`;
  return `${n} شخص`;
}

function countText(n, forms) {
  const [one, two, few, many] = forms;
  if (n === 1) return one;
  if (n === 2) return two;
  if (n <= 10) return `${n} ${few}`;
  return `${n} ${many}`;
}

function spoon(a) {
  const q = Math.max(0.25, Math.round(a * 4) / 4);
  const whole = Math.floor(q);
  const frac = FR[+(q - whole).toFixed(2)] || '';
  return `${whole || ''}${frac}` || '¼';
}

export function amountText(ing, a) {
  if (ing.role === 'opt') return ing.text;
  if (ing.role === 'count' || ing.forms) return countText(Math.max(1, Math.round(a)), ing.forms);
  if (ing.u === 'مل') {
    const ml = Math.round(a / 10) * 10;
    return ml >= 1000 ? `${(ml / 1000).toFixed(ml % 1000 ? 1 : 0)} لتر` : `${ml} مل`;
  }
  if (ing.u === 'غ') return `${Math.round(a)} غ`;
  const q = Math.max(0.25, Math.round(a * 4) / 4);
  const PL = { 'ملعقة كبيرة': ['ملعقتين كبيرتين', 'ملاعق كبيرة'], 'ملعقة صغيرة': ['ملعقتين صغيرتين', 'ملاعق صغيرة'] }[ing.u];
  if (PL && q === 2) return PL[0];
  if (PL && Number.isInteger(q) && q >= 3 && q <= 10) return `${q} ${PL[1]}`;
  return `${spoon(a)} ${ing.u}`;
}

export function defaultCfg(r, people) {
  const p = people || r.base;
  const keys = Object.keys(r.vessels);
  const vessel = keys.length === 1 ? keys[0] : p >= 3 && r.vessels.pot ? 'pot' : 'cup';
  return { people: p, vessel, strength: 'متوسط', sweet: 'عادي' };
}

export const hasSweet = (r) => r.ingredients.some((i) => i.role === 'sweet');

export function scale(r, cfg) {
  const f = cfg.people / r.base;
  const amounts = {};
  const ingredients = r.ingredients.map((ing) => {
    let a = ing.a == null ? null : ing.a * f;
    if (a != null && ing.role === 'tea') a *= TEA_F[cfg.strength];
    if (a != null && ing.role === 'sweet') a *= SWEET_F[cfg.sweet];
    const zero = a != null && a === 0;
    const text = zero ? null : amountText(ing, a);
    amounts[ing.k] = zero ? null : text;
    return { ...ing, amount: a, text, zero };
  }).filter((i) => !i.zero);

  const vessel = r.vessels[cfg.vessel] || Object.values(r.vessels)[0];
  const vesselWord = cfg.vessel === 'cup' && cfg.people > 1 ? 'الأكواب' : vessel;
  const steps = r.steps
    .filter((st) => !st.if || amounts[st.if])
    .map((st) => {
      const seconds = st.seconds ? (st.steep ? Math.round((st.seconds * STEEP_F[cfg.strength]) / 10) * 10 : st.seconds) : 0;
      const parts = st.t.split(/(\{\w+\})/).filter(Boolean).map((p) => {
        const m = p.match(/^\{(\w+)\}$/);
        if (!m) return { s: p };
        if (m[1] === 'vessel') return { s: vesselWord };
        return { s: amounts[m[1]] || '', amt: true };
      });
      return { ...st, seconds, parts, text: parts.map((p) => p.s).join('') };
    });
  const steepTotal = steps.reduce((n, s) => n + (s.seconds || 0), 0);
  return { ingredients, steps, vesselWord, steepTotal, temp: r.temp };
}

export const cfgSummary = (r, cfg) => [peopleText(cfg.people), r.vesselLabels?.[cfg.vessel], cfg.strength !== 'متوسط' ? `طعم ${cfg.strength}` : null, hasSweet(r) && cfg.sweet !== 'عادي' ? `تحلية: ${cfg.sweet}` : null].filter(Boolean).join(' · ');

// Short chime when a timer ends (Web Audio, no asset needed)
let ctx;
export function chime() {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ctx.currentTime;
    [0, 0.28, 0.56].forEach((d, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = [880, 988, 1175][i];
      g.gain.setValueAtTime(0.0001, t0 + d);
      g.gain.exponentialRampToValueAtTime(0.25, t0 + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.4);
      o.connect(g).connect(ctx.destination);
      o.start(t0 + d);
      o.stop(t0 + d + 0.45);
    });
  } catch { /* audio unavailable */ }
}
