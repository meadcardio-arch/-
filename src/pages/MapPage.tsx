import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  DEFAULT_ARTIST_ID,
  NEURAL_EDGES,
  NEURAL_NODES,
} from '../data/exhibitionData';
import { Header } from '../components/Header';
import { NeuralNetworkMap } from '../components/NeuralNetworkMap';
import { Footer } from '../components/Footer';

export function MapPage() {
  const resolveNode = (id: string) => NEURAL_NODES.find((n) => n.id === id);

  const crossEdges = NEURAL_EDGES.filter(
    (e) => e.style === 'transmission' || e.style === 'cross'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#0C0C0E] text-[#F2EFE9]">
      <Header currentArtistId={DEFAULT_ARTIST_ID} />

      <motion.main
        initial={{ opacity: 0.45 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="flex-1"
      >
        <NeuralNetworkMap fullViewport={true} />

        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F2EFE9]">
              神经网络传递总账
            </h2>
            <p className="text-sm text-[#98958E]">
              记录各件作品之间跨越档案虚构、行为表演与深度伪造的观念传递向量。
            </p>
          </div>

          <div className="border-t border-[#26262C] divide-y divide-[#222228]">
            {crossEdges.map((edge) => {
              const fromNode = resolveNode(edge.from);
              const toNode = resolveNode(edge.to);
              if (!fromNode || !toNode) return null;

              return (
                <div
                  key={edge.id}
                  className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-sm"
                >
                  <div className="md:col-span-3">
                    <Link
                      to={`/artist/${fromNode.artistId}${
                        fromNode.artworkId ? `/artwork/${fromNode.artworkId}` : ''
                      }`}
                      className="font-medium text-[#84A3C4] hover:underline"
                    >
                      {fromNode.title}
                    </Link>
                    <div className="font-mono text-[11px] text-[#86837C]">
                      {fromNode.subtitle}
                    </div>
                  </div>

                  <div className="md:col-span-1 text-[#86837C] flex items-center">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </div>

                  <div className="md:col-span-3">
                    <Link
                      to={`/artist/${toNode.artistId}${
                        toNode.artworkId ? `/artwork/${toNode.artworkId}` : ''
                      }`}
                      className="font-medium text-[#7EA99C] hover:underline"
                    >
                      {toNode.title}
                    </Link>
                    <div className="font-mono text-[11px] text-[#86837C]">
                      {toNode.subtitle}
                    </div>
                  </div>

                  <div className="md:col-span-5 text-xs sm:text-sm text-[#D6D2CA]">
                    {edge.thesis}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </motion.main>

      <Footer />
    </div>
  );
}
