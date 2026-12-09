import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { Artist, Artwork } from '../types/exhibition';
import { ARTISTS, getCategoryById } from '../data/exhibitionData';
import { ArtworkMediaFrame } from './ArtworkMediaFrame';

interface ArtworkLightboxProps {
  artist: Artist;
  artwork: Artwork;
  onClose: () => void;
  onNavigateArtwork: (artwork: Artwork) => void;
}

export function ArtworkLightbox({
  artist,
  artwork,
  onClose,
  onNavigateArtwork,
}: ArtworkLightboxProps) {
  const index = artist.artworks.findIndex((a) => a.id === artwork.id);
  const prevArtwork = index > 0 ? artist.artworks[index - 1] : null;
  const nextArtwork =
    index < artist.artworks.length - 1 ? artist.artworks[index + 1] : null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && prevArtwork) {
        onNavigateArtwork(prevArtwork);
      } else if (e.key === 'ArrowRight' && nextArtwork) {
        onNavigateArtwork(nextArtwork);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNavigateArtwork, prevArtwork, nextArtwork]);

  const resolveArtistName = (artistId: string) =>
    ARTISTS.find((a) => a.id === artistId)?.name || artistId;

  const category = getCategoryById(artwork.categoryId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-50 bg-[#050507]/88 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1360px] max-h-[92vh] bg-[#151519] border border-[#34343D] grid grid-cols-1 lg:grid-cols-12 overflow-hidden shadow-[0_28px_90px_rgba(0,0,0,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Artwork Stage */}
        <div className="lg:col-span-8 bg-[#0C0C0E] flex items-center justify-center p-4 sm:p-8 overflow-y-auto max-h-[55vh] lg:max-h-[92vh]">
          <div className="w-full">
            <ArtworkMediaFrame
              artwork={artwork}
              onInspect={() => {}}
              inLightbox={true}
            />
          </div>
        </div>

        {/* Right: Archival Metadata & Connections Panel */}
        <div className="lg:col-span-4 flex flex-col justify-between bg-[#151519] border-t lg:border-t-0 lg:border-l border-[#26262E] max-h-[37vh] lg:max-h-[92vh] overflow-y-auto">
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#26262E]">
              <div className="font-mono text-xs text-[#98958E] tabular-nums">
                {artwork.accessionNumber} · {index + 1} / {artist.artworks.length}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭作品检视"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border border-[#32323A] text-[#F2EFE9] hover:border-[#F2EFE9] transition-colors cursor-pointer"
              >
                <span>关闭</span>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-mono" style={{ color: category.accentColor }}>
                {category.title} · {artwork.year}
              </div>
              <div className="text-xs text-[#98958E]">{artist.name}</div>
              <h2
                id="lightbox-title"
                className="font-display text-2xl font-semibold tracking-tight leading-tight text-[#F2EFE9]"
              >
                {artwork.title}
              </h2>
            </div>

            <dl className="space-y-3 pt-2 border-t border-[#26262E] text-xs">
              <div>
                <dt className="font-mono uppercase tracking-wider text-[#86837C] text-[10px]">
                  媒介与材质
                </dt>
                <dd className="text-[#F2EFE9] mt-0.5 leading-snug">{artwork.medium}</dd>
              </div>
              <div>
                <dt className="font-mono uppercase tracking-wider text-[#86837C] text-[10px]">
                  尺寸 / 时长
                </dt>
                <dd className="text-[#F2EFE9] font-mono mt-0.5">{artwork.dimensionsOrDuration}</dd>
              </div>
              <div>
                <dt className="font-mono uppercase tracking-wider text-[#86837C] text-[10px]">
                  来源与展陈记录
                </dt>
                <dd className="text-[#ABA79F] mt-0.5 leading-snug">{artwork.provenance}</dd>
              </div>
            </dl>

            <p className="text-sm leading-[1.75] text-[#D6D2CA] pt-2 border-t border-[#26262E]">
              {artwork.description}
            </p>

            {artwork.connectedArtworks.length > 0 && (
              <div className="pt-3 border-t border-[#26262E] space-y-2.5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#98958E]">
                  相关传递线索
                </div>
                <ul className="space-y-2.5">
                  {artwork.connectedArtworks.map((conn) => (
                    <li
                      key={`${conn.artistId}-${conn.artworkId}`}
                      className="p-3 bg-[#0E0E12] border border-[#26262E] space-y-1"
                    >
                      <Link
                        to={`/artist/${conn.artistId}/artwork/${conn.artworkId}`}
                        onClick={onClose}
                        className={`inline-flex items-center gap-1 text-xs font-medium hover:underline ${
                          conn.relation === 'preceding' ? 'text-[#84A3C4]' : 'text-[#7EA99C]'
                        }`}
                      >
                        <span>
                          {conn.relation === 'preceding' ? '← 源自' : '→ 传递至'}{' '}
                          {resolveArtistName(conn.artistId)}
                        </span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                      <p className="text-xs text-[#ABA79F] leading-snug">{conn.thesis}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-[#26262E] bg-[#0E0E12] flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={!prevArtwork}
              onClick={() => prevArtwork && onNavigateArtwork(prevArtwork)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#32323A] text-[#F2EFE9] disabled:opacity-35 disabled:cursor-not-allowed hover:border-[#F2EFE9] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>上一件</span>
            </button>

            <span className="hidden sm:inline font-mono text-[10px] text-[#86837C]">
              ← / → 切换 · ESC 关闭
            </span>

            <button
              type="button"
              disabled={!nextArtwork}
              onClick={() => nextArtwork && onNavigateArtwork(nextArtwork)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#32323A] text-[#F2EFE9] disabled:opacity-35 disabled:cursor-not-allowed hover:border-[#F2EFE9] transition-colors cursor-pointer"
            >
              <span>下一件</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
