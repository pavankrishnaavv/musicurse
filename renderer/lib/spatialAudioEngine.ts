/**
 * MusiCurse 3D Spatial Audio & Acoustic Environment Engine
 * Web Audio API based Spatializer with HRTF 3D Panning, Impulse Response Reverbs, 
 * 8D Auto-Orbit LFO, Binaural Beat Synthesizer, Virtual 7.1 Surround, & Real-time Audio Spectrum Analyser.
 */

export type ReverbEnvironment =
  | "none"
  | "concert-hall"
  | "cathedral"
  | "studio"
  | "amphitheater"
  | "outer-space"
  | "underwater"
  | "cyber-club"
  | "stadium"
  | "opera-house"
  | "jazz-lounge"
  | "anechoic-chamber";

export type SpatialPresetId =
  | "custom"
  | "concert-hall-3d"
  | "8d-orbiting"
  | "binaural-alpha"
  | "cyberpunk-arena"
  | "immersive-theater"
  | "deep-space-echo"
  | "studio-mastering"
  | "underwater-dream"
  | "stadium-rock"
  | "cathedral-reverb"
  | "binaural-gamma-focus"
  | "opera-grand-stage";

export type OrbitTrajectoryMode = "circular" | "figure8" | "quad-corners" | "spiral";
export type BinauralWaveformType = "sine" | "triangle" | "sawtooth";

export interface SpatialAudioState {
  enabled: boolean;
  preset: SpatialPresetId;

  // 1. 3D Panner Node Engine Parameters
  pannerModel: PanningModelType;
  distanceModel: DistanceModelType;
  sourceX: number; // -10 to 10 meters
  sourceY: number; // -10 to 10 meters
  sourceZ: number; // -10 to 10 meters
  refDistance: number; // 0.1 to 20 meters
  maxDistance: number; // 1 to 200 meters
  rolloffFactor: number; // 0 to 10
  coneInnerAngle: number; // 0 to 360 deg
  coneOuterAngle: number; // 0 to 360 deg
  coneOuterGain: number; // 0 to 1

  // 2. Room Acoustics & Reverberation
  environment: ReverbEnvironment;
  reverbWet: number; // 0 to 1
  reverbDecayTime: number; // 0.2 to 8.0 seconds
  reverbDamping: number; // 500 to 20000 Hz

  // 3. 8D Auto-Orbiting Trajectory LFO
  orbitEnabled: boolean;
  orbitMode: OrbitTrajectoryMode;
  orbitSpeed: number; // 0.02 to 3.0 Hz
  orbitRadiusX: number; // 1 to 12 meters
  orbitRadiusZ: number; // 1 to 12 meters
  orbitElevationWobble: boolean;
  orbitDirection: "cw" | "ccw";

  // 4. Binaural Brainwave Frequency Synthesizer
  binauralEnabled: boolean;
  binauralFreq: number; // 0.5 to 40 Hz
  binauralCarrierFreq: number; // 100 to 440 Hz
  binauralWaveform: BinauralWaveformType;
  binauralVolume: number; // 0 to 0.3

  // 5. Virtual 7.1 Surround & Spatial Width
  virtualSurround71: boolean;
  surroundDelayMs: number; // 5 to 60 ms
  stageWidth: number; // 0.5 to 3.0x

  // 6. Spatial Presence & EQ Boosts
  bassBoost: number; // 0 to 15 dB
  spatialClarity: number; // 0 to 12 dB (air clarity boost)
  masterSpatialGain: number; // 0.5 to 1.5

  // 7. Head Tracking & Listener Orientation
  listenerYaw: number; // -90 to +90 deg
  listenerPitch: number; // -90 to +90 deg
  listenerRoll: number; // -90 to +90 deg
}

export const DEFAULT_SPATIAL_STATE: SpatialAudioState = {
  enabled: false,
  preset: "concert-hall-3d",
  pannerModel: "HRTF",
  distanceModel: "inverse",
  sourceX: 0,
  sourceY: 1,
  sourceZ: -2.5,
  refDistance: 1,
  maxDistance: 100,
  rolloffFactor: 1.2,
  coneInnerAngle: 360,
  coneOuterAngle: 360,
  coneOuterGain: 0,
  environment: "concert-hall",
  reverbWet: 0.35,
  reverbDecayTime: 2.5,
  reverbDamping: 12000,
  orbitEnabled: false,
  orbitMode: "circular",
  orbitSpeed: 0.2,
  orbitRadiusX: 4.5,
  orbitRadiusZ: 4.5,
  orbitElevationWobble: true,
  orbitDirection: "cw",
  binauralEnabled: false,
  binauralFreq: 10,
  binauralCarrierFreq: 210,
  binauralWaveform: "sine",
  binauralVolume: 0.05,
  virtualSurround71: true,
  surroundDelayMs: 25,
  stageWidth: 1.2,
  bassBoost: 3,
  spatialClarity: 4,
  masterSpatialGain: 1.0,
  listenerYaw: 0,
  listenerPitch: 0,
  listenerRoll: 0,
};

