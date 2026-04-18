'use client';

import { useState, useEffect } from 'react';
import { faker } from '@faker-js/faker';
import { formatDateTime } from '@/lib/formatDateTime';
import { Match } from '@/lib/types';

interface MatchPayload {
  sport: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
  endTime: string;
}

interface CloseableSocket {
  close: () => void;
}

export default function FeedMatch() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [ws, setWs] = useState<CloseableSocket | null>(null);
  const [matchPayload, setMatchPayload] = useState<MatchPayload>({
    sport: '',
    homeTeam: '',
    awayTeam: '',
    startTime: '',
    endTime: ''
  });

  const generateRandomMatch = (): Match => {
    const sports = ['Football', 'Cricket', 'Basketball', 'Tennis', 'Hockey'];
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000); // 2 hours later

    return {
      id: faker.number.int({ min: 1, max: 9999 }),
      sport: faker.helpers.arrayElement(sports),
      homeTeam: `${faker.company.name()} ${faker.person.jobType()}`,
      awayTeam: `${faker.company.name()} ${faker.person.jobType()}`,
      homeScore: faker.number.int({ min: 0, max: 5 }),
      awayScore: faker.number.int({ min: 0, max: 5 }),
      status: faker.helpers.arrayElement(['Live', 'Half Time', 'Full Time', 'Scheduled']),
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      createdAt: faker.date.past().toISOString()
    };
  };

  const generateRandomMatchPayload = (): MatchPayload => {
    const sports = ['Football', 'Cricket', 'Basketball', 'Tennis', 'Hockey'];
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    return {
      sport: faker.helpers.arrayElement(sports),
      homeTeam: `${faker.company.name()} ${faker.person.jobType()}`,
      awayTeam: `${faker.company.name()} ${faker.person.jobType()}`,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString()
    };
  };

  const connectWebSocket = () => {
    setConnectionStatus('connecting');
    
    // Simulate WebSocket connection for demo
    setTimeout(() => {
      setConnectionStatus('connected');
      
      // Simulate receiving match data every 5 seconds
      const interval = setInterval(() => {
        const newMatch = generateRandomMatch();
        setMatches(prev => [newMatch, ...prev.slice(0, 9)]); // Keep only last 10 matches
      }, 5000);

      // Store interval for cleanup
      setWs({ close: () => clearInterval(interval) });
    }, 1000);
  };

  const disconnectWebSocket = () => {
    if (ws) {
      ws.close();
      setWs(null);
    }
    setConnectionStatus('disconnected');
  };

  const pullRandomData = () => {
    const randomPayload = generateRandomMatchPayload();
    setMatchPayload(randomPayload);
  };

  const createMatch = () => {
    // In future, this will call the DAO
    const newMatch: Match = {
      id: faker.number.int({ min: 1, max: 9999 }),
      sport: matchPayload.sport,
      homeTeam: matchPayload.homeTeam,
      awayTeam: matchPayload.awayTeam,
      homeScore: faker.number.int({ min: 0, max: 5 }),
      awayScore: faker.number.int({ min: 0, max: 5 }),
      status: faker.helpers.arrayElement(['Live', 'Half Time', 'Full Time', 'Scheduled']),
      startTime: matchPayload.startTime,
      endTime: matchPayload.endTime,
      createdAt: faker.date.past().toISOString()
    };
    
    setMatches(prev => [newMatch, ...prev.slice(0, 9)]);
    
    // Clear the payload after creation
    setMatchPayload({
      sport: '',
      homeTeam: '',
      awayTeam: '',
      startTime: '',
      endTime: ''
    });
  };

  useEffect(() => {
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [ws]);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Live Match Feed</h1>
          
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 ${
                  connectionStatus === 'connected' ? 'bg-green-500' :
                  connectionStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
                <span className="text-sm font-medium text-gray-600">
                  {connectionStatus === 'connected' ? 'Connected' :
                   connectionStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
                </span>
              </div>
            </div>
            
            <div className="flex space-x-3">
              {connectionStatus === 'disconnected' ? (
                <button
                  onClick={connectWebSocket}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Connect WebSocket
                </button>
              ) : (
                <button
                  onClick={disconnectWebSocket}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Disconnect
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Match Creation Form */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Create New Match</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sport</label>
              <input
                type="text"
                value={matchPayload.sport}
                onChange={(e) => setMatchPayload(prev => ({ ...prev, sport: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter sport type"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Home Team</label>
              <input
                type="text"
                value={matchPayload.homeTeam}
                onChange={(e) => setMatchPayload(prev => ({ ...prev, homeTeam: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter home team name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Away Team</label>
              <input
                type="text"
                value={matchPayload.awayTeam}
                onChange={(e) => setMatchPayload(prev => ({ ...prev, awayTeam: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter away team name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
              <input
                type="datetime-local"
                value={matchPayload.startTime ? new Date(matchPayload.startTime).toISOString().slice(0, 16) : ''}
                onChange={(e) => setMatchPayload(prev => ({ ...prev, startTime: new Date(e.target.value).toISOString() }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
              <input
                type="datetime-local"
                value={matchPayload.endTime ? new Date(matchPayload.endTime).toISOString().slice(0, 16) : ''}
                onChange={(e) => setMatchPayload(prev => ({ ...prev, endTime: new Date(e.target.value).toISOString() }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={pullRandomData}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Pull Random Data
            </button>
            <button
              onClick={createMatch}
              disabled={!matchPayload.sport || !matchPayload.homeTeam || !matchPayload.awayTeam || !matchPayload.startTime || !matchPayload.endTime}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Create Match
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {matches.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-500">No matches available. Pull random data to get started.</p>
            </div>
          ) : (
            matches.map((match) => (
              <div key={match.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                      {match.sport}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      match.status === 'Live' ? 'bg-green-100 text-green-800' :
                      match.status === 'Half Time' ? 'bg-yellow-100 text-yellow-800' :
                      match.status === 'Full Time' ? 'bg-gray-100 text-gray-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {match.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatDateTime(match.startTime)}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800">{match.homeTeam}</h3>
                  </div>
                  
                  <div className="flex items-center space-x-4 px-6">
                    <div className="text-3xl font-bold text-gray-800">{match.homeScore}</div>
                    <div className="text-gray-400">-</div>
                    <div className="text-3xl font-bold text-gray-800">{match.awayScore}</div>
                  </div>
                  
                  <div className="flex-1 text-right">
                    <h3 className="text-lg font-semibold text-gray-800">{match.awayTeam}</h3>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
