import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '../components/GlassCard';
import Button from '../components/Button';
import Header from '../components/Header';
import { getSettings, updateSettings } from '../utils/storage';
import { AppSettings } from '../types';

export default function Settings() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const currentSettings = await getSettings();
    setSettings(currentSettings);
  };

  const handleUpdate = async (updates: Partial<AppSettings>) => {
    if (!settings) return;
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await updateSettings(updates);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!settings) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-8">
          <div className="animate-pulse text-charcoal-soft">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <Header />
        
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-charcoal-soft">Settings</h1>
          {saved && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-mint-whisper text-sm"
            >
              Saved!
            </motion.span>
          )}
        </div>

        <GlassCard strong className="p-6 md:p-8 space-y-6">
          {/* Audio Cues */}
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-semibold text-charcoal-soft mb-1">Audio Cues</h3>
              <p className="text-charcoal-soft/70 text-sm">
                Play sound cues during breathing exercises
              </p>
            </div>
            <button
              onClick={() => handleUpdate({ audioCuesEnabled: !settings.audioCuesEnabled })}
              className={`relative w-14 h-8 rounded-full transition-colors ${
                settings.audioCuesEnabled ? 'bg-lavender-mist' : 'bg-cloud-gray'
              }`}
            >
              <motion.div
                animate={{
                  x: settings.audioCuesEnabled ? 24 : 4,
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md"
              />
            </button>
          </div>

          {/* Haptic Cues */}
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-semibold text-charcoal-soft mb-1">Haptic Cues</h3>
              <p className="text-charcoal-soft/70 text-sm">
                Vibrate on mobile devices during exercises
              </p>
            </div>
            <button
              onClick={() => handleUpdate({ hapticCuesEnabled: !settings.hapticCuesEnabled })}
              className={`relative w-14 h-8 rounded-full transition-colors ${
                settings.hapticCuesEnabled ? 'bg-lavender-mist' : 'bg-cloud-gray'
              }`}
            >
              <motion.div
                animate={{
                  x: settings.hapticCuesEnabled ? 24 : 4,
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md"
              />
            </button>
          </div>

          {/* Whisper Mode */}
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-semibold text-charcoal-soft mb-1">Whisper Mode</h3>
              <p className="text-charcoal-soft/70 text-sm">
                Higher sensitivity for quiet practice sessions
              </p>
            </div>
            <button
              onClick={() => handleUpdate({ whisperMode: !settings.whisperMode })}
              className={`relative w-14 h-8 rounded-full transition-colors ${
                settings.whisperMode ? 'bg-lavender-mist' : 'bg-cloud-gray'
              }`}
            >
              <motion.div
                animate={{
                  x: settings.whisperMode ? 24 : 4,
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md"
              />
            </button>
          </div>

          {/* Microphone Sensitivity */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xl font-semibold text-charcoal-soft">Microphone Sensitivity</h3>
              <span className="text-charcoal-soft/70">
                {Math.round(settings.micSensitivity * 100)}%
              </span>
            </div>
            <p className="text-charcoal-soft/70 text-sm mb-4">
              Adjust microphone sensitivity for your environment
            </p>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.micSensitivity}
              onChange={(e) => handleUpdate({ micSensitivity: parseFloat(e.target.value) })}
              className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-lavender-mist"
            />
            <div className="flex justify-between text-xs text-charcoal-soft/50 mt-1">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>

          {/* Theme */}
          <div>
            <h3 className="text-xl font-semibold text-charcoal-soft mb-4">Theme</h3>
            <div className="flex gap-4">
              {(['light', 'dark'] as const).map((theme) => (
                <button
                  key={theme}
                  onClick={() => handleUpdate({ theme })}
                  className={`px-6 py-3 rounded-xl font-medium transition-colors ${
                    settings.theme === theme
                      ? 'bg-lavender-mist text-charcoal-soft'
                      : 'bg-white/20 text-charcoal-soft/70 hover:bg-white/30'
                  }`}
                >
                  {theme.charAt(0).toUpperCase() + theme.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* About */}
          <div className="pt-6 border-t border-white/20">
            <h3 className="text-xl font-semibold text-charcoal-soft mb-2">About</h3>
            <p className="text-charcoal-soft/70 text-sm mb-2">
              Hammie Studio v1.0.0
            </p>
            <p className="text-charcoal-soft/70 text-sm">
              A premium breath-control training system for singers.
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

