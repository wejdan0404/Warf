import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../store.jsx';
import { STRENGTHS, SWEETS, cfgSummary, chime, cupsText, defaultCfg, hasSweet, peopleText, scale } from '../brew.js';
import { BackButton, Btn, BottomBar, Choice, Empty, Glass, Group, LargeTitle, Row, StarInput, Stars, StatusBar, StepText, Stepper, Toolbar } from '../ui.jsx';
import Icon from '../Icon.jsx';
import { Scene } from '../Scene.jsx';
import { img, teaOf } from '../data.js';

const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
const minText = (sec) => (sec < 60 ? `${sec} ثانية` : `${Math.round(sec / 60)} د`);

const kindOf = (v) => (v === 'pot' || v === 'bowl' ? v : 'cup');
const TONE = { 'خفيف': 0.5, 'متوسط': 1, 'قوي': 1.7 };
const DISH = { 'بدون': 0, 'خفيف': 1, 'عادي': 2 };
// One cup, one pot or one bowl cut out of the bigger pictures
const THUMB = { cup: ['cups2', [0.135, 0.22, 0.37, 0.561]], pot: ['tpot0', [0.22, 0.12, 0.5, 0.758]], bowl: ['bowls1', [0.25, 0.22, 0.46, 0.697]] };
const ZOOM = [0.1, 0.05, 0.8, 0.79];
const FRAME = { pot: [0.02, 0.17, 0.95, 0.738], cup: [0.08, 0.19, 0.84, 0.653], bowl: [0.05, 0.19, 0.9, 0.7] };
const Thumb = ({ r, kind, strength = 'متوسط' }) => <Scene name={THUMB[kind][0]} crop={THUMB[kind][1]} {...teaOf(r)} k={TONE[strength]} />;

// The table: what is about to be brewed, photographed again with every choice
function BrewTable({ r, cfg }) {
  const kind = kindOf(cfg.vessel);
  const n = Math.min(cfg.people, 6);
  return (
    <div className="table-scene">
      <Scene name={`${{ pot: 'pot', cup: 'cups', bowl: 'bowls' }[kind]}${n}`} crop={FRAME[kind]} {...teaOf(r)} k={TONE[cfg.strength]} label={cfgSummary(r, cfg)} />
      {cfg.people > n && <b className="ts-more">+{cfg.people - n} {cfg.people - n < 11 && cfg.people - n > 2 ? 'أكواب' : 'كوب'}</b>}
    </div>
  );
}

function Pick({ label, items, value, onChange, art }) {
  return (
    <div className="pick3">
      <h3 className="group-label">{label}</h3>
      <div role="radiogroup" aria-label={label}>
        {items.map((it) => (
          <button key={it} role="radio" aria-checked={it === value} className={it === value ? 'on' : ''} onClick={() => onChange(it)}>{art(it)}<span>{it}</span></button>
        ))}
      </div>
    </div>
  );
}

export function BrewSetup({ id, cfg: start, people }) {
  const { s, recipe, push } = useApp();
  const r = recipe(id);
  // A brew left half way keeps its own choices, and its timer
  const kept = !start && s.continue?.recipe === id && (!people || people === 1 || people === s.continue.cfg?.people) ? s.continue : null;
  const [cfg, setCfg] = useState(() => start || kept?.cfg || defaultCfg(r, people));
  const resume = kept?.cfg && kept.step >= 0 && JSON.stringify(cfg) === JSON.stringify(kept.cfg);
  const set = (patch) => setCfg((c) => {
    const n = { ...c, ...patch };
    if (patch.people && r.vessels.pot && !start) n.vessel = patch.people >= 3 ? 'pot' : c.vessel;
    return n;
  });
  const sc = useMemo(() => scale(r, cfg), [r, cfg]);
  const vesselKeys = Object.keys(r.vessels);
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar title="جهّز التحضير" end={<BackButton />} />
        <div className="setup-stage card">
          <BrewTable r={r} cfg={cfg} />
          <div className="ss-foot">
            <span><strong>{peopleText(cfg.people)}</strong><small>{r.title}</small></span>
            <Stepper value={cfg.people} onChange={(v) => set({ people: Math.min(12, v) })} />
          </div>
        </div>
        <ul className="ss-facts">
          <li><Icon name="thermo" size={16} /> {r.temp}°</li>
          <li><Icon name="timer" size={16} /> {sc.steepTotal ? minText(sc.steepTotal) : 'بدون نقع'}</li>
          <li><Icon name="list" size={16} /> {sc.steps.length} خطوات</li>
        </ul>

        {vesselKeys.length > 1 && (
          <>
            <h3 className="group-label">وش بتستخدم؟</h3>
            <div className="choices" role="radiogroup" aria-label="أداة التحضير">
              <Choice art={<Thumb r={r} kind="cup" strength={cfg.strength} />} title={r.vesselLabels.cup} sub="كل واحد كوبه" on={cfg.vessel === 'cup'} onClick={() => setCfg({ ...cfg, vessel: 'cup' })} />
              <Choice art={<Thumb r={r} kind="pot" strength={cfg.strength} />} title={r.vesselLabels.pot} sub="تحضير واحد للكل" on={cfg.vessel === 'pot'} onClick={() => setCfg({ ...cfg, vessel: 'pot' })} />
            </div>
          </>
        )}

        <div className="picks2">
          <Pick label="قوة الطعم" items={STRENGTHS} value={cfg.strength} onChange={(v) => setCfg({ ...cfg, strength: v })} art={(it) => <Thumb r={r} kind={r.vessels.bowl ? 'bowl' : 'cup'} strength={it} />} />
          {hasSweet(r) && <Pick label="التحلية" items={SWEETS} value={cfg.sweet} onChange={(v) => setCfg({ ...cfg, sweet: v })} art={(it) => <img className="dish" src={img(`scene/dish${DISH[it]}-c`)} alt="" />} />}
        </div>

        {r.note && cfg.people > 1 && <p className="note"><Icon name="help" size={15} /> {r.note}</p>}

        <h3 className="group-label">بتحتاج</h3>
        <Group className="need fade-up" key={JSON.stringify(cfg)}>
          {sc.ingredients.map((i) => <Row key={i.k} title={i.n} value={i.text} />)}
        </Group>
      </div>
      <BottomBar><Btn block icon="play" onClick={() => push('brew', resume ? { id, cfg, step: kept.step } : { id, cfg })}>{resume ? 'كمّل من حيث وقفت' : 'ابدأ التحضير'}</Btn></BottomBar>
    </div>
  );
}

