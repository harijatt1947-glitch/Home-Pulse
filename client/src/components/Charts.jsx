// Line and column charts drawn as SVG at the container's real width.
import { useEffect, useRef, useState } from 'react';

export const SERIES = ['#0B8A5F', '#C9861B', '#6D5BD0'];

const useWidth = () => {
  const ref = useRef(null);
  const [width, setWidth] = useState(600);
  useEffect(() => {
    const el = ref.current;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth || 600));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
};

const niceMax = (v) => {
  const step = 10 ** Math.floor(Math.log10(v || 1));
  return [1, 2, 4, 5, 8, 10].map((m) => m * step).find((m) => m >= v);
};

const PAD = { l: 38, r: 10, t: 10, b: 24 };

export default function Chart({ type = 'line', labels, series, height = 220, caption }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);
  const [table, setTable] = useState(false);
  const max = niceMax(Math.max(...series.flatMap((s) => s.values)));
  const w = width - PAD.l - PAD.r;
  const h = height - PAD.t - PAD.b;
  const slot = type === 'bar' ? w / labels.length : w / (labels.length - 1);
  const x = (i) => PAD.l + (type === 'bar' ? slot * i + slot / 2 : slot * i);
  const y = (v) => PAD.t + h - (v / max) * h;
  const every = Math.ceil(labels.length / Math.max(2, Math.floor(w / 60)));
  const barW = Math.min(28, Math.max(4, slot - 6));

  const move = (e) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left - PAD.l;
    const i = type === 'bar' ? Math.floor(px / slot) : Math.round(px / slot);
    setHover(i >= 0 && i < labels.length ? i : null);
  };

  return (
    <div className="chart" ref={ref}>
      <div className="chart-meta">
        {series.length > 1 && series.map((s, i) => <span key={s.name}><i style={{ background: s.color ?? SERIES[i] }} />{s.name}</span>)}
        <button type="button" className="link" onClick={() => setTable(!table)}>{table ? 'View chart' : 'View table'}</button>
      </div>
      {table ? (
        <div className="table-wrap chart-table" style={{ maxHeight: height }}>
          <table className="table">
            <thead><tr><th>{caption ?? 'Period'}</th>{series.map((s) => <th key={s.name}>{s.name}</th>)}</tr></thead>
            <tbody>
              {labels.map((l, i) => <tr key={l}><td>{l}</td>{series.map((s) => <td key={s.name}>{s.values[i].toLocaleString()}</td>)}</tr>)}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="chart-plot">
          <svg width={width} height={height} onPointerMove={move} onPointerLeave={() => setHover(null)} role="img" aria-label={`${series.map((s) => s.name).join(', ')} by ${caption ?? 'period'}`}>
            {[0, 0.5, 1].map((f) => (
              <g key={f}>
                <line x1={PAD.l} x2={width - PAD.r} y1={y(max * f)} y2={y(max * f)} className="grid-line" />
                <text x={PAD.l - 8} y={y(max * f) + 3} textAnchor="end">{(max * f).toLocaleString()}</text>
              </g>
            ))}
            {labels.map((l, i) => i % every === 0 && (
              <text key={l} x={x(i)} y={height - 6} textAnchor={type === 'line' && i === labels.length - 1 ? 'end' : type === 'line' && i === 0 ? 'start' : 'middle'}>{l}</text>
            ))}
            {type === 'line' && hover != null && <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={PAD.t + h} className="cross" />}
            {series.map((s, si) => {
              const color = s.color ?? SERIES[si];
              if (type === 'bar') {
                return s.values.map((v, i) => {
                  const top = y(v);
                  const r = Math.min(4, barW / 2, PAD.t + h - top);
                  const left = x(i) - barW / 2;
                  return (
                    <path
                      key={i}
                      d={`M${left} ${PAD.t + h}V${top + r}Q${left} ${top} ${left + r} ${top}H${left + barW - r}Q${left + barW} ${top} ${left + barW} ${top + r}V${PAD.t + h}Z`}
                      fill={color}
                      opacity={hover == null || hover === i ? 1 : 0.55}
                    />
                  );
                });
              }
              return (
                <g key={s.name}>
                  <path d={s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('')} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
                  {hover != null && <circle cx={x(hover)} cy={y(s.values[hover])} r="4.5" fill={color} stroke="#fff" strokeWidth="2" />}
                </g>
              );
            })}
          </svg>
          {hover != null && (
            <div className="chart-tip" style={{ left: Math.min(Math.max(x(hover), 70), width - 70) }}>
              <strong>{labels[hover]}</strong>
              {series.map((s, i) => <span key={s.name}><i style={{ background: s.color ?? SERIES[i] }} />{s.name}: {s.values[hover].toLocaleString()}</span>)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ShareList({ items }) {
  return (
    <div className="share-list">
      {items.map(([label, pct]) => (
        <div key={label}>
          <span>{label}</span>
          <b><i style={{ width: `${pct}%` }} /></b>
          <strong>{pct}%</strong>
        </div>
      ))}
    </div>
  );
}
