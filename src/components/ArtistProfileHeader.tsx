import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpLeft, Network } from 'lucide-react';
import { Artist } from '../types/exhibition';
import { ARTISTS, getCategoryById } from '../data/exhibitionData';

interface ArtistProfileHeaderProps {
  artist: Artist;
}

export function ArtistProfileHeader({ artist }: ArtistProfileHeaderProps) {
  const resolveArtist = (id: string) => ARTISTS.find((a) => a.id === id);
  const category = getCategoryById(artist.categoryId);

  return (
    <section
      aria-labelledby="artist-name-heading"
      className="border-b border-[#26262C] bg-[#0C0C0E]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 pb-10 lg:pt-12 lg:pb-14">
        {/* Top Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#222228] text-xs font-mono text-[#98958E]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
            <span style={{ color: category.accentColor }} className="font-medium">
              {category.code} · {category.title}
            </span>
            <span aria-hidden="true" className="text-[#45454E]">·</span>
            <span className="text-[#DC8E7E] font-medium">
              第 {String(artist.generation).padStart(2, '0')} / {String(ARTISTS.length).padStart(2, '0')} 代
            </span>
            <span aria-hidden="true" className="text-[#45454E]">·</span>
            <span>{artist.accessionCode}</span>
            <span aria-hidden="true" className="text-[#45454E]">·</span>
            <span>{artist.location}</span>
            <span aria-hidden="true" className="text-[#45454E]">·</span>
            <span>{artist.years}</span>
          </div>

          <Link
            to="/network"
            className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#F2EFE9] hover:text-[#DC8E7E] transition-colors underline underline-offset-4 decoration-[#3A3A44] hover:decoration-[#DC8E7E]"
          >
            <Network className="w-3.5 h-3.5" aria-hidden="true" />
            <span>返回神经网络图</span>
          </Link>
        </div>

        {/* Asymmetric Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left 7 Columns: Prominent Artist Identity & Disciplines */}
          <div className="lg:col-span-7 space-y-5">
            <h1
              id="artist-name-heading"
              className="font-display font-semibold tracking-[-0.02em] leading-[1.08] text-[#F2EFE9] [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.15rem, 4vw, 3.85rem)' }}
            >
              {artist.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#9E9B94]">
              {artist.disciplines.map((discipline, idx) => (
                <span key={discipline} className="inline-flex items-center gap-2.5">
                  <span>{discipline}</span>
                  {idx < artist.disciplines.length - 1 && (
                    <span aria-hidden="true" className="text-[#45454E]">
                      /
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Right 5 Columns: Secondary Biography & Transmission Links */}
          <div className="lg:col-span-5 space-y-4 lg:pt-1">
            <p className="text-[15px] leading-[1.75] text-[#DCD8CF] max-w-[65ch]">
              {artist.shortBio}
            </p>
            <p className="text-sm leading-[1.7] text-[#ABA79F] max-w-[65ch]">
              {artist.curatorialStatement}
            </p>

            {/* Directional Transmission Connections */}
            {(artist.influencedBy.length > 0 || artist.influences.length > 0) && (
              <div className="pt-4 border-t border-[#222228] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {artist.influencedBy.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-mono text-[11px] text-[#84A3C4]">
                      前序谱系（受影响自）
                    </div>
                    <ul className="space-y-1">
                      {artist.influencedBy.map((link) => {
                        const target = resolveArtist(link.artistId);
                        if (!target) return null;
                        return (
                          <li key={link.artistId}>
                            <Link
                              to={`/artist/${target.id}`}
                              className="inline-flex items-center gap-1 text-[#F2EFE9] hover:text-[#84A3C4] transition-colors font-medium group"
                            >
                              <ArrowUpLeft className="w-3 h-3 text-[#84A3C4] shrink-0" aria-hidden="true" />
                              <span className="underline decoration-[#383842] group-hover:decoration-[#84A3C4] underline-offset-2">
                                {target.name}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {artist.influences.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-mono text-[11px] text-[#7EA99C]">
                      后续传递（影响及）
                    </div>
                    <ul className="space-y-1">
                      {artist.influences.map((link) => {
                        const target = resolveArtist(link.artistId);
                        if (!target) return null;
                        return (
                          <li key={link.artistId}>
                            <Link
                              to={`/artist/${target.id}`}
                              className="inline-flex items-center gap-1 text-[#F2EFE9] hover:text-[#7EA99C] transition-colors font-medium group"
                            >
                              <ArrowDownRight className="w-3 h-3 text-[#7EA99C] shrink-0" aria-hidden="true" />
                              <span className="underline decoration-[#383842] group-hover:decoration-[#7EA99C] underline-offset-2">
                                {target.name}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
