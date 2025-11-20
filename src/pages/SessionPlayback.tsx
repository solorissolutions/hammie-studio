import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import GlassCard from '../components/GlassCard';
import Button from '../components/Button';
import Header from '../components/Header';
import { getSessions, getGhostSession } from '../utils/storage';
import { Session } from '../types';

export default function SessionPlayback() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [ghostSession, setGhostSession] = useState<Session | null>(null);
  const [sessionType, setSessionType] = useState<'breathing' | 'pitch' | 'capacity' | 'all'>('all');

  useEffect(() => {
    loadSessions();
  }, [sessionType]);

  const loadSessions = async () => {
    const allSessions = await getSessions(50);
    const filtered = sessionType === 'all'
      ? allSessions
      : allSessions.filter(s => s.type === sessionType);
    setSessions(filtered);
    
    if (filtered.length > 0 && !selectedSession) {
      setSelectedSession(filtered[0]);
      if (filtered[0].type) {
        const ghost = await getGhostSession(filtered[0].type);
        setGhostSession(ghost);
      }
    }
  };

  useEffect(() => {
    if (selectedSession && selectedSession.type) {
      loadGhostData(selectedSession.type);
    }
  }, [selectedSession]);

  const loadGhostData = async (type: Session['type']) => {
    const ghost = await getGhostSession(type);
    setGhostSession(ghost);
  };

  const renderChart = () => {
    if (!selectedSession) return null;

    if (selectedSession.type === 'pitch' && selectedSession.data?.pitchData) {
      const currentData = selectedSession.data.pitchData.map(d => ({
        time: (d.timestamp / 1000).toFixed(1),
        deviation: Math.abs(d.deviation),
      }));

      const ghostData = ghostSession?.data?.pitchData?.map(d => ({
        time: (d.timestamp / 1000).toFixed(1),
        deviation: Math.abs(d.deviation),
      })) || [];

      return (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="time" stroke="#1F2937" />
            <YAxis stroke="#1F2937" />
            <Legend />
            <Line
              type="monotone"
              data={currentData}
              dataKey="deviation"
              stroke="#C7B9FF"
              strokeWidth={2}
              name="Current Session"
              dot={false}
            />
            {ghostData.length > 0 && (
              <Line
                type="monotone"
                data={ghostData}
                dataKey="deviation"
                stroke="#F6C76E"
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Best Performance (Ghost)"
                dot={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      );
    }

    if (selectedSession.type === 'capacity' && selectedSession.data?.breathData) {
      const currentData = selectedSession.data.breathData.map(d => ({
        time: (d.timestamp / 1000).toFixed(1),
        pressure: d.pressure * 100,
      }));

      const ghostData = ghostSession?.data?.breathData?.map(d => ({
        time: (d.timestamp / 1000).toFixed(1),
        pressure: d.pressure * 100,
      })) || [];

      return (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="time" stroke="#1F2937" />
            <YAxis stroke="#1F2937" />
            <Legend />
            <Line
              type="monotone"
              data={currentData}
              dataKey="pressure"
              stroke="#CFF8E3"
              strokeWidth={2}
              name="Current Session"
              dot={false}
            />
            {ghostData.length > 0 && (
              <Line
                type="monotone"
                data={ghostData}
                dataKey="pressure"
                stroke="#F6C76E"
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Best Performance (Ghost)"
                dot={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      );
    }

    return (
      <div className="h-96 flex items-center justify-center text-charcoal-soft/50">
        No chart data available
      </div>
    );
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <Header />
        
        <h1 className="text-3xl font-bold text-charcoal-soft mb-6 text-center md:text-left">Progress</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* Session List */}
          <GlassCard className="p-4 md:p-6">
            <h2 className="text-xl font-semibold text-charcoal-soft mb-4">Sessions</h2>
            
            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-2 mb-4">
              {(['all', 'breathing', 'pitch', 'capacity'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setSessionType(type)}
                  className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                    sessionType === type
                      ? 'bg-lavender-mist text-charcoal-soft'
                      : 'bg-white/20 text-charcoal-soft/70 hover:bg-white/30'
                  }`}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>

            {/* Session List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {sessions.map((session) => (
                <motion.div
                  key={session.id}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setSelectedSession(session)}
                  className={`p-3 rounded-xl cursor-pointer transition-colors ${
                    selectedSession?.id === session.id
                      ? 'bg-lavender-mist/50 border-2 border-lavender-mist'
                      : 'bg-white/20 hover:bg-white/30'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold text-charcoal-soft capitalize">
                        {session.type}
                      </div>
                      <div className="text-sm text-charcoal-soft/70">
                        {new Date(session.timestamp).toLocaleDateString()}
                      </div>
                    </div>
                    {session.score !== undefined && (
                      <div className="text-lg font-bold text-charcoal-soft">
                        {session.score}%
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              {sessions.length === 0 && (
                <div className="text-center text-charcoal-soft/50 py-8">
                  No sessions yet
                </div>
              )}
            </div>
          </GlassCard>

          {/* Chart Display */}
          <div className="md:col-span-2">
            <GlassCard strong className="p-6 md:p-8">
              {selectedSession ? (
                <>
                  <div className="mb-6">
                    <h2 className="text-2xl font-semibold text-charcoal-soft mb-2 capitalize">
                      {selectedSession.type} Session
                    </h2>
                    <div className="flex gap-6 text-charcoal-soft/70">
                      <div>
                        Date: {new Date(selectedSession.timestamp).toLocaleString()}
                      </div>
                      {selectedSession.score !== undefined && (
                        <div>Score: {selectedSession.score}%</div>
                      )}
                      <div>Duration: {(selectedSession.duration / 1000).toFixed(1)}s</div>
                    </div>
                  </div>
                  {renderChart()}
                  {ghostSession && (
                    <div className="mt-4 text-sm text-charcoal-soft/70 italic">
                      💡 Ghost line shows your best performance for comparison
                    </div>
                  )}
                </>
              ) : (
                <div className="h-96 flex items-center justify-center text-charcoal-soft/50">
                  Select a session to view
                </div>
              )}
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
}

