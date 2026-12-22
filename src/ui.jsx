import { useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { useApp } from './store.jsx';

export function StatusBar({ onMedia }) {
  return (
    <div className={`statusbar ${onMedia ? 'on-media' : ''}`} aria-hidden="true">
      <span className="sb-time">9:41</span>
      <span className="sb-island" />
      <span className="sb-levels">
        <i className="sb-bars"><b /><b /><b /><b /></i>
        <i className="sb-battery"><b /></i>
      </span>
    </div>
  );
}

export function Glass({ icon, label, onClick, small, active }) {
  return (
    <button className={`glass-btn ${small ? 'small' : ''} ${active ? 'active' : ''}`} onClick={onClick} aria-label={label}>
      <Icon name={icon} size={small ? 18 : 22} fill={active && (icon === 'bookmark' || icon === 'heart')} />
    </button>
  );
}

export function Btn({ children, kind = 'filled', size = 'lg', onClick, block, disabled, icon, type }) {
  return (
    <button type={type || 'button'} className={`btn btn-${kind} btn-${size} ${block ? 'block' : ''}`} onClick={onClick} disabled={disabled}>
      {icon && <Icon name={icon} size={size === 'lg' ? 20 : 16} />}
      <span>{children}</span>
    </button>
  );
}

export function Segmented({ items, value, onChange, label, tabs }) {
  return (
    <div className={tabs ? 'text-tabs' : 'segmented'} role="tablist" aria-label={label}>
      {items.map((it) => (
        <button key={it} role="tab" aria-selected={it === value} className={it === value ? 'on' : ''} onClick={() => onChange(it)}>
          {it}
        </button>
      ))}
    </div>
  );
}

export function Pills({ items, value, onChange }) {
  return (
    <div className="pills" role="radiogroup">
      {items.map((it) => (
        <button key={it} role="radio" aria-checked={it === value} className={`pill ${it === value ? 'on' : ''}`} onClick={() => onChange(it)}>
          {it}
        </button>
      ))}
    </div>
  );
}

export function SearchField({ value, onChange, placeholder }) {
  return (
    <label className="search">
      <Icon name="search" size={19} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} type="search" />
      {value && (
        <button className="search-clear" onClick={() => onChange('')} aria-label="مسح">
          <Icon name="xmark" size={14} />
        </button>
      )}
    </label>
  );
}

export function Stepper({ value, onChange, min = 1 }) {
  return (
    <div className="stepper">
      <button onClick={() => onChange(value + 1)} aria-label="زيادة"><Icon name="plus" size={17} /></button>
      <output aria-live="polite">{value}</output>
      <button onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="إنقاص"><Icon name="minus" size={17} /></button>
    </div>
  );
}

export function Toggle({ on, onChange, label }) {
  return <button role="switch" aria-checked={on} aria-label={label} className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)}><i /></button>;
}

export function Group({ children, className = '' }) {
  return <div className={`group ${className}`}>{children}</div>;
}

export function Row({ icon, title, sub, value, onClick, accessory = onClick ? 'chev' : null, children, dim, danger, p }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className={`row ${dim ? 'dim' : ''} ${danger ? 'danger' : ''}`} onClick={onClick} data-p={p}>
      {icon && <span className="tile"><Icon name={icon} size={18} /></span>}
      <span className="row-main">
        <span className="row-title">{title}</span>
        {sub && <span className="row-sub">{sub}</span>}
      </span>
      {value && <span className="row-value">{value}</span>}
      {children}
      {accessory === 'chev' && <Icon name="chev" size={17} className="row-chev" />}
    </Tag>
  );
}

export function LargeTitle({ title, eyebrow, sub }) {
  return (
    <header className="large-title">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {sub && <p className="lt-sub">{sub}</p>}
    </header>
  );
}

export function Toolbar({ start, end, title }) {
  return (
    <div className="toolbar">
      <div className="tb-start">{start}</div>
      {title && <div className="tb-title">{title}</div>}
      <div className="tb-end">{end}</div>
    </div>
  );
}

export function BackButton() {
  const { pop } = useApp();
  return <Glass icon="back" label="رجوع" onClick={pop} />;
}

export function SectionHead({ title, action, onAction }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {action && <button className="link" onClick={onAction}>{action}</button>}
    </div>
  );
}

