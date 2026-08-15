import React, { useState } from "react";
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
  IconList,
  IconMaximize,
  IconLineDashed,
  IconX,
  IconRipple,
  IconDots,
  Icon3dCubeSphere,
  IconPin,
  IconCheck,
} from "@tabler/icons-react";
import { convertTime } from "@/lib/helpers";
import { Song } from "@/context/playerContext";
import { spatialEngine } from "@/lib/spatialAudioEngine";

interface MiniPlayerProps {
  song: Song | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  seekPosition: number;
  duration: number;
  onSeek: (value: number[]) => void;
  onExpandNormal: () => void;
  onExpandFullScreen: () => void;
  onMinimize: () => void;
  onClose: () => void;
  onToggleLyrics: () => void;
  onToggleQueue: () => void;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  song,
  isPlaying,
  onPlayPause,
  onNext,
  onPrevious,
  seekPosition,
  duration,
  onSeek,
  onExpandNormal,
  onExpandFullScreen,
  onMinimize,
  onClose,
  onToggleLyrics,
  onToggleQueue,
}) => {
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [alwaysOnTop, setAlwaysOnTop] = useState(true);

  const coverUrl = song?.album?.cover
    ? song.album.cover.includes("://")
      ? song.album.cover
      : `wora://${song.album.cover}`
    : "/coverArt.png";

  const timeRemaining = Math.max(0, duration - seekPosition);

  const toggleAlwaysOnTop = () => {
    const nextState = !alwaysOnTop;
    setAlwaysOnTop(nextState);
    if (window.ipc) {
      window.ipc.send("setAlwaysOnTop", nextState);
    }
  };

  return (
    <div className="drag fixed inset-0 flex h-full w-full select-none flex-col justify-between p-3.5 text-white overflow-hidden bg-[#161214] border border-white/10">
      {/* Top Header Row with Window Actions */}
      <div className="flex items-center justify-between no-drag pb-1">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-cyan-400 font-mono tracking-wider">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
          MUSICURSE MINI
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            onClick={onMinimize}
            className="h-5 w-5 p-0 rounded-md hover:bg-white/10 text-white/60"
            title="Minimize"
          >
            <IconLineDashed size={12} />
          </Button>

          <Button
            variant="ghost"
            onClick={onExpandFullScreen}
            className="h-5 w-5 p-0 rounded-md hover:bg-white/10 text-white/60"
            title="Full Screen Stage"
          >
            <IconMaximize size={12} />
          </Button>

          <Button
            variant="ghost"
            onClick={onClose}
            className="h-5 w-5 p-0 rounded-md hover:bg-red-500/80 text-white"
            title="Close"
          >
            <IconX size={12} />
          </Button>
        </div>
      </div>

      {/* Main Track Info Row */}
      <div className="flex items-center gap-3 my-0.5">
        <div className="relative h-13 w-13 shrink-0 overflow-hidden rounded-lg shadow-lg border border-white/10">
          <Image
            src={coverUrl}
            alt={song?.name || "Track"}
            fill
            className="object-cover"
          />
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-bold truncate text-white">
            {song?.name || "No Song Playing"}
          </h4>
          <p className="text-[11px] truncate text-white/70">
            {song?.artist || "Artist"} — {song?.album?.name || "Album"}
          </p>

          <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-mono text-cyan-300">
            <IconRipple size={12} /> Lossless
          </div>
        </div>
      </div>

      {/* Timeline Scrubber */}
      <div className="space-y-1">
        <Slider
          value={[seekPosition]}
          onValueChange={onSeek}
          max={duration || 1}
          step={0.1}
          className="no-drag h-1.5"
        />
        <div className="flex justify-between text-[10px] font-mono text-white/50 px-0.5">
          <span>{convertTime(seekPosition)}</span>
          <span>-{convertTime(timeRemaining)}</span>
        </div>
      </div>

      {/* Bottom Control Bar */}
      <div className="no-drag flex items-center justify-between pt-0.5 relative">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            className="h-7 w-7 p-0 text-white/70 hover:text-white"
          >
            <IconVolume size={15} />
          </Button>

          <Button
            variant="ghost"
            onClick={() => setShowOptionsMenu(!showOptionsMenu)}
            className="h-7 w-7 p-0 text-white/70 hover:text-white relative cursor-pointer"
            title="Options"
          >
            <IconDots size={15} />
          </Button>

          {/* Options Popover Menu */}
          {showOptionsMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowOptionsMenu(false)}
              />
              <div className="absolute left-0 bottom-9 z-50 w-52 rounded-xl bg-black/95 border border-cyan-500/30 p-2 shadow-2xl backdrop-blur-2xl text-xs space-y-1 animate-in fade-in zoom-in-95">
                <div className="px-2 py-1 border-b border-white/10 font-bold text-[10px] text-cyan-400 uppercase tracking-wider font-mono">
                  MusiCurse Options
                </div>

                <button
                  onClick={() => {
                    onExpandFullScreen();
                    setShowOptionsMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/10 text-left text-white text-xs cursor-pointer"
                >
                  <IconMaximize size={14} className="text-cyan-400" /> Fullscreen Stage
                </button>

                <button
                  onClick={() => {
                    toggleAlwaysOnTop();
                    setShowOptionsMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-white/10 text-left text-white text-xs cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <IconPin size={14} className="text-pink-400" /> Always On Top
                  </span>
                  {alwaysOnTop && <IconCheck size={14} className="text-cyan-400" />}
                </button>

                <button
                  onClick={() => {
                    spatialEngine.updateState({
                      enabled: !spatialEngine.getState().enabled,
                    });
                    setShowOptionsMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-white/10 text-left text-white text-xs cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Icon3dCubeSphere size={14} className="text-purple-400" /> 3D Spatial Audio
                  </span>
                  {spatialEngine.getState().enabled && (
                    <IconCheck size={14} className="text-cyan-400" />
                  )}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={onPrevious}
            className="h-8 w-8 p-0 text-white/80 hover:text-white"
          >
            <IconPlayerSkipBack size={17} fill="currentColor" />
          </Button>

          <Button
            variant="ghost"
            onClick={onPlayPause}
            className="h-8 w-8 p-0 rounded-full bg-white text-black hover:bg-white/90 shadow-md flex items-center justify-center cursor-pointer"
          >
            {isPlaying ? (
              <IconPlayerPause size={18} fill="currentColor" />
            ) : (
              <IconPlayerPlay size={18} fill="currentColor" className="ml-0.5" />
            )}
          </Button>

          <Button
            variant="ghost"
            onClick={onNext}
            className="h-8 w-8 p-0 text-white/80 hover:text-white"
          >
            <IconPlayerSkipForward size={17} fill="currentColor" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            onClick={onToggleLyrics}
            className="h-7 w-7 p-0 text-white/70 hover:text-white"
            title="Lyrics"
          >
            <IconMessage size={15} />
          </Button>
          <Button
            variant="ghost"
            onClick={onToggleQueue}
            className="h-7 w-7 p-0 text-white/70 hover:text-white"
            title="Queue"
          >
            <IconList size={15} />
          </Button>
        </div>
      </div>
    </div>
  );
};