// What a friend standing next to the pot would say
const steepLine = (state, gone, left, bowl) => bowl
  ? { idle: 'إذا جهزت المخفقة، ابدأ.', run: 'اخفق بخفّة على شكل حرف M.', pause: 'وقّفناه لك.', ready: 'طلعت الرغوة؟ قدّمها الآن.' }[state]
  : state === 'idle' ? 'إذا صبّيت الماء، ابدأ المؤقّت.'
  : state === 'pause' ? 'وقّفناه لك، وبيكمّل من نفس الثانية.'
  : state === 'ready' ? 'جاهز! هذا لون كوبك.'
  : gone < 0.12 ? 'خذ نفس، والباقي على الشاي.'
  : left <= 30 ? 'جهّز كوبك، باقي شوي.'
  : gone < 0.5 ? 'اللون بدأ يطلع من الأوراق.'
  : 'صار له ريحة. باقي أقل من النص.';

export function Brew({ id, cfg: cfgIn, step: startStep = -1 }) {
  const { s, d, pop, recipe, toast } = useApp();
  const r = recipe(id);
  const cfg = cfgIn || defaultCfg(r);
  const sc = useMemo(() => scale(r, cfg), [r, cfg]);
  const [i, setI] = useState(startStep);
  const [done, setDone] = useState(false);
  const [checked, setChecked] = useState([]);
  const st = i >= 0 ? sc.steps[i] : null;
  const saved = s.continue?.recipe === id && s.continue.step === startStep ? s.continue : null;
  const total = st?.seconds || 0;
  const [endsAt, setEndsAt] = useState(saved?.endsAt || null);
  const [left, setLeft] = useState(() => (saved?.endsAt ? Math.max(0, Math.ceil((saved.endsAt - Date.now()) / 1000)) : saved?.left ?? total));
  const running = endsAt != null;
  const save = (step, patch) => d({ type: 'progress', recipe: id, step, cfg, ...patch });
  const go = (n) => { setI(n); setEndsAt(null); setLeft(sc.steps[n]?.seconds || 0); if (n >= 0) save(n); };
  const start = () => { const from = left || total, e = Date.now() + from * 1000; setLeft(from); setEndsAt(e); save(i, { endsAt: e }); };
  const pause = () => { setEndsAt(null); save(i, { left }); };
  const again = () => { setEndsAt(null); setLeft(total); save(i); };
  useEffect(() => {
    if (!endsAt) return;
    let lock, over = false;
    navigator.wakeLock?.request('screen').then((l) => { if (over) l.release(); else lock = l; }).catch(() => {});
    const tick = () => {
      const l = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        setEndsAt(null);
        save(i, { left: 0 });
        navigator.vibrate?.([200, 100, 200]);
        if (s.sound) chime();
      }
    };
    const t = setInterval(tick, 250);
    tick();
    return () => { over = true; clearInterval(t); lock?.release?.().catch(() => {}); };
  }, [endsAt]); // eslint-disable-line

  if (done) return <BrewDone r={r} cfg={cfg} />;

  const gone = total ? 1 - left / total : 0;
  const state = !total ? 'plain' : running ? 'run' : left === 0 ? 'ready' : left === total ? 'idle' : 'pause';
  const count = sc.steps.length;
  const next = () => (i < count - 1 ? go(i + 1) : setDone(true));
  return (
    <div className="screen bg-plain">
      <StatusBar />
      <div className="content brew">
        <Toolbar
          start={<span className="muted strong">{i < 0 ? 'التجهيز' : `الخطوة ${i + 1} من ${count}`}</span>}
          end={<><Glass icon={s.sound ? 'speaker' : 'mute'} label={s.sound ? 'كتم صوت المؤقّت' : 'تشغيل صوت المؤقّت'} onClick={() => d({ type: 'sound' })} /><Glass icon="xmark" label="إغلاق" onClick={pop} /></>}
        />
        <div className="seg-progress">{sc.steps.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
        <p className="cfg-line"><Icon name="people" size={15} /> {cfgSummary(r, cfg)}</p>

        {i < 0 ? (
          <div className="fade-up prep" key="prep">
            <div className="brew-text"><h1>جهّز مكوناتك</h1><p>علّم على كل شي جهّزته. الكميات محسوبة لـ{peopleText(cfg.people)}.</p></div>
            <div className="group checklist">
              {sc.ingredients.map((ing) => {
                const on = checked.includes(ing.k);
                return (
                  <button key={ing.k} className={`row ${on ? 'checked' : ''}`} role="checkbox" aria-checked={on} onClick={() => setChecked(on ? checked.filter((x) => x !== ing.k) : [...checked, ing.k])}>
                    <span className={`radio ${on ? 'on' : ''}`}>{on && <Icon name="check" size={14} />}</span>
                    <span className="row-main"><span className="row-title">{ing.n}</span></span>
                    <span className="row-value">{ing.text}</span>
                  </button>
                );
              })}
            </div>
            <p className="note"><Icon name="thermo" size={15} /> سخّن الماء على {r.temp}° قبل ما تبدأ.</p>
          </div>
        ) : (
          <>
            <div className="brew-text fade-up" key={i}>
              <h1><StepText parts={st.parts} /></h1>
              {st.tip && <p>{st.tip}</p>}
              {st.temp && <span className="chip warm"><Icon name="thermo" size={14} /> الماء على {r.temp}°</span>}
            </div>
            {total ? (
              <div className="timer">
                <Scene name={{ pot: 'tpot0', cup: 'tcup0', bowl: 'bowls1' }[kindOf(cfg.vessel)]} crop={ZOOM} {...teaOf(r)} milk={null} k={(0.02 + 0.98 * gone) * TONE[cfg.strength]} steep={state !== 'ready' && gone < 1} live={running} />
                <div className="timer-row">
                  <div className="timer-text" role="timer" aria-live="off"><b>{mmss(left)}</b><small>من {mmss(total)}</small></div>
                  <p className="timer-say" aria-live="polite">{steepLine(state, gone, left, cfg.vessel === 'bowl')}</p>
                  {(state === 'run' || state === 'pause') && <Glass icon="reset" label="إعادة المؤقّت من البداية" onClick={again} />}
                </div>
                <div className="tone-scale" aria-hidden="true"><i style={{ width: `${gone * 100}%` }} /></div>
              </div>
            ) : (
              <div className="brew-photo"><img src={r.ingPhoto} alt="" /></div>
            )}
          </>
        )}
      </div>
      <div className="brew-nav">
        <button className="nav-back" onClick={() => go(Math.max(-1, i - 1))} disabled={i < 0} aria-label="الخطوة السابقة"><Icon name="back" size={22} /></button>
        {state === 'idle' || state === 'pause' ? (
          <><Btn kind="gray" onClick={next}>تخطَّ</Btn><Btn block icon="play" onClick={start}>{state === 'idle' ? 'ابدأ المؤقّت' : 'كمّل المؤقّت'}</Btn></>
        ) : state === 'run' ? (
          <><Btn kind="gray" onClick={next}>تخطَّ</Btn><Btn kind="tinted" block icon="pause" onClick={pause}>إيقاف مؤقت</Btn></>
        ) : (
          <Btn block onClick={next}>{i < 0 ? 'جاهز، نبدأ' : i < count - 1 ? 'الخطوة التالية' : 'انتهيت'}</Btn>
        )}
      </div>
    </div>
  );
}

