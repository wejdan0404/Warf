const img = (n) => `${import.meta.env.BASE_URL}img/${n}.jpg`;
export { img };

/*
  Recipe model
  - base: number of cups the listed amounts make
  - ingredients[].role: tea (scaled by strength) · water · sweet (scaled by sweetness) · milk · count (whole units) · opt (to taste)
  - steps[].t uses {key} placeholders filled with scaled amounts, and {vessel}
  - steps[].steep: timer scaled by strength · steps[].temp: show water temperature · steps[].if: hide when that ingredient is zero
*/
export const RECIPES = [
  {
    id: 'butterfly',
    title: 'لاتيه زهرة البازلاء المثلّج',
    photo: img('butterfly'), ingPhoto: img('ing-butterfly'),
    minutes: 10, level: 'سهلة', type: 'مثلّج', author: 'نورة',
    base: 1, temp: 100,
    flavors: ['زهري'], caffeine: 'بدون', serve: 'مثلّج',
    vessels: { cup: 'الكوب', pot: 'الدورق' },
    vesselLabels: { cup: 'أكواب فردية', pot: 'دورق للمشاركة' },
    ingredients: [
      { k: 'flower', n: 'زهور البازلاء المجففة', a: 1, u: 'ملعقة كبيرة', role: 'tea' },
      { k: 'water', n: 'ماء مغلي', a: 240, u: 'مل', role: 'water' },
      { k: 'milk', n: 'حليب بارد', a: 120, u: 'مل', role: 'milk' },
      { k: 'honey', n: 'عسل', a: 1.5, u: 'ملعقة صغيرة', role: 'sweet' },
      { k: 'ice', n: 'ثلج', role: 'opt', text: 'حسب الرغبة' },
    ],
    steps: [
      { t: 'انقع {flower} من زهور البازلاء في {water} من الماء المغلي.', tip: 'انتظر حتى يصير لون الماء أزرق غامق، ثم صفّه واتركه يبرد.', seconds: 300, steep: true, temp: true },
      { t: 'حلِّ الشاي بـ{honey} من العسل وهو دافئ.', tip: 'العسل يذوب أسرع في الشاي الدافئ.', if: 'honey' },
      { t: 'املأ {vessel} بالثلج واسكب {milk} من الحليب البارد.', tip: 'الحليب كامل الدسم يعطي طبقات أوضح.' },
      { t: 'اسكب الشاي ببطء فوق الحليب لتظهر الطبقات البنفسجية.', tip: 'اسكب فوق ظهر ملعقة لطبقات أنعم.' },
    ],
  },
  {
    id: 'rose',
    title: 'شاي أسود بالورد',
    photo: img('rose'), ingPhoto: img('ing-rose'),
    minutes: 5, level: 'سهلة', type: 'ساخن', author: 'سارة',
    base: 2, temp: 95,
    flavors: ['زهري', 'قوي ومركّز'], caffeine: 'عادي', serve: 'ساخن',
    vessels: { cup: 'الكوب', pot: 'الإبريق' },
    vesselLabels: { cup: 'كوب لكل شخص', pot: 'إبريق واحد' },
    ingredients: [
      { k: 'tea', n: 'شاي أسود بالورد', a: 2, u: 'ملعقة صغيرة', role: 'tea' },
      { k: 'water', n: 'ماء', a: 480, u: 'مل', role: 'water' },
      { k: 'sugar', n: 'سكر', a: 2, u: 'ملعقة صغيرة', role: 'sweet' },
      { k: 'cardamom', n: 'هيل مطحون', role: 'opt', text: 'رشة (اختياري)' },
    ],
    steps: [
      { t: 'سخّن {water} من الماء حتى يقارب الغليان، ثم اتركه دقيقة.', tip: 'الماء المغلي تماماً يحرق بتلات الورد.', temp: true },
      { t: 'ضع {tea} من الشاي في {vessel} واسكب الماء فوقه.', tip: 'القاعدة: ملعقة صغيرة لكل كوب.' },
      { t: 'اتركه ينقع ثم صفّه.', tip: 'النقع الأطول يجعل الطعم مرّاً.', seconds: 180, steep: true },
      { t: 'أضف {sugar} من السكر وحرّك حتى يذوب.', tip: 'رشة هيل تعطيه نكهة دافئة.', if: 'sugar' },
    ],
  },
  {
    id: 'matcha',
    title: 'ماتشا تقليدية',
    photo: img('matcha'), ingPhoto: img('ing-matcha'),
    minutes: 7, level: 'متوسطة', type: 'ماتشا', author: 'سارة',
    base: 1, temp: 80,
    flavors: ['قوي ومركّز', 'عشبي'], caffeine: 'عادي', serve: 'ساخن',
    vessels: { bowl: 'الوعاء' },
    note: 'لأكثر من شخص: حضّر كل وعاء على حدة بنفس الكمية، عشان تطلع الرغوة صح.',
    ingredients: [
      { k: 'matcha', n: 'مسحوق ماتشا', a: 1, u: 'ملعقة صغيرة', role: 'tea' },
      { k: 'water', n: 'ماء', a: 70, u: 'مل', role: 'water' },
    ],
    steps: [
      { t: 'انخل {matcha} من الماتشا في {vessel}.', tip: 'النخل يمنع التكتّل.' },
      { t: 'أضف قليلاً من الماء واصنع عجينة ناعمة.', tip: 'حرّك بالمخفقة ببطء.', temp: true },
      { t: 'أضف بقية الماء ({water} للكل) واخفق بحركة حرف M حتى تظهر الرغوة.', tip: 'من 15 إلى 20 ثانية تكفي.', seconds: 20 },
      { t: 'قدّمها فوراً.', tip: 'الرغوة تختفي مع الوقت.' },
    ],
  },
  {
    id: 'blackcurrant',
    title: 'منقوع التوت الأسود',
    photo: img('blackcurrant'), ingPhoto: img('ing-blackcurrant'),
    minutes: 6, level: 'سهلة', type: 'أعشاب', author: 'نورة',
    base: 1, temp: 95,
    flavors: ['فاكهي'], caffeine: 'بدون', serve: 'الاثنين',
    vessels: { cup: 'الكوب', pot: 'الإبريق' },
    vesselLabels: { cup: 'كوب لكل شخص', pot: 'إبريق واحد' },
    ingredients: [
      { k: 'bag', n: 'أكياس منقوع التوت الأسود', a: 1, role: 'count', forms: ['كيس واحد', 'كيسين', 'أكياس', 'كيس'] },
      { k: 'water', n: 'ماء', a: 240, u: 'مل', role: 'water' },
      { k: 'honey', n: 'عسل', a: 1, u: 'ملعقة صغيرة', role: 'sweet' },
      { k: 'ice', n: 'ثلج', role: 'opt', text: 'للتقديم المثلّج' },
    ],
    steps: [
      { t: 'ضع {bag} في {vessel} واسكب {water} من الماء الساخن.', tip: 'غطِّ الإبريق ليحتفظ بالنكهة.', temp: true },
      { t: 'اتركه ينقع.', tip: 'للتقديم المثلّج: انقعه بنصف كمية الماء ثم أضف الثلج.', seconds: 300, steep: true },
      { t: 'أخرج الأكياس وحلّه بـ{honey} من العسل.', tip: '', if: 'honey' },
      { t: 'قدّمه ساخناً، أو اسكبه فوق الثلج.', tip: '' },
    ],
  },
  {
    id: 'jars',
    title: 'خلطة أعشاب منزلية',
    photo: img('jars'), ingPhoto: img('ing-jars'),
    minutes: 12, level: 'متوسطة', type: 'أعشاب', author: 'نورة',
    base: 3, temp: 100,
    flavors: ['عشبي', 'زهري'], caffeine: 'بدون', serve: 'ساخن',
    vessels: { cup: 'الكوب', pot: 'الإبريق' },
    vesselLabels: { cup: 'كوب لكل شخص', pot: 'إبريق واحد' },
    ingredients: [
      { k: 'chamomile', n: 'بابونج مجفف', a: 1, u: 'ملعقة كبيرة', role: 'tea' },
      { k: 'rose', n: 'ورد مجفف', a: 1, u: 'ملعقة صغيرة', role: 'tea' },
      { k: 'mint', n: 'نعناع مجفف', a: 1, u: 'ملعقة صغيرة', role: 'tea' },
      { k: 'water', n: 'ماء مغلي', a: 720, u: 'مل', role: 'water' },
      { k: 'honey', n: 'عسل', a: 2, u: 'ملعقة صغيرة', role: 'sweet' },
    ],
    steps: [
      { t: 'اخلط {chamomile} بابونج و{rose} ورد و{mint} نعناع.', tip: 'تُحفظ الخلطة الجافة في برطمان محكم.' },
      { t: 'ضع الخلطة في {vessel} واسكب {water} من الماء المغلي.', tip: '', temp: true },
      { t: 'اتركها تنقع ثم صفّها.', tip: 'النقع أطول من الشاي العادي لأن الأعشاب أخف.', seconds: 420, steep: true },
      { t: 'حلّها بـ{honey} من العسل.', tip: '', if: 'honey' },
    ],
  },
];

