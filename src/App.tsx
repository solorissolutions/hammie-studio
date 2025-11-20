import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import BreathingTrainer from './pages/BreathingTrainer';
import PitchTrainer from './pages/PitchTrainer';
import CapacityTrainer from './pages/CapacityTrainer';
import SessionPlayback from './pages/SessionPlayback';
import Settings from './pages/Settings';
import { getSettings } from './utils/storage';

function App() {
  const [isOnboardingComplete, setIsOnboardingComplete] = useState<boolean | null>(null);

  useEffect(() => {
    const checkOnboarding = async () => {
      const settings = await getSettings();
      // Check if mic has been calibrated (simple heuristic)
      const hasCalibrated = localStorage.getItem('micCalibrated') === 'true';
      setIsOnboardingComplete(hasCalibrated);
    };
    checkOnboarding();
  }, []);

  if (isOnboardingComplete === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-8">
          <div className="animate-pulse text-charcoal-soft">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            isOnboardingComplete ? <Dashboard /> : <Navigate to="/onboarding" replace />
          }
        />
        <Route
          path="/onboarding"
          element={
            <Onboarding onComplete={() => setIsOnboardingComplete(true)} />
          }
        />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/breathing" element={<BreathingTrainer />} />
        <Route path="/pitch" element={<PitchTrainer />} />
        <Route path="/capacity" element={<CapacityTrainer />} />
        <Route path="/playback" element={<SessionPlayback />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Router>
  );
}

export default App;

