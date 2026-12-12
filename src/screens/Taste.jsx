import { useMemo, useState } from 'react';
import { useApp } from '../store.jsx';
import { BLEND_ADDS, BLEND_BASES, BLEND_DIMS, QUIZ, blendProfile, makeBlend } from '../data.js';
import { BackButton, Btn, BottomBar, Empty, Glass, LargeTitle, Segmented, StatusBar, Toolbar } from '../ui.jsx';
import { RecipeCard } from './Discover.jsx';
import Icon from '../Icon.jsx';

const EMPTY = { serve: null, flavors: [], caffeine: null, level: null };

export function TasteQuiz({ onDone, onSkip, initial }) {
  const [i, setI] = useState(0);
  const [a, setA] = useState(initial || EMPTY);
  const q = QUIZ[i];
  const val = a[q.k];
  const ok = q.multi ? val.length > 0 : !!val;
  const pick = (o) => setA({ ...a, [q.k]: q.multi ? (val.includes(o) ? val.filter((x) => x !== o) : [...val, o]) : o });
  const last = i === QUIZ.length - 1;
  return (
    <div className="screen bg-plain quiz">
      <StatusBar />
      <div className="content">
        <div className="toolbar">
          <div className="tb-start">{onSkip && <Btn kind="plain" size="md" onClick={onSkip}>تخطٍّ</Btn>}</div>
          <div className="tb-end">{i > 0 ? <Glass icon="back" label="السابق" onClick={() => setI(i - 1)} /> : !onSkip && <BackButton />}</div>
        </div>
        <div className="seg-progress">{QUIZ.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
        <header className="large-title fade-up" key={i}>
          <p className="eyebrow">ذوقك · {i + 1} من {QUIZ.length}</p>
          <h1>{q.q}</h1>
          <p className="lt-sub">{q.sub}</p>
        </header>
        <div className="quiz-options" data-p="التخصيص (المرحلة الأولى)" role={q.multi ? 'group' : 'radiogroup'}>
          {q.options.map((o) => {
            const on = q.multi ? val.includes(o) : val === o;
            return (
              <button key={o} role={q.multi ? 'checkbox' : 'radio'} aria-checked={on} className={`quiz-opt ${on ? 'on' : ''}`} onClick={() => pick(o)}>
                <span>{o}</span>
                <span className={`radio ${q.multi ? 'sq' : ''} ${on ? 'on' : ''}`}>{on && <Icon name="check" size={14} />}</span>
              </button>
            );
          })}
        </div>
      </div>
      <BottomBar>
        <Btn block disabled={!ok} onClick={() => (last ? onDone(a) : setI(i + 1))}>{last ? 'اعرض اقتراحاتي' : 'التالي'}</Btn>
      </BottomBar>
    </div>
  );
}

export function TasteRoute() {
  const { s, d, pop, toast } = useApp();
  return <TasteQuiz initial={s.prefs} onDone={(prefs) => { d({ type: 'prefs', prefs }); pop(); toast('حدّثنا اقتراحاتك'); }} />;
}

export function BlendBuilder() {
  const { s, d, replace, toast } = useApp();
  const [name, setName] = useState(`خلطتي ${s.blends.length + 1}`);
  const [base, setBase] = useState('black');
  const [adds, setAdds] = useState(['rose']);
  const prof = useMemo(() => blendProfile(base, adds), [base, adds]);
  const b = BLEND_BASES.find((x) => x.id === base);
  const toggle = (id) => {
    if (adds.includes(id)) setAdds(adds.filter((x) => x !== id));
    else if (adds.length < 3) setAdds([...adds, id]);
    else toast('ثلاث إضافات كحد أقصى');
  };
  const save = () => {
    const r = makeBlend({ name: name.trim() || 'خلطتي', baseId: base, adds });
    d({ type: 'blend', recipe: r });
    toast('انحفظت خلطتك · +10 نقاط');
    replace('recipe', { id: r.id });
  };
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar title="اصنع خلطتك" end={<BackButton />} />
        <div className="blend-preview card">
          <div className="bp-art" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}img/${b.photo}.jpg)` }} />
          <div className="bp-main">
            <input className="bp-name" value={name} onChange={(e) => setName(e.target.value.slice(0, 28))} aria-label="اسم الخلطة" />
            <small>{b.temp}° · نقع {Math.round(b.steep / 60)} د · {b.caffeine === 'بدون' ? 'بدون كافيين' : b.caffeine === 'قليل' ? 'كافيين قليل' : 'فيه كافيين'}</small>
            <div className="profile-bars">
              {BLEND_DIMS.map((k) => (
                <div key={k} className="pb">
                  <span>{k}</span>
                  <i><b style={{ width: `${Math.min(100, (prof[k] / 6) * 100)}%` }} /></i>
                </div>
              ))}
            </div>
          </div>
        </div>
        <h3 className="group-label">القاعدة</h3>
        <Segmented label="القاعدة" items={BLEND_BASES.map((x) => x.name)} value={b.name} onChange={(v) => setBase(BLEND_BASES.find((x) => x.name === v).id)} />
        <h3 className="group-label">الإضافات · {adds.length} من 3</h3>
        <div className="add-grid">
          {BLEND_ADDS.map((x) => {
            const on = adds.includes(x.id);
            return (
              <button key={x.id} className={`add-chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => toggle(x.id)}>
                {on ? <Icon name="check" size={16} /> : <Icon name="plus" size={16} />}
                <span>{x.n}</span>
                <small>{Object.keys(x.notes).join(' · ')}</small>
              </button>
            );
          })}
        </div>
        <p className="fine">نحسب الكميات لكل كوب، وتقدر تغيّر عدد الأشخاص وقوة الطعم وقت التحضير.</p>
      </div>
      <BottomBar><Btn block icon="sparkle" onClick={save}>احفظ الخلطة</Btn></BottomBar>
    </div>
  );
}

export function Blends() {
  const { s, d, push } = useApp();
  return (
    <div className="screen">
      <StatusBar />
      <div className="content">
        <Toolbar end={<BackButton />} start={<Glass icon="plus" label="خلطة جديدة" onClick={() => push('blend')} />} />
        <LargeTitle title="خلطاتي" />
        {s.blends.length ? (
          <div className="grid">{s.blends.map((r) => <RecipeCard key={r.id} r={r} saved={s.saved.includes(r.id)} onSave={() => d({ type: 'save', id: r.id })} onOpen={() => push('recipe', { id: r.id })} />)}</div>
        ) : (
          <Empty icon="sliders" title="ما عندك خلطات للحين" text="اختر قاعدة وإضافات، ونطلّع لك وصفة جاهزة بالكميات والخطوات." action="اصنع خلطة" onAction={() => push('blend')} />
        )}
      </div>
    </div>
  );
}