export const PRODUCTS = [
  { id: 'p-rose', title: 'شاي أسود بالورد', sub: 'أوراق سائبة · 100 غ', price: 35, photo: img('rose'), reviews: 214, rating: 4.7, recipe: 'rose', temp: '95 درجة', steep: '3 دقائق', serve: 'ساخن', desc: 'شاي أسود مخلوط ببتلات الورد المجففة، بنكهة زهرية خفيفة تناسب الضيافة.' },
  { id: 'p-blackcurrant', title: 'منقوع التوت الأسود', sub: 'أكياس شاي عشبية', price: 40, photo: img('blackcurrant'), reviews: 800, rating: 4.8, recipe: 'blackcurrant', temp: '95 درجة', steep: '5 دقائق', serve: 'ساخن أو مثلّج', desc: 'منقوع عشبي من الكركديه وأوراق التوت الأسود والتفاح وثمر الورد، بنكهة فاكهية حامضة قليلاً.' },
  { id: 'p-herbs', title: 'علبة أعشاب منزلية', sub: 'بابونج · ورد · نعناع', price: 55, photo: img('jars'), reviews: 96, rating: 4.5, recipe: 'jars', temp: '100 درجة', steep: '7 دقائق', serve: 'ساخن', desc: 'ثلاث برطمانات صغيرة لتجهيز خلطتك الخاصة في البيت.' },
  { id: 'p-matcha', title: 'ماتشا للتحضير', sub: 'مسحوق · 30 غ', price: 65, photo: img('matcha'), reviews: 132, rating: 4.6, recipe: 'matcha', temp: '80 درجة', steep: 'بدون نقع', serve: 'ساخن أو لاتيه', desc: 'ماتشا ناعمة للتحضير التقليدي بالمخفقة أو لعمل اللاتيه.' },
];

