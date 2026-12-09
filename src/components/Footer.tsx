import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Network } from 'lucide-react';
import { ARTISTS, EXHIBITION_EPILOGUE } from '../data/exhibitionData';
import { Artist } from '../types/exhibition';

interface FooterProps {
  currentArtist?: Artist;
}

export function Footer({ currentArtist }: FooterProps) {
  const activeArtist = currentArtist || ARTISTS[ARTISTS.length - 1];
  const currentIndex = ARTISTS.findIndex((a) => a.id === activeArtist.id);
  const nextArtist = ARTISTS[(currentIndex + 1) % ARTISTS.length];

  const relatedIds = new Set([
    ...activeArtist.influencedBy.map((i) => i.artistId),
    ...activeArtist.influences.map((i) => i.artistId),
  ]);
  const relatedArtists = ARTISTS.filter((a) => relatedIds.has(a.id));

  return (
    <footer className="bg-[#09090B] text-[#F2EFE9] border-t border-[#26262C]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#24242B]">
          {/* Col 1: Exhibition Ending & Curatorial Credits */}
          <div className="md:col-span-4 space-y-3">
            <div className="font-display text-sm font-bold tracking-tight text-[#F2EFE9]">
              {EXHIBITION_EPILOGUE.title}
            </div>
            <p className="text-xs leading-relaxed text-[#DCD8CF] font-medium max-w-[38ch]">
              {EXHIBITION_EPILOGUE.closingThesis}
            </p>
            <div className="pt-1 font-mono text-[11px] text-[#ABA79F]">
              {EXHIBITION_EPILOGUE.curatorialTeamTitle}：{EXHIBITION_EPILOGUE.curatorialTeam}
            </div>
            <p className="text-[11px] leading-relaxed text-[#86837C] max-w-[40ch]">
              {EXHIBITION_EPILOGUE.copyright}
            </p>
          </div>

          {/* Col 2: Related Artists */}
          <div className="md:col-span-4 space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#98958E]">
              神经网络关联艺术家
            </div>
            <ul className="space-y-2 text-xs">
              {(relatedArtists.length > 0 ? relatedArtists : ARTISTS.slice(0, 3)).map(
                (rel) => (
                  <li key={rel.id}>
                    <Link
                      to={`/artist/${rel.id}`}
                      className="inline-flex items-center gap-1.5 text-[#F2EFE9] hover:text-[#DC8E7E] transition-colors font-medium"
                    >
                      <span className="font-mono text-[11px] text-[#86837C]">
                        {String(rel.generation).padStart(2, '0')}
                      </span>
                      <span>{rel.name}</span>
                      <ArrowUpRight className="w-3 h-3 text-[#86837C]" aria-hidden="true" />
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Col 3: Return to Neural Map & Next Exploration */}
          <div className="md:col-span-4 space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#98958E]">
              继续探索展览
            </div>

            <div className="flex flex-col gap-2.5">
              <Link
                to="/network"
                className="inline-flex items-center justify-between px-4 py-2.5 text-xs font-medium border border-[#2E2E36] bg-[#151519] text-[#F2EFE9] hover:border-[#F2EFE9] transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Network className="w-3.5 h-3.5 text-[#98958E]" aria-hidden="true" />
                  <span>返回《真实与谎言》神经网络图</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>

              <Link
                to={`/artist/${nextArtist.id}`}
                className="inline-flex items-center justify-between px-4 py-2.5 text-xs font-medium bg-[#F2EFE9] text-[#0C0C0E] hover:bg-[#C86D5B] hover:text-[#0C0C0E] transition-colors"
              >
                <span>下一站探索：{nextArtist.name}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono text-[#86837C]">
          <div>《真实与谎言》TRUTH &amp; LIES · 策展团队：{EXHIBITION_EPILOGUE.curatorialTeam}</div>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/" className="hover:text-[#F2EFE9] transition-colors">
              展览序言
            </Link>
            <Link to="/network" className="hover:text-[#F2EFE9] transition-colors">
              神经网络图
            </Link>
            <Link to="/explore" className="hover:text-[#F2EFE9] transition-colors">
              作品总览
            </Link>
            <Link to="/artists" className="hover:text-[#F2EFE9] transition-colors">
              全部 {String(ARTISTS.length).padStart(2, '0')} 组艺术家
            </Link>
            <Link to="/epilogue" className="hover:text-[#F2EFE9] transition-colors">
              尾声与鸣谢
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
