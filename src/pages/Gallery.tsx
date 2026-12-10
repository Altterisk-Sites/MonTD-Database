import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Lightbox, LoadState, Pager, UrlTabs, type LightboxItem } from '@altterisk/game-hub';
import { paginate } from '@altterisk/game-hub/filters';
import { img, useArt } from '../data';

const PAGE_SIZE = 48;

interface Pic { key: string; src: string; label: string; wide?: boolean }

const TABS = [
  ['gallery', 'Gallery'],
  ['announce', 'Announcements'],
  ['events', 'Event banners'],
] as const;
type Tab = (typeof TABS)[number][0];

export default function Gallery() {
  const { data, loading, error } = useArt();
  const [params, setParams] = useSearchParams();
  const tab: Tab = (TABS.find(([k]) => k === params.get('tab'))?.[0] ?? 'gallery');
  const page = Math.max(1, Number(params.get('page')) || 1); // 1-based, as paginate and Pager count
  const [open, setOpen] = useState<number | null>(null);
  const set = (key: string, v: string | null) => {
    const n = new URLSearchParams(params);
    if (v) n.set(key, v); else n.delete(key);
    if (key !== 'page') n.delete('page');
    setParams(n, { replace: true });
  };

  const pics: Pic[] = useMemo(() => {
    if (!data) return [];
    if (tab === 'gallery') return [...data.gallery].reverse().map((g) => ({ key: `g${g.id}`, src: img.gallery(g.id), label: `Gallery ${g.id}`, wide: g.w > g.h * 1.4 }));
    if (tab === 'announce') return [...data.announce].reverse().map((a) => ({ key: `a${a.id}`, src: img.announce(a.id), label: `Announcement ${a.id}`, wide: true }));
    return [...data.events].reverse().flatMap((e) => e.files.map((f) => ({ key: `e${e.id}${f}`, src: img.event(e.id, f), label: `Event ${e.id} · ${f}`, wide: true })));
  }, [data, tab]);

  const pages = Math.max(1, Math.ceil(pics.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const shown = paginate(pics, cur, PAGE_SIZE);
  const lightbox: LightboxItem[] = shown.map((p) => ({ srcs: [p.src], label: p.label, alt: p.label }));
  const pager = <Pager page={cur} pages={pages} onPage={(p) => set('page', p > 1 ? String(p) : null)} />;

  return (
    <>
      <h1 className="montd-page-title">Gallery</h1>
      <UrlTabs label="Art kind" idBase="montd-art" active={tab} onChange={(v) => set('tab', v === 'gallery' ? null : v)}
        tabs={TABS.map(([k, l]) => ({ id: k, label: l, count: data ? (k === 'events' ? data.events.length : data[k].length) : undefined }))} />
      <LoadState loading={loading} error={error} />
      {pages > 1 && pager}
      <div className="montd-gallery">
        {shown.map((p, i) => (
          <button key={p.key} type="button" className={`montd-gallery__item${p.wide ? ' montd-gallery__item--wide' : ''}`} onClick={() => setOpen(i)} aria-label={`Open ${p.label}`}>
            <img src={p.src} alt="" loading="lazy" />
            <span className="montd-gallery__label">{p.label}</span>
          </button>
        ))}
      </div>
      {pages > 1 && pager}
      <Lightbox items={lightbox} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </>
  );
}