export const REVIEWS = {
  'p-rose': [
    { name: 'لمى', stars: 5, text: 'ريحة الورد واضحة بس مو طاغية. صار شاي الضيوف عندنا.', date: 'قبل أسبوع' },
    { name: 'عبير', stars: 4, text: 'طعمه حلو، بس أفضّل أنقعه دقيقتين بدل ثلاث.', date: 'قبل أسبوعين' },
  ],
  'p-blackcurrant': [
    { name: 'هيفاء', stars: 5, text: 'مثلّج في الصيف ولا أروع. لونه يجنن.', date: 'قبل 3 أيام' },
    { name: 'منيرة', stars: 5, text: 'بدون كافيين وأشربه بالليل براحتي.', date: 'قبل أسبوع' },
    { name: 'دانة', stars: 4, text: 'حامض شوي، أضيف له عسل.', date: 'قبل شهر' },
  ],
  'p-herbs': [{ name: 'أمل', stars: 4, text: 'البرطمانات صغيرة بس كافية تجرب فيها.', date: 'قبل أسبوعين' }],
  'p-matcha': [
    { name: 'سارة', stars: 5, text: 'ناعمة وما فيها تكتّل إذا نخلتها.', date: 'قبل 5 أيام' },
    { name: 'جود', stars: 4, text: 'ممتازة للاتيه، للتقليدية أحتاج أتمرّن أكثر.', date: 'قبل شهر' },
  ],
};
export const STAR_DIST = [0.74, 0.16, 0.06, 0.02, 0.02];

