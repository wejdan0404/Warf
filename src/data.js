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
    title: 'لاتيه الشاي الأزرق المثلّج',
    photo: img('butterfly'), ingPhoto: img('ing-butterfly'),
    minutes: 10, level: 'سهلة', type: 'مثلّج', author: 'نورة',
    base: 1, temp: 100,
    flavors: ['زهري'], caffeine: 'بدون', serve: 'مثلّج',
    vessels: { cup: 'الكوب', pot: 'الدورق' },
    vesselLabels: { cup: 'أكواب فردية', pot: 'دورق للمشاركة' },
    ingredients: [
      { k: 'flower', n: 'زهور الشاي الأزرق المجففة', a: 1, u: 'ملعقة كبيرة', role: 'tea' },
      { k: 'water', n: 'ماء مغلي', a: 240, u: 'مل', role: 'water' },
      { k: 'milk', n: 'حليب بارد', a: 120, u: 'مل', role: 'milk' },
      { k: 'honey', n: 'عسل', a: 1.5, u: 'ملعقة صغيرة', role: 'sweet' },
      { k: 'ice', n: 'ثلج', role: 'opt', text: 'حسب الرغبة' },
    ],
    steps: [
      { t: 'انقع {flower} من زهور الشاي الأزرق في {water} من الماء المغلي.', tip: 'انتظر حتى يصير لون الماء أزرق غامق، ثم صفّه واتركه يبرد.', seconds: 300, steep: true, temp: true },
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
  {
    id: 'karak',
    title: 'شاي كرك',
    photo: img('karak'), ingPhoto: img('ing-karak'),
    minutes: 12, level: 'سهلة', type: 'ساخن', author: 'فيصل',
    base: 2, temp: 100,
    flavors: ['قوي ومركّز'], caffeine: 'عادي', serve: 'ساخن',
    vessels: { cup: 'الكوب', pot: 'القدر' },
    vesselLabels: { cup: 'كوب لكل شخص', pot: 'قدر واحد للكل' },
    ingredients: [
      { k: 'tea', n: 'شاي أسود ناعم', a: 2, u: 'ملعقة صغيرة', role: 'tea' },
      { k: 'cardamom', n: 'هيل مسحوق', a: 4, role: 'count', forms: ['حبة واحدة', 'حبتين', 'حبات', 'حبة'] },
      { k: 'cinnamon', n: 'عود قرفة', a: 0.5, role: 'count', forms: ['عود واحد', 'عودين', 'أعواد', 'عود'] },
      { k: 'water', n: 'ماء', a: 240, u: 'مل', role: 'water' },
      { k: 'milk', n: 'حليب مبخّر', a: 160, u: 'مل', role: 'milk' },
      { k: 'sugar', n: 'سكر', a: 3, u: 'ملعقة صغيرة', role: 'sweet' },
      { k: 'saffron', n: 'زعفران', role: 'opt', text: 'رشة (اختياري)' },
    ],
    steps: [
      { t: 'اغلِ {water} من الماء مع {cardamom} هيل و{cinnamon} من القرفة.', tip: 'اسحق الهيل قبل ما تضيفه عشان تطلع ريحته.', temp: true },
      { t: 'أضف {tea} من الشاي واتركه يغلي على نار هادئة.', tip: 'كل ما طال الغلي صار اللون أغمق.', seconds: 180, steep: true },
      { t: 'أضف {milk} من الحليب المبخّر واتركه يفور مرتين.', tip: 'ارفعه عن النار لحظة بين كل فورة.' },
      { t: 'حلّه بـ{sugar} من السكر.', tip: '', if: 'sugar' },
      { t: 'صفّه في {vessel} وقدّمه ساخناً.', tip: 'رشة زعفران فوق الكوب تعطيه لمسة ضيافة.' },
    ],
  },
  {
    id: 'mint',
    title: 'شاي أخضر بالنعناع',
    photo: img('mint'), ingPhoto: img('ing-mint'),
    minutes: 6, level: 'سهلة', type: 'ساخن', author: 'عبدالله',
    base: 2, temp: 90,
    flavors: ['عشبي'], caffeine: 'قليل', serve: 'ساخن',
    vessels: { cup: 'الكوب', pot: 'الإبريق' },
    vesselLabels: { cup: 'كوب لكل شخص', pot: 'إبريق واحد' },
    ingredients: [
      { k: 'tea', n: 'شاي أخضر', a: 2, u: 'ملعقة صغيرة', role: 'tea' },
      { k: 'mint', n: 'نعناع طازج', a: 6, role: 'count', forms: ['عود واحد', 'عودين', 'أعواد', 'عود'] },
      { k: 'water', n: 'ماء', a: 480, u: 'مل', role: 'water' },
      { k: 'sugar', n: 'سكر', a: 2, u: 'ملعقة صغيرة', role: 'sweet' },
    ],
    steps: [
      { t: 'اشطف {tea} من الشاي الأخضر بقليل من الماء الحار، ثم تخلّص من الماء.', tip: 'هذي الخطوة تخفّف المرارة.' },
      { t: 'ضع الشاي مع {mint} نعناع في {vessel}.', tip: '' },
      { t: 'اسكب {water} من الماء واتركه ينقع.', tip: 'الماء المغلي يحرق الشاي الأخضر، خله يبرد دقيقة.', seconds: 150, steep: true, temp: true },
      { t: 'حلّه بـ{sugar} من السكر.', tip: '', if: 'sugar' },
    ],
  },
  {
    id: 'ginger',
    title: 'زنجبيل بالليمون والعسل',
    photo: img('ginger'), ingPhoto: img('ing-ginger'),
    minutes: 10, level: 'سهلة', type: 'أعشاب', author: 'لمى',
    base: 1, temp: 100,
    flavors: ['عشبي', 'فاكهي'], caffeine: 'بدون', serve: 'ساخن',
    vessels: { cup: 'الكوب', pot: 'الإبريق' },
    vesselLabels: { cup: 'كوب لكل شخص', pot: 'إبريق واحد' },
    ingredients: [
      { k: 'ginger', n: 'زنجبيل طازج', a: 4, role: 'count', forms: ['شريحة واحدة', 'شريحتين', 'شرائح', 'شريحة'] },
      { k: 'water', n: 'ماء', a: 240, u: 'مل', role: 'water' },
      { k: 'lemon', n: 'عصير ليمون', a: 1, u: 'ملعقة كبيرة', role: 'tea' },
      { k: 'honey', n: 'عسل', a: 1, u: 'ملعقة صغيرة', role: 'sweet' },
      { k: 'clove', n: 'قرنفل', role: 'opt', text: 'حبتين (اختياري)' },
    ],
    steps: [
      { t: 'اغلِ {water} من الماء مع {ginger} زنجبيل.', tip: 'كل ما كانت الشرائح أرق صار الطعم أقوى.', temp: true },
      { t: 'خفّف النار واتركه يغلي بهدوء.', tip: '', seconds: 300, steep: true },
      { t: 'اسكبه في {vessel} وأضف {lemon} من عصير الليمون.', tip: '' },
      { t: 'حلّه بـ{honey} من العسل بعد ما يبرد قليلاً.', tip: 'العسل يفقد نكهته في الماء المغلي.', if: 'honey' },
    ],
  },
  {
    id: 'hibiscus',
    title: 'كركديه مثلّج بالبرتقال',
    photo: img('hibiscus'), ingPhoto: img('ing-hibiscus'),
    minutes: 15, level: 'سهلة', type: 'مثلّج', author: 'خالد',
    base: 2, temp: 100,
    flavors: ['فاكهي', 'زهري'], caffeine: 'بدون', serve: 'مثلّج',
    vessels: { cup: 'الكوب', pot: 'الدورق' },
    vesselLabels: { cup: 'أكواب فردية', pot: 'دورق للمشاركة' },
    ingredients: [
      { k: 'hibiscus', n: 'كركديه مجفف', a: 2, u: 'ملعقة كبيرة', role: 'tea' },
      { k: 'water', n: 'ماء مغلي', a: 360, u: 'مل', role: 'water' },
      { k: 'orange', n: 'برتقال', a: 2, role: 'count', forms: ['شريحة واحدة', 'شريحتين', 'شرائح', 'شريحة'] },
      { k: 'honey', n: 'عسل', a: 2, u: 'ملعقة صغيرة', role: 'sweet' },
      { k: 'ice', n: 'ثلج ونعناع', role: 'opt', text: 'للتقديم' },
    ],
    steps: [
      { t: 'انقع {hibiscus} من الكركديه في {water} من الماء المغلي.', tip: 'يتحول للون الأحمر خلال دقيقة.', seconds: 300, steep: true, temp: true },
      { t: 'صفّه واتركه يبرد.', tip: 'تقدر تحطه في الثلاجة ساعة.' },
      { t: 'حلّه بـ{honey} من العسل.', tip: '', if: 'honey' },
      { t: 'املأ {vessel} بالثلج و{orange} برتقال، واسكب الكركديه فوقها.', tip: 'زيّنه بورقة نعناع.' },
    ],
  },
];

