import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../store.jsx';
import { STRENGTHS, SWEETS, cfgSummary, chime, cupsText, defaultCfg, hasSweet, peopleText, scale } from '../brew.js';
import { BackButton, Btn, BottomBar, Choice, Empty, Glass, Group, LargeTitle, Row, Segmented, StarInput, Stars, StatusBar, StepText, Stepper, Toolbar } from '../ui.jsx';
import Icon from '../Icon.jsx';

const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
const minText = (sec) => (sec < 60 ? `${sec} ثانية` : `${Math.round(sec / 60)} د`);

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
        <div className="setup-head card">
          <img src={r.photo} alt="" />
          <span><strong>{r.title}</strong><small>{r.temp}° · نقع {minText(sc.steepTotal || 0)} · {r.level}</small></span>
        </div>

        <h3 className="group-label">كم شخص بتحضّر له؟</h3>
        <Group>
          <Row icon="people" title={peopleText(cfg.people)} sub={`يطلع ${cupsText(cfg.people)} تقريباً`}>
            <Stepper value={cfg.people} onChange={(v) => set({ people: Math.min(12, v) })} />
          </Row>
        </Group>

        {vesselKeys.length > 1 && (
          <>
            <h3 className="group-label">وش بتستخدم؟</h3>
            <div className="choices" role="radiogroup" aria-label="أداة التحضير">
              <Choice icon="cup" title={r.vesselLabels.cup} sub="كل واحد كوبه" on={cfg.vessel === 'cup'} onClick={() => setCfg({ ...cfg, vessel: 'cup' })} />
              <Choice icon="teapot" title={r.vesselLabels.pot} sub="تحضير واحد للكل" on={cfg.vessel === 'pot'} onClick={() => setCfg({ ...cfg, vessel: 'pot' })} />
            </div>
          </>
        )}

        <h3 className="group-label">قوة الطعم</h3>
        <Segmented label="قوة الطعم" items={STRENGTHS} value={cfg.strength} onChange={(v) => setCfg({ ...cfg, strength: v })} />

        {hasSweet(r) && (
          <>
            <h3 className="group-label">التحلية</h3>
            <Segmented label="التحلية" items={SWEETS} value={cfg.sweet} onChange={(v) => setCfg({ ...cfg, sweet: v })} />
          </>
        )}

        {r.note && cfg.people > 1 && <p className="note"><Icon name="help" size={15} /> {r.note}</p>}

        <h3 className="group-label">بتحتاج</h3>
        <Group className="need fade-up" key={JSON.stringify(cfg)}>
          {sc.ingredients.map((i) => <Row key={i.k} title={i.n} value={i.text} />)}
        </Group>
        <div className="facts">
          <div><Icon name="thermo" size={20} /><b>{r.temp}°</b><small>حرارة الماء</small></div>
          <div><Icon name="timer" size={20} /><b>{sc.steepTotal ? minText(sc.steepTotal) : '—'}</b><small>وقت النقع</small></div>
          <div><Icon name="list" size={20} /><b>{sc.steps.length}</b><small>خطوات</small></div>
        </div>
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
  const R = 116, CIRC = 2 * Math.PI * R;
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
                <svg viewBox="0 0 248 248" width="248" height="248" aria-hidden="true">
                  <circle cx="124" cy="124" r={R} className="ring-bg" />
                  <circle cx="124" cy="124" r={R} className="ring" strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - pct)} />
                </svg>
                <div className="timer-text" role="timer" aria-live="off"><b>{mmss(left)}</b><small>{left === 0 ? 'خلص الوقت ✓' : `من ${mmss(total)}`}</small></div>
                <div className="timer-ctl">
                  <Btn kind="tinted" size="md" icon={running ? 'pause' : 'play'} onClick={() => { if (left === 0) setLeft(total); setRunning(!running); }}>{running ? 'إيقاف مؤقت' : left === total ? 'ابدأ المؤقّت' : left === 0 ? 'من جديد' : 'استئناف'}</Btn>
                  <Btn kind="gray" size="md" icon="reset" onClick={() => { setRunning(false); setLeft(total); }}>إعادة</Btn>
                </div>
                {left > 0 && <button className="link small" onClick={() => { setLeft(0); setRunning(true); }}>خلص النقع؟ تخطَّ المؤقّت</button>}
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
            <div className="facts big">
              <div><b>{cups}</b><small>كوب حضّرته</small></div>
              <div><b>{new Set(entries.map((e) => e.recipe)).size}</b><small>وصفة جرّبتها</small></div>
              <div><b>{avg}</b><small>متوسط تقييمك</small></div>
            </div>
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