export const USERS = {
  'نورة': { city: 'جدة', bio: 'أحب الأعشاب والخلطات المنزلية، وأشارك وصفة جديدة كل أسبوع.', followers: 1240, following: 180 },
  'سارة': { city: 'مكة', bio: 'ماتشا كل صباح. أتعلّم أساليب التحضير اليابانية.', followers: 860, following: 210 },
  'ريم': { city: 'الرياض', bio: 'أجرّب الوصفات الملوّنة وأصوّرها.', followers: 430, following: 95 },
};

export const CHALLENGE = {
  title: 'تحدي أسبوع الورد',
  recipe: 'rose',
  tag: '#تحدي_الورد',
  text: 'حضّر شاي أسود بالورد بطريقتك، صوّر كوبك، وشاركه في المجتمع.',
  endsIn: 'ينتهي بعد 3 أيام',
  participants: 128,
  reward: 50,
};

export const POSTS = [
  { id: 'post1', name: 'نورة', time: 'قبل ساعتين', photo: img('jars'), text: 'خزانتي الصغيرة للأعشاب. أكثر خلطة أرجع لها: ورد مجفف مع شاي أسود. وش خلطتكم المفضلة؟', likes: 404, recipe: 'jars',
    comments: [{ name: 'ريم', text: 'فكرة البرطمانات حلوة! من وين جبتيها؟' }, { name: 'سارة', text: 'أنا أحب البابونج مع العسل قبل النوم.' }] },
  { id: 'post4', name: 'ريم', time: 'قبل 5 ساعات', photo: img('rose'), text: 'مشاركتي في تحدي الورد: إبريق لأربعة أشخاص مع رشة هيل.', likes: 188, recipe: 'rose', challenge: true, comments: [] },
  { id: 'post2', name: 'سارة', time: 'أمس', photo: img('matcha'), text: 'جرّبت وصفة الماتشا من قسم الوصفات، والنتيجة أنعم بكثير من المرة الأولى.', likes: 590, recipe: 'matcha',
    comments: [{ name: 'نورة', text: 'السر في النخل 👌' }] },
  { id: 'post3', name: 'ريم', time: 'قبل يومين', photo: img('butterfly'), text: 'لاتيه البازلاء طلع بطبقات مثل الصورة بالضبط. سكبت الشاي على ظهر الملعقة مثل ما قالت الوصفة.', likes: 231, recipe: 'butterfly', comments: [] },
];

export const NOTIFICATIONS = [
  { icon: 'heart', text: 'أعجب نورة بمنشورك', time: 'قبل 5 دقائق' },
  { icon: 'trophy', text: 'بدأ تحدي أسبوع الورد. شارك كوبك واكسب 50 نقطة', time: 'قبل ساعة' },
  { icon: 'rosette', text: 'كسبت 10 نقاط لإكمال وصفة الماتشا', time: 'قبل ساعتين' },
  { icon: 'truck', text: 'طلبك رقم 2041 مع المندوب', time: 'أمس' },
  { icon: 'book', text: 'وصفة جديدة: شاي أسود بالورد', time: 'قبل يومين' },
];

export const TIERS = [
  { name: 'برعم', min: 0 },
  { name: 'ورقة خضراء', min: 500 },
  { name: 'غصن', min: 2000 },
  { name: 'شجرة ورف', min: 4000 },
];

export const REWARDS = [
  { id: 'r10', title: 'خصم 10% على طلبك القادم', cost: 500, icon: 'gift' },
  { id: 'ship', title: 'توصيل مجاني', cost: 800, icon: 'truck' },
  { id: 'r20', title: 'خصم 20%', cost: 1500, icon: 'gift', tier: 2 },
];

