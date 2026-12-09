import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ARTISTS, DEFAULT_ARTIST_ID, getCategoryById } from '../data/exhibitionData';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

export function ArtistsIndexPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0C0C0E] text-[#F2EFE9]">
      <Header currentArtistId={DEFAULT_ARTIST_ID} />

      <motion.main
        initial={{ opacity: 0.45 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-12 space-y-12"
      >
        <div className="border-b border-[#26262C] pb-8 space-y-3">
          <div className="font-mono text-xs text-[#DC8E7E]">
            参展艺术家与研究小组 · 第 01 至 {String(ARTISTS.length).padStart(2, '0')} 代
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#F2EFE9]">
            传递脉络中的艺术家
          </h1>
          <p className="text-[15px] leading-relaxed text-[#ABA79F] max-w-[65ch]">
            {ARTISTS.length} 组艺术家按概念传递的时间顺序排列——从 1977 年的机构档案重构与自然历史博物馆伪造标本，到 2024 年起对 AI 超写实图像传播与深度伪造的社会取证剖析。
          </p>
        </div>

        <div className="divide-y divide-[#222228] border-b border-[#222228]">
          {ARTISTS.map((artist) => {
            const category = getCategoryById(artist.categoryId);
            return (
              <article
                key={artist.id}
                className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
              >
                <div className="lg:col-span-2 font-mono text-xs text-[#98958E] space-y-1 tabular-nums">
                  <div className="text-[#DC8E7E] font-medium">
                    第 {String(artist.generation).padStart(2, '0')} 代
                  </div>
                  <div style={{ color: category.accentColor }}>
                    {category.code} {category.title}
                  </div>
                  <div>{artist.years}</div>
                  <div className="text-[#86837C]">{artist.location}</div>
                </div>

                <div className="lg:col-span-3">
                  <Link
                    to={`/artist/${artist.id}`}
                    className="block border border-[#2A2A32] bg-[#151519] overflow-hidden group hover:border-[#4A4A56] transition-colors"
                  >
                    <img
                      src={artist.portraitThumbnail}
                      alt={artist.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </Link>
                </div>

                <div className="lg:col-span-5 space-y-2.5">
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F2EFE9]">
                    <Link
                      to={`/artist/${artist.id}`}
                      className="hover:text-[#DC8E7E] transition-colors"
                    >
                      {artist.name}
                    </Link>
                  </h2>
                  <div className="text-xs text-[#86837C]">
                    {artist.disciplines.join(' · ')}
                  </div>
                  <p className="text-sm leading-relaxed text-[#D6D2CA]">
                    {artist.shortBio}
                  </p>
                </div>

                <div className="lg:col-span-2 flex lg:justify-end">
                  <Link
                    to={`/artist/${artist.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#2E2E36] bg-[#151519] text-[#F2EFE9] hover:bg-[#F2EFE9] hover:text-[#0C0C0E] hover:border-[#F2EFE9] transition-colors whitespace-nowrap"
                  >
                    <span>进入艺术家页面</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </motion.main>

      <Footer />
    </div>
  );
}
