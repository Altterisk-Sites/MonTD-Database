// A stage's map drawn over its ground image: enemy routes, deploy points and the core.
import { img, type StageMap } from './data';

const ROUTE_COLOURS = 8;

/** Bounds of everything drawn: routes often start off the ground image. */
function bounds(map: StageMap): [number, number, number, number] {
  let [x0, y0, x1, y1] = [0, 0, map.w, map.h];
  const add = ([x, y]: [number, number]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
  Object.values(map.routes).forEach((r) => r.forEach(add));
  map.points.forEach((p) => add([p[2], p[3]]));
  map.core.forEach(add);
  const pad = map.w * 0.03;
  return [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2];
}

export function routeColour(route: number) {
  return `var(--montd-route-${(route - 1) % ROUTE_COLOURS})`;
}

export function StageMapView({ map, route, onRoute, elementName }: {
  map: StageMap;
  /** highlighted route, 0 for none */
  route: number;
  onRoute: (route: number) => void;
  elementName: (id: number) => string;
}) {
  const [vx, vy, vw, vh] = bounds(map);
  const u = map.w / 1920; // drawing unit: sizes follow the map's scale
  const ids = Object.keys(map.routes).map(Number).sort((a, b) => a - b);
  return (
    <figure className="montd-map">
      <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} role="img" aria-label="Stage map: enemy routes, deploy points and the core">
        <defs>
          <marker id="montd-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
          </marker>
        </defs>
        <rect x={vx} y={vy} width={vw} height={vh} className="montd-map__void" />
        {map.ground !== undefined
          ? <image href={img.ground(map.ground)} x={0} y={0} width={map.w} height={map.h} preserveAspectRatio="none" />
          : <rect x={0} y={0} width={map.w} height={map.h} className="montd-map__noground" />}
        {ids.map((id) => {
          const pts = map.routes[id];
          const dim = route !== 0 && route !== id;
          return (
            <g key={id} className={`montd-map__route${dim ? ' is-dim' : ''}${route === id ? ' is-on' : ''}`} style={{ color: routeColour(id) }}
              onClick={() => onRoute(route === id ? 0 : id)}>
              <polyline points={pts.map((p) => p.join(',')).join(' ')} strokeWidth={(route === id ? 14 : 8) * u} markerEnd="url(#montd-arrow)" />
              {pts.length > 0 && (
                <g transform={`translate(${pts[0][0]},${pts[0][1]})`}>
                  <circle r={26 * u} />
                  <text fontSize={28 * u} dy="0.35em">{id}</text>
                </g>
              )}
            </g>
          );
        })}
        {map.points.map(([id, type, x, y, attrs, flags]) => {
          const el = attrs[0];
          const r = 30 * u;
          const title = [`Deploy point ${id}`, type === 2 ? 'ranged' : 'path', ...attrs.map((a) => `${elementName(a)} tile`),
            flags & 1 ? 'sealed' : '', flags & 2 ? 'hidden' : '', flags & 4 ? 'treasure' : ''].filter(Boolean).join(' · ');
          return (
            <g key={id} transform={`translate(${x},${y})`} className={`montd-map__point montd-map__point--${type === 2 ? 'ranged' : 'path'}${flags & 2 ? ' is-hidden' : ''}`}
              style={el ? { color: `var(--montd-el-${el})` } : undefined}>
              <title>{title}</title>
              {type === 2 ? <circle r={r} strokeWidth={5 * u} /> : <rect x={-r} y={-r} width={r * 2} height={r * 2} rx={6 * u} strokeWidth={5 * u} />}
              {flags & 1 ? <path d={`M${-r * 0.6},${-r * 0.6} L${r * 0.6},${r * 0.6} M${r * 0.6},${-r * 0.6} L${-r * 0.6},${r * 0.6}`} className="montd-map__seal" strokeWidth={6 * u} /> : null}
              {flags & 4 ? <text className="montd-map__treasure" fontSize={30 * u} dy="0.35em">★</text> : null}
            </g>
          );
        })}
        {map.core.map(([x, y], i) => (
          <g key={i} transform={`translate(${x},${y})`} className="montd-map__core">
            <title>Core: protect it from enemies that reach it</title>
            <path d={`M0,${-40 * u} L${40 * u},0 L0,${40 * u} L${-40 * u},0 z`} strokeWidth={5 * u} />
          </g>
        ))}
      </svg>
      <figcaption className="montd-map__legend">
        <span><span className="montd-map__key montd-map__key--path" aria-hidden="true" /> Path deploy point</span>
        <span><span className="montd-map__key montd-map__key--ranged" aria-hidden="true" /> Ranged deploy point</span>
        <span><span className="montd-map__key montd-map__key--core" aria-hidden="true" /> Core</span>
        <span>✕ sealed · ★ treasure · coloured = element tile</span>
        <span>Numbered lines: enemy routes (tap to highlight)</span>
      </figcaption>
    </figure>
  );
}