/* ---------- Taste profile ---------- */
export const QUIZ = [
  { k: 'serve', q: 'كيف تحب شايك؟', sub: 'نرتّب لك الوصفات على حسب جوّك.', options: ['ساخن', 'مثلّج', 'الاثنين'] },
  { k: 'flavors', q: 'وش النكهات اللي تشدك؟', sub: 'اختر وحدة أو أكثر.', multi: true, options: ['زهري', 'فاكهي', 'عشبي', 'قوي ومركّز'] },
  { k: 'caffeine', q: 'الكافيين؟', sub: 'نستبعد اللي ما يناسبك.', options: ['عادي', 'قليل', 'بدون'] },
  { k: 'level', q: 'خبرتك في التحضير؟', sub: 'نبدأ معك بالأسهل إذا كنت جديد.', options: ['مبتدئ', 'أعرف الأساسيات', 'متمرس'] },
];

export function recommend(prefs, list) {
  if (!prefs) return [];
  return list
    .map((r) => {
      let score = 0;
      let reason = '';
      const fl = (r.flavors || []).find((f) => prefs.flavors?.includes(f));
      if (fl) { score += 3; reason = `لأنك تحب ${fl === 'قوي ومركّز' ? 'الطعم القوي' : 'الطعم ال' + fl}`; }
      if (prefs.caffeine === 'بدون' && r.caffeine === 'بدون') { score += 3; reason ||= 'بدون كافيين'; }
      if (prefs.caffeine === 'بدون' && r.caffeine !== 'بدون') score -= 4;
      if (prefs.serve !== 'الاثنين' && (r.serve === prefs.serve || r.serve === 'الاثنين')) { score += 2; reason ||= prefs.serve === 'مثلّج' ? 'يُقدّم مثلّجاً' : 'يُقدّم ساخناً'; }
      if (prefs.level === 'مبتدئ' && r.level === 'سهلة') { score += 1; reason ||= 'سهلة للمبتدئين'; }
      return { r, score, reason: reason || 'مختارة لك' };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
}

/* ---------- Blend builder ---------- */
export const BLEND_BASES = [
  { id: 'black', name: 'شاي أسود', n: 'شاي أسود', a: 1, u: 'ملعقة صغيرة', temp: 95, steep: 240, photo: 'rose', caffeine: 'عادي', strength: 3 },
  { id: 'green', name: 'شاي أخضر', n: 'شاي أخضر', a: 1, u: 'ملعقة صغيرة', temp: 80, steep: 150, photo: 'matcha', caffeine: 'قليل', strength: 2 },
  { id: 'herbal', name: 'بدون كافيين', n: 'بابونج مجفف', a: 1, u: 'ملعقة صغيرة', temp: 100, steep: 300, photo: 'jars', caffeine: 'بدون', strength: 1 },
];
export const BLEND_ADDS = [
  { id: 'rose', n: 'ورد مجفف', a: 0.5, u: 'ملعقة صغيرة', notes: { 'زهري': 3 } },
  { id: 'mint', n: 'نعناع', a: 0.5, u: 'ملعقة صغيرة', notes: { 'منعش': 3 } },
  { id: 'cardamom', n: 'هيل', a: 2, role: 'count', forms: ['حبة واحدة', 'حبتين', 'حبات', 'حبة'], notes: { 'دافئ': 3 } },
  { id: 'cinnamon', n: 'قرفة مطحونة', a: 0.25, u: 'ملعقة صغيرة', notes: { 'دافئ': 2 } },
  { id: 'lemon', n: 'قشر ليمون', a: 0.25, u: 'ملعقة صغيرة', notes: { 'منعش': 2, 'فاكهي': 1 } },
  { id: 'berry', n: 'توت أسود مجفف', a: 1, u: 'ملعقة صغيرة', notes: { 'فاكهي': 3 } },
  { id: 'chamomile', n: 'بابونج', a: 0.5, u: 'ملعقة صغيرة', notes: { 'زهري': 2 } },
];
export const BLEND_DIMS = ['القوة', 'زهري', 'منعش', 'دافئ', 'فاكهي'];

export function blendProfile(baseId, adds) {
  const base = BLEND_BASES.find((b) => b.id === baseId);
  const p = { 'القوة': base.strength, 'زهري': 0, 'منعش': 0, 'دافئ': 0, 'فاكهي': 0 };
  adds.forEach((id) => Object.entries(BLEND_ADDS.find((x) => x.id === id).notes).forEach(([k, v]) => { p[k] += v; }));
  return p;
}

export function makeBlend({ name, baseId, adds }) {
  const base = BLEND_BASES.find((b) => b.id === baseId);
  const items = adds.map((id) => BLEND_ADDS.find((x) => x.id === id));
  const prof = blendProfile(baseId, adds);
  const top = ['زهري', 'فاكهي', 'منعش', 'دافئ'].filter((k) => prof[k] >= 2);
  const flavorMap = { 'زهري': 'زهري', 'فاكهي': 'فاكهي', 'منعش': 'عشبي', 'دافئ': 'قوي ومركّز' };
  const addNames = items.map((x) => `{${x.id}} ${x.n}`).join(' و');
  return {
    id: 'blend-' + Date.now(),
    custom: true,
    title: name,
    photo: img(base.photo), ingPhoto: img('ing-' + (base.photo === 'rose' ? 'rose' : base.photo === 'matcha' ? 'matcha' : 'jars')),
    minutes: Math.ceil(base.steep / 60) + 3, level: 'سهلة', type: baseId === 'herbal' ? 'أعشاب' : 'ساخن', author: 'أنت',
    base: 1, temp: base.temp,
    flavors: [...new Set(top.map((k) => flavorMap[k]))], caffeine: base.caffeine, serve: 'ساخن',
    vessels: { cup: 'الكوب', pot: 'الإبريق' },
    vesselLabels: { cup: 'كوب لكل شخص', pot: 'إبريق واحد' },
    baseId, adds,
    ingredients: [
      { k: 'base', n: base.n, a: base.a, u: base.u, role: 'tea' },
      ...items.map((x) => ({ k: x.id, n: x.n, a: x.a, u: x.u, role: x.role === 'count' ? 'count' : 'tea', forms: x.forms })),
      { k: 'water', n: 'ماء', a: 240, u: 'مل', role: 'water' },
      { k: 'honey', n: 'عسل', a: 1, u: 'ملعقة صغيرة', role: 'sweet' },
    ],
    steps: [
      { t: 'سخّن {water} من الماء.', tip: 'لا تستخدم الماء المغلي مع الشاي الأخضر عشان ما يصير مرّ.', temp: true },
      { t: items.length ? `ضع {base} من ${base.n} مع ${addNames} في {vessel}.` : `ضع {base} من ${base.n} في {vessel}.`, tip: 'اسحق الهيل قليلاً قبل إضافته.' },
      { t: 'اسكب الماء واتركه ينقع.', tip: '', seconds: base.steep, steep: true },
      { t: 'صفّه وحلّه بـ{honey} من العسل.', tip: '', if: 'honey' },
      { t: 'قدّمه ساخناً.', tip: 'احفظ ملاحظاتك في السجل عشان تعدّل الخلطة المرة الجاية.' },
    ],
  };
}

export const ORDER_STAGES = ['استلمنا طلبك', 'قيد التجهيز', 'مع المندوب', 'تم التوصيل'];
export const STAGE_MS = 20000;
export const stageOf = (o, now = Date.now()) => Math.min(3, Math.floor((now - (o.at || 0)) / STAGE_MS));

export const CITIES = ['جدة', 'مكة', 'الرياض', 'المدينة', 'الدمام'];
export const SHIPPING = 15;
export const PROMO = { code: 'WRAF10', pct: 10 };
export const sar = (n) => `${Number(n).toFixed(n % 1 ? 2 : 0)} ر.س`;
export const productById = (id) => PRODUCTS.find((p) => p.id === id);
export const findRecipe = (id, blends = []) => RECIPES.find((r) => r.id === id) || blends.find((r) => r.id === id);
export const recipeById = (id) => RECIPES.find((r) => r.id === id);
export const productForRecipe = (id) => PRODUCTS.find((p) => p.recipe === id);
