import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '../components/GlassCard';
import Button from '../components/Button';
import Logo from '../components/Logo';
import { AudioProcessor } from '../utils/audio';
import { updateSettings } from '../utils/storage';

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [calibrationStatus, setCalibrationStatus] = useState('');
  const [audioProcessor, setAudioProcessor] = useState<AudioProcessor | null>(null);

  const handleMicCalibration = async () => {
    setIsCalibrating(true);
    setCalibrationStatus('Requesting microphone access...');

    try {
      const processor = new AudioProcessor();
      await processor.initialize(
        (pitch) => {
          setCalibrationStatus(`Pitch detected: ${Math.round(pitch)} Hz`);
        },
        (volume) => {
          if (volume > 0.01) {
            setCalibrationStatus(`Volume level: ${Math.round(volume * 100)}%`);
          }
        }
      );

      setAudioProcessor(processor);
      setCalibrationStatus('Microphone calibrated successfully!');

      // Test for a few seconds
      setTimeout(async () => {
        await processor.stop();
        localStorage.setItem('micCalibrated', 'true');
        await updateSettings({ micSensitivity: 0.5 });
        setIsCalibrating(false);
        setCalibrationStatus('Calibration complete!');
      }, 3000);
    } catch (error) {
      console.error('Calibration error:', error);
      setCalibrationStatus('Error: Could not access microphone. Please check permissions.');
      setIsCalibrating(false);
    }
  };

  const handleComplete = () => {
    if (audioProcessor) {
      audioProcessor.stop();
    }
    onComplete();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full"
      >
        {step === 0 && (
          <GlassCard strong className="p-8 md:p-12 text-center space-y-6">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-center mb-8"
            >
              <Logo width={280} height={140} className="max-w-[280px] w-full" />
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-charcoal-soft/80 text-lg mb-8"
            >
              Welcome to your breath-control training companion. Let's get you set up!
            </motion.p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <Button onClick={() => setStep(1)}>Get Started</Button>
            </motion.div>
          </GlassCard>
        )}

        {step === 1 && (
          <GlassCard strong className="p-8 md:p-12 space-y-6">
            <h2 className="text-3xl font-semibold text-charcoal-soft text-center mb-6">
              Microphone Calibration
            </h2>
            <p className="text-charcoal-soft/80 text-center mb-6">
              We need access to your microphone to analyze your breath control and pitch.
              Please allow microphone access when prompted.
            </p>

            {calibrationStatus && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center p-4 rounded-2xl bg-white/20 backdrop-blur-sm"
              >
                <p className="text-charcoal-soft">{calibrationStatus}</p>
              </motion.div>
            )}

            <div className="flex flex-col gap-4">
              {!isCalibrating && !calibrationStatus.includes('complete') ? (
                <Button onClick={handleMicCalibration} disabled={isCalibrating}>
                  Start Calibration
                </Button>
              ) : calibrationStatus.includes('complete') ? (
                <Button onClick={handleComplete}>Continue to Dashboard</Button>
              ) : (
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-lavender-mist"></div>
                  <p className="mt-2 text-charcoal-soft/80">Calibrating...</p>
                </div>
              )}
            </div>
          </GlassCard>
        )}
      </motion.div>
    </div>
  );
}

