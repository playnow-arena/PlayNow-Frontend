import React, { useEffect, useState, useCallback } from 'react';
import MatchCard from '../components/MatchCard';

const Feed = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_BASE_URL = (import.meta.env.VITE_API_URL || 'https://playnow-backend-khtk.onrender.com').replace(/\/$/, '');

  const loadMatches = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/matches`);
      if (!res.ok) {
        throw new Error('Failed to load open matches');
      }
      const data = await res.json();
      // Backend already excludes completed matches; filter defensively on client too
      setMatches(Array.isArray(data) ? data.filter((m) => m.status !== 'completed') : []);
      setError('');
    } catch (err) {
      console.error('Error fetching matches:', err);
      setError('Unable to load open matches. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    loadMatches();
  };

  // Called by MatchCard after a successful join.
  // If the updated match is now full (no open slots), remove it from the feed.
  const handleJoined = (updatedMatch) => {
    setMatches((prev) =>
      prev
        .map((m) => (m._id === updatedMatch._id ? updatedMatch : m))
        .filter((m) => m.status === 'open' && m.joinedPlayers?.length < m.totalPlayers)
    );
  };

  return (
    <div className="pt-20 md:pt-24 pb-24 px-4 max-w-xl mx-auto min-h-screen w-full overflow-x-hidden">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-2">
          Open Matches
        </h1>
        <p className="text-gray-400 text-sm md:text-base">
          Join available matches hosted by PlayNow players.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-gray-500 font-bold uppercase tracking-widest text-xs">
          Loading Open Matches...
        </div>
      ) : error ? (
        <div className="bg-red-500/10 rounded-2xl border border-red-500/30 p-8 text-center">
          <p className="text-red-400 text-sm mb-4">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="bg-[#39FF14] text-black px-5 py-2 rounded-xl text-xs font-bold hover:bg-[#32E612] transition"
          >
            Retry
          </button>
        </div>
      ) : matches.length === 0 ? (
        <div className="bg-[#151b2b] rounded-2xl border border-gray-800 p-8 text-center">
          <h2 className="text-xl font-bold mb-2">No Open Matches</h2>
          <p className="text-gray-400 text-sm">
            There are no matches looking for players right now.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {matches.map((match) => (
            <MatchCard key={match._id} match={match} onJoined={handleJoined} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Feed;
