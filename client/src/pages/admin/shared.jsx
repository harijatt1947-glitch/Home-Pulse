import { useState } from 'react';
import { Search } from 'lucide-react';
import { Empty, Eyebrow, Pagination, Stat, Tabs } from '../../components/ui.jsx';

export const PageHead = ({ title, text, children }) => (
  <div className="page-head">
    <div><h1>{title}</h1><p className="muted">{text}</p></div>
    {children}
  </div>
);

export const Details = ({ items }) => (
  <dl className="spec">
    {items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
  </dl>
);

export const Section = ({ title, children }) => (
  <div className="drawer-section">
    <Eyebrow>{title}</Eyebrow>
    {children}
  </div>
);

const PAGE_SIZE = 8;

// Stat cards + tabs + search + paginated table, shared by every review queue.
export function Queue({ rows, tabs, columns, searchText, onOpen, initialQuery = '' }) {
  const [tab, setTab] = useState(tabs[0].id);
  const [query, setQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const match = tabs.find((t) => t.id === tab)?.match ?? (() => true);
  const filtered = rows.filter((r) => match(r) && searchText(r).toLowerCase().includes(query.toLowerCase()));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const count = (t) => rows.filter(t.match ?? (() => true)).length;
  const select = (id) => {
    setTab(id);
    setPage(1);
  };

  return (
    <>
      <div className="grid grid-auto">
        {tabs.filter((t) => t.stat).map((t) => <Stat key={t.id} label={t.stat} value={count(t).toLocaleString()} selected={tab === t.id} onClick={() => select(t.id)} />)}
      </div>
      <section className="card">
        <div className="card-pad queue-head">
          <Tabs value={tab} onChange={select} tabs={tabs.map((t) => ({ id: t.id, label: t.label }))} />
          <label className="search-input"><Search size={15} /><input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search…" aria-label="Search" /></label>
        </div>
        {shown.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr>{columns.map(([h]) => <th key={h}>{h}</th>)}<th /></tr></thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id}>
                    {columns.map(([h, render]) => <td key={h}>{render(r)}</td>)}
                    <td><button type="button" className="link" onClick={() => onOpen(r)}>View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty title="Nothing in this queue" />}
        <div className="queue-foot">
          <span className="small muted">Showing {filtered.length ? (current - 1) * PAGE_SIZE + 1 : 0}–{Math.min(current * PAGE_SIZE, filtered.length)} of {filtered.length.toLocaleString()}</span>
          <Pagination page={current} pages={pages} onChange={setPage} />
        </div>
      </section>
    </>
  );
}