export const SPATIAL_PRESETS: Record<SpatialPresetId, Partial<SpatialAudioState> & { name: string; description: string }> = {
  custom: {
    name: "Custom Roots",
    description: "Fully customizable user-defined spatial parameters",
  },
  "concert-hall-3d": {
    name: "Concert Hall 3D",
    description: "Balanced HRTF 3D stage depth with orchestral hall decay",
    enabled: true,
    preset: "concert-hall-3d",
    pannerModel: "HRTF",
    distanceModel: "inverse",
    sourceX: 0,
    sourceY: 1.5,
    sourceZ: -3.5,
    environment: "concert-hall",
    reverbWet: 0.38,
    reverbDecayTime: 2.8,
    orbitEnabled: false,
    virtualSurround71: true,
    bassBoost: 4,
    spatialClarity: 4,
  },
  "8d-orbiting": {
    name: "8D Auto-Orbiting",
    description: "Hypnotic 360° rotational 8D audio drifting around your head",
    enabled: true,
    preset: "8d-orbiting",
    pannerModel: "HRTF",
    distanceModel: "inverse",
    sourceX: 4,
    sourceY: 0,
    sourceZ: 0,
    environment: "studio",
    reverbWet: 0.22,
    orbitEnabled: true,
    orbitMode: "circular",
    orbitSpeed: 0.25,
    orbitRadiusX: 5,
    orbitRadiusZ: 5,
    virtualSurround71: true,
    bassBoost: 5,
  },
  "binaural-alpha": {
    name: "Binaural Alpha Focus",
    description: "10Hz Alpha frequency spatial beats for deep flow state & study",
    enabled: true,
    preset: "binaural-alpha",
    pannerModel: "HRTF",
    distanceModel: "inverse",
    sourceX: 0,
    sourceY: 0.5,
    sourceZ: -2,
    environment: "studio",
    reverbWet: 0.12,
    binauralEnabled: true,
    binauralFreq: 10,
    binauralCarrierFreq: 210,
    binauralWaveform: "sine",
    binauralVolume: 0.06,
    virtualSurround71: false,
    bassBoost: 2,
  },
  "cyberpunk-arena": {
    name: "Cyberpunk Club",
    description: "Heavy club sub-bass, bright spatial clarity & wide soundstage",
    enabled: true,
    preset: "cyberpunk-arena",
    pannerModel: "HRTF",
    distanceModel: "exponential",
    sourceX: 0,
    sourceY: 2,
    sourceZ: -4,
    environment: "cyber-club",
    reverbWet: 0.45,
    reverbDecayTime: 2.2,
    orbitEnabled: false,
    virtualSurround71: true,
    bassBoost: 8,
    spatialClarity: 6,
  },
  "immersive-theater": {
    name: "Immersive 7.1 Theater",
    description: "Cinematic surround sound with wide front soundstage & deep rear delay",
    enabled: true,
    preset: "immersive-theater",
    pannerModel: "HRTF",
    distanceModel: "linear",
    sourceX: 0,
    sourceY: 1,
    sourceZ: -5,
    environment: "amphitheater",
    reverbWet: 0.32,
    surroundDelayMs: 35,
    stageWidth: 1.8,
    virtualSurround71: true,
    bassBoost: 6,
  },
  "deep-space-echo": {
    name: "Deep Space Echo",
    description: "Ethereal cosmic reverbs & floating interstellar acoustics",
    enabled: true,
    preset: "deep-space-echo",
    pannerModel: "HRTF",
    distanceModel: "inverse",
    sourceX: -3,
    sourceY: 3,
    sourceZ: -8,
    environment: "outer-space",
    reverbWet: 0.6,
    reverbDecayTime: 6.0,
    orbitEnabled: true,
    orbitMode: "figure8",
    orbitSpeed: 0.1,
    virtualSurround71: true,
    bassBoost: 3,
  },
  "studio-mastering": {
    name: "Studio Mastering 3D",
    description: "Ultra-precise nearfield monitor positioning with transparent acoustics",
    enabled: true,
    preset: "studio-mastering",
    pannerModel: "HRTF",
    distanceModel: "inverse",
    sourceX: 0,
    sourceY: 0,
    sourceZ: -1.5,
    environment: "studio",
    reverbWet: 0.08,
    orbitEnabled: false,
    virtualSurround71: false,
    bassBoost: 0,
    spatialClarity: 2,
  },
  "underwater-dream": {
    name: "Underwater Dream",
    description: "Deep submerged acoustic reflections with ambient spiral orbit",
    enabled: true,
    preset: "underwater-dream",
    pannerModel: "equalpower",
    distanceModel: "inverse",
    sourceX: 0,
    sourceY: -2,
    sourceZ: -3,
    environment: "underwater",
    reverbWet: 0.7,
    reverbDecayTime: 3.5,
    orbitEnabled: true,
    orbitMode: "spiral",
    orbitSpeed: 0.15,
    virtualSurround71: true,
    bassBoost: 7,
  },
  "stadium-rock": {
    name: "Stadium Rock Arena",
    description: "Massive outdoor stadium echo with high dynamic range",
    enabled: true,
    preset: "stadium-rock",
    pannerModel: "HRTF",
    distanceModel: "exponential",
    sourceX: 0,
    sourceY: 4,
    sourceZ: -6,
    environment: "stadium",
    reverbWet: 0.52,
    reverbDecayTime: 4.0,
    virtualSurround71: true,
    bassBoost: 7,
  },
  "cathedral-reverb": {
    name: "Gothic Cathedral",
    description: "Vast architectural stone vault reflections with 5+ second decay",
    enabled: true,
    preset: "cathedral-reverb",
    pannerModel: "HRTF",
    distanceModel: "inverse",
    sourceX: 0,
    sourceY: 3,
    sourceZ: -7,
    environment: "cathedral",
    reverbWet: 0.65,
    reverbDecayTime: 5.5,
    virtualSurround71: true,
    bassBoost: 4,
  },
  "binaural-gamma-focus": {
    name: "Binaural Gamma Peak",
    description: "40Hz Gamma frequency waves for intense cognitive peak performance",
    enabled: true,
    preset: "binaural-gamma-focus",
    pannerModel: "HRTF",
    distanceModel: "inverse",
    sourceX: 0,
    sourceY: 0,
    sourceZ: -2,
    environment: "studio",
    reverbWet: 0.15,
    binauralEnabled: true,
    binauralFreq: 40,
    binauralCarrierFreq: 300,
    binauralWaveform: "triangle",
    binauralVolume: 0.08,
    virtualSurround71: true,
    bassBoost: 3,
  },
  "opera-grand-stage": {
    name: "Grand Opera House",
    description: "Vast acoustics with wide spatial presence & vocal clarity",
    enabled: true,
    preset: "opera-grand-stage",
    pannerModel: "HRTF",
    distanceModel: "inverse",
    sourceX: 0,
    sourceY: 2,
    sourceZ: -4.5,
    environment: "opera-house",
    reverbWet: 0.42,
    reverbDecayTime: 3.2,
    virtualSurround71: true,
    bassBoost: 4,
    spatialClarity: 6,
  },
};

