import React, { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import {
  Icon3dCubeSphere,
  IconSparkles,
  IconHeadphones,
  IconVolume2,
  IconActivity,
  IconDisc,
  IconPower,
} from "@tabler/icons-react";
import {
  spatialEngine,
  SpatialAudioState,
  SPATIAL_PRESETS,
  SpatialPresetId,
} from "@/lib/spatialAudioEngine";

interface SpatialAudioModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SpatialAudioModal: React.FC<SpatialAudioModalProps> = ({
  open,
  onOpenChange,
}) => {
  const [state, setState] = useState<SpatialAudioState>(spatialEngine.getState());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync state with engine
  const updateEngine = (partial: Partial<SpatialAudioState>) => {
    spatialEngine.updateState(partial);
    setState(spatialEngine.getState());
  };

  // Soundstage Radar Canvas Renderer
  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animFrame: number;
    const render = () => {
      const currentState = spatialEngine.getState();
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Dark Glowing Grid Base
      ctx.fillStyle = "#090d16";
      ctx.fillRect(0, 0, w, h);

      // Radar Concentric Circles
      ctx.strokeStyle = currentState.enabled ? "rgba(0, 240, 255, 0.25)" : "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      [30, 60, 90, 120].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Listener Center Dot (User Head)
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();

      // Sound Node Position Mapping (-10 to +10 meters mapped to canvas radius)
      const scale = 12;
      const nodeX = cx + currentState.sourceX * scale;
      const nodeY = cy + currentState.sourceZ * scale;

      if (currentState.enabled) {
        // Glowing Soundstage Node
        const grad = ctx.createRadialGradient(nodeX, nodeY, 2, nodeX, nodeY, 20);
        grad.addColorStop(0, "#00f0ff");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(nodeX, nodeY, 20, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#00f0ff";
        ctx.beginPath();
        ctx.arc(nodeX, nodeY, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      animFrame = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animFrame);
  }, [open, state.enabled]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="z-[999999] max-w-2xl bg-black/95 text-white border border-cyan-500/40 p-6 rounded-3xl backdrop-blur-2xl shadow-2xl overflow-hidden font-sans">
        <DialogHeader className="flex flex-row items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
              <Icon3dCubeSphere size={24} />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-white tracking-wide">
                MusiCurse 3D Spatial Audio
              </DialogTitle>
              <p className="text-xs text-white/50">
                Immersive 3D soundstage, 8D auto-orbiting & acoustic enhancement
              </p>
            </div>
          </div>

          {/* Master ON / OFF Switch */}
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
            <span className={`text-xs font-mono font-bold ${state.enabled ? "text-cyan-400" : "text-white/40"}`}>
              {state.enabled ? "SPATIAL ON" : "BYPASSED"}
            </span>
            <Switch
              checked={state.enabled}
              onCheckedChange={(enabled) => updateEngine({ enabled })}
            />
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          {/* Left Column: Interactive Soundstage Visualizer & Presets */}
          <div className="space-y-4">
            <div className="relative flex flex-col items-center justify-center p-4 rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
              <span className="text-[10px] font-mono uppercase text-cyan-400 mb-2 tracking-wider">
                Real-Time 3D Soundstage Radar
              </span>
              <canvas
                ref={canvasRef}
                width={280}
                height={260}
                className="rounded-xl shadow-inner border border-white/10"
              />
              <span className="text-[10px] text-white/40 mt-2 font-mono">
                Center Dot = Listener Head • Blue Orb = 3D Sound Position
              </span>
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-white/70">Quick Spatial Presets</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  "concert-hall-3d",
                  "8d-orbiting",
                  "cyberpunk-arena",
                  "immersive-theater",
                  "binaural-alpha",
                  "deep-space-echo",
                ].map((id) => {
                  const preset = SPATIAL_PRESETS[id as SpatialPresetId];
                  const isActive = state.preset === id;
                  return (
                    <Button
                      key={id}
                      variant="ghost"
                      onClick={() => updateEngine({ preset: id as SpatialPresetId })}
                      className={`text-xs justify-start h-9 px-3 rounded-xl border text-left truncate ${
                        isActive
                          ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-bold"
                          : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10"
                      }`}
                    >
                      {preset.name}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Easy Effect Switches & Sliders */}
          <div className="space-y-5">
            {/* Feature Switches */}
            <div className="space-y-3 p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold flex items-center gap-2 text-white">
                  <IconHeadphones size={16} className="text-cyan-400" /> 7.1 Virtual Surround
                </span>
                <Switch
                  checked={state.virtualSurround71}
                  onCheckedChange={(virtualSurround71) => updateEngine({ virtualSurround71 })}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold flex items-center gap-2 text-white">
                  <IconDisc size={16} className="text-pink-400" /> 8D Auto-Orbiting Trajectory
                </span>
                <Switch
                  checked={state.orbitEnabled}
                  onCheckedChange={(orbitEnabled) => updateEngine({ orbitEnabled })}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold flex items-center gap-2 text-white">
                  <IconActivity size={16} className="text-purple-400" /> Binaural Brainwave Beats
                </span>
                <Switch
                  checked={state.binauralEnabled}
                  onCheckedChange={(binauralEnabled) => updateEngine({ binauralEnabled })}
                />
              </div>
            </div>

            {/* Simple Sliders */}
            <div className="space-y-4 p-4 rounded-2xl bg-white/5 border border-white/10">
              {/* Bass Boost Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-white/80">Sub-Bass Boost</span>
                  <span className="font-mono text-cyan-400 font-bold">{state.bassBoost} dB</span>
                </div>
                <Slider
                  value={[state.bassBoost]}
                  onValueChange={(val) => updateEngine({ bassBoost: val[0], preset: "custom" })}
                  max={15}
                  step={1}
                  className="h-2"
                />
              </div>

              {/* Spatial Clarity Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-white/80">Acoustic Clarity</span>
                  <span className="font-mono text-cyan-400 font-bold">{state.spatialClarity} dB</span>
                </div>
                <Slider
                  value={[state.spatialClarity]}
                  onValueChange={(val) => updateEngine({ spatialClarity: val[0], preset: "custom" })}
                  max={12}
                  step={1}
                  className="h-2"
                />
              </div>

              {/* Reverb Wetness Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-white/80">Room Reverb Echo</span>
                  <span className="font-mono text-cyan-400 font-bold">{Math.round(state.reverbWet * 100)}%</span>
                </div>
                <Slider
                  value={[state.reverbWet]}
                  onValueChange={(val) => updateEngine({ reverbWet: val[0], preset: "custom" })}
                  max={1.0}
                  step={0.05}
                  className="h-2"
                />
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
