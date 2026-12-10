import { Link } from 'react-router-dom';
import { LoadState, Panel } from '@altterisk/game-hub';
import { img, useArt, useEvents, useStages } from '../data';

/** Events, newest first: banner, period, stages and exchange shop. */
export default function Events() {
  const { data, loading, error } = useEvents();
  const { data: art } = useArt();
  const { data: stages } = useStages();
  const files = new Map((art?.events ?? []).map((e) => [e.id, e.files]));
  const list = [...(data ?? [])].reverse();
  return (
    <>
      <h1 className="montd-page-title">Events</h1>
      <LoadState loading={loading} error={error} />
      <div className="montd-events">
        {list.map((e) => {
          const banner = e.banner ? files.get(e.banner)?.find((f) => f.startsWith('banner_event')) ?? files.get(e.banner)?.[0] : undefined;
          return (
            <Panel key={e.id} title={e.name} note={e.close ? `Until ${e.close}` : undefined}>
              {banner && e.banner && <img className="montd-events__banner" src={img.event(e.banner, banner)} alt="" loading="lazy" />}
              {!!e.stages?.length && (
                <ul className="montd-events__stages">
                  {e.stages.slice(0, 12).map((sid) => {
                    const s = stages?.find((x) => x.id === sid);
                    return <li key={sid}><Link to={`/stages/${sid}`}>{s?.name ?? `#${sid}`}</Link></li>;
                  })}
                  {e.stages.length > 12 && <li className="montd-muted">+{e.stages.length - 12} more</li>}
                </ul>
              )}
              {e.shop && <Link className="hub-btn" to={`/exchange?shop=${e.shop}`}>Exchange shop</Link>}
            </Panel>
          );
        })}
      </div>
    </>
  );
}