export const PRODUCTS = [
  { id: 'p-rose', cat: 'شاي', title: 'شاي أسود بالورد', sub: 'أوراق سائبة · 100\u00a0غ', price: 35, photo: img('rose'), reviews: 214, rating: 4.7, recipe: 'rose', temp: '95 درجة', steep: '3 دقائق', serve: 'ساخن', desc: 'شاي أسود مخلوط ببتلات الورد المجففة، بنكهة زهرية خفيفة تناسب الضيافة.' },
  { id: 'p-blackcurrant', cat: 'أعشاب', title: 'منقوع التوت الأسود', sub: 'أكياس شاي عشبية', price: 40, photo: img('blackcurrant'), reviews: 800, rating: 4.8, recipe: 'blackcurrant', temp: '95 درجة', steep: '5 دقائق', serve: 'ساخن أو مثلّج', desc: 'منقوع عشبي من الكركديه وأوراق التوت الأسود والتفاح وثمر الورد، بنكهة فاكهية حامضة قليلاً.' },
  { id: 'p-herbs', cat: 'أعشاب', title: 'علبة أعشاب منزلية', sub: 'بابونج · ورد · نعناع', price: 55, photo: img('jars'), reviews: 96, rating: 4.5, recipe: 'jars', temp: '100 درجة', steep: '7 دقائق', serve: 'ساخن', desc: 'ثلاث برطمانات صغيرة لتجهيز خلطتك الخاصة في البيت.' },
  { id: 'p-matcha', cat: 'شاي', title: 'ماتشا للتحضير', sub: 'مسحوق · 30 غ', price: 65, photo: img('matcha'), reviews: 132, rating: 4.6, recipe: 'matcha', temp: '80 درجة', steep: 'بدون نقع', serve: 'ساخن أو لاتيه', desc: 'ماتشا ناعمة للتحضير التقليدي بالمخفقة أو لعمل اللاتيه.' },
  { id: 'p-karak', cat: 'شاي', title: 'خلطة الكرك', sub: 'شاي وهيل وقرفة · 150 غ', price: 30, photo: img('ing-karak'), reviews: 342, rating: 4.8, recipe: 'karak', temp: 'غلي', steep: '3 دقائق غلي', serve: 'ساخن بالحليب', desc: 'شاي أسود ناعم مخلوط مسبقاً بالهيل والقرفة، جاهز للكرك في البيت.' },
  { id: 'p-hibiscus', cat: 'أعشاب', title: 'كركديه مجفف', sub: 'زهور كاملة · 100 غ', price: 25, photo: img('hibiscus'), reviews: 157, rating: 4.6, recipe: 'hibiscus', temp: '100 درجة', steep: '5 دقائق', serve: 'مثلّج أو ساخن', desc: 'زهور كركديه كاملة بنكهة حامضة منعشة ولون أحمر عميق. بدون كافيين.' },
  { id: 'p-teapot', cat: 'أدوات', title: 'إبريق زجاجي بمصفاة', sub: 'زجاج مقاوم للحرارة · 800 مل', price: 89, photo: img('p-teapot'), reviews: 211, rating: 4.7, recipe: 'rose', gallery: ['rose', 'jars'], desc: 'إبريق شفاف تشوف فيه لون الشاي وهو ينقع، مع مصفاة زجاجية تُرفع بسهولة. يكفي 4 أكواب.' },
  { id: 'p-matchaset', cat: 'أدوات', title: 'طقم الماتشا', sub: 'مخفقة · ملعقة · وعاء', price: 120, photo: img('p-matchaset'), reviews: 74, rating: 4.9, recipe: 'matcha', gallery: ['matcha', 'ing-matcha'], desc: 'كل اللي تحتاجه للماتشا التقليدية: مخفقة خيزران بمسند، ملعقة قياس، ووعاء خزفي.' },
  { id: 'p-honey', cat: 'إضافات', title: 'عسل سدر', sub: 'برطمان · 250 غ', price: 75, photo: img('p-honey'), reviews: 188, rating: 4.8, recipe: 'ginger', gallery: ['ginger', 'ing-ginger'], desc: 'عسل سدر بطعم غني، مناسب لتحلية الشاي والأعشاب بعد ما تبرد قليلاً.' },
  { id: 'p-gift', cat: 'هدايا', title: 'صندوق هدية ورف', sub: '3 علب شاي · ورد مجفف', price: 149, photo: img('p-gift'), reviews: 63, rating: 4.9, recipe: 'jars', gallery: ['jars', 'rose'], desc: 'صندوق مختار فيه ثلاث علب: شاي بالورد، منقوع التوت الأسود، وخلطة أعشاب. مع بطاقة تكتب فيها إهداءك.' },
];
export const STORE_CATS = ['الكل', 'شاي', 'أعشاب', 'أدوات', 'إضافات', 'هدايا'];

