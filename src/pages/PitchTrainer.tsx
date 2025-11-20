import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import GlassCard from '../components/GlassCard';
import Button from '../components/Button';
import Header from '../components/Header';
import { AudioProcessor, frequencyToNote, playAudioCue } from '../utils/audio';
import { saveSession, getProgress, updateProgress, saveGhostSession } from '../utils/storage';
import { getSettings } from '../utils/storage';
import { updateAdaptiveSettings, generateCoachingMessage } from '../utils/adaptive';
import { Session, PitchDataPoint } from '../types';

export default function PitchTrainer() {
  const navigate = useNavigate();
  const [isRunning, setIsRunning] = useState(false);
  const [pitchData, setPitchData] = useState<PitchDataPoint[]>([]);
  const [currentPitch, setCurrentPitch] = useState<number | null>(null);
  const [currentNote, setCurrentNote] = useState<string>('C4');
  const [deviation, setDeviation] = useState<number>(0);
  const [score, setScore] = useState<number | null>(null);
  const [coachingMessage, setCoachingMessage] = useState('');
  const [audioProcessor, setAudioProcessor] = useState<AudioProcessor | null>(null);
  const startTime = useRef<number>(0);
  const targetNote = 'C4';
  const targetFrequency = 261.63;

  useEffect(() => {
    if (!isRunning || !audioProcessor) return;

    audioProcessor.startProcessing();
    const interval = setInterval(() => {
      // Data is updated via callback
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning, audioProcessor]);

  const handleStart = async () => {
    try {
      const processor = new AudioProcessor();
      
      await processor.initialize(
        (pitch) => {
          const timestamp = Date.now() - startTime.current;
          const { note, octave, cents } = frequencyToNote(pitch);
          const noteStr = `${note}${octave}`;
          const dev = Math.abs(cents);

          setCurrentPitch(pitch);
          setCurrentNote(noteStr);
          setDeviation(dev);

          if (isRunning) {
            const dataPoint: PitchDataPoint = {
              timestamp,
              pitch,
              note: noteStr,
              deviation: dev,
            };

            setPitchData((prev) => [...prev, dataPoint]);
          }
        },
        () => {} // Volume not needed for pitch training
      );

      setAudioProcessor(processor);
      startTime.current = Date.now();
      setPitchData([]);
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
  };

  const calculateScore = (): number => {
    if (pitchData.length === 0) return 0;

    const avgDeviation = pitchData.reduce((sum, d) => sum + Math.abs(d.deviation), 0) / pitchData.length;
    const stabilityScore = Math.max(0, 100 - (avgDeviation / 50) * 100);
    
    // Bonus for staying close to target
    const targetDeviation = pitchData.reduce((sum, d) => {
      const targetFreq = targetFrequency;
      const freqDev = Math.abs(d.pitch - targetFreq);
      return sum + freqDev;
    }, 0) / pitchData.length;
    
    const accuracyBonus = Math.max(0, 30 - (targetDeviation / 10) * 30);
    
    return Math.min(100, Math.round(stabilityScore + accuracyBonus));
  };

  const handleComplete = async () => {
    await handleStop();
    const finalScore = calculateScore();
    setScore(finalScore);

    if (finalScore > 0) {
      playAudioCue('complete');
    }

    // Save session
    const session: Session = {
      id: `pitch-${Date.now()}`,
      type: 'pitch',
      timestamp: startTime.current,
      duration: Date.now() - startTime.current,
      score: finalScore,
      data: {
        pitchData,
      },
    };

    await saveSession(session);
    await saveGhostSession(session);

    // Update progress
    const progress = await getProgress();
    if (progress && pitchData.length > 0) {
      const avgDeviation = pitchData.reduce((sum, d) => sum + Math.abs(d.deviation), 0) / pitchData.length;
      const stability = Math.max(0, 100 - (avgDeviation / 50) * 100);
      
      const newAdaptiveSettings = updateAdaptiveSettings(progress.adaptiveSettings, session, finalScore);
      const avgStability = progress.sessionsCompleted > 0
        ? (progress.avgStability * progress.sessionsCompleted + stability) / (progress.sessionsCompleted + 1)
        : stability;

      await updateProgress({
        adaptiveSettings: newAdaptiveSettings,
        avgStability,
        sessionsCompleted: progress.sessionsCompleted + 1,
      });
    }

    const message = generateCoachingMessage('pitch', session, finalScore);
    setCoachingMessage(message);
  };

  const getDeviationColor = (dev: number): string => {
    if (dev < 25) return '#CFF8E3'; // Green (mint-whisper)
    if (dev < 50) return '#F6C76E'; // Yellow (honey-gold)
    return '#F4C7DF'; // Red (pink-glow)
  };

  const chartData = pitchData.slice(-50).map((d) => ({
    time: (d.timestamp / 1000).toFixed(1),
    deviation: Math.abs(d.deviation),
  }));

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <Header />
        
        <h1 className="text-3xl font-bold text-charcoal-soft mb-6 text-center md:text-left">Pitch Training</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Current Pitch Display */}
          <GlassCard strong className="p-6 md:p-8">
            <div className="text-center space-y-4">
              <div className="text-6xl font-bold text-charcoal-soft mb-2">
                {currentNote || '--'}
              </div>
              <div className="text-2xl text-charcoal-soft/70 mb-4">
                Target: {targetNote}
              </div>
              {deviation !== null && (
                <div
                  className="rounded-2xl p-4 transition-colors duration-300"
                  style={{ backgroundColor: getDeviationColor(deviation) + '40' }}
                >
                  <div className="text-3xl font-bold text-charcoal-soft">
                    {deviation.toFixed(1)}¢
                  </div>
                  <div className="text-sm text-charcoal-soft/70 mt-1">
                    {deviation < 25 ? 'Excellent' : deviation < 50 ? 'Good' : 'Needs Work'}
                  </div>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Pitch Graph */}
          <GlassCard strong className="p-6 md:p-8">
            <h3 className="text-xl font-semibold text-charcoal-soft mb-4">Pitch Stability</h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="time" stroke="#1F2937" />
                  <YAxis
                    label={{ value: 'Flat → Sharp', angle: -90, position: 'insideLeft' }}
                    domain={[0, 100]}
                    stroke="#1F2937"
                  />
                  <Line
                    type="monotone"
                    dataKey="deviation"
                    stroke="#C7B9FF"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-charcoal-soft/50">
                No data yet
              </div>
            )}
            <div className="flex justify-between text-xs text-charcoal-soft/70 mt-2">
              <span>Flat</span>
              <span>Sharp</span>
            </div>
          </GlassCard>
        </div>

        {/* Controls and Score */}
        <GlassCard strong className="p-6 md:p-8">
          <div className="flex flex-col items-center space-y-6">
            <div className="flex gap-4">
              {!isRunning ? (
                <Button onClick={handleStart}>Start Training</Button>
              ) : (
                <Button onClick={handleComplete} variant="secondary">
                  Complete Session
                </Button>
              )}
            </div>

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

