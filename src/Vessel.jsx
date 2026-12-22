import { useId } from 'react';

/* The glass that carries the whole app: it steeps while the timer runs, fills in the setup
   screen and stands on the journal shelf. Drawn as one light source, no outlines. */

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function mix(a, b, t) {
  const [x, y] = [hex(a), hex(b)];
  const k = Math.max(0, Math.min(1, t));
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
}

// tone: 0 = clear water, 1 = fully steeped
export const toneColor = (tea, t) => {
  if (t < 0.18) return mix('#e9f0ea', tea[0], t / 0.18);
  if (t <= 1) return mix(tea[0], tea[1], (t - 0.18) / 0.82);
  return mix(tea[1], '#140c08', Math.min(0.3, (t - 1) * 2)); // strong brew
};

const SHAPES = {
  cup: {
    vb: '0 0 200 210',
    out: 'M38 34 L50 172 Q52 188 70 188 L130 188 Q148 188 150 172 L162 34 Z',
    inn: 'M45 38 L56 162 Q58 174 71 174 L129 174 Q142 174 144 162 L155 38 Z',
    top: 38, bottom: 174, rim: [100, 34, 62, 11],
    at: (y) => 55 - ((y - 38) / 136) * 14,
    base: [100, 192, 62],
  },
  pot: {
    vb: '0 0 260 210',
    out: 'M82 58 C40 74 32 112 40 142 C46 172 66 188 96 188 L164 188 C194 188 214 172 220 142 C228 112 220 74 178 58 Z',
    inn: 'M86 64 C50 80 42 114 48 140 C54 164 72 178 98 178 L162 178 C188 178 206 164 212 140 C218 114 210 80 174 64 Z',
    top: 64, bottom: 178, rim: [130, 58, 48, 8],
    at: (y) => (y < 120 ? 46 + ((y - 64) / 56) * 38 : 84 - ((y - 120) / 58) * 34),
    base: [130, 193, 84],
  },
  bowl: {
    vb: '0 0 220 210',
    out: 'M22 76 C24 142 62 184 88 186 L132 186 C158 184 196 142 198 76 Z',
    inn: 'M30 80 C34 138 68 174 92 176 L128 176 C152 174 186 138 190 80 Z',
    top: 80, bottom: 176, rim: [110, 76, 88, 15],
    at: (y) => 80 - ((y - 80) / 96) * 52,
    base: [110, 192, 66],
  },
};

