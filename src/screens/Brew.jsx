import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../store.jsx';
import { STRENGTHS, SWEETS, cfgSummary, chime, cupsText, defaultCfg, hasSweet, peopleText, scale } from '../brew.js';
import { BackButton, Btn, BottomBar, Choice, Empty, Glass, Group, LargeTitle, Row, StarInput, Stars, StatusBar, StepText, Stepper, Toolbar } from '../ui.jsx';
import Icon from '../Icon.jsx';
import { Vessel, toneColor } from '../Vessel.jsx';
import { serveLook, teaOf } from '../data.js';

const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
const minText = (sec) => (sec < 60 ? `${sec} ثانية` : `${Math.round(sec / 60)} د`);

const kindOf = (v) => (v === 'pot' || v === 'bowl' ? v : 'cup');
const TONE = { 'خفيف': 0.55, 'متوسط': 0.84, 'قوي': 1.12 };
const Drop = ({ color }) => <svg className="drop" viewBox="0 0 24 28" width="24" height="28" aria-hidden="true"><path d="M12 1.5C15 7 21.5 12 21.5 18.2A9.5 9.3 0 0 1 2.5 18.2C2.5 12 9 7 12 1.5Z" fill={color} /><path d="M6.4 17.5c0 3 1.8 5 4 5.6" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.8" strokeLinecap="round" /></svg>;
const CUBES = { 'بدون': 0, 'خفيف': 1, 'عادي': 2 };
const Cubes = ({ n }) => <span className="cubes" aria-hidden="true">{n ? Array.from({ length: n }).map((_, i) => <i key={i} />) : <u />}</span>;

// The table: what is about to be brewed, redrawn with every choice
function BrewTable({ r, cfg }) {
  const kind = kindOf(cfg.vessel);
  const look = { ...serveLook(r), tone: TONE[cfg.strength] };
  const shown = Math.min(cfg.people, 6);
  const h = kind === 'pot' ? 62 : [168, 150, 126, 96, 90, 90][shown - 1];
  return (
    <div className={`table-scene ${kind}`} role="img" aria-label={cfgSummary(r, cfg)}>
      <span className="ts-light" />
      {kind === 'pot' && <Vessel kind="pot" {...look} ice={0} milk={false} steam={false} level={0.5 + Math.min(cfg.people, 8) * 0.05} size={176} />}
      <div className={`ts-cups n${shown}`}>
        {Array.from({ length: shown }).map((_, i) => <Vessel key={i} kind={kind === 'pot' ? 'cup' : kind} {...look} size={h} />)}
        {cfg.people > shown && <b className="ts-more">+{cfg.people - shown}</b>}
      </div>
      {hasSweet(r) && <Cubes n={CUBES[cfg.sweet]} />}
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
  const { recipe, push } = useApp();
  const r = recipe(id);
  const [cfg, setCfg] = useState(() => start || defaultCfg(r, people));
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
              <Choice art={<Vessel kind="cup" tea={teaOf(r)} tone={0.84} size={40} />} title={r.vesselLabels.cup} sub="كل واحد كوبه" on={cfg.vessel === 'cup'} onClick={() => setCfg({ ...cfg, vessel: 'cup' })} />
              <Choice art={<Vessel kind="pot" tea={teaOf(r)} tone={0.84} size={40} />} title={r.vesselLabels.pot} sub="تحضير واحد للكل" on={cfg.vessel === 'pot'} onClick={() => setCfg({ ...cfg, vessel: 'pot' })} />
            </div>
          </>
        )}

        <div className="picks2">
          <Pick label="قوة الطعم" items={STRENGTHS} value={cfg.strength} onChange={(v) => setCfg({ ...cfg, strength: v })} art={(it) => <Drop color={toneColor(teaOf(r), TONE[it])} />} />
          {hasSweet(r) && <Pick label="التحلية" items={SWEETS} value={cfg.sweet} onChange={(v) => setCfg({ ...cfg, sweet: v })} art={(it) => <Cubes n={CUBES[it]} />} />}
        </div>

        {r.note && cfg.people > 1 && <p className="note"><Icon name="help" size={15} /> {r.note}</p>}

        <h3 className="group-label">بتحتاج</h3>
        <Group className="need fade-up" key={JSON.stringify(cfg)}>
          {sc.ingredients.map((i) => <Row key={i.k} title={i.n} value={i.text} />)}
        </Group>
      </div>
      <BottomBar><Btn block icon="play" onClick={() => push('brew', { id, cfg })}>ابدأ التحضير</Btn></BottomBar>
    </div>
  );
}

