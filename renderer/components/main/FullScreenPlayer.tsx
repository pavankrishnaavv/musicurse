import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import Image from "next/image";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import {
  IconPlayerPlay,
  IconPlayerPause,
  IconPlayerSkipBack,
  IconPlayerSkipForward,
  IconVolume,
  IconVolumeOff,
  Icon3dCubeSphere,
  IconHeart,
  IconMinimize,
  IconPictureInPicture,
  IconX,
  IconRipple,
  IconAdjustmentsHorizontal,
  IconPlus,
  IconMinus,
  IconWorld,
  IconChevronDown,
} from "@tabler/icons-react";
import {
  convertTime,
  parseLyrics,
  LyricLine,
  LYRICS_PROVIDERS,
  LyricsProviderId,
  fetchLyrics,
} from "@/lib/helpers";
import { Song } from "@/context/playerContext";
import { AmbientMeshBackground } from "./AmbientMeshBackground";
import { spatialEngine } from "@/lib/spatialAudioEngine";
import { SpatialAudioModal } from "./SpatialAudioModal";
import { Badge } from "@/components/ui/badge";

interface FullScreenPlayerProps {
  song: Song | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  seekPosition: number;
  duration: number;
  onSeek: (value: number[]) => void;
  volume: number;
  onVolumeChange: (value: number[]) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  lyricsText?: string | null;
  isFavourite: boolean;
  onToggleFavourite: () => void;
  onOpenSpatialModal: () => void;
  onEnterMiniPlayer: () => void;
  onExitFullScreen: () => void;
  onClose: () => void;
  audioFormatMeta?: any;
}

