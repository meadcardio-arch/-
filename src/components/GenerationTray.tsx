import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ARTISTS } from '../data/exhibitionData';
import { Artist } from '../types/exhibition';

interface GenerationTrayProps {
  currentArtist: Artist;
  lightboxOpen?: boolean;
}

export function GenerationTray({ currentArtist, lightboxOpen = false }: GenerationTrayProps) {
  const navigate = useNavigate();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const currentIndex = ARTISTS.findIndex((a) => a.id === currentArtist.id);
  const prevArtist = currentIndex > 0 ? ARTISTS[currentIndex - 1] : null;
  const nextArtist = currentIndex < ARTISTS.length - 1 ? ARTISTS[currentIndex + 1] : null;

  useEffect(() => {
    if (lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === '[' && prevArtist) {
        navigate(`/artist/${prevArtist.id}`);
      } else if (e.key === ']' && nextArtist) {
        navigate(`/artist/${nextArtist.id}`);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, prevArtist, nextArtist, navigate]);

  return (
    <section
      aria-label="代际传递导航托盘"
      className="border-b border-[#26262C] bg-[#09090B]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#98958E]">
              编年传递序列 · 第 01 至 {String(ARTISTS.length).padStart(2, '0')} 代
            </div>
            <h2 className="font-display text-lg font-semibold text-[#F2EFE9]">
              跨代际浏览关联作品
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline font-mono text-[11px] text-[#7C7972] mr-2">
              键盘 [ 或 ] 快速切换
            </span>

            <button
              type="button"
              disabled={!prevArtist}
              onClick={() => prevArtist && navigate(`/artist/${prevArtist.id}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#2E2E36] bg-[#151519] text-[#F2EFE9] disabled:opacity-35 disabled:cursor-not-allowed hover:border-[#F2EFE9] hover:bg-[#1E1E24] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>上一代</span>
            </button>

            <button
              type="button"
              disabled={!nextArtist}
              onClick={() => nextArtist && navigate(`/artist/${nextArtist.id}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#2E2E36] bg-[#151519] text-[#F2EFE9] disabled:opacity-35 disabled:cursor-not-allowed hover:border-[#F2EFE9] hover:bg-[#1E1E24] transition-colors cursor-pointer"
            >
              <span>下一代</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-3 overflow-x-auto pb-2 no-scrollbar"
        >
          {ARTISTS.map((artist, idx) => {
            const isCurrent = artist.id === currentArtist.id;
            const isPrev = idx < currentIndex;
            const roleBorder = isCurrent
              ? 'border-[#C86D5B] bg-[#211515]'
              : isPrev
              ? 'border-[#2A2A32] hover:border-[#84A3C4] bg-[#151519] hover:bg-[#1B1B20]'
              : 'border-[#2A2A32] hover:border-[#7EA99C] bg-[#151519] hover:bg-[#1B1B20]';

            return (
              <Link
                key={artist.id}
                to={`/artist/${artist.id}`}
                aria-current={isCurrent ? 'page' : undefined}
                className={`group shrink-0 w-[220px] sm:w-[240px] border p-2.5 flex items-center gap-3 transition-colors duration-150 ${roleBorder}`}
              >
                <div className="w-14 h-14 shrink-0 overflow-hidden border border-[#26262E] bg-[#0C0C0E]">
                  <img
                    src={artist.portraitThumbnail}
                    alt={artist.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div
                    className={`font-mono text-[10px] tabular-nums ${
                      isCurrent
                        ? 'text-[#DC8E7E] font-medium'
                        : isPrev
                        ? 'text-[#84A3C4]'
                        : 'text-[#7EA99C]'
                    }`}
                  >
                    第 {String(artist.generation).padStart(2, '0')} 代 · {artist.years}
                  </div>
                  <div className="font-display text-xs font-semibold text-[#F2EFE9] truncate">
                    {artist.name}
                  </div>
                  <div className="text-[11px] text-[#98958E] truncate">
                    {artist.artworks[0]?.title}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
