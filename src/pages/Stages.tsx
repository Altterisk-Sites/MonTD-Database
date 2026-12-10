import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, ListToolbar, LoadState, Pager, SearchBox, UrlTabs } from '@altterisk/game-hub';
import { paginate } from '@altterisk/game-hub/filters';
import { STAGE_CATEGORY, img, useEnemies, useStages } from '../data';

const PAGE_SIZE = 100;

export default function Stages() {
  const { data, loading, error } = useStages();
  const { data: enemies } = useEnemies();
  const [params, setParams] = useSearchParams();
  const all = data ?? [];
  const cats = useMemo(() => [...new Set(all.map((s) => s.cat))].sort((a, b) => a - b), [all]);
  const cat = Number(params.get('cat') ?? cats[0] ?? 1);
  const q = params.get('q') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const set = (key: string, v: string | null) => {
    const n = new URLSearchParams(params);
    if (v) n.set(key, v); else n.delete(key);
    if (key !== 'page') n.delete('page');
    setParams(n, { replace: true });
  };
  const shown = useMemo(() => {
    const w = q.trim().toLowerCase();
    return all.filter((s) => (w ? `${s.id} ${s.name}`.toLowerCase().includes(w) : s.cat === cat));
  }, [all, cat, q]);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const items = paginate(shown, cur, PAGE_SIZE);
  const pager = <Pager page={cur} pages={pages} onPage={(p) => set('page', p > 1 ? String(p) : null)} />;

  return (
    <>
      <h1 className="montd-page-title">Stages</h1>
      {!q && (
        <UrlTabs label="Stage kind" idBase="montd-stages" active={String(cat)} onChange={(v) => set('cat', v)}
          tabs={cats.map((c) => ({ id: String(c), label: STAGE_CATEGORY[c] ?? `#${c}`, count: all.filter((s) => s.cat === c).length }))} />
      )}
      <ListToolbar
        search={<SearchBox value={q} onChange={(v) => set('q', v || null)} placeholder="Search every stage by name or ID" label="Search stages" />}
        count={`${shown.length} stages`}
      />
      <LoadState loading={loading} error={error} />
      {data && !shown.length && <EmptyState title="No stages match" hint="Change the search." />}
      {pages > 1 && pager}
      <div className="hub-table-wrap">
        <table className="hub-table hub-table--stack">
          <thead>
            <tr><th scope="col">Stage</th><th scope="col">Stamina</th><th scope="col">Start cost</th><th scope="col">Units</th><th scope="col">Rec. Lv</th><th scope="col">Enemies</th></tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id}>
                <td data-label="Stage" className="montd-cell-name"><Link to={`/stages/${s.id}`}>{s.name}</Link> <span className="hub-id">#{s.id}</span></td>
                <td data-label="Stamina">{s.stamina}</td>
                <td data-label="Start cost">{s.cost}</td>
                <td data-label="Units">{s.count}</td>
                <td data-label="Rec. Lv">{s.lv}</td>
                <td data-label="Enemies">
                  <span className="montd-enemy-strip">
                    {(s.enemies ?? []).slice(0, 8).map(([id]) => {
                      const e = enemies?.[id];
                      return e ? <img key={id} src={img.char(e.icon, 0, true)} alt={e.name} title={e.name} loading="lazy" /> : null;
                    })}
                    {(s.enemies?.length ?? 0) > 8 && <span className="montd-muted">+{(s.enemies?.length ?? 0) - 8}</span>}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && pager}
    </>
  );
}