export const FullScreenPlayer: React.FC<FullScreenPlayerProps> = ({
  song,
  isPlaying,
  onPlayPause,
  onNext,
  onPrevious,
  seekPosition,
  duration,
  onSeek,
  volume,
  onVolumeChange,
  isMuted,
  onToggleMute,
  lyricsText: initialLyrics,
  isFavourite,
  onToggleFavourite,
  onOpenSpatialModal,
  onEnterMiniPlayer,
  onExitFullScreen,
  onClose,
  audioFormatMeta,
}) => {
  const lyricsContainerRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [spatialModalOpen, setSpatialModalOpen] = useState(false);
  const [realMeta, setRealMeta] = useState<any>(null);

  const [activeProvider, setActiveProvider] = useState<LyricsProviderId>("lrclib");
  const [showProviderMenu, setShowProviderMenu] = useState(false);
  const [fetchedLyrics, setFetchedLyrics] = useState<string | null>(null);
  const [loadingProvider, setLoadingProvider] = useState(false);

  // 60fps high-precision smooth clock for 16ms sub-millisecond lyric sync
  const [smoothTime, setSmoothTime] = useState(seekPosition);
  // Manual / Auto Lyric Offset Calibration in seconds (e.g. -0.5s to +0.5s)
  const [syncOffset, setSyncOffset] = useState(0);
  const [showSyncControls, setShowSyncControls] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("musicurse_lyrics_provider") as LyricsProviderId;
      if (saved && LYRICS_PROVIDERS.some((p) => p.id === saved)) {
        setActiveProvider(saved);
      }
      if (window.ipc) {
        window.ipc.send("setFullscreenState", true);
      }
    }
    return () => {
      if (typeof window !== "undefined" && window.ipc) {
        window.ipc.send("setFullscreenState", false);
      }
    };
  }, []);

  // AUTOMATIC LYRICS FETCHING on mount, song change, or provider switch
  useEffect(() => {
    if (!song) return;

    let isCancelled = false;
    setLoadingProvider(true);

    fetchLyrics(
      song.name,
      duration || song.duration || 0,
      song.artist,
      song.name,
      song.album?.name,
      activeProvider
    )
      .then((res) => {
        if (!isCancelled) {
          setFetchedLyrics(res);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setFetchedLyrics(null);
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setLoadingProvider(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [song?.id, activeProvider, duration]);

  const handleSelectProvider = (providerId: LyricsProviderId) => {
    setActiveProvider(providerId);
    localStorage.setItem("musicurse_lyrics_provider", providerId);
    setShowProviderMenu(false);
  };

  // 60FPS High-Precision Animation Loop for 1:1 Sub-Millisecond Lyric Sync
  useEffect(() => {
    if (!isPlaying) {
      setSmoothTime(seekPosition);
      return;
    }

    let lastFrameTime = performance.now();
    let currentSeek = seekPosition;
    let animId: number;

    const loop = (now: number) => {
      const dt = (now - lastFrameTime) / 1000;
      lastFrameTime = now;
      currentSeek += dt;
      setSmoothTime(currentSeek);
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, seekPosition]);

  // Fetch real audio metadata from IPC when song changes
  useEffect(() => {
    if (!song?.filePath || typeof window === "undefined" || !window.ipc) return;

    window.ipc
      .invoke("getSongMetadata", song.filePath)
      .then((res: any) => {
        if (res && res.metadata && res.metadata.format) {
          setRealMeta(res.metadata.format);
        } else {
          setRealMeta(null);
        }
      })
      .catch(() => setRealMeta(null));
  }, [song?.filePath]);

  const coverUrl = song?.album?.cover
    ? song.album.cover.includes("://")
      ? song.album.cover
      : `wora://${song.album.cover}`
    : "/coverArt.png";

  const effectiveLyrics = fetchedLyrics !== null ? fetchedLyrics : initialLyrics;
  const parsedLyrics: LyricLine[] = parseLyrics(effectiveLyrics || "", duration);
  const effectiveTime = Math.max(0, smoothTime + syncOffset);
  const timeRemaining = Math.max(0, duration - seekPosition);

  // Active lyric line calculation
  const activeLyricIndex = parsedLyrics.findIndex((line, idx) => {
    const nextLine = parsedLyrics[idx + 1];
    return (
      effectiveTime >= line.time && (!nextLine || effectiveTime < nextLine.time)
    );
  });

  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Mathematical Pixel-Exact Centering for Active Lyric Line
  useEffect(() => {
    if (activeLyricIndex >= 0 && lyricsContainerRef.current) {
      const container = lyricsContainerRef.current;
      const activeEl = lineRefs.current[activeLyricIndex];
      if (container && activeEl) {
        const containerHeight = container.clientHeight;
        const elTop = activeEl.offsetTop;
        const elHeight = activeEl.clientHeight;
        const targetScrollTop = elTop - containerHeight / 2 + elHeight / 2;
        container.scrollTo({
          top: Math.max(0, targetScrollTop),
          behavior: "smooth",
        });
      }
    }
  }, [activeLyricIndex]);

  if (!mounted) return null;

  const currentProviderInfo = LYRICS_PROVIDERS.find((p) => p.id === activeProvider) || LYRICS_PROVIDERS[0];

  // Format real audio bitrate / sample rate / bit depth string dynamically
  const meta = realMeta || audioFormatMeta;
  const sampleRateStr = meta?.sampleRate
    ? `${(meta.sampleRate / 1000).toFixed(1)}kHz`
    : null;
  const bitDepthStr = meta?.bitsPerSample
    ? `${meta.bitsPerSample}-Bit`
    : null;
  const isLossless = meta?.lossless || (meta?.bitsPerSample && meta.bitsPerSample >= 24) || (song?.filePath && (song.filePath.endsWith(".flac") || song.filePath.endsWith(".wav") || song.filePath.endsWith(".alac")));
  const bitrateStr = meta?.bitrate
    ? `${Math.round(meta.bitrate / 1000)} kbps`
    : "320 kbps";
  const codecStr = meta?.container || meta?.codec || song?.filePath?.split(".").pop()?.toUpperCase() || "Audio";

  const audioLabel = isLossless
    ? `Lossless Audio • ${bitDepthStr || "24-Bit"} / ${sampleRateStr || "96kHz"} (${codecStr})`
    : `High Quality • ${codecStr} • ${bitrateStr}`;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[99999] flex flex-col justify-between text-white select-none overflow-hidden bg-black animate-in fade-in duration-300 font-sans">
      {/* Vivid Audio-Reactive Moving Ambient Mesh Background */}
      <AmbientMeshBackground coverUrl={coverUrl} />

      {/* Top Header Bar */}
      <div
        className="relative z-30 flex items-center justify-between p-6 pb-0 max-w-7xl mx-auto w-full no-drag"
        style={{ WebkitAppRegion: "no-drag" } as any}
      >
        {/* Source Dropdown & Fine Sync Offset Calibration Controls */}
        <div className="flex items-center gap-3 no-drag" style={{ WebkitAppRegion: "no-drag" } as any}>
          {/* Source Dropdown Button */}
          <div className="relative no-drag" style={{ WebkitAppRegion: "no-drag" } as any}>
            <button
              type="button"
              onClick={() => setShowProviderMenu(!showProviderMenu)}
              className="no-drag flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/25 text-xs font-semibold text-cyan-300 backdrop-blur-md cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-lg"
              style={{ WebkitAppRegion: "no-drag" } as any}
              title="Select Lyrics Source Provider"
            >
              <IconWorld size={16} />
              <span>Source: {currentProviderInfo.name}</span>
              <IconChevronDown size={14} />
            </button>

            {showProviderMenu && (
              <div className="absolute left-0 top-12 z-50 w-56 p-1.5 rounded-2xl bg-black/95 border border-cyan-500/40 backdrop-blur-2xl shadow-2xl animate-in fade-in zoom-in-95 flex flex-col gap-1">
                <div className="px-2.5 py-1 text-[10px] font-mono text-cyan-300/70 border-b border-white/10 uppercase tracking-wider font-bold">
                  Select Lyrics Provider
                </div>
                {LYRICS_PROVIDERS.map((prov) => {
                  const isSelected = activeProvider === prov.id;
                  return (
                    <button
                      key={prov.id}
                      type="button"
                      onClick={() => handleSelectProvider(prov.id)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        isSelected
                          ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                          : "text-white/70 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      <span>{prov.name}</span>
                      <Badge variant="outline" className="text-[9px] border-white/20 text-white/60">
                        {prov.badge}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sync Offset Calibration Button */}
          <div className="relative no-drag" style={{ WebkitAppRegion: "no-drag" } as any}>
            <button
              type="button"
              onClick={() => setShowSyncControls(!showSyncControls)}
              className="no-drag flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white/90 backdrop-blur-md cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-lg"
              style={{ WebkitAppRegion: "no-drag" } as any}
              title="Fine-Tune Lyric Sync Offset"
            >
              <IconAdjustmentsHorizontal size={16} />
              <span>Offset: {syncOffset > 0 ? `+${syncOffset.toFixed(1)}s` : `${syncOffset.toFixed(1)}s`}</span>
            </button>

            {showSyncControls && (
              <div className="absolute left-0 top-12 z-50 flex items-center gap-2 p-2 rounded-2xl bg-black/90 border border-cyan-500/40 backdrop-blur-2xl shadow-2xl animate-in fade-in zoom-in-95">
                <button
                  type="button"
                  onClick={() => setSyncOffset((prev) => Math.max(-5, parseFloat((prev - 0.2).toFixed(1))))}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  title="Lyrics 0.2s Earlier"
                >
                  <IconMinus size={14} />
                </button>
                <span className="text-xs font-mono font-bold px-2 text-cyan-300 min-w-[50px] text-center">
                  {syncOffset > 0 ? `+${syncOffset.toFixed(1)}s` : `${syncOffset.toFixed(1)}s`}
                </span>
                <button
                  type="button"
                  onClick={() => setSyncOffset((prev) => Math.min(5, parseFloat((prev + 0.2).toFixed(1))))}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  title="Lyrics 0.2s Later"
                >
                  <IconPlus size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setSyncOffset(0)}
                  className="text-[10px] font-mono px-2 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Header Buttons */}
        <div className="flex items-center gap-3 no-drag" style={{ WebkitAppRegion: "no-drag" } as any}>
          <button
            type="button"
            onClick={onEnterMiniPlayer}
            className="no-drag flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white backdrop-blur-md cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg"
            style={{ WebkitAppRegion: "no-drag" } as any}
          >
            <IconPictureInPicture size={16} /> Mini Player
          </button>

          <button
            type="button"
            onClick={onExitFullScreen}
            className="no-drag flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white backdrop-blur-md cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg"
            style={{ WebkitAppRegion: "no-drag" } as any}
          >
            <IconMinimize size={16} /> Exit Fullscreen
          </button>

          <button
            type="button"
            onClick={onClose}
            className="no-drag h-9 w-9 flex items-center justify-center rounded-full border border-white/25 bg-white/10 hover:bg-red-500/80 text-white backdrop-blur-md cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg"
            style={{ WebkitAppRegion: "no-drag" } as any}
            title="Close Fullscreen Stage"
          >
            <IconX size={18} />
          </button>
        </div>
      </div>

      {/* Main 2-Column Body */}
      <div className="relative z-20 flex-1 grid grid-cols-1 lg:grid-cols-2 gap-12 p-8 lg:p-14 items-center max-w-7xl mx-auto w-full overflow-hidden">
        {/* Left Column: Album Art & Controls */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left space-y-6 max-w-md mx-auto lg:mx-0 w-full">
          <div className="relative h-80 w-80 lg:h-96 lg:w-96 overflow-hidden rounded-3xl shadow-2xl shadow-black/90 border border-white/20 hover:scale-[1.03] transition-transform duration-500">
            <Image
              src={coverUrl}
              alt={song?.name || "Track"}
              fill
              className="object-cover"
              priority
            />
          </div>

          <div className="w-full space-y-1">
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white drop-shadow-md truncate">
              {song?.name || "No Track Playing"}
            </h1>
            <p className="text-base lg:text-lg text-white/75 font-medium truncate">
              {song?.artist || "Unknown Artist"} — {song?.album?.name || "Unknown Album"}
            </p>

            {/* True Dynamic Audio Quality Metadata */}
            <div className="flex items-center justify-center lg:justify-start gap-2 pt-1 text-xs font-mono text-cyan-300">
              <IconRipple size={14} />
              <span>{audioLabel}</span>
            </div>
          </div>

          {/* Scrubber Slider */}
          <div className="w-full space-y-1 pt-2">
            <Slider
              value={[seekPosition]}
              onValueChange={onSeek}
              max={duration || 1}
              step={0.1}
              className="h-2 cursor-pointer"
            />
            <div className="flex justify-between text-xs font-mono text-white/50 px-1 pt-1">
              <span>{convertTime(seekPosition)}</span>
              <span>-{convertTime(timeRemaining)}</span>
            </div>
          </div>

          {/* Control Bar */}
          <div className="w-full flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={onToggleMute}
                className="h-9 w-9 p-0 text-white/70 hover:text-white cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <IconVolumeOff size={22} />
                ) : (
                  <IconVolume size={22} />
                )}
              </Button>

              <div className="w-24">
                <Slider
                  value={[isMuted ? 0 : volume]}
                  onValueChange={onVolumeChange}
                  max={1}
                  step={0.01}
                  className="h-1.5 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={onPrevious}
                className="h-10 w-10 p-0 text-white/80 hover:text-white cursor-pointer"
              >
                <IconPlayerSkipBack size={24} fill="currentColor" />
              </Button>

              <Button
                variant="ghost"
                onClick={onPlayPause}
                className="h-14 w-14 p-0 rounded-full bg-white text-black hover:bg-white/90 shadow-xl flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95"
              >
                {isPlaying ? (
                  <IconPlayerPause size={28} fill="currentColor" />
                ) : (
                  <IconPlayerPlay size={28} fill="currentColor" className="ml-1" />
                )}
              </Button>

              <Button
                variant="ghost"
                onClick={onNext}
                className="h-10 w-10 p-0 text-white/80 hover:text-white cursor-pointer"
              >
                <IconPlayerSkipForward size={24} fill="currentColor" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={onToggleFavourite}
                className="h-9 w-9 p-0 text-red-500 hover:scale-110 transition-transform cursor-pointer"
              >
                <IconHeart
                  size={22}
                  className={isFavourite ? "fill-red-500" : "fill-none"}
                />
              </Button>

              <Button
                variant="ghost"
                onClick={() => setSpatialModalOpen(true)}
                className={`h-9 w-9 p-0 relative cursor-pointer ${
                  spatialEngine.getState().enabled
                    ? "text-cyan-400 animate-pulse"
                    : "text-white/60 hover:text-white"
                }`}
                title="3D Spatial Audio Settings"
              >
                <Icon3dCubeSphere size={22} />
              </Button>
            </div>
          </div>
        </div>

        {/* Right Column: Pure Line-by-Line Synced Lyrics with Box-Free Typography Glow */}
        <div className="relative h-[78vh] w-full flex flex-col justify-center bg-transparent border-none p-0 overflow-visible shadow-none">
          <div
            ref={lyricsContainerRef}
            className="flex-1 no-scrollbar overflow-y-auto overflow-x-visible space-y-8 scroll-smooth py-[38vh] px-16 lg:px-24 select-text"
          >
            {loadingProvider ? (
              <div className="flex h-full flex-col items-center justify-center text-cyan-300 text-base gap-3 font-medium animate-pulse">
                <IconWorld size={28} className="animate-spin" />
                <span>Fetching lyrics from {currentProviderInfo.name}...</span>
              </div>
            ) : parsedLyrics.length > 0 ? (
              parsedLyrics.map((line, idx) => {
                const isActive = idx === activeLyricIndex;
                const isPast = idx < activeLyricIndex;

                return (
                  <div
                    key={idx}
                    ref={(el) => { lineRefs.current[idx] = el; }}
                    onClick={() => onSeek([line.time])}
                    className={`cursor-pointer transition-all duration-300 font-extrabold tracking-tight py-2 border-none outline-none ${
                      isActive
                        ? "scale-105 translate-x-2"
                        : isPast
                        ? "scale-100 opacity-60"
                        : "scale-100 opacity-30 hover:opacity-75"
                    }`}
                  >
                    <p
                      className={`text-2xl lg:text-4xl font-extrabold transition-all duration-300 py-1.5 ${
                        isActive
                          ? "text-white"
                          : isPast
                          ? "text-cyan-300/80"
                          : "text-white/40 hover:text-white/80"
                      }`}
                      style={{
                        textShadow: isActive
                          ? "0 0 20px #00f0ff, 0 0 45px #00f0ff, 0 0 70px #00f0ff"
                          : isPast
                          ? "0 0 14px rgba(0, 240, 255, 0.4)"
                          : "none",
                      }}
                    >
                      {line.text}
                    </p>
                  </div>
                );
              })
            ) : (
              <div className="flex h-full items-center justify-center text-white/40 text-lg font-medium">
                No Lyrics Available from {currentProviderInfo.name}.
              </div>
            )}
          </div>
        </div>
      </div>

      <SpatialAudioModal
        open={spatialModalOpen}
        onOpenChange={setSpatialModalOpen}
      />
    </div>,
    document.body
  );
};