class SpatialAudioEngine {
  private ctx: AudioContext | null = null;
  private inputNode: MediaElementAudioSourceNode | AudioNode | null = null;
  private pannerNode: PannerNode | null = null;
  private convolverNode: ConvolverNode | null = null;
  private dryGainNode: GainNode | null = null;
  private wetGainNode: GainNode | null = null;
  private bassFilterNode: BiquadFilterNode | null = null;
  private clarityFilterNode: BiquadFilterNode | null = null;
  private surroundDelayNode: DelayNode | null = null;
  private masterGainNode: GainNode | null = null;
  private compressorNode: DynamicsCompressorNode | null = null;
  private analyserNode: AnalyserNode | null = null;

  // 8D Orbit LFO state
  private orbitAnimFrame: number | null = null;
  private orbitAngle: number = 0;

  // Binaural Beat Generators
  private binauralLeftOsc: OscillatorNode | null = null;
  private binauralRightOsc: OscillatorNode | null = null;
  private binauralGainNode: GainNode | null = null;

  private state: SpatialAudioState = { ...DEFAULT_SPATIAL_STATE };
  private initialized = false;

  public getState(): SpatialAudioState {
    return { ...this.state };
  }

  public init(audioElement?: HTMLAudioElement | HTMLMediaElement): AudioContext {
    if (this.ctx && this.initialized) {
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return this.ctx;
    }

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioCtx();

    // Create Nodes
    this.pannerNode = this.ctx.createPanner();
    this.pannerNode.panningModel = this.state.pannerModel;
    this.pannerNode.distanceModel = this.state.distanceModel;
    this.pannerNode.refDistance = this.state.refDistance;
    this.pannerNode.maxDistance = this.state.maxDistance;
    this.pannerNode.rolloffFactor = this.state.rolloffFactor;
    this.pannerNode.coneInnerAngle = this.state.coneInnerAngle;
    this.pannerNode.coneOuterAngle = this.state.coneOuterAngle;
    this.pannerNode.coneOuterGain = this.state.coneOuterGain;

    this.convolverNode = this.ctx.createConvolver();
    this.dryGainNode = this.ctx.createGain();
    this.wetGainNode = this.ctx.createGain();
    this.bassFilterNode = this.ctx.createBiquadFilter();
    this.clarityFilterNode = this.ctx.createBiquadFilter();
    this.surroundDelayNode = this.ctx.createDelay();
    this.masterGainNode = this.ctx.createGain();
    this.compressorNode = this.ctx.createDynamicsCompressor();

    // Spectrum Analyser Node for Audio-Reactive BGM Lighting
    this.analyserNode = this.ctx.createAnalyser();
    this.analyserNode.fftSize = 256;
    this.analyserNode.smoothingTimeConstant = 0.8;

    // Configure EQ Filters
    this.bassFilterNode.type = "lowshelf";
    this.bassFilterNode.frequency.value = 120;
    this.bassFilterNode.gain.value = this.state.bassBoost;

    this.clarityFilterNode.type = "highshelf";
    this.clarityFilterNode.frequency.value = 8000;
    this.clarityFilterNode.gain.value = this.state.spatialClarity;

    this.surroundDelayNode.delayTime.value = this.state.surroundDelayMs / 1000;

    // Configure Compressor to prevent clipping & maintain dynamics
    this.compressorNode.threshold.value = -4;
    this.compressorNode.knee.value = 6;
    this.compressorNode.ratio.value = 4;
    this.compressorNode.attack.value = 0.005;
    this.compressorNode.release.value = 0.05;

    // Attach Audio Element if available
    if (audioElement) {
      try {
        this.inputNode = this.ctx.createMediaElementSource(audioElement);
      } catch (err) {
        console.warn("[SpatialAudioEngine] Audio element already connected or restricted:", err);
      }
    }

    this.buildGraph();
    this.updateImpulseResponse(this.state.environment);
    this.updatePannerPosition();
    this.updateListenerOrientation();
    this.initialized = true;

    return this.ctx;
  }

