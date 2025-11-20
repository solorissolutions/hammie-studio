import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '../components/GlassCard';
import Button from '../components/Button';
import BreathingOrb from '../components/BreathingOrb';
import Header from '../components/Header';
import { AudioProcessor, playAudioCue, triggerHaptic } from '../utils/audio';
import { saveSession, getProgress, updateProgress } from '../utils/storage';
import { getSettings } from '../utils/storage';
import { updateAdaptiveSettings, generateCoachingMessage, calculateStreak } from '../utils/adaptive';
import { Session, AppSettings } from '../types';

type Phase = 'idle' | 'inhale' | 'hold' | 'exhale';

export default function BreathingTrainer() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('idle');
  const [isRunning, setIsRunning] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [score, setScore] = useState(0);
  const [coachingMessage, setCoachingMessage] = useState('');
  const [audioProcessor, setAudioProcessor] = useState<AudioProcessor | null>(null);
  const phaseStartTime = useRef<number>(0);
  const totalStartTime = useRef<number>(0);
  const volumeData = useRef<number[]>([]);
  const maxCycles = 5;

  const getPhaseDuration = (phaseType: Phase): number => {
    if (!settings) return 4;
    // Default durations in seconds
    const baseDurations = { inhale: 4, hold: 2, exhale: 6 };
    return baseDurations[phaseType] || 4;
  };

  useEffect(() => {
    const loadSettings = async () => {
      const appSettings = await getSettings();
      setSettings(appSettings);
    };
    loadSettings();
  }, []);

  useEffect(() => {
    if (!isRunning || phase === 'idle') return;

    const duration = getPhaseDuration(phase);
    const startTime = Date.now();
    phaseStartTime.current = startTime;

    // Play audio cue if enabled
    if (settings?.audioCuesEnabled) {
      if (phase === 'inhale') playAudioCue('inhale');
      else if (phase === 'exhale') playAudioCue('exhale');
      else if (phase === 'hold') playAudioCue('hold');
    }

    // Haptic cue if enabled
    if (settings?.hapticCuesEnabled && 'vibrate' in navigator) {
      if (phase === 'inhale') triggerHaptic('light');
      else if (phase === 'exhale') triggerHaptic('medium');
      else if (phase === 'hold') triggerHaptic('pattern');
    }

    const timer = setTimeout(() => {
      // Move to next phase
      if (phase === 'inhale') {
        setPhase('hold');
      } else if (phase === 'hold') {
        setPhase('exhale');
      } else if (phase === 'exhale') {
        if (cycle < maxCycles - 1) {
          setCycle(cycle + 1);
          setPhase('inhale');
        } else {
          // Complete
          handleComplete();
        }
      }
    }, duration * 1000);

    return () => clearTimeout(timer);
  }, [isRunning, phase, cycle, settings]);

  useEffect(() => {
    if (isRunning && audioProcessor) {
      audioProcessor.startProcessing();
      // Monitor volume for scoring
      const interval = setInterval(() => {
        const volume = audioProcessor.getVolumeLevel();
        volumeData.current.push(volume);
      }, 100);

      return () => clearInterval(interval);
    }
  }, [isRunning, audioProcessor]);

  const handleStart = async () => {
    try {
      const processor = new AudioProcessor();
      await processor.initialize();
      setAudioProcessor(processor);
      
      totalStartTime.current = Date.now();
      setPhase('inhale');
      setIsRunning(true);
      setCycle(0);
      volumeData.current = [];
    } catch (error) {
      console.error('Error starting audio:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const handleStop = async () => {
    setIsRunning(false);
    setPhase('idle');
    if (audioProcessor) {
      await audioProcessor.stop();
      setAudioProcessor(null);
    }
  };

  const calculateScore = (): number => {
    // Simple scoring based on volume consistency
    if (volumeData.current.length === 0) return 0;
    
    const avgVolume = volumeData.current.reduce((a, b) => a + b, 0) / volumeData.current.length;
    const variance = volumeData.current.reduce((sum, vol) => sum + Math.pow(vol - avgVolume, 2), 0) / volumeData.current.length;
    const consistency = Math.max(0, 100 - variance * 1000);
    
    return Math.round(consistency);
  };

  const handleComplete = async () => {
    setIsRunning(false);
    const finalScore = calculateScore();
    setScore(finalScore);

    if (settings?.audioCuesEnabled) {
      playAudioCue('complete');
    }

    if (audioProcessor) {
      await audioProcessor.stop();
    }

    // Save session
    const session: Session = {
      id: `breathing-${Date.now()}`,
      type: 'breathing',
      timestamp: totalStartTime.current,
      duration: Date.now() - totalStartTime.current,
      score: finalScore,
      data: {
        breathData: volumeData.current.map((vol, idx) => ({
          timestamp: totalStartTime.current + idx * 100,
          pressure: vol,
        })),
      },
    };

    await saveSession(session);

    // Update progress
    const progress = await getProgress();
    if (progress) {
      const newAdaptiveSettings = updateAdaptiveSettings(progress.adaptiveSettings, session, finalScore);
      const today = new Date().toISOString().split('T')[0];
      const streak = today === progress.lastSessionDate ? progress.currentStreak : calculateStreak(progress.lastSessionDate);

      await updateProgress({
        adaptiveSettings: newAdaptiveSettings,
        lastSessionDate: today,
        currentStreak: today === progress.lastSessionDate ? streak : streak + 1,
        sessionsCompleted: progress.sessionsCompleted + 1,
      });
    }

    const message = generateCoachingMessage('breathing', session, finalScore);
    setCoachingMessage(message);
    setPhase('idle');
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Header />
        
        <h1 className="text-3xl font-bold text-charcoal-soft mb-6 text-center md:text-left">Breathing Exercise</h1>

        <GlassCard strong className="p-8 md:p-12">
          <div className="flex flex-col items-center space-y-8">
            {/* Breathing Orb */}
            <BreathingOrb phase={phase} duration={getPhaseDuration(phase)} size={200} />

            {/* Cycle Counter */}
            <div className="text-center">
              <p className="text-charcoal-soft/70 mb-2">Cycle {cycle + 1} of {maxCycles}</p>
              {isRunning && (
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-charcoal-soft font-semibold text-lg"
                >
                  {phase.charAt(0).toUpperCase() + phase.slice(1)}...
                </motion.div>
              )}
            </div>

            {/* Controls */}
            <div className="flex gap-4">
              {!isRunning ? (
                <Button onClick={handleStart} disabled={!settings}>
                  Start
                </Button>
              ) : (
                <Button onClick={handleStop} variant="secondary">
                  Stop
                </Button>
              )}
            </div>

            {/* Score */}
            {score > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <p className="text-4xl font-bold text-charcoal-soft mb-2">{score}%</p>
                <p className="text-charcoal-soft/70">Session Score</p>
                {coachingMessage && (
                  <p className="text-charcoal-soft/80 mt-4 italic">"{coachingMessage}"</p>
                )}
              </motion.div>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

