/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { PrefacePage } from './pages/PrefacePage';
import { NetworkPage } from './pages/NetworkPage';
import { ArtistPage } from './pages/ArtistPage';
import { ExplorePage } from './pages/ExplorePage';
import { ArtistsIndexPage } from './pages/ArtistsIndexPage';
import { MapPage } from './pages/MapPage';
import { AboutPage } from './pages/AboutPage';
import { EpiloguePage } from './pages/EpiloguePage';

function ScrollManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <ScrollManager />
        <Routes>
          <Route path="/" element={<PrefacePage />} />
          <Route path="/network" element={<NetworkPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/artist/:artistId" element={<ArtistPage />} />
          <Route path="/artist/:artistId/artwork/:artworkId" element={<ArtistPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/artists" element={<ArtistsIndexPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/epilogue" element={<EpiloguePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </MotionConfig>
  );
}
