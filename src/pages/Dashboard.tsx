import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '../components/GlassCard';
import Header from '../components/Header';
import { getProgress } from '../utils/storage';
import { UserProgress } from '../types';

export default function Dashboard() {
  const [progress, setProgress] = useState<UserProgress | null>(null);

  useEffect(() => {
    const loadProgress = async () => {
      const data = await getProgress();
      setProgress(data);
    };
    loadProgress();
  }, []);

  const trainingModules = [
    {
      title: 'Breathing Exercise',
      description: 'Follow visual cues for controlled breathing',
      path: '/breathing',
      icon: '🫁',
      gradient: 'from-lavender-mist to-pink-glow',
    },
    {
      title: 'Pitch Training',
      description: 'Practice pitch stability and control',
      path: '/pitch',
      icon: '🎵',
      gradient: 'from-sky-fade to-mint-whisper',
    },
    {
      title: 'Capacity Test',
      description: 'Measure your lung capacity',
      path: '/capacity',
      icon: '💨',
      gradient: 'from-warm-peach to-honey-gold',
    },
    {
      title: 'Progress',
      description: 'View your training history',
      path: '/playback',
      icon: '📊',
      gradient: 'from-pink-glow to-lavender-mist',
    },
  ];

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <Header />

        {/* Progress Card */}
        {progress && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <GlassCard strong className="p-6 md:p-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="text-2xl">🔥</span>
                    <span className="text-charcoal-soft font-semibold">
                      {progress.currentStreak} day streak
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-charcoal-soft mb-1">
                    {progress.avgStability.toFixed(0)}%
                  </div>
                  <div className="text-charcoal-soft/70 text-sm">avg. stability</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-charcoal-soft mb-1">
                    {progress.bestCapacity.toFixed(2)}s
                  </div>
                  <div className="text-charcoal-soft/70 text-sm">best capacity</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-charcoal-soft mb-1">
                    {progress.sessionsCompleted}
                  </div>
                  <div className="text-charcoal-soft/70 text-sm">sessions</div>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Training Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-8">
          {trainingModules.map((module, index) => (
            <motion.div
              key={module.path}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
            >
              <Link to={module.path}>
                <GlassCard className="p-6 md:p-8 h-full hover:scale-105 transition-transform duration-300 cursor-pointer">
                  <div className="text-center space-y-4">
                    <div className={`text-6xl bg-gradient-to-br ${module.gradient} bg-clip-text text-transparent`}>
                      {module.icon}
                    </div>
                    <h3 className="text-2xl font-semibold text-charcoal-soft">
                      {module.title}
                    </h3>
                    <p className="text-charcoal-soft/70">{module.description}</p>
                  </div>
                </GlassCard>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Settings Link */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center"
        >
          <Link to="/settings">
            <button className="text-charcoal-soft/70 hover:text-charcoal-soft transition-colors">
              Settings
            </button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}

