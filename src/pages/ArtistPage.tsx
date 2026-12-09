import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { DEFAULT_ARTIST_ID, getArtistById } from '../data/exhibitionData';
import { Artwork } from '../types/exhibition';
import { Header } from '../components/Header';
import { ArtistProfileHeader } from '../components/ArtistProfileHeader';
import { ArtworkGallery } from '../components/ArtworkGallery';
import { NeuralNetworkMap } from '../components/NeuralNetworkMap';
import { GenerationTray } from '../components/GenerationTray';
import { Footer } from '../components/Footer';
import { ArtworkLightbox } from '../components/ArtworkLightbox';

export function ArtistPage() {
  const { artistId, artworkId } = useParams<{ artistId?: string; artworkId?: string }>();

  const resolvedArtistId = artistId || DEFAULT_ARTIST_ID;
  const artist = getArtistById(resolvedArtistId);

  const [lightboxArtwork, setLightboxArtwork] = useState<Artwork | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#0C0C0E] text-[#F2EFE9]">
      <Header currentArtistId={artist.id} />

      <motion.main
        key={`${artist.id}-${artworkId || 'all'}`}
        initial={{ opacity: 0.45 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1"
      >
        <ArtistProfileHeader artist={artist} />
        <ArtworkGallery
          artist={artist}
          focusedArtworkId={artworkId}
          onSelectArtwork={(w) => setLightboxArtwork(w)}
        />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F2EFE9]">
              神经网络关系图谱中的位置
            </h2>
            <p className="text-xs text-[#98958E]">
              可拖拽移动或缩放星象图谱，悬停文字节点展开预览，点击跳转至对应作品介绍界面。
            </p>
          </div>
        </div>
        <NeuralNetworkMap
          activeArtistId={artist.id}
          activeArtworkId={artworkId}
          fullViewport={false}
        />
        <GenerationTray
          currentArtist={artist}
          lightboxOpen={Boolean(lightboxArtwork)}
        />
      </motion.main>

      <Footer currentArtist={artist} />

      {lightboxArtwork && (
        <ArtworkLightbox
          artist={artist}
          artwork={lightboxArtwork}
          onClose={() => setLightboxArtwork(null)}
          onNavigateArtwork={(w) => setLightboxArtwork(w)}
        />
      )}
    </div>
  );
}
