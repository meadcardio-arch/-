import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Artist, Artwork, ArtworkMediaType } from '../types/exhibition';
import { ARTISTS, getCategoryById } from '../data/exhibitionData';
import { ArtworkMediaFrame } from './ArtworkMediaFrame';

interface ArtworkGalleryProps {
  artist: Artist;
  focusedArtworkId?: string;
  onSelectArtwork: (artwork: Artwork) => void;
}

const FILTER_LABELS: { key: 'all' | ArtworkMediaType; label: string }[] = [
  { key: 'all', label: '全部作品' },
  { key: 'video', label: '视频影像' },
  { key: 'image', label: '摄影与图版' },
  { key: 'mixed', label: '混合媒介' },
  { key: 'text', label: '文献文本' },
  { key: 'audio', label: '声音档案' },
];

export function ArtworkGallery({
  artist,
  focusedArtworkId,
  onSelectArtwork,
}: ArtworkGalleryProps) {
  const [filter, setFilter] = useState<'all' | ArtworkMediaType>('all');

  const availableTypes = useMemo(() => {
    const types = new Set(artist.artworks.map((w) => w.mediaType));
    return FILTER_LABELS.filter((f) => f.key === 'all' || types.has(f.key));
  }, [artist.artworks]);

  const orderedWorks = useMemo(() => {
    const base =
      filter === 'all'
        ? artist.artworks
        : artist.artworks.filter((w) => w.mediaType === filter);

    if (!focusedArtworkId) return base;
    const focused = base.find((w) => w.id === focusedArtworkId);
    if (!focused) return base;
    return [focused, ...base.filter((w) => w.id !== focusedArtworkId)];
  }, [artist.artworks, filter, focusedArtworkId]);

  const leadWork = orderedWorks[0];
  const secondaryWorks = orderedWorks.slice(1);

  const resolveArtistName = (artistId: string) =>
    ARTISTS.find((a) => a.id === artistId)?.name || artistId;

  const getGridSpanClass = (work: Artwork, index: number) => {
    if (work.layoutWeight === 'wide') return 'lg:col-span-7';
    if (work.layoutWeight === 'tall') return 'lg:col-span-5';
    return index % 2 === 0 ? 'lg:col-span-6' : 'lg:col-span-5 lg:col-start-8';
  };

  return (
    <section aria-labelledby="gallery-heading" className="py-12 lg:py-16 border-b border-[#26262C] bg-[#0C0C0E]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
        {/* Section Header + Medium Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#222228]">
          <div className="space-y-1">
            <h2
              id="gallery-heading"
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F2EFE9]"
            >
              作品介绍与档案陈列
            </h2>
            <p className="text-xs font-mono text-[#98958E] tabular-nums">
              共展示 {orderedWorks.length} 件作品 · 保留原始画幅比例
            </p>
          </div>

          {availableTypes.length > 2 && (
            <div
              role="tablist"
              aria-label="按媒介筛选作品"
              className="flex flex-wrap items-center gap-1 border border-[#2A2A32] bg-[#151519] p-1"
            >
              {availableTypes.map((tab) => {
                const active = filter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.key)}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#F2EFE9] text-[#0C0C0E]'
                        : 'text-[#9E9B94] hover:text-[#F2EFE9] hover:bg-[#1E1E24]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Lead Artwork */}
        {leadWork && (
          <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pb-12 border-b border-[#222228]">
            <div className="lg:col-span-8">
              <ArtworkMediaFrame artwork={leadWork} onInspect={onSelectArtwork} />
            </div>

            <div className="lg:col-span-4 space-y-5 lg:pt-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#98958E] tabular-nums">
                <span style={{ color: getCategoryById(leadWork.categoryId).accentColor }}>
                  {getCategoryById(leadWork.categoryId).title}
                </span>
                <span aria-hidden="true" className="text-[#45454E]">·</span>
                <span>{leadWork.accessionNumber}</span>
                <span aria-hidden="true" className="text-[#45454E]">·</span>
                <span>{leadWork.year}</span>
              </div>

              <h3 className="font-display text-2xl sm:text-[28px] leading-[1.2] font-semibold tracking-tight text-[#F2EFE9]">
                <button
                  type="button"
                  onClick={() => onSelectArtwork(leadWork)}
                  className="text-left hover:text-[#DC8E7E] transition-colors cursor-pointer"
                >
                  {leadWork.title}
                </button>
              </h3>

              <div className="text-xs font-medium text-[#ABA79F] space-y-1">
                <div>{leadWork.medium}</div>
                <div className="font-mono text-[11px] text-[#86837C]">
                  {leadWork.dimensionsOrDuration}
                </div>
              </div>

              <p className="text-[15px] leading-[1.78] text-[#D6D2CA]">
                {leadWork.description}
              </p>

              <div className="text-xs text-[#98958E] pt-2 border-t border-[#222228]">
                来源与展陈：{leadWork.provenance}
              </div>

              {leadWork.connectedArtworks.length > 0 && (
                <div className="pt-3 border-t border-[#222228] space-y-2">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#98958E]">
                    神经网络关联节点
                  </div>
                  <ul className="space-y-2">
                    {leadWork.connectedArtworks.map((conn) => (
                      <li key={`${conn.artistId}-${conn.artworkId}`} className="text-xs">
                        <Link
                          to={`/artist/${conn.artistId}/artwork/${conn.artworkId}`}
                          className={`inline-flex items-center gap-1 font-medium hover:underline underline-offset-2 ${
                            conn.relation === 'preceding' ? 'text-[#84A3C4]' : 'text-[#7EA99C]'
                          }`}
                        >
                          <span>
                            {conn.relation === 'preceding' ? '← 源自' : '→ 传递至'}{' '}
                            {resolveArtistName(conn.artistId)}
                          </span>
                          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                        </Link>
                        <p className="text-[#ABA79F] mt-0.5 leading-snug">{conn.thesis}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onSelectArtwork(leadWork)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#F2EFE9] text-[#F2EFE9] hover:bg-[#F2EFE9] hover:text-[#0C0C0E] transition-colors cursor-pointer"
                >
                  <span>全屏细节检视</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                <Link
                  to="/network"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#2E2E36] bg-[#151519] text-[#DCD8CF] hover:border-[#F2EFE9] hover:text-[#F2EFE9] transition-colors"
                >
                  <span>返回神经网络图</span>
                </Link>
              </div>
            </div>
          </article>
        )}

        {/* Asymmetric Secondary Composition */}
        {secondaryWorks.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-14 lg:gap-x-10 items-start">
            {secondaryWorks.map((work, index) => (
              <article
                key={work.id}
                className={`${getGridSpanClass(work, index)} ${
                  index % 2 === 1 ? 'lg:mt-10' : ''
                } space-y-4`}
              >
                <ArtworkMediaFrame artwork={work} onInspect={onSelectArtwork} />

                <div className="pt-1 space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#222228] pb-2">
                    <h3 className="font-display text-lg sm:text-xl font-medium tracking-tight text-[#F2EFE9]">
                      <button
                        type="button"
                        onClick={() => onSelectArtwork(work)}
                        className="text-left hover:text-[#DC8E7E] transition-colors cursor-pointer"
                      >
                        {work.title}
                      </button>
                    </h3>
                    <span className="font-mono text-xs text-[#98958E] tabular-nums shrink-0">
                      {work.year} · {work.accessionNumber}
                    </span>
                  </div>

                  <div className="text-xs text-[#98958E]">
                    {work.medium} <span className="text-[#45454E]">·</span>{' '}
                    <span className="font-mono text-[11px]">{work.dimensionsOrDuration}</span>
                  </div>

                  <p className="text-sm leading-[1.7] text-[#D6D2CA] max-w-[62ch]">
                    {work.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectArtwork(work)}
                      className="text-xs font-medium text-[#F2EFE9] underline underline-offset-4 decoration-[#3A3A44] hover:decoration-[#DC8E7E] hover:text-[#DC8E7E] transition-colors cursor-pointer"
                    >
                      展开细节与档案信息 ↗
                    </button>

                    {work.connectedArtworks[0] && (
                      <Link
                        to={`/artist/${work.connectedArtworks[0].artistId}/artwork/${work.connectedArtworks[0].artworkId}`}
                        className={`text-xs font-medium hover:underline underline-offset-2 ${
                          work.connectedArtworks[0].relation === 'preceding'
                            ? 'text-[#84A3C4]'
                            : 'text-[#7EA99C]'
                        }`}
                      >
                        {work.connectedArtworks[0].relation === 'preceding'
                          ? '← 前序呼应作品'
                          : '后续关联作品 →'}
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
