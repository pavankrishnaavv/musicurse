import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import {
  IconPlayerPlay,
  IconPlayerPause,
  IconPlayerSkipBack,
  IconPlayerSkipForward,
  IconVolume,
  IconMessage,
  IconLineDashed,
  IconX,
  IconRipple,
  IconDots,
  IconMaximize,
  Icon3dCubeSphere,
  IconPin,
  IconCheck,
  IconGripHorizontal,
} from "@tabler/icons-react";
import { convertTime, parseLyrics, LyricLine, fetchLyrics } from "@/lib/helpers";

export default function MiniPlayerPage() {
  const [song, setSong] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [seekPosition, setSeekPosition] = useState(0);
  const [duration, setDuration] = useState(180);
  const [volume, setVolume] = useState(1.0);
  const [lyrics, setLyrics] = useState<string | null>(null);
  const [showLyrics, setShowLyrics] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [alwaysOnTop, setAlwaysOnTop] = useState(true);

  const lyricsRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<(HTMLParagraphElement | null)[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.ipc) return;

    // Immediately request current player state from main window as soon as mini window mounts
    window.ipc.send("requestPlayerState", true);

    const removeStateListener = window.ipc.on("playerStateUpdate", (data: any) => {
      if (!data) return;
      if (data.song) setSong(data.song);
      if (typeof data.isPlaying === "boolean") setIsPlaying(data.isPlaying);
      if (typeof data.seekPosition === "number") setSeekPosition(data.seekPosition);
      if (typeof data.duration === "number" && data.duration > 0) setDuration(data.duration);
      if (typeof data.volume === "number") setVolume(data.volume);
      if (data.lyrics !== undefined && data.lyrics) setLyrics(data.lyrics);
    });

    return () => {
      if (removeStateListener) removeStateListener();
    };
  }, []);

  // Automatic Lyrics Fetching for Mini Player
  useEffect(() => {
    if (!song) return;
    let isCancelled = false;

    fetchLyrics(
      song.name,
      duration || song.duration || 0,
      song.artist,
      song.name,
      song.album?.name,
      "lrclib"
    ).then((res) => {
      if (!isCancelled && res) {
        setLyrics(res);
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [song?.id, duration]);

  // Smooth local timeline progress ticker when playing
  useEffect(() => {
    if (!isPlaying) return;

    const ticker = setInterval(() => {
      setSeekPosition((prev) => {
        if (duration > 0 && prev < duration) {
          return Math.min(duration, prev + 0.1);
        }
        return prev;
      });
    }, 100);

    return () => clearInterval(ticker);
  }, [isPlaying, duration]);

  const parsedLyrics: LyricLine[] = parseLyrics(lyrics || "", duration);
  const timeRemaining = Math.max(0, duration - seekPosition);

  // Active lyric line calculation
  const activeLyricIndex = parsedLyrics.findIndex((line, idx) => {
    const nextLine = parsedLyrics[idx + 1];
    return (
      seekPosition >= line.time && (!nextLine || seekPosition < nextLine.time)
    );
  });

  // Mathematical Pixel-Exact Centering for Active Lyric Line in Mini Player
  useEffect(() => {
    if (activeLyricIndex >= 0 && lyricsRef.current) {
      const container = lyricsRef.current;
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

  const sendCommand = (cmd: string, payload?: any) => {
    if (window.ipc) {
      window.ipc.send("playerCommand", { cmd, payload });
    }
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    sendCommand("playPause");
  };

  const handleNext = () => sendCommand("next");
  const handlePrevious = () => sendCommand("previous");
  const handleSeek = (val: number[]) => {
    setSeekPosition(val[0]);
    sendCommand("seek", val[0]);
  };

  const handleClose = () => {
    if (window.ipc) window.ipc.send("closeMiniPlayer", true);
  };

  const handleMinimize = () => {
    if (window.ipc) window.ipc.send("minimizeWindow", true);
  };

  const handleFullscreenStage = () => {
    sendCommand("expandFullscreen");
  };

  const toggleAlwaysOnTop = () => {
    const next = !alwaysOnTop;
    setAlwaysOnTop(next);
    if (window.ipc) window.ipc.send("setAlwaysOnTop", next);
  };

  const coverUrl = song?.album?.cover
    ? song.album.cover.includes("://")
      ? song.album.cover
      : `wora://${song.album.cover}`
    : "/coverArt.png";

  return (
    <div className="fixed inset-0 flex h-screen w-screen select-none flex-col justify-between p-0 text-white bg-[#120d10] border border-white/20 shadow-2xl overflow-hidden font-sans">
      {/* Dedicated Drag Handle Top Bar */}
      <div className="drag h-9 flex items-center justify-between px-3 bg-black/50 border-b border-white/10 select-none cursor-grab active:cursor-grabbing hover:bg-black/70 transition-colors">
        <div className="flex items-center gap-2 text-[10px] font-bold text-cyan-400 font-mono tracking-wider">
          <IconGripHorizontal size={14} className="text-white/40" />
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
          <span>MUSICURSE MINI</span>
        </div>

        {/* Window Controls */}
        <div className="no-drag flex items-center gap-1">
          <Button
            variant="ghost"
            onClick={handleMinimize}
            className="h-7 w-7 p-1 rounded-lg hover:bg-white/15 text-white/70 flex items-center justify-center cursor-pointer transition-colors"
            title="Minimize"
          >
            <IconLineDashed size={14} />
          </Button>

          <Button
            variant="ghost"
            onClick={handleFullscreenStage}
            className="h-7 w-7 p-1 rounded-lg hover:bg-cyan-500/20 text-cyan-400 flex items-center justify-center cursor-pointer transition-colors"
            title="Full Screen Immersive Stage"
          >
            <IconMaximize size={14} />
          </Button>

          <Button
            variant="ghost"
            onClick={handleClose}
            className="h-7 w-7 p-1 rounded-lg hover:bg-red-500/80 text-white flex items-center justify-center cursor-pointer transition-colors"
            title="Close Mini Player"
          >
            <IconX size={14} />
          </Button>
        </div>
      </div>

      {/* Main Content Area (Track Info / Mini Lyrics) */}
      <div className="px-3.5 pt-2 flex-1 flex flex-col justify-between">
        {showLyrics ? (
          <div className="no-drag relative h-20 w-full overflow-hidden rounded-xl bg-transparent border-none p-1 text-center flex flex-col justify-center">
            <div
              ref={lyricsRef}
              className="h-full no-scrollbar overflow-y-auto space-y-2 py-3 scroll-smooth pr-1"
            >
              {parsedLyrics.length > 0 ? (
                parsedLyrics.map((line, idx) => {
                  const isActive = idx === activeLyricIndex;
                  return (
                    <p
                      key={idx}
                      ref={(el) => { lineRefs.current[idx] = el; }}
                      onClick={() => handleSeek([line.time])}
                      className={`cursor-pointer transition-all duration-300 font-bold ${
                        isActive
                          ? "text-sm text-cyan-300 scale-105"
                          : "text-xs text-white/40 hover:text-white/70"
                      }`}
                    >
                      {line.text}
                    </p>
                  );
                })
              ) : (
                <p className="text-xs text-white/40 pt-4">No Synced Lyrics</p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 my-0.5">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl shadow-lg border border-white/10">
              <Image
                src={coverUrl}
                alt={song?.name || "Track"}
                fill
                className="object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold truncate text-white">
                {song?.name || "No Track Selected"}
              </h4>
              <p className="text-[11px] truncate text-white/70">
                {song?.artist || "Unknown Artist"} — {song?.album?.name || "Album"}
              </p>

              <div className="flex items-center gap-2 mt-0.5 text-[9px] font-mono text-cyan-300">
                <span className="flex items-center gap-1">
                  <IconRipple size={12} /> Lossless
                </span>

                {/* Animated Live Spectrum Equalizer Bars */}
                {isPlaying && (
                  <div className="flex items-end gap-0.5 h-3 px-1">
                    <span className="w-0.5 bg-cyan-400 animate-pulse h-full rounded-full" />
                    <span className="w-0.5 bg-purple-400 animate-ping h-3/4 rounded-full" />
                    <span className="w-0.5 bg-pink-400 animate-bounce h-2/3 rounded-full" />
                    <span className="w-0.5 bg-cyan-400 animate-pulse h-full rounded-full" />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Scrubber Timeline */}
        <div className="space-y-1 my-1">
          <Slider
            value={[seekPosition]}
            onValueChange={handleSeek}
            max={duration || 1}
            step={0.1}
            className="no-drag h-1.5 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono text-white/50 px-0.5">
            <span>{convertTime(seekPosition)}</span>
            <span>-{convertTime(timeRemaining)}</span>
          </div>
        </div>

        {/* Bottom Playback Control Buttons */}
        <div className="no-drag flex items-center justify-between pb-2 relative">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              onClick={() => setShowOptions(!showOptions)}
              className="h-8 w-8 p-1.5 rounded-lg hover:bg-white/15 text-white/70 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              title="Options"
            >
              <IconDots size={16} />
            </Button>

            {showOptions && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowOptions(false)}
                />
                <div className="absolute left-0 bottom-10 z-50 w-52 rounded-xl bg-black/95 border border-cyan-500/40 p-2 shadow-2xl backdrop-blur-2xl text-xs space-y-1 animate-in fade-in zoom-in-95">
                  <div className="px-2 py-1 border-b border-white/10 font-bold text-[10px] text-cyan-400 uppercase tracking-wider font-mono">
                    MusiCurse Mini Options
                  </div>

                  <button
                    onClick={() => {
                      handleFullscreenStage();
                      setShowOptions(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-white text-xs cursor-pointer"
                  >
                    <IconMaximize size={14} className="text-cyan-400" /> Fullscreen Immersive Stage
                  </button>

                  <button
                    onClick={() => {
                      toggleAlwaysOnTop();
                      setShowOptions(false);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-white text-xs cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <IconPin size={14} className="text-pink-400" /> Always On Top
                    </span>
                    {alwaysOnTop && <IconCheck size={14} className="text-cyan-400" />}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Primary Playback Controls */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={handlePrevious}
              className="h-8 w-8 p-1 rounded-lg hover:bg-white/15 text-white/80 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <IconPlayerSkipBack size={18} fill="currentColor" />
            </Button>

            <Button
              variant="ghost"
              onClick={handlePlayPause}
              className="h-9 w-9 p-1 rounded-full bg-white text-black hover:bg-white/90 shadow-md flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
            >
              {isPlaying ? (
                <IconPlayerPause size={19} fill="currentColor" />
              ) : (
                <IconPlayerPlay size={19} fill="currentColor" className="ml-0.5" />
              )}
            </Button>

            <Button
              variant="ghost"
              onClick={handleNext}
              className="h-8 w-8 p-1 rounded-lg hover:bg-white/15 text-white/80 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <IconPlayerSkipForward size={18} fill="currentColor" />
            </Button>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              onClick={() => setShowLyrics(!showLyrics)}
              className={`h-8 w-8 p-1.5 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                showLyrics ? "bg-cyan-500/20 text-cyan-400 font-bold" : "text-white/70 hover:bg-white/15 hover:text-white"
              }`}
              title="Toggle Mini Lyrics"
            >
              <IconMessage size={16} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
