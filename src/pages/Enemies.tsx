import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, FilterChip, FilterPanel, FilterRow, ListToolbar, LoadState, Pager, SearchBox } from '@altterisk/game-hub';
import { paginate } from '@altterisk/game-hub/filters';
import { img, useEnemies, useNames, useStages } from '../data';

const PAGE_SIZE = 100;

/** Every enemy that appears in a stage, with its base stats (stages scale HP and attack by their strength %). */
export default function Enemies() {
  const { data, loading, error } = useEnemies();
  const { data: names } = useNames();
  const { data: stages } = useStages();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const q = params.get('q') ?? '';
  const element = params.get('element') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const set = (key: string, v: string | null) => {
    const n = new URLSearchParams(params);
    if (v) n.set(key, v); else n.delete(key);
    if (key !== 'page') n.delete('page');
    setParams(n, { replace: true });
  };
  const all = useMemo(() => Object.entries(data ?? {}).map(([id, e]) => ({ id: Number(id), ...e })), [data]);
  const shown = useMemo(() => {
    const w = q.trim().toLowerCase();
    return all.filter((e) => (!element || String(e.element) === element) && (!w || `${e.id} ${e.name} ${e.nick ?? ''} ${e.tribe ?? ''}`.toLowerCase().includes(w)));
  }, [all, q, element]);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const items = paginate(shown, cur, PAGE_SIZE);
  const pager = <Pager page={cur} pages={pages} onPage={(p) => set('page', p > 1 ? String(p) : null)} />;
  const stageName = (id: number) => stages?.find((s) => s.id === id)?.name ?? `#${id}`;
  const elements = [...new Set(all.map((e) => e.element))].sort((a, b) => a - b);

  return (
    <>
      <h1 className="montd-page-title">Enemies</h1>
      {elements.length > 1 && (
      <FilterPanel open={open} onToggle={() => setOpen(!open)} activeCount={element ? 1 : 0} phoneOnly>
        <FilterRow label="Element">
          {elements.map((el) => (
            <FilterChip key={el} active={element === String(el)} onClick={() => set('element', element === String(el) ? null : String(el))}
              count={all.filter((e) => e.element === el).length}>
              <img className="montd-chip-icon" src={img.type(el)} alt="" />{names?.elementEn[el] ?? names?.element[el] ?? el}
            </FilterChip>
          ))}
        </FilterRow>
      </FilterPanel>
      )}
      <ListToolbar
        search={<SearchBox value={q} onChange={(v) => set('q', v || null)} placeholder="Search by name, tribe or ID" label="Search enemies" />}
        count={`${shown.length} enemies`}
      />
      <LoadState loading={loading} error={error} />
      {data && !shown.length && <EmptyState title="No enemies match" hint="Change the search or the element." />}
      {pages > 1 && pager}
      <div className="hub-table-wrap">
        <table className="hub-table hub-table--stack">
          <thead><tr><th scope="col">Enemy</th><th scope="col">HP</th><th scope="col">Attack</th><th scope="col">Defense</th><th scope="col">Magic def.</th><th scope="col">Range</th><th scope="col">Appears in</th></tr></thead>
          <tbody>
            {items.map((e) => (
              <tr key={e.id}>
                <td data-label="Enemy" className="montd-cell-name">
                  <span className="montd-inline-icon"><img src={img.char(e.icon, 0, true)} alt="" loading="lazy" />
                    <span><Link to={`/enemies/${e.id}`}>{e.name}</Link> <span className="hub-id">#{e.id}</span><span className="montd-muted"> {[names?.elementEn[e.element] ?? names?.element[e.element], e.tribe].filter(Boolean).join(' · ')}</span></span>
                  </span>
                </td>
                <td data-label="HP">{e.life.toLocaleString()}</td>
                <td data-label="Attack">{e.power.toLocaleString()}</td>
                <td data-label="Defense">{e.defense}</td>
                <td data-label="Magic def.">{e.mdef}</td>
                <td data-label="Range">{e.range}</td>
                <td data-label="Appears in" className="montd-cell-wide">
                  {(e.stages ?? []).slice(0, 3).map((sid, i) => (
                    <span key={sid}>{i > 0 && ', '}<Link to={`/stages/${sid}`}>{stageName(sid)}</Link></span>
                  ))}
                  {(e.stages?.length ?? 0) > 3 && <span className="montd-muted"> +{(e.stages?.length ?? 0) - 3}</span>}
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
