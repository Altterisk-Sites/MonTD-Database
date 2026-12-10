import { Link, useSearchParams } from 'react-router-dom';
import { LoadState, SearchBox, ListToolbar, UnitGrid, UnitTile, UrlTabs, EmptyState, routerLinks } from '@altterisk/game-hub';

const renderLink = routerLinks(Link, 'to');
import { img, useItems, useNames, type Items, type Names } from '../data';

const TABS: [key: keyof Items, label: string, src: (id: number) => string][] = [
  ['equipment', 'Equipment', img.eq],
  ['unique', 'Unique weapons', img.uw],
  ['jobs', 'Class icons', img.job],
  ['weaponTypes', 'Weapon types', img.weaponType],
  ['types', 'Elements', img.type],
];

/** The game's name for an icon, when the master data has one. */
function nameOf(names: Names | undefined, tab: keyof Items, id: number): string | undefined {
  if (!names) return undefined;
  switch (tab) {
    case 'equipment': return names.equipment[id]?.name;
    case 'unique': return names.unique[id];
    case 'jobs': return names.class[id]?.name;
    case 'weaponTypes': return Object.values(names.weapon).find((w) => w.icon === id)?.name;
    case 'types': return names.element[id];
  }
}

export default function Equipment() {
  const { data, loading, error } = useItems();
  const { data: names } = useNames();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find(([k]) => k === params.get('tab'))?.[0] ?? 'equipment') as keyof Items;
  const q = params.get('q') ?? '';
  const set = (key: string, v: string | null) => {
    const n = new URLSearchParams(params);
    if (v) n.set(key, v); else n.delete(key);
    setParams(n, { replace: true });
  };
  const [, label, src] = TABS.find(([k]) => k === tab)!;
  const words = q.trim().toLowerCase();
  const ids = (data?.[tab] ?? []).filter((id) => !words || `${id} ${nameOf(names, tab, id) ?? ''}`.toLowerCase().includes(words));

  return (
    <>
      <h1 className="montd-page-title">Equipment</h1>
      <UrlTabs label="Item kind" idBase="montd-items" active={tab} onChange={(v) => set('tab', v === 'equipment' ? null : v)}
        tabs={TABS.map(([k, l]) => ({ id: k, label: l, count: data?.[k].length }))} />
      <ListToolbar
        search={<SearchBox value={q} onChange={(v) => set('q', v || null)} placeholder="Search by name or ID" label={`Search ${label.toLowerCase()}`} />}
        count={`${ids.length} ${label.toLowerCase()}`}
      />
      <LoadState loading={loading} error={error} />
      {data && !ids.length && <EmptyState title="Nothing matches" hint="Change the search." />}
      <UnitGrid density="icon">
        {ids.map((id) => (
          <UnitTile key={id} density="icon" href={tab === 'equipment' ? `/get/equip/${id}` : undefined} renderLink={renderLink} art={<img className="montd-icon-art" src={src(id)} alt="" loading="lazy" />} title={nameOf(names, tab, id) ?? `No. ${id}`}
            hint={tab === 'equipment' ? names?.equipment[id]?.text : undefined} />
        ))}
      </UnitGrid>
    </>
  );
}