export const REVIEWS = {
  'p-rose': [
    { name: 'لمى', stars: 5, text: 'ريحة الورد واضحة بس مو طاغية. صار شاي الضيوف عندنا.', date: 'قبل أسبوع' },
    { name: 'سعود', stars: 4, text: 'طعمه حلو، بس أفضّل أنقعه دقيقتين بدل ثلاث.', date: 'قبل أسبوعين' },
  ],
  'p-blackcurrant': [
    { name: 'هيفاء', stars: 5, text: 'مثلّج في الصيف ولا أروع. لونه يجنن.', date: 'قبل 3 أيام' },
    { name: 'ماجد', stars: 5, text: 'بدون كافيين وأشربه بالليل براحتي.', date: 'قبل أسبوع' },
    { name: 'فهد', stars: 4, text: 'حامض شوي، أضيف له عسل.', date: 'قبل شهر' },
  ],
  'p-herbs': [{ name: 'أمل', stars: 4, text: 'البرطمانات صغيرة بس كافية تجرب فيها.', date: 'قبل أسبوعين' }],
  'p-karak': [
    { name: 'تركي', stars: 5, text: 'نفس كرك المحلات بالضبط، وأوفر بكثير.', date: 'قبل يومين' },
    { name: 'نوف', stars: 5, text: 'الهيل واضح وريحته حلوة.', date: 'قبل أسبوع' },
  ],
  'p-hibiscus': [{ name: 'خالد', stars: 5, text: 'أسويه مثلّج كل يوم في الصيف.', date: 'قبل 4 أيام' }],
  'p-teapot': [
    { name: 'عبدالله', stars: 5, text: 'الزجاج ثقيل وقوي، والمصفاة ما تسرّب.', date: 'قبل أسبوع' },
    { name: 'ريم', stars: 4, text: 'أتمنى لو كان أكبر شوي.', date: 'قبل شهر' },
  ],
  'p-matchaset': [{ name: 'سارة', stars: 5, text: 'المخفقة فرقت معي في الرغوة.', date: 'قبل 3 أيام' }],
  'p-honey': [{ name: 'فيصل', stars: 5, text: 'طعمه غني ويناسب الزنجبيل.', date: 'قبل أسبوعين' }],
  'p-gift': [{ name: 'لمى', stars: 5, text: 'أهديته لأمي وعجبها التغليف.', date: 'قبل أسبوع' }],
  'p-matcha': [
    { name: 'سارة', stars: 5, text: 'ناعمة وما فيها تكتّل إذا نخلتها.', date: 'قبل 5 أيام' },
    { name: 'يوسف', stars: 4, text: 'ممتازة للاتيه، للتقليدية أحتاج أتمرّن أكثر.', date: 'قبل شهر' },
  ],
};
export const STAR_DIST = [0.74, 0.16, 0.06, 0.02, 0.02];