  public connectSourceNode(sourceNode: AudioNode) {
    if (!this.ctx) return;
    this.inputNode = sourceNode;
    this.buildGraph();
  }

  public getAudioEnergy(): { low: number; mid: number; high: number; overall: number } {
    if (!this.analyserNode) {
      return { low: 0.5, mid: 0.5, high: 0.5, overall: 0.5 };
    }
    const bufferLength = this.analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyserNode.getByteFrequencyData(dataArray);

    let lowSum = 0, midSum = 0, highSum = 0, totalSum = 0;
    const lowEnd = Math.floor(bufferLength * 0.15);
    const midEnd = Math.floor(bufferLength * 0.6);

    for (let i = 0; i < bufferLength; i++) {
      const val = dataArray[i] / 255;
      totalSum += val;
      if (i < lowEnd) lowSum += val;
      else if (i < midEnd) midSum += val;
      else highSum += val;
    }

    const low = lowEnd > 0 ? lowSum / lowEnd : 0.5;
    const mid = (midEnd - lowEnd) > 0 ? midSum / (midEnd - lowEnd) : 0.5;
    const high = (bufferLength - midEnd) > 0 ? highSum / (bufferLength - midEnd) : 0.5;
    const overall = bufferLength > 0 ? totalSum / bufferLength : 0.5;

    return { low, mid, high, overall };
  }

