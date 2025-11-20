import { UserProgress, Session } from '../types';

export function updateAdaptiveSettings(
  currentSettings: UserProgress['adaptiveSettings'],
  session: Session,
  score: number
): UserProgress['adaptiveSettings'] {
  const updates = { ...currentSettings };
  const performanceRatio = score / 100; // Normalize score to 0-1

  switch (session.type) {
    case 'breathing':
      // Increase cycle duration if performing well (slower breathing)
      if (performanceRatio > 0.8) {
        updates.breathingCycleDuration = Math.min(
          currentSettings.breathingCycleDuration + 0.5,
          15
        );
      } else if (performanceRatio < 0.5) {
        updates.breathingCycleDuration = Math.max(
          currentSettings.breathingCycleDuration - 0.5,
          4
        );
      }
      break;

    case 'pitch':
      // Tighter pitch window for better performance
      if (performanceRatio > 0.8) {
        updates.pitchWindowSize = Math.max(
          currentSettings.pitchWindowSize - 5,
          20
        );
      } else if (performanceRatio < 0.5) {
        updates.pitchWindowSize = Math.min(
          currentSettings.pitchWindowSize + 5,
          100
        );
      }
      break;

    case 'capacity':
      // Increase target capacity for better performance
      if (performanceRatio > 0.85) {
        updates.capacityTarget = Math.min(
          currentSettings.capacityTarget + 2,
          60
        );
      } else if (performanceRatio < 0.6) {
        updates.capacityTarget = Math.max(
          currentSettings.capacityTarget - 1,
          5
        );
      }
      break;
  }

  // Overall difficulty adjustment
  if (performanceRatio > 0.75) {
    updates.difficulty = Math.min(currentSettings.difficulty + 0.1, 3);
  } else if (performanceRatio < 0.4) {
    updates.difficulty = Math.max(currentSettings.difficulty - 0.1, 0.5);
  }

  return updates;
}

export function generateCoachingMessage(
  sessionType: Session['type'],
  session: Session,
  score: number
): string {
  const messages: string[] = [];

  if (sessionType === 'breathing') {
    if (score < 50) {
      messages.push('Try to match the breathing rhythm more closely');
    } else if (score < 75) {
      messages.push('Good rhythm! Keep following the guide');
    } else {
      messages.push('Excellent breath control!');
    }
  } else if (sessionType === 'pitch') {
    const data = session.data?.pitchData || [];
    if (data.length > 0) {
      const deviations = data.map((d) => Math.abs(d.deviation));
      const avgDeviation = deviations.reduce((a, b) => a + b, 0) / deviations.length;
      
      if (avgDeviation > 50) {
        messages.push(`Breath dipped around ${Math.floor(avgDeviation / 10)}s - support relaxed`);
      } else if (avgDeviation > 25) {
        messages.push('Try to maintain steadier pitch');
      } else {
        messages.push('Great pitch stability!');
      }
    }
  } else if (sessionType === 'capacity') {
    if (score < 60) {
      messages.push('Try a slower, steadier exhale');
    } else if (score < 85) {
      messages.push('Good capacity! Try to extend it further');
    } else {
      messages.push('Outstanding breath capacity!');
    }
  }

  return messages[0] || 'Keep practicing!';
}

export function calculateStreak(lastSessionDate: string): number {
  if (!lastSessionDate) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastDate = new Date(lastSessionDate);
  lastDate.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - lastDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 1; // Same day
  if (diffDays === 1) return 2; // Consecutive day
  return 0; // Streak broken
}

