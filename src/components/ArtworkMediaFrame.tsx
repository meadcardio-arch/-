import { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Film,
  Image as ImageIcon,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Artwork } from '../types/exhibition';
import { AudioArtworkPlayer } from './AudioArtworkPlayer';

interface ArtworkMediaFrameProps {
  artwork: Artwork;
  onInspect: (artwork: Artwork) => void;
  inLightbox?: boolean;
}

const BIG_DADA_CHAPTERS = [
  { label: '真理', time: 3 },
  { label: '智能权力', time: 39 },
  { label: '达达灰烬', time: 77 },
  { label: '模因进化', time: 101 },
  { label: '精神政治', time: 131 },
  { label: '第二次启蒙', time: 160 },
];

const HOW_NOT_TO_BE_SEEN_CHAPTERS = [
  { label: '第一课', time: 10 },
  { label: '第二课', time: 115 },
  { label: '第三课', time: 268 },
  { label: '第四课', time: 433 },
  { label: '第五课', time: 635 },
];

export function ArtworkMediaFrame({
  artwork,
  onInspect,
  inLightbox = false,
}: ArtworkMediaFrameProps) {
  const [imgError, setImgError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  // Allow toggling between local MP4 / primary plate and embedded Vimeo/YouTube stream
  const [videoMode, setVideoMode] = useState<'primary' | 'embed'>(() =>
    artwork.mediaType === 'video' && !artwork.src && artwork.videoEmbed ? 'embed' : 'primary'
  );

  useEffect(() => {
    setImgError(false);
    setVideoError(false);
    setIsPlaying(false);
    setVideoMode(
      artwork.mediaType === 'video' && !artwork.src && artwork.videoEmbed ? 'embed' : 'primary'
    );
  }, [artwork.id, artwork.mediaType, artwork.src, artwork.videoEmbed]);

  if (artwork.mediaType === 'audio' && artwork.audioProfile) {
    return (
      <AudioArtworkPlayer
        title={artwork.title}
        profile={artwork.audioProfile}
        posterSrc={artwork.posterSrc}
      />
    );
  }

  if (artwork.mediaType === 'text' && artwork.textExcerpt) {
    return (
      <div
        onClick={() => !inLightbox && onInspect(artwork)}
        className={`bg-[#151519] border border-[#2A2A32] p-6 sm:p-8 space-y-5 transition-colors duration-150 ${
          !inLightbox ? 'cursor-pointer hover:border-[#4A4A56]' : ''
        }`}
      >
        {artwork.src && !imgError && (
          <div className="mb-5 border border-[#2A2A32] bg-[#0E0E12] overflow-hidden">
            <img
              src={artwork.src}
              alt={artwork.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-auto object-contain max-h-[380px] mx-auto"
            />
          </div>
        )}

        <div className="space-y-1 pb-4 border-b border-[#26262E]">
          <div className="font-mono text-[11px] tracking-wider text-[#98958E]">
            {artwork.textExcerpt.header}
          </div>
          {artwork.textExcerpt.subheader && (
            <div className="text-xs text-[#86837C]">{artwork.textExcerpt.subheader}</div>
          )}
        </div>

        <div className="space-y-3.5 text-[15px] leading-[1.78] text-[#D6D2CA] max-w-[65ch]">
          {artwork.textExcerpt.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        {artwork.textExcerpt.attribution && (
          <div className="pt-3 border-t border-[#222229] font-mono text-[11px] text-[#86837C]">
            — {artwork.textExcerpt.attribution}
          </div>
        )}
      </div>
    );
  }

  // Video artworks (local MP4, external Vimeo/YouTube embed, or both)
  if (artwork.mediaType === 'video') {
    const hasLocalMp4 = Boolean(artwork.src);
    const hasEmbed = Boolean(artwork.videoEmbed);
    const showingEmbed = hasEmbed && (videoMode === 'embed' || !hasLocalMp4);

    const toggleVideo = () => {
      const v = videoRef.current;
      if (!v) return;
      if (v.paused) {
        v.play().catch(() => {});
        setIsPlaying(true);
      } else {
        v.pause();
        setIsPlaying(false);
      }
    };

    const jumpToChapter = (time: number) => {
      const v = videoRef.current;
      if (!v) return;
      v.currentTime = time;
      v.play().catch(() => {});
      setIsPlaying(true);
    };

    return (
      <div className="border border-[#2A2A32] bg-[#0A0A0C] text-[#F2EFE9]">
        {/* Optional Playback Source Bar when both local/still and external embed exist */}
        {hasEmbed && (hasLocalMp4 || artwork.posterSrc) && (
          <div className="bg-[#121216] border-b border-[#26262E] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              {hasLocalMp4 ? (
                <button
                  type="button"
                  onClick={() => setVideoMode('primary')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 border transition-colors cursor-pointer ${
                    !showingEmbed
                      ? 'bg-[#F2EFE9] text-[#0C0C0E] border-[#F2EFE9] font-medium'
                      : 'bg-[#17171C] text-[#ABA79F] border-[#2C2C34] hover:text-[#F2EFE9]'
                  }`}
                >
                  <Film className="w-3 h-3" aria-hidden="true" />
                  <span>馆藏本地影像</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setVideoMode('primary')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 border transition-colors cursor-pointer ${
                    !showingEmbed
                      ? 'bg-[#F2EFE9] text-[#0C0C0E] border-[#F2EFE9] font-medium'
                      : 'bg-[#17171C] text-[#ABA79F] border-[#2C2C34] hover:text-[#F2EFE9]'
                  }`}
                >
                  <ImageIcon className="w-3 h-3" aria-hidden="true" />
                  <span>档案研究静帧</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setVideoMode('embed')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border transition-colors cursor-pointer ${
                  showingEmbed
                    ? 'bg-[#C87868] text-[#0C0C0E] border-[#C87868] font-medium'
                    : 'bg-[#17171C] text-[#ABA79F] border-[#2C2C34] hover:text-[#F2EFE9]'
                }`}
              >
                <Play className="w-3 h-3" aria-hidden="true" />
                <span>
                  {artwork.videoEmbed?.platform === 'youtube' ? 'YouTube 在线影像' : 'Vimeo 在线影像'}
                </span>
              </button>
            </div>

            {artwork.videoEmbed && (
              <a
                href={artwork.videoEmbed.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-[#98958E] hover:text-[#F2EFE9] transition-colors"
              >
                <span>在原站打开视频</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
          </div>
        )}

        <div className="relative bg-[#08080A]">
          {showingEmbed && artwork.videoEmbed ? (
            <div className={`w-full aspect-video ${inLightbox ? 'max-h-[70vh]' : ''}`}>
              <iframe
                src={artwork.videoEmbed.embedUrl}
                title={artwork.videoEmbed.label || artwork.title}
                className="w-full h-full border-0 block"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
          ) : hasLocalMp4 && !videoError ? (
            <video
              key={artwork.src || artwork.id}
              ref={videoRef}
              src={artwork.src}
              poster={artwork.posterSrc}
              controls
              playsInline
              preload="metadata"
              muted={isMuted}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onError={() => {
                setIsPlaying(false);
                setVideoError(true);
              }}
              className={`w-full h-auto block ${inLightbox ? 'max-h-[70vh]' : 'max-h-[620px]'}`}
            />
          ) : videoError && hasLocalMp4 ? (
            <div className="aspect-video w-full flex flex-col items-center justify-center gap-3 p-6 bg-[#0B0B0E] text-center">
              <p className="text-sm text-[#D6D2CA]">影像流加载受阻，请点击重试播放。</p>
              <button
                type="button"
                onClick={() => setVideoError(false)}
                className="px-4 py-1.5 text-xs font-medium border border-[#F2EFE9] text-[#F2EFE9] hover:bg-[#F2EFE9] hover:text-[#0C0C0E] transition-colors cursor-pointer"
              >
                重新加载视频
              </button>
            </div>
          ) : (
            artwork.posterSrc && (
              <img
                src={artwork.posterSrc}
                alt={artwork.title}
                referrerPolicy="no-referrer"
                className={`w-full h-auto block object-contain ${
                  inLightbox ? 'max-h-[70vh] mx-auto' : ''
                }`}
              />
            )
          )}
        </div>

        {/* Bottom Control Strip */}
        {!showingEmbed && hasLocalMp4 ? (
          <div className="bg-[#151519] text-[#F2EFE9] border-t border-[#2A2A32] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleVideo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#F2EFE9] text-[#0C0C0E] hover:bg-[#C86D5B] hover:text-[#0C0C0E] transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? '暂停影像' : '播放影像'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMuted((m) => !m);
                  if (videoRef.current) videoRef.current.muted = !isMuted;
                }}
                aria-label={isMuted ? '取消静音' : '静音'}
                className="inline-flex items-center justify-center w-8 h-8 border border-[#34343D] text-[#F2EFE9] hover:border-[#F2EFE9] transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>

            {artwork.id === 'big-dada-public-faces' || artwork.id === 'how-not-to-be-seen' ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[11px] text-[#86837C] mr-1">章节跳转:</span>
                {(artwork.id === 'big-dada-public-faces'
                  ? BIG_DADA_CHAPTERS
                  : HOW_NOT_TO_BE_SEEN_CHAPTERS
                ).map((ch) => (
                  <button
                    key={ch.label}
                    type="button"
                    onClick={() => jumpToChapter(ch.time)}
                    className="px-2 py-1 text-[11px] font-mono border border-[#2E2E36] bg-[#0E0E12] text-[#D6D2CA] hover:border-[#CBB07A] hover:text-[#CBB07A] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="font-mono text-[11px] text-[#86837C]">
                {artwork.dimensionsOrDuration}
              </div>
            )}

            {!inLightbox && (
              <button
                type="button"
                onClick={() => onInspect(artwork)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#9E9B94] hover:text-[#F2EFE9] cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>聚焦</span>
              </button>
            )}
          </div>
        ) : (
          <div className="bg-[#151519] text-[#F2EFE9] border-t border-[#2A2A32] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="font-mono text-[11px] text-[#98958E]">
              {artwork.videoEmbed?.label || artwork.title}
              {artwork.videoEmbed?.duration ? ` · ${artwork.videoEmbed.duration}` : ''}
            </div>

            <div className="flex items-center gap-3">
              {artwork.videoEmbed && (
                <a
                  href={artwork.videoEmbed.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-[#DC8E7E] hover:text-[#F2EFE9] transition-colors"
                >
                  <span>外链原片播放</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}

              {!inLightbox && (
                <button
                  type="button"
                  onClick={() => onInspect(artwork)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#9E9B94] hover:text-[#F2EFE9] cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>聚焦</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Image / Mixed works (with optional companion Vimeo/YouTube video toggle when videoEmbed is present)
  const showingCompanionVideo = Boolean(artwork.videoEmbed) && videoMode === 'embed';

  return (
    <div className="border border-[#2A2A32] bg-[#151519] overflow-hidden">
      {showingCompanionVideo && artwork.videoEmbed ? (
        <div className="aspect-video w-full bg-[#08080A]">
          <iframe
            src={artwork.videoEmbed.embedUrl}
            title={artwork.videoEmbed.label || artwork.title}
            className="w-full h-full border-0 block"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      ) : (
        <div
          onClick={() => !inLightbox && onInspect(artwork)}
          className={`group relative ${!inLightbox ? 'cursor-pointer' : ''}`}
        >
          {!imgError && artwork.src ? (
            <img
              src={artwork.src}
              alt={artwork.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-auto block object-contain transition-transform duration-300 ease-out ${
                inLightbox
                  ? 'max-h-[76vh] mx-auto bg-[#0D0D10]'
                  : 'group-hover:scale-[1.012]'
              }`}
            />
          ) : (
            <div className="p-10 min-h-[260px] flex flex-col justify-between bg-[#151519] text-[#F2EFE9]">
              <span className="font-mono text-xs text-[#86837C]">{artwork.accessionNumber}</span>
              <div>
                <div className="font-display text-lg font-medium">{artwork.title}</div>
                <div className="text-xs text-[#98958E] mt-1">{artwork.medium}</div>
              </div>
            </div>
          )}

          {!inLightbox && (
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0C0C0E]/90 border border-[#3E3E48] text-[11px] font-medium text-[#F2EFE9]">
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
                <span>放大检视</span>
              </span>
            </div>
          )}
        </div>
      )}

      {artwork.videoEmbed && (
        <div className="bg-[#121216] border-t border-[#26262E] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setVideoMode('primary')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 border transition-colors cursor-pointer ${
                !showingCompanionVideo
                  ? 'bg-[#F2EFE9] text-[#0C0C0E] border-[#F2EFE9] font-medium'
                  : 'bg-[#17171C] text-[#ABA79F] border-[#2C2C34] hover:text-[#F2EFE9]'
              }`}
            >
              <ImageIcon className="w-3 h-3" aria-hidden="true" />
              <span>档案摄影</span>
            </button>
            <button
              type="button"
              onClick={() => setVideoMode('embed')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 border transition-colors cursor-pointer ${
                showingCompanionVideo
                  ? 'bg-[#CBB07A] text-[#0C0C0E] border-[#CBB07A] font-medium'
                  : 'bg-[#17171C] text-[#ABA79F] border-[#2C2C34] hover:text-[#F2EFE9]'
              }`}
            >
              <Play className="w-3 h-3" aria-hidden="true" />
              <span>
                {artwork.videoEmbed.platform === 'youtube'
                  ? '播放相关影像（YouTube）'
                  : '播放行为影像（Vimeo）'}
              </span>
            </button>
          </div>

          <a
            href={artwork.videoEmbed.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11px] text-[#98958E] hover:text-[#F2EFE9] transition-colors"
          >
            <span>
              {artwork.videoEmbed.platform === 'youtube' ? 'YouTube 原视频' : 'Vimeo 原视频'}
            </span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