function BrewDone({ r, cfg }) {
  const { d, toast } = useApp();
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState('');
  const save = () => d({ type: 'brewDone', entry: { recipe: r.id, cfg, rating, note: note.trim() } });
  return (
    <div className="screen bg-plain brew-done">
      <StatusBar />
      <div className="done-art"><img src={r.photo} alt="" /></div>
      <h1>بالعافية!</h1>
      <p>خلّصت {r.title} لـ{peopleText(cfg.people)}.</p>
      <div className="card rate-card">
        <strong>كيف طلع كوبك؟</strong>
        <StarInput value={rating} onChange={setRating} />
        <input value={note} onChange={(e) => setNote(e.target.value.slice(0, 120))} placeholder="ملاحظة لنفسك (مثلاً: أنقعه أقل المرة الجاية)" aria-label="ملاحظة" />
      </div>
      <div className="stack wide">
        <Btn block icon="share" onClick={() => { save(); d({ type: 'popToRoot' }); d({ type: 'goTab', tab: 'community' }); d({ type: 'sheet', sheet: { name: 'newPost', recipe: r.id } }); }}>احفظ وشارك كوبك</Btn>
        <Btn kind="plain" block onClick={() => { save(); toast('انحفظ في سجل التحضير · +10 نقاط'); d({ type: 'popBrew' }); }}>احفظ في سجلّي</Btn>
      </div>
    </div>
  );
}

