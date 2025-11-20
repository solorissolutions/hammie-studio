import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '../components/GlassCard';
import Button from '../components/Button';
import Header from '../components/Header';
import { AudioProcessor } from '../utils/audio';
import { saveSession, getProgress, updateProgress, saveGhostSession } from '../utils/storage';
import { getSettings } from '../utils/storage';
import { updateAdaptiveSettings, generateCoachingMessage } from '../utils/adaptive';
import { Session, BreathDataPoint } from '../types';

export default function CapacityTrainer() {
  const navigate = useNavigate();
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [bestTime, setBestTime] = useState(0);
  const [volume, setVolume] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const [coachingMessage, setCoachingMessage] = useState('');
  const [audioProcessor, setAudioProcessor] = useState<AudioProcessor | null>(null);
  const startTime = useRef<number>(0);
  const breathData = useRef<BreathDataPoint[]>([]);
  const timerInterval = useRef<number | null>(null);

  useEffect(() => {
    const loadBest = async () => {
      const progress = await getProgress();
      if (progress) {
        setBestTime(progress.bestCapacity);
      }
    };
    loadBest();
  }, []);

  useEffect(() => {
    if (isRunning) {
      timerInterval.current = window.setInterval(() => {
        const elapsedSeconds = (Date.now() - startTime.current) / 1000;
        setElapsed(elapsedSeconds);

        // Check if breath stopped
        if (volume < 0.01 && elapsedSeconds > 1) {
          handleStop();
        }
      }, 100);
    } else {
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
        timerInterval.current = null;
      }
    }

    return () => {
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
    };
  }, [isRunning, volume]);

  useEffect(() => {
    if (isRunning && audioProcessor) {
      audioProcessor.startProcessing();
    }
  }, [isRunning, audioProcessor]);

  const handleStart = async () => {
    try {
      const processor = new AudioProcessor();
      await processor.initialize(
        undefined, // No pitch needed
        (vol) => {
          setVolume(vol);
          if (vol > 0.01 && isRunning) {
            breathData.current.push({
              timestamp: Date.now() - startTime.current,
              pressure: vol,
            });
          }
        }
      );

      setAudioProcessor(processor);
      startTime.current = Date.now();
      setElapsed(0);
      breathData.current = [];
      setIsRunning(true);
      setScore(null);
      setCoachingMessage('');
    } catch (error) {
      console.error('Error starting audio:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const handleStop = async () => {
    setIsRunning(false);
    if (audioProcessor) {
      await audioProcessor.stop();
      setAudioProcessor(null);
    }

    // Calculate score
    const finalTime = elapsed;
    const progress = await getProgress();
    const target = progress?.adaptiveSettings.capacityTarget || 15;
    
    const timeScore = Math.min(100, (finalTime / target) * 100);
    const consistencyScore = calculateConsistencyScore();
    const finalScore = Math.round((timeScore * 0.7 + consistencyScore * 0.3));
    
    setScore(finalScore);

    if (finalTime > bestTime) {
      setBestTime(finalTime);
    }

    // Save session
    const session: Session = {
      id: `capacity-${Date.now()}`,
      type: 'capacity',
      timestamp: startTime.current,
      duration: Date.now() - startTime.current,
      score: finalScore,
      data: {
        breathData: breathData.current,
      },
    };

    await saveSession(session);
    
    if (finalTime >= bestTime) {
      await saveGhostSession(session);
    }

    // Update progress
    if (progress) {
      const newAdaptiveSettings = updateAdaptiveSettings(progress.adaptiveSettings, session, finalScore);
      
      await updateProgress({
        bestCapacity: Math.max(progress.bestCapacity, finalTime),
        adaptiveSettings: newAdaptiveSettings,
        sessionsCompleted: progress.sessionsCompleted + 1,
      });
    }

    const message = generateCoachingMessage('capacity', session, finalScore);
    setCoachingMessage(message);
  };

  const calculateConsistencyScore = (): number => {
    if (breathData.current.length === 0) return 0;

    const avgPressure = breathData.current.reduce((sum, d) => sum + d.pressure, 0) / breathData.current.length;
    const variance = breathData.current.reduce(
      (sum, d) => sum + Math.pow(d.pressure - avgPressure, 2),
      0
    ) / breathData.current.length;
    
    return Math.max(0, 100 - variance * 10000);
  };

  const formatTime = (seconds: number): string => {
    return seconds.toFixed(2).replace('.', ',') + ' s';
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Header />
        
        <h1 className="text-3xl font-bold text-charcoal-soft mb-6 text-center md:text-left">Capacity Test</h1>

        <GlassCard strong className="p-8 md:p-12">
          <div className="flex flex-col items-center space-y-8">
            {/* Instruction */}
            <p className="text-charcoal-soft/80 text-center text-lg">
              Sustain the note as long as you can
            </p>

            {/* Timer Display */}
            <div className="text-center">
              <motion.div
                key={elapsed}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.1 }}
                className="text-7xl md:text-8xl font-bold text-charcoal-soft mb-4"
              >
                {formatTime(elapsed)}
              </motion.div>
              {bestTime > 0 && (
                <p className="text-charcoal-soft/70">
                  Best: {formatTime(bestTime)}
                </p>
              )}
            </div>

            {/* Volume Meter */}
            <div className="w-full max-w-md">
              <div className="text-center text-charcoal-soft/70 mb-2">Breath Pressure</div>
              <div className="h-4 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${Math.min(100, volume * 100 * 10)}%` }}
                  transition={{ duration: 0.1 }}
                  className="h-full bg-gradient-to-r from-mint-whisper via-sky-fade to-lavender-mist rounded-full"
                />
              </div>
            </div>

            {/* Controls */}
            <div className="flex gap-4">
              {!isRunning ? (
                <Button onClick={handleStart}>Start</Button>
              ) : (
                <Button onClick={handleStop} variant="secondary">
                  Stop
                </Button>
              )}
            </div>

            {/* Score */}
            {score !== null && (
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