export function Vessel({ kind = 'cup', tea = ['#e9b06a', '#9c3a1c'], tone = 1, level = 0.82, ice = 0, milk = false, leaves = false, steam = false, live = false, size = 200, className = '' }) {
  const id = 'v' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const s = SHAPES[kind] || SHAPES.cup;
  const [cx, ry0, rx, ry] = s.rim;
  const [w, h] = s.vb.split(' ').slice(2).map(Number);
  const y = s.bottom - (s.bottom - s.top) * level;
  const half = s.at(y);
  const c = toneColor(tea, tone);
  const deep = mix(c, '#1a120c', 0.3);
  const lite = mix(c, '#ffffff', 0.24);
  const solid = kind === 'bowl';
  const [bx, by, bw] = s.base;
  return (
    <svg className={`vessel ${live ? 'live' : ''} ${className}`} viewBox={s.vb} width={(size * w) / h} height={size} aria-hidden="true">
      <defs>
        <clipPath id={`${id}c`}><path d={s.inn} /></clipPath>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={lite} /><stop offset=".45" stopColor={c} /><stop offset="1" stopColor={deep} /></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".12" stopColor="#fff" stopOpacity=".08" /><stop offset=".72" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".2" /></linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8fa39a" stopOpacity=".5" /><stop offset=".1" stopColor="#dfe8e3" stopOpacity=".3" /><stop offset=".5" stopColor="#fff" stopOpacity=".1" /><stop offset=".9" stopColor="#c4d2ca" stopOpacity=".34" /><stop offset="1" stopColor="#7e938a" stopOpacity=".55" /></linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#cdbfa9" /><stop offset=".3" stopColor="#f3ebdd" /><stop offset=".75" stopColor="#d9ccb7" /><stop offset="1" stopColor="#a69579" /></linearGradient>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity="0" /><stop offset=".55" stopColor="#f6f1ec" stopOpacity=".8" /><stop offset="1" stopColor="#fbf8f4" /></linearGradient>
        <filter id={`${id}f`} x="-40%" y="-200%" width="180%" height="500%"><feGaussianBlur stdDeviation="7" /></filter>
        <filter id={`${id}h`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.6" /></filter>
      </defs>

      <ellipse cx={bx + 10} cy={by} rx={bw * 1.12} ry="9" fill="#1d2418" opacity=".26" filter={`url(#${id}f)`} />
      {!solid && <ellipse cx={bx + 14} cy={by + 2} rx={bw * 0.86} ry="6" fill={c} opacity={Math.min(0.42, 0.42 * tone)} filter={`url(#${id}f)`} />}

      {kind === 'pot' && (
        <g fill="none" strokeLinecap="round">
          <path d="M206 92 C250 74 260 142 204 152" stroke={`url(#${id}g)`} strokeWidth="13" />
          <path d="M209 90 C244 78 252 136 210 148" stroke="#fff" strokeOpacity=".7" strokeWidth="2.4" />
          <path d="M52 128 C26 122 26 84 8 70 L20 64 C44 78 44 98 60 98 Z" fill={`url(#${id}g)`} stroke="#8fa39a" strokeOpacity=".4" />
          {level > 0.55 && <path d="M52 124 C34 118 34 102 27 90 L38 88 C46 100 50 104 58 104 Z" fill={c} opacity=".85" />}
        </g>
      )}

      <path d={s.out} fill={solid ? `url(#${id}b)` : `url(#${id}g)`} />
      {!solid && (
        <g clipPath={`url(#${id}c)`}>
          <g className="v-liquid">
            <rect x="0" y={y} width={w} height={h} fill={`url(#${id}l)`} opacity={Math.min(0.96, 0.58 + 0.4 * tone)} />
            {milk && <rect x="0" y={y + (s.bottom - y) * 0.3} width={w} height={(s.bottom - y) * 0.7} fill={`url(#${id}m)`} />}
            {leaves && (
              <g className="v-wisps" fill={tea[1]} filter={`url(#${id}f)`} opacity={0.75 * (1 - tone * 0.55)}>
                <path d={`M${cx - 34} ${s.bottom} C${cx - 44} ${s.bottom - 34} ${cx - 8} ${s.bottom - 40} ${cx - 22} ${s.bottom - 78} C${cx - 4} ${s.bottom - 50} ${cx - 16} ${s.bottom - 30} ${cx - 6} ${s.bottom} Z`} />
                <path d={`M${cx + 6} ${s.bottom} C${cx + 2} ${s.bottom - 30} ${cx + 34} ${s.bottom - 44} ${cx + 20} ${s.bottom - 92} C${cx + 44} ${s.bottom - 52} ${cx + 26} ${s.bottom - 30} ${cx + 38} ${s.bottom} Z`} />
              </g>
            )}
            {leaves && (
              <g fill={mix(tea[1], '#1a120c', 0.45)}>
                {[[-34, 5, 20], [-20, 8, -24], [-6, 4, 12], [9, 8, 34], [22, 5, -16], [35, 8, 10], [-12, 13, 5], [16, 14, -8]].map(([dx, dy, r], i) => (
                  <path key={i} transform={`translate(${cx + dx} ${s.bottom - dy}) rotate(${r})`} d="M-9 0 Q0 -7 9 0 Q0 5 -9 0Z" opacity={0.92 - (i % 3) * 0.14} />
                ))}
              </g>
            )}
          </g>
          <ellipse cx={cx} cy={y} rx={half} ry={Math.max(5, half * 0.15)} fill={mix(c, '#ffffff', 0.26)} />
          <ellipse cx={cx - half * 0.2} cy={y - 1} rx={half * 0.6} ry={Math.max(2, half * 0.06)} fill="#fff" opacity=".3" />
          {Array.from({ length: ice }).map((_, i) => {
            const [dx, dy, r, k] = [[-24, 2, -14, 1], [16, -4, 16, 1.05], [-2, 26, 6, 0.95], [28, 30, -20, 0.86]][i];
            return (
              <g key={i} transform={`translate(${cx + dx} ${y + dy}) rotate(${r}) scale(${k})`}>
                <rect x="-17" y="-15" width="34" height="31" rx="7" fill="#fff" opacity=".42" />
                <path d="M-17 -8 q0 -7 7 -7 h20 q7 0 7 7 l-9 8 h-17 z" fill="#fff" opacity=".5" />
                <path d="M-12 11 L-12 -6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".8" />
              </g>
            );
          })}
          <path d={s.inn} fill={`url(#${id}s)`} />
        </g>
      )}

      {solid ? (
        <g>
          <ellipse cx={cx} cy={ry0} rx={rx} ry={ry} fill="#b8a88f" />
          <ellipse cx={cx} cy={ry0 + 2} rx={rx - 6} ry={ry - 4} fill={mix(c, '#1a120c', 0.18)} />
          <ellipse cx={cx} cy={ry0 + 4} rx={rx - 12} ry={ry - 6} fill={c} />
          <ellipse cx={cx - 14} cy={ry0 + 2} rx={rx * 0.5} ry={ry - 11} fill={lite} opacity=".75" />
          <path d="M34 92 C40 132 60 160 80 172" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter={`url(#${id}h)`} />
        </g>
      ) : (
        <g fill="none">
          <ellipse cx={cx} cy={ry0} rx={rx} ry={ry} stroke="#9db0a7" strokeOpacity=".75" strokeWidth="2.2" fill="#fff" fillOpacity=".14" />
          <path d={`M${cx - rx} ${ry0} A${rx} ${ry} 0 0 0 ${cx + rx} ${ry0}`} stroke="#fff" strokeOpacity=".9" strokeWidth="2.4" />
          {kind === 'cup' ? (
            <g>
              <path d="M52 52 L61 154" stroke="#fff" strokeOpacity=".75" strokeWidth="6" strokeLinecap="round" filter={`url(#${id}h)`} />
              <path d="M146 58 L139 146" stroke="#fff" strokeOpacity=".38" strokeWidth="3" strokeLinecap="round" />
              <path d="M66 181 Q100 187 134 181" stroke="#fff" strokeOpacity=".8" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <path d="M64 92 C52 112 54 138 66 156" stroke="#fff" strokeOpacity=".75" strokeWidth="7" strokeLinecap="round" filter={`url(#${id}h)`} />
              <path d="M198 100 C206 118 204 134 198 146" stroke="#fff" strokeOpacity=".4" strokeWidth="3" strokeLinecap="round" />
              <path d="M88 184 Q130 189 172 184" stroke="#fff" strokeOpacity=".8" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M84 56 C92 40 112 34 130 34 C148 34 168 40 176 56 Z" fill={`url(#${id}g)`} stroke="#9db0a7" strokeOpacity=".6" strokeWidth="1.6" />
              <path d="M98 48 C106 41 116 39 126 39" stroke="#fff" strokeOpacity=".85" strokeWidth="3" strokeLinecap="round" />
              <circle cx="130" cy="25" r="8.5" fill={`url(#${id}g)`} stroke="#9db0a7" strokeOpacity=".7" strokeWidth="1.6" />
              <circle cx="127" cy="22" r="2.4" fill="#fff" />
            </g>
          )}
        </g>
      )}
      {steam && kind !== 'pot' && (
        <g className="v-steam" fill="none" stroke="#a9b7ab" strokeWidth="6" strokeLinecap="round" filter={`url(#${id}h)`} opacity=".42">
          <path d={`M${cx - 16} ${ry0 - 6} q-9 -9 0 -17 t0 -15`} />
          <path d={`M${cx + 14} ${ry0 - 8} q-9 -9 0 -17 t0 -13`} />
        </g>
      )}
    </svg>
  );
}
