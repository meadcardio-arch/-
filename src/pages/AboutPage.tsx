import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  DEFAULT_ARTIST_ID,
  EXHIBITION_CATEGORIES,
  EXHIBITION_EPILOGUE,
  EXHIBITION_PREFACE,
} from '../data/exhibitionData';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

export function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0C0C0E] text-[#F2EFE9]">
      <Header currentArtistId={DEFAULT_ARTIST_ID} />

      <motion.main
        initial={{ opacity: 0.45 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-12 lg:py-16 space-y-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-[#26262C] pb-14">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3 border-b border-[#26262C] pb-8">
              <div className="font-mono text-xs text-[#DC8E7E]">
                策展陈述 · 展览信息架构说明
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#F2EFE9] [text-wrap:balance]">
                真实与谎言：从档案虚构到神经网络传递
              </h1>
            </div>

            <div className="space-y-5 text-base leading-[1.85] text-[#D6D2CA] max-w-[65ch]">
              {EXHIBITION_PREFACE.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <blockquote className="pt-4 border-t border-[#282830] text-sm font-serif-sc italic text-[#C8C3BA]">
                {EXHIBITION_PREFACE.quote}
              </blockquote>
            </div>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link
                to="/network"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#F2EFE9] text-[#0C0C0E] hover:bg-[#C86D5B] hover:text-[#0C0C0E] transition-colors"
              >
                <span>进入神经网络图</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium border border-[#2E2E36] bg-[#151519] text-[#F2EFE9] hover:border-[#F2EFE9] hover:bg-[#1E1E24] transition-colors"
              >
                <span>浏览全部作品</span>
              </Link>
            </div>
          </div>

          <aside className="lg:col-span-5 lg:pl-8 space-y-6">
            <div className="border border-[#2A2A32] bg-[#151519] p-6 space-y-4">
              <div className="font-mono text-xs uppercase tracking-wider text-[#98958E]">
                四大策展分类索引（顺时针 01 — 04）
              </div>
              <dl className="space-y-4 text-sm">
                {EXHIBITION_CATEGORIES.map((cat) => (
                  <div key={cat.id} className="border-b border-[#222229] last:border-b-0 pb-3.5 last:pb-0">
                    <dt className="flex items-baseline justify-between gap-3">
                      <a
                        href={`#category-${cat.code}`}
                        className="font-medium hover:underline underline-offset-4"
                        style={{ color: cat.accentColor }}
                      >
                        {cat.code}｜{cat.title}
                      </a>
                      <span className="font-mono text-[10px] text-[#86837C]">
                        {cat.featuredWorks.length} 件主展品
                      </span>
                    </dt>
                    <dd className="text-[11px] font-mono text-[#98958E] mt-1">
                      {cat.englishTitle}
                    </dd>
                    <dd className="text-xs text-[#ABA79F] mt-1 leading-relaxed">
                      {cat.subtitle}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>

        {/* Full 3-Paragraph Essays for All 4 Categories */}
        <section aria-label="四大展览分类导语全文" className="space-y-8">
          <div className="space-y-2">
            <div className="font-mono text-xs text-[#DC8E7E]">
              策展单元专卷 · 01 — 04
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F2EFE9]">
              四大展览分类导语全文
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {EXHIBITION_CATEGORIES.map((cat) => (
              <article
                key={cat.id}
                id={`category-${cat.code}`}
                className="border border-[#2A2A32] bg-[#141418] flex flex-col justify-between"
              >
                <div>
                  <div
                    className="h-[3px] w-full"
                    style={{ backgroundColor: cat.accentColor }}
                  />
                  <div className="p-7 sm:p-8 space-y-6">
                    <div className="border-b border-[#24242C] pb-5 space-y-1.5">
                      <div
                        className="font-mono text-xs tracking-wider"
                        style={{ color: cat.accentColor }}
                      >
                        {cat.englishTitle}
                      </div>
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2EFE9]">
                        {cat.code}｜{cat.title}
                      </h3>
                    </div>

                    <div className="space-y-4 text-[15px] leading-[1.85] text-[#D6D2CA] max-w-[65ch]">
                      {cat.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-7 sm:px-8 py-4 border-t border-[#22222A] bg-[#101014] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                  <span className="font-mono text-[11px] text-[#86837C]">对应展品：</span>
                  {cat.featuredWorks.map((fw) => (
                    <Link
                      key={fw.artworkId}
                      to={`/artist/${fw.artistId}/artwork/${fw.artworkId}`}
                      className="inline-flex items-center gap-1 font-medium text-[#F2EFE9] hover:text-[#DC8E7E] transition-colors"
                    >
                      <span>{fw.title}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Full Epilogue, Curatorial Team, Acknowledgements & Copyright */}
        <section
          id="epilogue"
          aria-label="尾声与策展团队声明"
          className="pt-12 border-t border-[#26262C] grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          <div className="lg:col-span-7 space-y-6">
            <div className="font-mono text-xs text-[#CBB07A]">
              {EXHIBITION_EPILOGUE.englishTitle}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F2EFE9]">
              {EXHIBITION_EPILOGUE.title}
            </h2>
            <div className="space-y-4 text-[15px] leading-[1.85] text-[#D6D2CA] max-w-[65ch]">
              {EXHIBITION_EPILOGUE.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <p className="pt-4 border-t border-[#282830] font-display text-lg font-semibold text-[#F2EFE9]">
              {EXHIBITION_EPILOGUE.closingThesis}
            </p>
          </div>

          <div className="lg:col-span-5 border border-[#2A2A32] bg-[#141418] p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5 pb-4 border-b border-[#24242C]">
              <h3 className="font-mono text-xs tracking-wider text-[#CBB07A]">
                {EXHIBITION_EPILOGUE.curatorialTeamTitle}
              </h3>
              <div className="font-display text-lg font-semibold text-[#F2EFE9]">
                {EXHIBITION_EPILOGUE.curatorialTeam}
              </div>
            </div>

            <div className="space-y-2 pb-4 border-b border-[#24242C]">
              <h3 className="font-mono text-xs tracking-wider text-[#7EA99C]">
                {EXHIBITION_EPILOGUE.acknowledgementsTitle}
              </h3>
              <p className="text-sm leading-[1.8] text-[#D6D2CA]">
                {EXHIBITION_EPILOGUE.acknowledgements}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-mono text-xs tracking-wider text-[#98958E]">
                {EXHIBITION_EPILOGUE.copyrightTitle}
              </h3>
              <p className="text-xs leading-[1.8] text-[#ABA79F]">
                {EXHIBITION_EPILOGUE.copyright}
              </p>
            </div>
          </div>
        </section>
      </motion.main>

      <Footer />
    </div>
  );
}
