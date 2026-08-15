import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import Image from "next/image";
import {
  IconX,
  IconArrowsMaximize,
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
import { Badge } from "@/components/ui/badge";

interface SideLyricsPanelProps {
  open: boolean;
  onClose: () => void;
  onOpenFullScreen: () => void;
  song: Song | null;
  lyricsText?: string | null;
  seekPosition: number;
  duration: number;
  onSeek: (time: number) => void;
  isPlaying: boolean;
}

export const SideLyricsPanel: React.FC<SideLyricsPanelProps> = ({
  open,
  onClose,
  onOpenFullScreen,
  song,
  lyricsText: initialLyrics,
  seekPosition,
  duration,
  onSeek,
  isPlaying,
}) => {
  const lyricsContainerRef = useRef<HTMLDivElement | null>(null);
  const [slotEl, setSlotEl] = useState<HTMLElement | null>(null);

  const [activeProvider, setActiveProvider] = useState<LyricsProviderId>("lrclib");
  const [showProviderMenu, setShowProviderMenu] = useState(false);
  const [fetchedLyrics, setFetchedLyrics] = useState<string | null>(null);
  const [loadingProvider, setLoadingProvider] = useState(false);

  // High-precision 60fps clock for sub-millisecond lyric sync
  const [smoothTime, setSmoothTime] = useState(seekPosition);
  const [syncOffset, setSyncOffset] = useState(0);
  const [showSyncControls, setShowSyncControls] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("musicurse_lyrics_provider") as LyricsProviderId;
      if (saved && LYRICS_PROVIDERS.some((p) => p.id === saved)) {
        setActiveProvider(saved);
      }
      const slot = document.getElementById("side-lyrics-slot");
      if (slot) {
        slot.style.transition = "width 500ms cubic-bezier(0.16, 1, 0.3, 1), margin 500ms cubic-bezier(0.16, 1, 0.3, 1)";
        setSlotEl(slot);
      }
    }
  }, []);

  // Update target slot width smoothly on open/close toggle
  useEffect(() => {
    if (typeof window === "undefined") return;
    const slot = slotEl || document.getElementById("side-lyrics-slot");
    if (!slot) return;

    if (open) {
      slot.style.width = "380px";
      slot.style.minWidth = "380px";
      slot.style.marginLeft = "0px";
    } else {
      slot.style.width = "0px";
      slot.style.minWidth = "0px";
      slot.style.marginLeft = "0px";
    }

    return () => {
      const targetSlot = document.getElementById("side-lyrics-slot");
      if (targetSlot) {
        targetSlot.style.width = "0px";
        targetSlot.style.minWidth = "0px";
        targetSlot.style.marginLeft = "0px";
      }
    };
  }, [open, slotEl]);

  // AUTOMATIC LYRICS FETCHING on mount, song change, open toggle, or provider switch
  useEffect(() => {
    if (!open || !song) return;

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
  }, [open, song?.id, activeProvider, duration]);

  const handleSelectProvider = (providerId: LyricsProviderId) => {
    setActiveProvider(providerId);
    localStorage.setItem("musicurse_lyrics_provider", providerId);
    setShowProviderMenu(false);
  };

  // 60FPS High-Precision Animation Loop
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

  const coverUrl = song?.album?.cover
    ? song.album.cover.includes("://")
      ? song.album.cover
      : `wora://${song.album.cover}`
    : "/coverArt.png";

  const effectiveLyrics = fetchedLyrics !== null ? fetchedLyrics : initialLyrics;
  const parsedLyrics: LyricLine[] = parseLyrics(effectiveLyrics || "", duration);
  const effectiveTime = Math.max(0, smoothTime + syncOffset);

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

  const currentProviderInfo = LYRICS_PROVIDERS.find((p) => p.id === activeProvider) || LYRICS_PROVIDERS[0];

  const content = (
    <div
      className={`h-full w-[380px] flex flex-col justify-between text-white select-none overflow-hidden bg-black/80 backdrop-blur-3xl border border-white/15 rounded-2xl shadow-2xl font-sans relative transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        open
          ? "opacity-100 scale-100 translate-x-0"
          : "opacity-0 scale-95 translate-x-8 pointer-events-none"
      }`}
    >
      {/* Ambient Moving Mesh Background matching current track */}
      <AmbientMeshBackground coverUrl={coverUrl} />

      {/* Top Header Bar */}
      <div className="relative z-30 flex items-center justify-between p-4 border-b border-white/10 bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-white/20 shadow-md shrink-0">
            <Image
              src={coverUrl}
              alt={song?.name || "Track"}
              fill
              className="object-cover"
            />
          </div>
          <div className="overflow-hidden space-y-0.5">
            <h3 className="text-xs font-bold text-white truncate drop-shadow">
              {song?.name || "No Track Playing"}
            </h3>
            <p className="text-[11px] text-white/70 truncate font-medium">
              {song?.artist || "Unknown Artist"}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenFullScreen}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/25 text-[11px] font-semibold text-cyan-300 backdrop-blur-md cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-md"
            title="Expand to Fullscreen Stage"
          >
            <IconArrowsMaximize size={14} />
            <span>Fullscreen</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 flex items-center justify-center rounded-full border border-white/20 bg-white/10 hover:bg-white/25 text-white cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-md"
            title="Close Lyrics Panel"
          >
            <IconX size={15} />
          </button>
        </div>
      </div>

      {/* Lyrics Body Container */}
      <div className="relative z-20 flex-1 overflow-hidden flex flex-col justify-center">
        <div
          ref={lyricsContainerRef}
          className="flex-1 no-scrollbar overflow-y-auto space-y-6 scroll-smooth py-[25vh] px-6 select-text"
        >
          {loadingProvider ? (
            <div className="flex h-full flex-col items-center justify-center text-cyan-300 text-xs gap-2 font-medium animate-pulse">
              <IconWorld size={20} className="animate-spin" />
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
                  onClick={() => onSeek(line.time)}
                  className={`cursor-pointer transition-all duration-300 font-extrabold tracking-tight py-1 border-none outline-none ${
                    isActive
                      ? "scale-105 translate-x-2"
                      : isPast
                      ? "scale-100 opacity-60"
                      : "scale-100 opacity-30 hover:opacity-75"
                  }`}
                >
                  <p
                    className={`text-lg lg:text-xl font-extrabold transition-all duration-300 ${
                      isActive
                        ? "text-white"
                        : isPast
                        ? "text-cyan-300/80"
                        : "text-white/40 hover:text-white/80"
                    }`}
                    style={{
                      textShadow: isActive
                        ? "0 0 18px #00f0ff, 0 0 35px #00f0ff"
                        : isPast
                        ? "0 0 10px rgba(0, 240, 255, 0.4)"
                        : "none",
                    }}
                  >
                    {line.text}
                  </p>
                </div>
              );
            })
          ) : (
            <div className="flex h-full items-center justify-center text-white/40 text-xs font-medium">
              No Lyrics Available from {currentProviderInfo.name}.
            </div>
          )}
        </div>
      </div>

      {/* Bottom Footer Bar with Source Dropdown & Sync Calibration */}
      <div className="relative z-30 p-3 px-4 border-t border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-between text-xs text-white/60">
        {/* Source Dropdown Button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowProviderMenu(!showProviderMenu)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/25 text-cyan-300 text-[10px] font-bold cursor-pointer transition-all shadow-sm"
          >
            <IconWorld size={13} />
            <span>Source: {currentProviderInfo.name}</span>
            <IconChevronDown size={12} />
          </button>

          {showProviderMenu && (
            <div className="absolute left-0 bottom-9 z-50 w-52 p-1.5 rounded-xl bg-black/95 border border-cyan-500/40 backdrop-blur-2xl shadow-2xl animate-in fade-in zoom-in-95 flex flex-col gap-1">
              <div className="px-2 py-1 text-[10px] font-mono text-cyan-300/70 border-b border-white/10 uppercase tracking-wider font-bold">
                Select Lyrics Provider
              </div>
              {LYRICS_PROVIDERS.map((prov) => {
                const isSelected = activeProvider === prov.id;
                return (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => handleSelectProvider(prov.id)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer text-left ${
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

        {/* Offset Calibration Button */}
        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSyncControls(!showSyncControls)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white cursor-pointer transition-all text-[10px]"
          >
            <IconAdjustmentsHorizontal size={13} />
            <span>Offset: {syncOffset > 0 ? `+${syncOffset.toFixed(1)}s` : `${syncOffset.toFixed(1)}s`}</span>
          </button>

          {showSyncControls && (
            <div className="absolute right-0 bottom-9 z-50 flex items-center gap-1.5 p-2 rounded-xl bg-black/95 border border-cyan-500/40 backdrop-blur-2xl shadow-2xl animate-in fade-in zoom-in-95">
              <button
                type="button"
                onClick={() => setSyncOffset((prev) => Math.max(-5, parseFloat((prev - 0.2).toFixed(1))))}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title="Lyrics 0.2s Earlier"
              >
                <IconMinus size={12} />
              </button>
              <span className="text-[11px] font-mono font-bold px-1.5 text-cyan-300 min-w-[45px] text-center">
                {syncOffset > 0 ? `+${syncOffset.toFixed(1)}s` : `${syncOffset.toFixed(1)}s`}
              </span>
              <button
                type="button"
                onClick={() => setSyncOffset((prev) => Math.min(5, parseFloat((prev + 0.2).toFixed(1))))}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title="Lyrics 0.2s Later"
              >
                <IconPlus size={12} />
              </button>
              <button
                type="button"
                onClick={() => setSyncOffset(0)}
                className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 cursor-pointer"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return slotEl ? ReactDOM.createPortal(content, slotEl) : null;
};
