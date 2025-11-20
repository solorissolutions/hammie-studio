// ✅ Correct way for pitchfinder in Vite + TS

import * as Pitchfinder from 'pitchfinder';

const detectPitch = Pitchfinder.YIN({ sampleRate: 44100 });

export class AudioProcessor {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Float32Array | null = null;
  private microphone: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private onPitchDetected?: (pitch: number) => void;
  private onVolumeDetected?: (volume: number) => void;
  private isProcessing = false;

  async initialize(onPitchDetected?: (pitch: number) => void, onVolumeDetected?: (volume: number) => void): Promise<void> {
    try {
      this.onPitchDetected = onPitchDetected;
      this.onVolumeDetected = onVolumeDetected;

      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 44100,
      });

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      this.mediaStream = stream;
      this.microphone = this.audioContext.createMediaStreamSource(stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.3;

      // For pitch detection
      // Use deprecated ScriptProcessorNode for compatibility (AudioWorklet would be better but requires module loading)
      try {
        this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);
        this.dataArray = new Float32Array(this.processor.bufferSize);
      } catch (error) {
        console.warn('ScriptProcessorNode not available, using alternative method');
        // Fallback: use analyser for volume only
      }

      if (this.processor) {
        this.processor.onaudioprocess = (e) => {
          if (!this.isProcessing) return;

          const input = e.inputBuffer.getChannelData(0);
          const pitch = detectPitch(input);
          
          if (pitch && pitch > 80 && pitch < 2000) {
            this.onPitchDetected?.(pitch);
          }

          // Volume analysis
          let sum = 0;
          for (let i = 0; i < input.length; i++) {
            sum += Math.abs(input[i]);
          }
          const volume = sum / input.length;
          this.onVolumeDetected?.(volume);
        };

        this.microphone.connect(this.analyser);
        this.analyser.connect(this.processor);
        this.processor.connect(this.audioContext.destination);
      } else {
        // Fallback: only connect analyser for volume detection
        this.microphone.connect(this.analyser);
        
        // Use requestAnimationFrame to poll analyser
        const pollAnalyser = () => {
          if (!this.isProcessing || !this.analyser) return;
          
          const bufferLength = this.analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);
          this.analyser.getByteFrequencyData(dataArray);
          
          // Simple volume calculation from frequency data
          const volume = dataArray.reduce((a, b) => a + b, 0) / (bufferLength * 255);
          this.onVolumeDetected?.(volume);
          
          requestAnimationFrame(pollAnalyser);
        };
        pollAnalyser();
      }

      this.isProcessing = true;
    } catch (error) {
      console.error('Error initializing audio:', error);
      throw error;
    }
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  startProcessing(): void {
    this.isProcessing = true;
  }

  stopProcessing(): void {
    this.isProcessing = false;
  }

  async stop(): Promise<void> {
    this.isProcessing = false;

    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }

    if (this.microphone) {
      this.microphone.disconnect();
      this.microphone = null;
    }

    if (this.analyser) {
      this.analyser.disconnect();
      this.analyser = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      await this.audioContext.close();
      this.audioContext = null;
    }
  }

  getVolumeLevel(): number {
    if (!this.analyser || !this.dataArray) return 0;

    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < bufferLength; i++) {
      sum += dataArray[i];
    }
    return sum / (bufferLength * 255);
  }
}

export function frequencyToNote(frequency: number): { note: string; octave: number; cents: number } {
  if (!frequency || frequency < 80) {
    return { note: 'C', octave: 4, cents: 0 };
  }

  const A4 = 440;
  const C0 = A4 * Math.pow(2, -4.75);
  const h = Math.round(12 * Math.log2(frequency / C0));
  const octave = Math.floor(h / 12);
  const n = h % 12;

  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const note = notes[n];

  // Calculate cents deviation
  const targetFreq = C0 * Math.pow(2, h / 12);
  const cents = 1200 * Math.log2(frequency / targetFreq);

  return { note, octave, cents: Math.round(cents) };
}

export function playAudioCue(type: 'inhale' | 'exhale' | 'hold' | 'complete'): void {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  let frequency = 200;
  if (type === 'exhale') frequency = 150;
  else if (type === 'hold') frequency = 300;
  else if (type === 'complete') frequency = 400;

  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
  oscillator.type = 'sine';

  gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.3);
}

export function triggerHaptic(pattern: 'light' | 'medium' | 'strong' | 'pattern'): void {
  if ('vibrate' in navigator) {
    switch (pattern) {
      case 'light':
        navigator.vibrate(50);
        break;
      case 'medium':
        navigator.vibrate(100);
        break;
      case 'strong':
        navigator.vibrate(200);
        break;
      case 'pattern':
        navigator.vibrate([100, 50, 100, 50, 200]);
        break;
    }
  }
}