export function Brew({ id, cfg: cfgIn, step: startStep = -1 }) {
  const { s, d, pop, recipe, toast } = useApp();
  const r = recipe(id);
  const cfg = cfgIn || defaultCfg(r);
  const sc = useMemo(() => scale(r, cfg), [r, cfg]);
  const [i, setI] = useState(startStep);
  const [done, setDone] = useState(false);
  const [checked, setChecked] = useState([]);
  const st = i >= 0 ? sc.steps[i] : null;
  const [left, setLeft] = useState(st?.seconds || 0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    setLeft(sc.steps[i]?.seconds || 0);
    setRunning(false);
    if (i >= 0) d({ type: 'progress', recipe: id, step: i, cfg });
  }, [i]); // eslint-disable-line
  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      setRunning(false);
      navigator.vibrate?.([200, 100, 200]);
      if (s.sound) chime();
      toast('خلص وقت النقع');
      return;
    }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left]); // eslint-disable-line

  if (done) return <BrewDone r={r} cfg={cfg} />;

  const total = st?.seconds || 0;
  const pct = total ? left / total : 0;
  const count = sc.steps.length;
  const next = () => (i < count - 1 ? setI(i + 1) : setDone(true));
  return (
    <div className="screen bg-plain">
      <StatusBar />
      <div className="content brew">
        <Toolbar
          start={<span className="muted strong">{i < 0 ? 'التجهيز' : `الخطوة ${i + 1} من ${count}`}</span>}
          end={<><Glass icon={s.sound ? 'speaker' : 'mute'} label={s.sound ? 'كتم صوت المؤقّت' : 'تشغيل صوت المؤقّت'} onClick={() => d({ type: 'sound' })} /><Glass icon="xmark" label="إغلاق" onClick={pop} /></>}
        />
        <div className="seg-progress"><i className="on" />{sc.steps.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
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
                <div className="steep-glass"><Vessel kind={kindOf(cfg.vessel)} tea={teaOf(r)} tone={left === total ? 0.04 : Math.max(0.06, 1 - pct)} level={0.86} leaves live={running} steam={kindOf(cfg.vessel) !== 'pot'} size={{ cup: 206, pot: 162, bowl: 184 }[kindOf(cfg.vessel)]} /></div>
                <div className="timer-side">
                <div className="timer-text" role="timer" aria-live="off"><b>{mmss(left)}</b><small>{left === 0 ? 'جاهز' : `من ${mmss(total)}`}</small></div>
                <div className="timer-ctl">
                  <Btn kind="tinted" size="md" icon={running ? 'pause' : 'play'} onClick={() => { if (left === 0) setLeft(total); setRunning(!running); }}>{running ? 'إيقاف مؤقت' : left === total ? 'ابدأ المؤقّت' : left === 0 ? 'من جديد' : 'استئناف'}</Btn>
                  <Btn kind="gray" size="md" icon="reset" onClick={() => { setRunning(false); setLeft(total); }}>إعادة</Btn>
                </div>
                {left > 0 && <button className="link small" onClick={() => { setLeft(0); setRunning(true); }}>تخطَّ المؤقّت</button>}
                </div>
                <div className="tone-scale" aria-hidden="true">
                  <span className="tone-bar" style={{ background: `linear-gradient(to left, ${[0, 0.18, 0.5, 1].map((t) => toneColor(teaOf(r), t)).join(', ')})` }}><i style={{ right: `${(1 - pct) * 100}%`, background: toneColor(teaOf(r), 1 - pct) }} /></span>
                  <small>ماء</small><small>لون كوبك إذا جهز</small>
                </div>
              </div>
            ) : (
              <div className="brew-photo"><img src={r.ingPhoto} alt="" /></div>
            )}
          </>
        )}
      </div>
      <div className="brew-nav">
        <Btn block onClick={next}>{i < 0 ? 'جاهز، نبدأ' : i < count - 1 ? 'الخطوة التالية' : 'انتهيت'}</Btn>
        <Btn kind="gray" onClick={() => setI(Math.max(-1, i - 1))} disabled={i < 0}>السابقة</Btn>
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
              if (!e) return <span key={i} className="shelf-empty"><Vessel level={0.001} tone={0} size={78} /></span>;
              return (
                <button key={e.id} onClick={() => onOpen(e)} aria-label={`${e.r.title}، ${shortDate(e.at)}. حضّرها ثاني`}>
                  <Vessel kind={kindOf(e.cfg.vessel)} {...serveLook(e.r)} tone={TONE[e.cfg.strength]} size={78} />
                </button>
              );
            })}
          </div>
          <div className="shelf-board" />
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