export function Avatar({ name, size = 40 }) {
  return <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.42 }}>{name[0]}</span>;
}

export function Photo({ src, alt = '', className = '', children, style }) {
  return (
    <div className={`photo ${className}`} style={style}>
      <img src={src} alt={alt} loading="lazy" />
      {children}
    </div>
  );
}

export function BottomBar({ children }) {
  return <div className="bottom-bar glass">{children}</div>;
}

export function Empty({ icon, title, text, action, onAction }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon name={icon} size={30} /></span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && <Btn kind="tinted" size="md" onClick={onAction}>{action}</Btn>}
    </div>
  );
}

export function Sheet({ title, onClose, children, action, detent = 'large', closeLabel = 'إلغاء' }) {
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <section className={`sheet ${detent}`} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <span className="grabber" />
        <div className="sheet-nav">
          <Btn kind="plain" size="md" onClick={onClose}>{closeLabel}</Btn>
          <h2>{title}</h2>
          <span className="sheet-action">{action}</span>
        </div>
        <div className="sheet-body">{children}</div>
      </section>
    </div>
  );
}

export function Stars({ value, size = 15 }) {
  return (
    <span className="stars" aria-label={`${value} من 5`}>
      {[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" size={size} style={{ opacity: i <= Math.round(value) ? 1 : 0.22 }} />)}
    </span>
  );
}

export function StarInput({ value, onChange, size = 34 }) {
  return (
    <div className="star-input" role="radiogroup" aria-label="التقييم">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} role="radio" aria-checked={value === i} aria-label={`${i} من 5`} className={i <= value ? 'on' : ''} onClick={() => onChange(i)}>
          <Icon name="star" size={size} />
        </button>
      ))}
    </div>
  );
}

export function Chip({ children, icon, tone }) {
  return <span className={`chip ${tone || ''}`}>{icon && <Icon name={icon} size={14} />}{children}</span>;
}

export function Choice({ icon, art, title, sub, on, onClick }) {
  return (
    <button className={`choice ${art ? 'with-art' : ''} ${on ? 'on' : ''}`} role="radio" aria-checked={on} onClick={onClick}>
      {art || (icon && <Icon name={icon} size={28} />)}
      {art ? <span className="choice-text"><strong>{title}</strong>{sub && <small>{sub}</small>}</span> : <><strong>{title}</strong>{sub && <small>{sub}</small>}</>}
    </button>
  );
}

// Renders a scaled step: amounts are highlighted.
export function StepText({ parts, as: Tag = 'span' }) {
  return <Tag>{parts.map((p, i) => (p.amt ? <b key={i} className="amt">{p.s}</b> : <span key={i}>{p.s}</span>))}</Tag>;
}

export function Logo({ height = 28, className = '' }) {
  return <span className={`logo ${className}`} role="img" aria-label="ورف" style={{ height, width: height * 2.66 }} />;
}

// Signature interaction from the 2024 design: drag the knob to pay.
export function SlideToPay({ label, onDone, disabled }) {
  const [x, setX] = useState(0);
  const [done, setDone] = useState(false);
  const track = useRef(null);
  const start = useRef(null);
  const max = () => (track.current ? track.current.clientWidth - 64 : 240);
  const finish = () => { setDone(true); setX(max()); navigator.vibrate?.(30); onDone(); };
  const down = (e) => { if (disabled || done) return; start.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { if (start.current == null) return; setX(Math.max(0, Math.min(max(), start.current - e.clientX))); };
  const up = () => { if (start.current == null) return; start.current = null; if (x > max() * 0.85) finish(); else setX(0); };
  return (
    <div className={`slide-pay ${done ? 'done' : ''} ${start.current != null ? 'drag' : ''}`} ref={track} aria-disabled={disabled}>
      <span className="sp-label" style={{ opacity: 1 - x / (max() || 1) }}>{done ? 'جارٍ الدفع…' : label}</span>
      <button
        className="sp-knob"
        style={{ transform: `translateX(${-x}px)` }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !done && finish()}
        aria-label={`${label}. اسحب لليسار أو اضغط Enter`}
      >
        {done ? <Icon name="check" size={22} /> : <span className="sp-chev"><Icon name="chev" size={24} /></span>}
      </button>
    </div>
  );
}