  private buildGraph() {
    if (
      !this.ctx ||
      !this.dryGainNode ||
      !this.wetGainNode ||
      !this.bassFilterNode ||
      !this.clarityFilterNode ||
      !this.surroundDelayNode ||
      !this.masterGainNode ||
      !this.compressorNode ||
      !this.pannerNode ||
      !this.convolverNode ||
      !this.analyserNode
    ) {
      return;
    }

    // Disconnect existing graph
    try {
      if (this.inputNode) this.inputNode.disconnect();
      this.pannerNode.disconnect();
      this.convolverNode.disconnect();
      this.dryGainNode.disconnect();
      this.wetGainNode.disconnect();
      this.bassFilterNode.disconnect();
      this.clarityFilterNode.disconnect();
      this.masterGainNode.disconnect();
      this.compressorNode.disconnect();
      this.analyserNode.disconnect();
    } catch (e) {}

    if (!this.state.enabled || !this.inputNode) {
      if (this.inputNode) {
        this.inputNode.connect(this.analyserNode);
        this.analyserNode.connect(this.ctx.destination);
      }
      return;
    }

    // Connect Pipeline:
    // Input -> BassFilter -> ClarityFilter -> PannerNode -> DryGain + (ConvolverNode -> WetGain) -> SurroundDelay -> MasterGain -> Compressor -> Analyser -> Destination
    this.inputNode.connect(this.bassFilterNode);
    this.bassFilterNode.connect(this.clarityFilterNode);
    this.clarityFilterNode.connect(this.pannerNode);

    // Dry Path
    this.pannerNode.connect(this.dryGainNode);
    this.dryGainNode.gain.value = Math.max(0, 1 - this.state.reverbWet * 0.5);
    this.dryGainNode.connect(this.masterGainNode);

    // Wet Path (Reverb)
    this.pannerNode.connect(this.convolverNode);
    this.convolverNode.connect(this.wetGainNode);
    this.wetGainNode.gain.value = this.state.reverbWet;

    if (this.state.virtualSurround71) {
      this.wetGainNode.connect(this.surroundDelayNode);
      this.surroundDelayNode.connect(this.masterGainNode);
    } else {
      this.wetGainNode.connect(this.masterGainNode);
    }

    this.masterGainNode.gain.value = this.state.masterSpatialGain;
    this.masterGainNode.connect(this.compressorNode);
    this.compressorNode.connect(this.analyserNode);
    this.analyserNode.connect(this.ctx.destination);

    this.updateBinauralBeats();
    this.manageOrbitLoop();
  }

  public updateState(newState: Partial<SpatialAudioState>) {
    const oldEnabled = this.state.enabled;
    const oldEnv = this.state.environment;
    const oldBinaural = this.state.binauralEnabled;

    this.state = { ...this.state, ...newState };

    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    if (newState.preset && newState.preset !== "custom" && SPATIAL_PRESETS[newState.preset]) {
      const presetData = SPATIAL_PRESETS[newState.preset];
      this.state = { ...this.state, ...presetData, preset: newState.preset };
    }

    if (this.pannerNode) {
      this.pannerNode.panningModel = this.state.pannerModel;
      this.pannerNode.distanceModel = this.state.distanceModel;
      this.pannerNode.refDistance = this.state.refDistance;
      this.pannerNode.maxDistance = this.state.maxDistance;
      this.pannerNode.rolloffFactor = this.state.rolloffFactor;
      this.pannerNode.coneInnerAngle = this.state.coneInnerAngle;
      this.pannerNode.coneOuterAngle = this.state.coneOuterAngle;
      this.pannerNode.coneOuterGain = this.state.coneOuterGain;
    }

    if (this.bassFilterNode) {
      this.bassFilterNode.gain.value = this.state.bassBoost;
    }
    if (this.clarityFilterNode) {
      this.clarityFilterNode.gain.value = this.state.spatialClarity;
    }
    if (this.surroundDelayNode) {
      this.surroundDelayNode.delayTime.value = this.state.surroundDelayMs / 1000;
    }
    if (this.masterGainNode) {
      this.masterGainNode.gain.value = this.state.masterSpatialGain;
    }

    if (this.wetGainNode && this.dryGainNode) {
      this.wetGainNode.gain.value = this.state.reverbWet;
      this.dryGainNode.gain.value = Math.max(0, 1 - this.state.reverbWet * 0.5);
    }

    if (oldEnabled !== this.state.enabled || newState.virtualSurround71 !== undefined) {
      this.buildGraph();
    }

    if (oldEnv !== this.state.environment || newState.reverbDecayTime !== undefined || newState.reverbDamping !== undefined) {
      this.updateImpulseResponse(this.state.environment);
    }

    if (
      oldBinaural !== this.state.binauralEnabled ||
      newState.binauralFreq !== undefined ||
      newState.binauralCarrierFreq !== undefined ||
      newState.binauralWaveform !== undefined ||
      newState.binauralVolume !== undefined
    ) {
      this.updateBinauralBeats();
    }

    this.updatePannerPosition();
    this.updateListenerOrientation();
    this.manageOrbitLoop();
  }