const fmtDate = (t) => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(t));

const recipesText = (n) => (n === 1 ? 'وصفة وحدة' : n === 2 ? 'وصفتين' : n <= 10 ? `${n} وصفات` : `${n} وصفة`);
const shortDate = (t) => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short' }).format(new Date(t));

// Every brewed cup stands on a shelf in its own colour
const SHELF = { cup: 'shelf1', pot: 'shelf2', bowl: 'shelf3' };
function CupShelf({ entries, onOpen }) {
  const PER = 4;
  const last = entries.slice(0, 8);
  const rows = Array.from({ length: Math.max(1, Math.ceil((last.length + 1) / PER)) }, (_, i) => last.slice(i * PER, i * PER + PER));
  return (
    <div className="shelf">
      {rows.slice(0, 2).map((row, k) => (
        <div className="shelf-row" key={k}>
          <div className="shelf-cups">
            {Array.from({ length: PER }).map((_, i) => {
              const e = row[i];
              const crop = [(PER - 1 - i) / PER, 0, 1 / PER, 0.83];
              if (!e) return <Scene key={i} name="shelf0" crop={crop} />;
              return (
                <button key={e.id} onClick={() => onOpen(e)} aria-label={`${e.r.title}، ${shortDate(e.at)}. حضّرها ثاني`}>
                  <Scene name={SHELF[kindOf(e.cfg.vessel)]} crop={crop} {...teaOf(e.r)} k={TONE[e.cfg.strength]} />
                </button>
              );
            })}
          </div>
          <div className="shelf-tags">{Array.from({ length: PER }).map((_, i) => <small key={i}>{row[i] ? shortDate(row[i].at) : i === row.length ? 'كوبك الجاي' : ''}</small>)}</div>
        </div>
      ))}
    </div>
  );
}

export function Journal() {
  const { s, recipe, push, d } = useApp();
  const entries = s.log.map((e) => ({ ...e, r: recipe(e.recipe) })).filter((e) => e.r);
  const cups = entries.reduce((n, e) => n + e.cfg.people, 0);
  const rated = entries.filter((e) => e.rating);
  const avg = rated.length ? (rated.reduce((n, e) => n + e.rating, 0) / rated.length).toFixed(1) : '—';
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} />
        <LargeTitle title="سجل التحضير" sub="كل كوب حضّرته، بإعداداته وملاحظاتك." />
        {entries.length ? (
          <>
            <CupShelf entries={entries} onOpen={(e) => push('setup', { id: e.recipe, cfg: e.cfg })} />
            <ul className="ss-facts">
              <li><Icon name="cup" size={16} /> {cupsText(cups)}</li>
              <li><Icon name="book" size={16} /> {recipesText(new Set(entries.map((e) => e.recipe)).size)}</li>
              <li><Icon name="star" size={15} className="star-i" /> {avg}</li>
            </ul>
            <div className="group">
              {entries.map((e) => (
                <button key={e.id} className="log-row" onClick={() => push('setup', { id: e.recipe, cfg: e.cfg })}>
                  <img src={e.r.photo} alt="" />
                  <span className="lr-main">
                    <strong>{e.r.title}</strong>
                    <small>{fmtDate(e.at)} · {cfgSummary(e.r, e.cfg)}</small>
                    {e.note && <em>«{e.note}»</em>}
                  </span>
                  <span className="lr-end">{e.rating ? <Stars value={e.rating} size={12} /> : <small className="muted">بدون تقييم</small>}<span className="link small">حضّرها ثاني</span></span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <Empty icon="cup" title="ما حضّرت شي للحين" text="اختر وصفة وابدأ وضع التحضير، وبينحفظ كل كوب هنا." action="تصفّح الوصفات" onAction={() => d({ type: 'goTab', tab: 'recipes' })} />
        )}
      </div>
    </div>
  );
}
