import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface BreathingOrbProps {
  phase: 'inhale' | 'hold' | 'exhale' | 'idle';
  duration: number;
  size?: number;
}

export default function BreathingOrb({ phase, duration, size = 200 }: BreathingOrbProps) {
  const [scale, setScale] = useState(1);
  const [glowIntensity, setGlowIntensity] = useState(0.3);

  useEffect(() => {
    if (phase === 'idle') {
      setScale(1);
      setGlowIntensity(0.3);
      return;
    }

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const progress = elapsed / duration;

      if (phase === 'inhale') {
        // Scale from 1 to 1.5
        setScale(1 + progress * 0.5);
        setGlowIntensity(0.3 + progress * 0.5);
      } else if (phase === 'hold') {
        // Pulse at max size
        const pulse = Math.sin(Date.now() / 500) * 0.1;
        setScale(1.5 + pulse);
        setGlowIntensity(0.8 + pulse * 0.2);
      } else if (phase === 'exhale') {
        // Scale from 1.5 to 1
        setScale(1.5 - progress * 0.5);
        setGlowIntensity(0.8 - progress * 0.5);
      }
    }, 16); // ~60fps

    return () => clearInterval(interval);
  }, [phase, duration]);

  return (
    <div className="flex items-center justify-center relative" style={{ width: size * 2, height: size * 2 }}>
      <motion.div
        animate={{
          scale,
          boxShadow: `0 0 ${40 + glowIntensity * 40}px rgba(199, 185, 255, ${glowIntensity}), 0 0 ${80 + glowIntensity * 80}px rgba(199, 185, 255, ${glowIntensity * 0.5})`,
        }}
        transition={{ duration: 0.1, ease: 'easeInOut' }}
        className="relative rounded-full bg-white/90 backdrop-blur-sm border-2 border-white/60"
        style={{ width: size, height: size }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-charcoal-soft text-2xl font-semibold text-shadow"
          >
            {phase === 'inhale' && 'Inhale'}
            {phase === 'hold' && 'Hold'}
            {phase === 'exhale' && 'Exhale'}
            {phase === 'idle' && 'Ready'}
          </motion.span>
        </div>
      </motion.div>
      
      {/* Outer ring */}
      <motion.div
        animate={{
          scale: scale * 1.3,
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{ duration: 3, repeat: Infinity }}
        className="absolute rounded-full border-2 border-lavender-mist/50"
        style={{ width: size, height: size }}
      />
    </div>
  );
}

