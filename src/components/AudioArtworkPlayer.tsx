import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { AudioWorkProfile } from '../types/exhibition';

interface AudioArtworkPlayerProps {
  title: string;
  profile: AudioWorkProfile;
  posterSrc?: string;
}

export function AudioArtworkPlayer({ title, profile, posterSrc }: AudioArtworkPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);
  const timerRef = useRef<number | null>(null);

  const stopSynthesis = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    oscNodesRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore stopped oscillator
      }
    });
    oscNodesRef.current = [];
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    gainNodeRef.current = null;
  };

  useEffect(() => {
    return () => {
      stopSynthesis();
    };
  }, []);

  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(
        isMuted ? 0 : 0.09,
        audioCtxRef.current.currentTime
      );
    }
  }, [isMuted]);

  const togglePlay = async () => {
    if (isPlaying) {
      stopSynthesis();
      setIsPlaying(false);
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(isMuted ? 0 : 0.09, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(640, ctx.currentTime);

      masterGain.connect(filter);
      filter.connect(ctx.destination);
      gainNodeRef.current = masterGain;

      const createdOscs: OscillatorNode[] = [];
      profile.harmonics.forEach((mult, idx) => {
        const osc = ctx.createOscillator();
        const subGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(profile.baseFreq * mult, ctx.currentTime);

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(0.18 + idx * 0.07, ctx.currentTime);
        lfoGain.gain.setValueAtTime(2.4, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start();

        subGain.gain.setValueAtTime(1 / (idx + 1.4), ctx.currentTime);
        osc.connect(subGain);
        subGain.connect(masterGain);
        osc.start();
        createdOscs.push(osc, lfo);
      });

      oscNodesRef.current = createdOscs;
      setIsPlaying(true);

      timerRef.current = window.setInterval(() => {
        setCurrentTime((prev) => {
          if (prev + 0.25 >= profile.durationSec) {
            stopSynthesis();
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.25;
        });
      }, 250);
    } catch {
      setIsPlaying(true);
      timerRef.current = window.setInterval(() => {
        setCurrentTime((prev) => (prev + 0.25 >= profile.durationSec ? 0 : prev + 0.25));
      }, 250);
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressPct = Math.min(100, (currentTime / profile.durationSec) * 100);
  const bars = Array.from({ length: 36 }, (_, i) => {
    const wave = Math.sin(i * 0.55 + currentTime * (isPlaying ? 3.5 : 0)) * 0.4 + 0.55;
    const envelope = Math.sin((i / 35) * Math.PI) * 0.55 + 0.45;
    return Math.round(wave * envelope * 100);
  });

  return (
    <div
      className="bg-[#151519] border border-[#2A2A32] p-5 sm:p-6 space-y-5"
      onClick={(e) => e.stopPropagation()}
    >
      {posterSrc && (
        <div className="overflow-hidden border border-[#2A2A32] bg-[#0E0E12]">
          <img
            src={posterSrc}
            alt={`${title} 声音图像参考`}
            referrerPolicy="no-referrer"
            className="w-full h-44 object-cover grayscale contrast-110 opacity-90"
          />
        </div>
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#98958E]">
            声音档案 · 声波合成回放
          </div>
          <div className="text-sm font-medium text-[#F2EFE9]">{profile.caption}</div>
        </div>
        <div className="font-mono text-xs tabular-nums text-[#98958E] shrink-0">
          {formatTime(currentTime)} / {formatTime(profile.durationSec)}
        </div>
      </div>

      <div
        className="h-14 flex items-end gap-[3px] pt-2 cursor-pointer"
        role="slider"
        aria-label="音频播放进度"
        aria-valuemin={0}
        aria-valuemax={profile.durationSec}
        aria-valuenow={Math.round(currentTime)}
        tabIndex={0}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          setCurrentTime(ratio * profile.durationSec);
        }}
      >
        {bars.map((height, idx) => {
          const barPct = (idx / bars.length) * 100;
          const active = barPct <= progressPct;
          return (
            <div
              key={idx}
              className={`flex-1 transition-colors duration-100 ${
                active ? 'bg-[#C86D5B]' : 'bg-[#2C2C34]'
              }`}
              style={{ height: `${Math.max(14, height)}%` }}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#24242B]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#F2EFE9] text-[#0C0C0E] hover:bg-[#C86D5B] hover:text-[#0C0C0E] transition-colors cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>暂停录音</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>播放档案音频</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? '取消静音' : '静音'}
            className="inline-flex items-center justify-center w-9 h-9 border border-[#32323A] text-[#F2EFE9] hover:border-[#F2EFE9] transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        <span className="font-mono text-[11px] text-[#86837C] tabular-nums">
          {profile.baseFreq} Hz 基频载波
        </span>
      </div>

      <p className="text-xs leading-relaxed text-[#ABA79F] border-t border-[#222229] pt-3 font-mono">
        {profile.transcript}
      </p>
    </div>
  );
}
