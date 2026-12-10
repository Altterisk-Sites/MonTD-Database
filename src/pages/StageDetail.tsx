import { Link, useParams } from 'react-router-dom';
import {
  Breadcrumbs, EmptyState, InfoBox, LoadState, MetaChip, MetaChips, PageHeader, Panel, RewardGrid, routerLinks,
} from '@altterisk/game-hub';
import { STAGE_CATEGORY, img, useEnemies, useNames, useStages, useTalents, useWallets } from '../data';
import { rewardItems } from '../rewards';
import { AbilityList } from '../unitParts';
import { NOT_FOUND_META } from '../meta';
import { usePageMeta } from '../usePageMeta';

const renderLink = routerLinks(Link, 'to');
const fmt = (n: number) => n.toLocaleString();

export default function StageDetail() {
  const { id } = useParams();
  const { data, loading, error } = useStages();
  const { data: enemies } = useEnemies();
  const { data: wallets } = useWallets();
  const { data: talents } = useTalents();
  const { data: names } = useNames();
  const s = data?.find((x) => String(x.id) === id);
  usePageMeta(!data ? null : !s ? NOT_FOUND_META : {
    title: s.name,
    description: `${s.name}: Monster Musume TD stage — enemies, rewards and drop rates.`,
  });

  if (!data) return <LoadState loading={loading} error={error} />;
  if (!s) {
    return (
      <>
        <h1 className="montd-visually-hidden">Stage not found</h1>
        <EmptyState title="Stage not found" hint={`No stage with ID ${id}.`} action={<Link className="hub-btn" to="/stages">All stages</Link>} />
      </>
    );
  }
  const rev = s.rev / 100;
  const need = s.need ? data.find((x) => x.id === s.need) : undefined;
  const sections: [string, string, typeof s.first][] = [
    ['First clear', 'Given once, on the first clear.', s.first],
    ['Clear rewards', 'Each roll has its own chance.', s.clear],
    ['Drops', 'Dropped by enemies.', s.drop],
    ['High-level rewards', '', s.high],
  ];

  return (
    <>
      <Breadcrumbs items={[{ label: 'Stages', href: `/stages?cat=${s.cat}` }, { label: s.name }]} renderLink={renderLink} />
      <PageHeader
        title={s.name}
        id={<span className="hub-id">#{s.id}</span>}
        meta={(
          <MetaChips>
            <MetaChip label="Kind" value={STAGE_CATEGORY[s.cat] ?? s.cat} href={`/stages?cat=${s.cat}`} renderLink={renderLink} />
            <MetaChip label="Stamina" value={s.stamina} />
            <MetaChip label="Rec. level" value={s.lv} />
            {s.rev !== 100 && <MetaChip label="Enemy strength" value={`${s.rev}%`} />}
          </MetaChips>
        )}
      />
      <div className="montd-detail">
        <div className="montd-detail__main">
          {s.text && <Panel title="Briefing"><p className="montd-ttext">{s.text}</p></Panel>}
          {sections.filter(([, , list]) => list?.length).map(([title, note, list]) => (
            <Panel key={title} title={title} note={note || undefined}>
              <RewardGrid items={rewardItems(list, wallets)} renderLink={renderLink} />
            </Panel>
          ))}
          {!!s.enemies?.length && (
            <Panel title="Enemies" note={`How many of each appear. Stats are at this stage's strength (${s.rev}%).`}>
              <div className="hub-table-wrap">
                <table className="hub-table">
                  <thead>
                    <tr><th scope="col">Enemy</th><th scope="col">×</th><th scope="col">HP</th><th scope="col">Attack</th><th scope="col">Defense</th><th scope="col">Magic def.</th><th scope="col">Range</th><th scope="col">Cost on defeat</th></tr>
                  </thead>
                  <tbody>
                    {s.enemies.map(([eid, count, boss]) => {
                      const e = enemies?.[eid];
                      if (!e) return null;
                      return (
                        <tr key={eid}>
                          <td data-label="Enemy" className="montd-cell-name">
                            <span className="montd-inline-icon">
                              <img src={img.char(e.icon, 0, true)} alt="" loading="lazy" />
                              <span>{e.name}{boss ? <span className="hub-badge hub-badge--accent montd-ml">Boss</span> : null}
                                <span className="montd-muted"> {[names?.element[e.element], e.tribe].filter(Boolean).join(' · ')}</span></span>
                            </span>
                          </td>
                          <td data-label="×">{count}</td>
                          <td data-label="HP">{fmt(Math.trunc(e.life * rev))}</td>
                          <td data-label="Attack">{fmt(Math.trunc(e.power * rev))}</td>
                          <td data-label="Defense">{fmt(e.defense)}</td>
                          <td data-label="Magic def.">{fmt(e.mdef)}</td>
                          <td data-label="Range">{e.range}</td>
                          <td data-label="Cost on defeat">{e.cost || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}
          {talents && s.enemies?.some(([eid]) => enemies?.[eid]?.abilities.length) && (
            <Panel title="Enemy abilities">
              {s.enemies.map(([eid]) => {
                const e = enemies?.[eid];
                if (!e?.abilities.length) return null;
                return (
                  <div key={eid} className="montd-enemy-ab">
                    <strong className="montd-inline-icon"><img src={img.char(e.icon, 0, true)} alt="" loading="lazy" />{e.name}</strong>
                    <AbilityList talents={talents} items={e.abilities.map((a) => ({ id: a }))} />
                  </div>
                );
              })}
            </Panel>
          )}
        </div>
        <InfoBox
          className="montd-detail__side"
          rows={[
            { label: 'Stamina', value: s.stamina },
            { label: 'Starting cost', value: s.cost },
            { label: 'Unit limit', value: s.count },
            { label: 'Life', value: s.life },
            { label: 'Recommended level', value: s.lv },
            { label: 'Player EXP', value: fmt(s.exp) },
            { label: 'Unit EXP', value: fmt(s.uexp) },
            { label: 'Gold', value: fmt(s.gold) },
            ...(need ? [{ label: 'Unlocked by', value: <Link to={`/stages/${need.id}`}>{need.name}</Link> }] : []),
            ...(s.open ? [{ label: 'Opens', value: s.open }] : []),
            ...(s.close ? [{ label: 'Closes', value: s.close }] : []),
          ]}
        />
      </div>
    </>
  );
}