  public setPosition(x: number, y: number, z: number) {
    this.state.sourceX = x;
    this.state.sourceY = y;
    this.state.sourceZ = z;
    this.state.preset = "custom";
    this.updatePannerPosition();
  }

  public setListenerAngles(yaw: number, pitch: number, roll: number) {
    this.state.listenerYaw = yaw;
    this.state.listenerPitch = pitch;
    this.state.listenerRoll = roll;
    this.updateListenerOrientation();
  }

  private updatePannerPosition() {
    if (!this.pannerNode || !this.ctx) return;
    const { sourceX, sourceY, sourceZ } = this.state;
    if (this.pannerNode.positionX) {
      this.pannerNode.positionX.setValueAtTime(sourceX, this.ctx.currentTime);
      this.pannerNode.positionY.setValueAtTime(sourceY, this.ctx.currentTime);
      this.pannerNode.positionZ.setValueAtTime(sourceZ, this.ctx.currentTime);
    } else {
      this.pannerNode.setPosition(sourceX, sourceY, sourceZ);
    }
  }

  private updateListenerOrientation() {
    if (!this.ctx) return;
    const listener = this.ctx.listener;
    const yawRad = (this.state.listenerYaw * Math.PI) / 180;
    const pitchRad = (this.state.listenerPitch * Math.PI) / 180;

    const forwardX = Math.sin(yawRad) * Math.cos(pitchRad);
    const forwardY = Math.sin(pitchRad);
    const forwardZ = -Math.cos(yawRad) * Math.cos(pitchRad);

    if (listener.forwardX) {
      listener.forwardX.setValueAtTime(forwardX, this.ctx.currentTime);
      listener.forwardY.setValueAtTime(forwardY, this.ctx.currentTime);
      listener.forwardZ.setValueAtTime(forwardZ, this.ctx.currentTime);
      listener.upX.setValueAtTime(0, this.ctx.currentTime);
      listener.upY.setValueAtTime(1, this.ctx.currentTime);
      listener.upZ.setValueAtTime(0, this.ctx.currentTime);
    } else {
      listener.setOrientation(forwardX, forwardY, forwardZ, 0, 1, 0);
    }
  }

  private manageOrbitLoop() {
    if (this.orbitAnimFrame) {
      cancelAnimationFrame(this.orbitAnimFrame);
      this.orbitAnimFrame = null;
    }

    if (!this.state.enabled || !this.state.orbitEnabled || !this.pannerNode || !this.ctx) {
      return;
    }

    let lastTime = performance.now();
    const animate = (now: number) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      const dir = this.state.orbitDirection === "cw" ? 1 : -1;
      this.orbitAngle += delta * this.state.orbitSpeed * Math.PI * 2 * dir;

      let x = 0;
      let z = 0;
      let y = this.state.sourceY;

      switch (this.state.orbitMode) {
        case "figure8":
          x = Math.sin(this.orbitAngle) * this.state.orbitRadiusX;
          z = Math.sin(this.orbitAngle * 2) * this.state.orbitRadiusZ;
          break;
        case "spiral":
          const scale = 0.5 + Math.abs(Math.sin(this.orbitAngle * 0.5)) * 0.8;
          x = Math.sin(this.orbitAngle) * this.state.orbitRadiusX * scale;
          z = -Math.cos(this.orbitAngle) * this.state.orbitRadiusZ * scale;
          break;
        case "quad-corners":
          const qAngle = Math.floor((this.orbitAngle / (Math.PI / 2)) % 4) * (Math.PI / 2);
          x = Math.cos(qAngle) * this.state.orbitRadiusX;
          z = Math.sin(qAngle) * this.state.orbitRadiusZ;
          break;
        case "circular":
        default:
          x = Math.sin(this.orbitAngle) * this.state.orbitRadiusX;
          z = -Math.cos(this.orbitAngle) * this.state.orbitRadiusZ;
          break;
      }

      if (this.state.orbitElevationWobble) {
        y = Math.sin(this.orbitAngle * 0.7) * 1.5;
      }

      if (this.pannerNode && this.ctx) {
        if (this.pannerNode.positionX) {
          this.pannerNode.positionX.setValueAtTime(x, this.ctx.currentTime);
          this.pannerNode.positionY.setValueAtTime(y, this.ctx.currentTime);
          this.pannerNode.positionZ.setValueAtTime(z, this.ctx.currentTime);
        } else {
          this.pannerNode.setPosition(x, y, z);
        }
      }

      this.state.sourceX = parseFloat(x.toFixed(2));
      this.state.sourceZ = parseFloat(z.toFixed(2));
      this.state.sourceY = parseFloat(y.toFixed(2));

      this.orbitAnimFrame = requestAnimationFrame(animate);
    };