export const USERS = {
  'نورة': { city: 'جدة', bio: 'أحب الأعشاب والخلطات المنزلية، وأشارك وصفة جديدة كل أسبوع.', followers: 1240, following: 180 },
  'سارة': { city: 'مكة', bio: 'ماتشا كل صباح. أتعلّم أساليب التحضير اليابانية.', followers: 860, following: 210 },
  'ريم': { city: 'الرياض', bio: 'أجرّب الوصفات الملوّنة وأصوّرها.', followers: 430, following: 95 },
  'فيصل': { city: 'جدة', bio: 'الكرك قبل كل شي. أجرّب نسب الهيل والزعفران.', followers: 980, following: 140 },
  'عبدالله': { city: 'الطائف', bio: 'شاي النعناع في الكشتات، وأشارك أماكن البر.', followers: 610, following: 120 },
  'خالد': { city: 'الدمام', bio: 'مشروبات مثلّجة للصيف. بدون كافيين غالباً.', followers: 350, following: 88 },
  'لمى': { city: 'مكة', bio: 'كوب أعشاب وكتاب كل ليلة.', followers: 720, following: 230 },
  'تركي': { city: 'أبها', bio: 'فطور الصباح ما يكمل بدون إبريق شاي.', followers: 270, following: 64 },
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
  { id: 'post5', name: 'فيصل', time: 'قبل ساعة', photo: img('karak'), text: 'كرك اليوم: ثلاث حبات هيل لكل كوبين ورشة زعفران. جرّبوا تزيدون الغلي دقيقة.', likes: 512, recipe: 'karak',
    comments: [{ name: 'تركي', text: 'الزعفران فكرة! بجربها بكرة.' }, { name: 'نورة', text: 'كم دقيقة تغليه بالضبط؟' }] },
  { id: 'post1', name: 'نورة', time: 'قبل ساعتين', photo: img('jars'), text: 'خزانتي الصغيرة للأعشاب. أكثر خلطة أرجع لها: ورد مجفف مع شاي أسود. وش خلطتكم المفضلة؟', likes: 404, recipe: 'jars',
    comments: [{ name: 'ريم', text: 'فكرة البرطمانات حلوة! من وين جبتيها؟' }, { name: 'سارة', text: 'أنا أحب البابونج مع العسل قبل النوم.' }] },
  { id: 'post4', name: 'ريم', time: 'قبل 5 ساعات', photo: img('rose'), text: 'مشاركتي في تحدي الورد: إبريق لأربعة أشخاص مع رشة هيل.', likes: 188, recipe: 'rose', challenge: true, comments: [] },
  { id: 'post6', name: 'عبدالله', time: 'قبل 3 ساعات', photo: img('post-desert'), text: 'كشتة الأمس مع غروب الشمس. حطّيت شاي النعناع في الترمس من البيت وظل حار للآخر.', likes: 733, recipe: 'mint',
    comments: [{ name: 'خالد', text: 'وين المكان؟ شكله يجنن' }] },
  { id: 'post7', name: 'لمى', time: 'قبل 6 ساعات', photo: img('post-book'), text: 'أجواء المطر تحتاج بابونج بالعسل ورواية.', likes: 298, recipe: 'jars', comments: [] },
  { id: 'post2', name: 'سارة', time: 'أمس', photo: img('matcha'), text: 'جرّبت وصفة الماتشا من قسم الوصفات، والنتيجة أنعم بكثير من المرة الأولى.', likes: 590, recipe: 'matcha',
    comments: [{ name: 'نورة', text: 'السر في النخل 👌' }] },
  { id: 'post8', name: 'خالد', time: 'أمس', photo: img('post-iced'), text: 'لاتيه الشاي الأزرق بالليمون: الحموضة تقلب اللون من البنفسجي للوردي. تجربة ممتعة مع الضيوف.', likes: 421, recipe: 'butterfly', comments: [{ name: 'ريم', text: 'الألوان رهيبة 😍' }] },
  { id: 'post9', name: 'تركي', time: 'أمس', photo: img('post-breakfast'), text: 'فطور الجمعة مع إبريق شاي بالورد.', likes: 189, recipe: 'rose', comments: [] },
  { id: 'post10', name: 'نورة', time: 'قبل يومين', photo: img('post-majlis'), text: 'جلسة الضيوف الليلة: شاي أحمر وتمر. أبسط ضيافة وأحلاها.', likes: 655, recipe: 'rose', comments: [{ name: 'فيصل', text: 'ضيافة على أصولها' }] },
  { id: 'post11', name: 'سارة', time: 'قبل 3 أيام', photo: img('post-balcony'), text: 'كوب شاي أسود وقت الغروب من البلكونة.', likes: 377, recipe: null, comments: [] },
  { id: 'post3', name: 'ريم', time: 'قبل يومين', photo: img('butterfly'), text: 'لاتيه الشاي الأزرق طلع بطبقات مثل الصورة بالضبط. سكبت الشاي على ظهر الملعقة مثل ما قالت الوصفة.', likes: 231, recipe: 'butterfly', comments: [] },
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

// Per recipe: light colour after a full steep, leaf colour, and milk when the finished drink is opaque.
const TEA = {
  butterfly: { tea: '#2a24c4', leaf: '#3a3f9c' }, rose: { tea: '#c0501a', leaf: '#4a2a1c' }, matcha: { tea: '#8fae4a', leaf: '#728f36' },
  blackcurrant: { tea: '#b01440', leaf: '#5a1a30' }, jars: { tea: '#e2b437', leaf: '#c9a24a' }, karak: { tea: '#a8431a', leaf: '#3d2417', milk: '#c98a55' },
  mint: { tea: '#c3bd3c', leaf: '#4f7a34' }, ginger: { tea: '#f0d672', leaf: '#dcc27a' }, hibiscus: { tea: '#c4122c', leaf: '#6e1424' },
};
const BLEND_TEA = [['matcha', 'mint'], ['jars', 'jars'], ['rose', 'rose']];
export const teaOf = (r) => TEA[r.id] || TEA[(BLEND_TEA.find(([k]) => r.photo?.includes(k)) || [0, 'rose'])[1]];
export const productForRecipe = (id) => PRODUCTS.find((p) => p.recipe === id);

/* ---------- Persuasion content (from the Persuasive Techniques course) ---------- */
export const SLOGAN = 'الشاي إكسير الحياة';
const RECIPE_EXTRA = {
  butterfly: { rating: 4.8, tries: 1240, story: 'حضّرتها نورة أول مرة لضيوفها، ولما شافوا اللون يتغيّر قدّامهم صارت تنطلب منها كل جمعة. سرّها في السكب البطيء.' },
  rose: { rating: 4.7, tries: 860, story: 'شاي الضيافة في بيت سارة. تقول إن رشة الهيل هي اللي تخلّي الضيوف يسألون عن الوصفة.' },
  matcha: { rating: 4.6, tries: 530, story: 'تعلّمتها سارة من فيديوهات التحضير الياباني، وجرّبت عشر مرات قبل ما تطلع الرغوة صح.' },
  blackcurrant: { rating: 4.9, tries: 2100, story: 'منقوع بدون كافيين تشربه نورة بالليل ساخن، وفي الصيف تسكبه على الثلج.' },
  jars: { rating: 4.5, tries: 410, story: 'خلطة جمعتها نورة من برطمانات مطبخها: بابونج للهدوء، وورد للريحة، ونعناع للانتعاش.' },
  karak: { rating: 4.9, tries: 3120, story: 'كرك فيصل اللي يسويه لأصحابه بعد الدوام. يقول إن الفرق كله في الغلي على نار هادئة.' },
  mint: { rating: 4.7, tries: 980, story: 'رفيق عبدالله في الكشتات: يحضّره في البيت ويحطه في الترمس، ويوصل حار للآخر.' },
  ginger: { rating: 4.6, tries: 640, story: 'تسوّيه لمى في أيام البرد، وتضيف العسل بعد ما يبرد شوي عشان يحافظ على طعمه.' },
  hibiscus: { rating: 4.8, tries: 1530, story: 'مشروب خالد في الصيف. لونه الأحمر يلفت أي سفرة، وما فيه كافيين.' },
};
// One line in the author's own voice, taken from the story
const SAY = {
  butterfly: 'السر كله في السكب البطيء.', rose: 'رشة الهيل هي اللي يسألون عنها.', matcha: 'جرّبتها عشر مرات قبل ما تضبط الرغوة.',
  blackcurrant: 'أشربه ساخن بالليل، وعلى الثلج في الصيف.', jars: 'بابونج للهدوء، وورد للريحة.', karak: 'الفرق كله في النار الهادية.',
  mint: 'أحطه في الترمس، ويوصل الكشتة حار.', ginger: 'أضيف العسل بعد ما يبرد شوي.', hibiscus: 'لونه الأحمر يلفت أي سفرة.',
};
RECIPES.forEach((r) => Object.assign(r, RECIPE_EXTRA[r.id] || {}, { say: SAY[r.id] }));

const STOCK = { 'p-rose': [12, 86], 'p-blackcurrant': [4, 140], 'p-herbs': [3, 38], 'p-matcha': [9, 52], 'p-karak': [20, 210], 'p-hibiscus': [6, 64], 'p-teapot': [2, 27], 'p-matchaset': [5, 19], 'p-honey': [7, 45], 'p-gift': [3, 33] };
PRODUCTS.forEach((p) => { [p.stock, p.weekly] = STOCK[p.id] || [10, 20]; });

export const PLACES = [
  { id: 'pl1', name: 'بيت الشاي', area: 'جدة · حي الروضة', photo: img('post-majlis'), rating: 4.8, reviews: 320, hours: 'من 4 العصر إلى 12 الليل', dist: '2.1 كم', desc: 'جلسات أرضية هادئة، وشاي أحمر بالنعناع يقدّم مع التمر.', tags: ['جلسات عائلية', 'شاي أحمر', 'تمر'] },
  { id: 'pl2', name: 'سطح الغروب', area: 'جدة · الحمراء', photo: img('post-balcony'), rating: 4.6, reviews: 184, hours: 'من 5 العصر إلى 1 الليل', dist: '4.8 كم', desc: 'جلسة على السطح بإطلالة وقت الغروب، وقائمة شاي أسود وكرك.', tags: ['إطلالة', 'كرك', 'شاي أسود'] },
  { id: 'pl3', name: 'ركن الصباح', area: 'مكة · العزيزية', photo: img('post-breakfast'), rating: 4.7, reviews: 96, hours: 'من 6 الصبح إلى 12 الظهر', dist: '71 كم', desc: 'فطور بلدي مع إبريق شاي بالورد أو بالنعناع.', tags: ['فطور', 'شاي بالورد'] },
];

export const FAQ = [
  ['كيف تتغيّر الكميات لعدد الأشخاص؟', 'من شاشة «جهّز التحضير» اختر عدد الأشخاص والأداة، ونحسب كل كمية في المكونات والخطوات تلقائياً.'],
  ['كيف أكسب نقاط؟', 'نقطة لكل ريال في المتجر، و10 نقاط لكل وصفة تكملها أو منشور تشاركه، و5 لكل تقييم، و50 لتحدي الأسبوع.'],
  ['هل أقدر أخلّي حسابي خاص؟', 'إيه، من «الخصوصية والبيانات» فعّل «حساب خاص»، وبيشوف منشوراتك اللي تتابعهم بس.'],
  ['كيف أصنع خلطتي؟', 'من «الوصفات» اضغط + واختر القاعدة وحتى 3 إضافات، وتنحفظ كوصفة جاهزة للتحضير.'],
  ['كم يأخذ التوصيل؟', 'داخل المدن الرئيسية عادة نفس اليوم أو اليوم اللي بعده، وتتابع الطلب لحظة بلحظة من «طلباتي».'],
];
