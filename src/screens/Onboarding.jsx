import { useState } from 'react';
import { useApp } from '../store.jsx';
import { Btn, Glass, Logo, StatusBar } from '../ui.jsx';
import Icon from '../Icon.jsx';
import { TasteQuiz } from './Taste.jsx';

const B = import.meta.env.BASE_URL;
const SLIDES = [
  { img: 'butterfly', title: 'تعلّم تحضير الشاي، كوب بعد كوب.', text: 'وصفات خطوة بخطوة بالفيديو، ومؤقّت يرافقك وقت التحضير.' },
  { img: 'table', title: 'مجتمع يشاركك الشغف.', text: 'شارك كوبك وخلطاتك، وتعلّم من تجارب محبي الشاي.' },
  { img: 'jars', title: 'كل أدواتك في مكان واحد.', text: 'متجر مختار من الشاي والأعشاب، مع نقاط ولاء على كل طلب.' },
];

export function Onboarding() {
  const { d } = useApp();
  const [i, setI] = useState(0);
  const [mode, setMode] = useState('intro');
  if (mode === 'taste') return <TasteQuiz onSkip={() => d({ type: 'onboard' })} onDone={(prefs) => d({ type: 'onboard', prefs })} />;
  if (mode === 'signin') return <SignIn onBack={() => setMode('intro')} onDone={() => setMode('taste')} />;
  const s = SLIDES[i];
  return (
    <div className="screen onboarding">
      <StatusBar onMedia />
      <div className="ob-hero" key={i}>
        <img src={`${B}img/${s.img}.jpg`} alt="" />
      </div>
      <div className="ob-content">
        <p className="brand" data-p="5 · تأطير الشعار"><Logo height={34} /><span className="slogan">الشاي إكسير الحياة</span></p>
        <h1 key={'t' + i} className="fade-up">{s.title}</h1>
        <p className="ob-text fade-up" key={'p' + i}>{s.text}</p>
        <div className="dots" role="tablist" aria-label="الصفحات" data-p="1 · الالتزام والاتساق">
          {SLIDES.map((_, k) => (
            <button key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`الصفحة ${k + 1}`} />
          ))}
        </div>
      </div>
      <div className="ob-actions">
        {i < SLIDES.length - 1 ? (
          <Btn block onClick={() => setI(i + 1)}>التالي</Btn>
        ) : (
          <Btn block onClick={() => setMode('signin')}>ابدأ</Btn>
        )}
        <span data-p="2 · التحكم"><Btn kind="plain" block onClick={() => setMode('signin')}>{i < SLIDES.length - 1 ? 'تخطٍّ' : 'عندي حساب'}</Btn></span>
      </div>
    </div>
  );
}

function SignIn({ onBack, onDone }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('اكتب بريدًا إلكترونيًا صحيحًا، مثل name@mail.com');
    if (pw.length < 8) return setErr('كلمة المرور لازم تكون 8 أحرف أو أكثر.');
    onDone();
  };
  return (
    <div className="screen bg-plain">
      <StatusBar />
      <div className="content">
        <div className="toolbar"><div className="tb-start" /><div className="tb-end"><Glass icon="xmark" label="إغلاق" onClick={onBack} /></div></div>
        <header className="large-title"><h1>أنشئ حسابك</h1><p className="lt-sub">احفظ وصفاتك، وتابع تقدّمك في التحضير، وشارك المجتمع.</p></header>
        <div className="stack" data-p="4 · التحقق الاجتماعي">
          <button className="btn btn-lg block btn-black" onClick={onDone}><span>المتابعة باستخدام Apple</span></button>
          <Btn kind="gray" block onClick={onDone}>المتابعة باستخدام Google</Btn>
        </div>
        <div className="divider"><span>أو</span></div>
        <form onSubmit={submit} className="stack" noValidate>
          <div className="fields">
            <input aria-label="البريد الإلكتروني" placeholder="البريد الإلكتروني" type="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); setErr(''); }} dir="auto" />
            <input aria-label="كلمة المرور" placeholder="كلمة المرور (8 أحرف أو أكثر)" type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(''); }} />
          </div>
          {err && <p className="form-error" role="alert"><Icon name="help" size={16} /> {err}</p>}
          <Btn block type="submit">إنشاء حساب</Btn>
          <span data-p="3 · تعزيز القدرة"><Btn kind="plain" block onClick={onDone}>تصفّح كضيف</Btn></span>
        </form>
        <p className="fine">بالمتابعة، أنت توافق على الشروط وسياسة الخصوصية. نحمي بياناتك وفق نظام حماية البيانات الشخصية.</p>
      </div>
    </div>
  );
}