    this.orbitAnimFrame = requestAnimationFrame(animate);
  }

  private updateImpulseResponse(env: ReverbEnvironment) {
    if (!this.ctx || !this.convolverNode) return;
    if (env === "none") {
      this.convolverNode.buffer = null;
      return;
    }

    let duration = this.state.reverbDecayTime;
    let decay = 2.0;

    switch (env) {
      case "concert-hall":
        decay = 2.2;
        break;
      case "cathedral":
        decay = 4.0;
        break;
      case "studio":
        decay = 1.0;
        break;
      case "amphitheater":
        decay = 2.6;
        break;
      case "outer-space":
        decay = 5.5;
        break;
      case "underwater":
        decay = 3.0;
        break;
      case "cyber-club":
        decay = 1.6;
        break;
      case "stadium":
        decay = 3.2;
        break;
      case "opera-house":
        decay = 2.4;
        break;
      case "jazz-lounge":
        decay = 1.8;
        break;
      case "anechoic-chamber":
        decay = 0.5;
        break;
    }

    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = this.ctx.createBuffer(2, length, sampleRate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);

    for (let i = 0; i < length; i++) {
      const mult = Math.pow(1 - i / length, decay);
      left[i] = (Math.random() * 2 - 1) * mult;
      right[i] = (Math.random() * 2 - 1) * mult;
    }

    this.convolverNode.buffer = impulse;
  }

  private updateBinauralBeats() {
    if (this.binauralLeftOsc) {
      try { this.binauralLeftOsc.stop(); this.binauralLeftOsc.disconnect(); } catch (e) {}
      this.binauralLeftOsc = null;
    }
    if (this.binauralRightOsc) {
      try { this.binauralRightOsc.stop(); this.binauralRightOsc.disconnect(); } catch (e) {}
      this.binauralRightOsc = null;
    }
    if (this.binauralGainNode) {
      try { this.binauralGainNode.disconnect(); } catch (e) {}
      this.binauralGainNode = null;
    }

    if (!this.ctx || !this.state.enabled || !this.state.binauralEnabled || !this.masterGainNode) {
      return;
    }

    const baseFreq = this.state.binauralCarrierFreq;
    const diff = this.state.binauralFreq;

    const merger = this.ctx.createChannelMerger(2);
    this.binauralGainNode = this.ctx.createGain();
    this.binauralGainNode.gain.value = this.state.binauralVolume;

    this.binauralLeftOsc = this.ctx.createOscillator();
    this.binauralLeftOsc.type = this.state.binauralWaveform;
    this.binauralLeftOsc.frequency.value = baseFreq;

    this.binauralRightOsc = this.ctx.createOscillator();
    this.binauralRightOsc.type = this.state.binauralWaveform;
    this.binauralRightOsc.frequency.value = baseFreq + diff;

    this.binauralLeftOsc.connect(merger, 0, 0);
    this.binauralRightOsc.connect(merger, 0, 1);

    merger.connect(this.binauralGainNode);
    this.binauralGainNode.connect(this.masterGainNode);

    this.binauralLeftOsc.start();
    this.binauralRightOsc.start();
  }

  public destroy() {
    if (this.orbitAnimFrame) {
      cancelAnimationFrame(this.orbitAnimFrame);
    }
    if (this.ctx && this.ctx.state !== "closed") {
      this.ctx.close();
    }
    this.initialized = false;
  }
}

export const spatialEngine = new SpatialAudioEngine();
