'use client';

import { useState, useEffect } from 'react';
import { faker } from '@faker-js/faker';
import { formatDateTime } from '@/lib/formatDateTime';
import { Comment } from '@/lib/types';

interface CommentaryPayload {
  message: string;
  minute: number;
  eventType: string;
  team: string;
  sequence: number;
  matchId: number;
}

interface CloseableSocket {
  close: () => void;
}

export default function FeedCommentaries() {
  const [commentaries, setCommentaries] = useState<Comment[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [ws, setWs] = useState<CloseableSocket | null>(null);
  const [commentaryPayload, setCommentaryPayload] = useState<CommentaryPayload>({
    message: '',
    minute: 0,
    eventType: '',
    team: '',
    sequence: 0,
    matchId: 0
  });

  // Sample matches - in real app this would come from your match state/API
  const [sampleMatches] = useState([
    { id: 1, homeTeam: 'Manchester United', awayTeam: 'Liverpool', sport: 'Football' },
    { id: 2, homeTeam: 'Real Madrid', awayTeam: 'Barcelona', sport: 'Football' },
    { id: 3, homeTeam: 'India', awayTeam: 'Australia', sport: 'Cricket' },
    { id: 4, homeTeam: 'Lakers', awayTeam: 'Celtics', sport: 'Basketball' },
    { id: 5, homeTeam: 'Djokovic Team', awayTeam: 'Nadal Team', sport: 'Tennis' }
  ]);

  const eventTypes = [
    'goal', 'yellow card', 'red card', 'substitution', 'offside', 
    'corner kick', 'free kick', 'penalty', 'kick off', 'whistle',
    'injury', ' VAR check', 'handball', 'foul'
  ];

  const commentaryMessages = [
    'What a fantastic play!',
    'The crowd is going wild!',
    'Excellent teamwork displayed',
    'Critical moment in the game',
    'The tension is building up',
    'Brilliant save by the goalkeeper',
    'Perfect timing on that pass',
    'The referee made a tough call',
    'This could change the game',
    'Fans are on their feet!'
  ];

  const generateRandomCommentary = (): Comment => {
    const minute = faker.number.int({ min: 1, max: 90 });
    const eventType = faker.helpers.arrayElement(eventTypes);
    const team = `${faker.company.name()} ${faker.person.jobType()}`;
    
    return {
      id: faker.number.int({ min: 1, max: 9999 }),
      matchId: faker.number.int({ min: 1, max: 100 }),
      actor: faker.person.fullName(),
      message: faker.helpers.arrayElement(commentaryMessages),
      eventType,
      minute: minute,
      period: minute > 45 ? 'Second Half' : 'First Half',
      sequence: faker.number.int({ min: 1000, max: 9999 }),
      tags: faker.helpers.arrayElements(['live', 'important', 'controversial', 'exciting'], { min: 1, max: 2 }),
      team: team,
      metadata: {
        stadium: faker.location.city(),
        weather: faker.helpers.arrayElement(['Sunny', 'Cloudy', 'Rainy']),
        attendance: faker.number.int({ min: 10000, max: 80000 })
      },
      createdAt: faker.date.recent().toISOString()
    };
  };

  const generateRandomCommentaryPayload = (): CommentaryPayload => {
    return {
      message: faker.helpers.arrayElement(commentaryMessages),
      minute: faker.number.int({ min: 1, max: 90 }),
      eventType: faker.helpers.arrayElement(eventTypes),
      team: `${faker.company.name()} ${faker.person.jobType()}`,
      sequence: faker.number.int({ min: 1000, max: 9999 }),
      matchId: commentaryPayload.matchId // Keep existing matchId, don't randomize
    };
  };

  const connectWebSocket = () => {
    setConnectionStatus('connecting');
    
    // Simulate WebSocket connection for demo
    setTimeout(() => {
      setConnectionStatus('connected');
      
      // Simulate receiving commentary data every 3 seconds
      const interval = setInterval(() => {
        const newCommentary = generateRandomCommentary();
        setCommentaries(prev => [newCommentary, ...prev.slice(0, 19)]); // Keep only last 20 commentaries
      }, 3000);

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
    const randomPayload = generateRandomCommentaryPayload();
    setCommentaryPayload(randomPayload);
  };

  const createCommentary = () => {
    // In future, this will call the DAO
    const minute = commentaryPayload.minute;
    const newCommentary: Comment = {
      id: faker.number.int({ min: 1, max: 9999 }),
      matchId: commentaryPayload.matchId,
      actor: faker.person.fullName(),
      message: commentaryPayload.message,
      eventType: commentaryPayload.eventType,
      minute: minute,
      period: minute > 45 ? 'Second Half' : 'First Half',
      sequence: commentaryPayload.sequence,
      tags: faker.helpers.arrayElements(['live', 'important', 'controversial', 'exciting'], { min: 1, max: 2 }),
      team: commentaryPayload.team,
      metadata: {
        stadium: faker.location.city(),
        weather: faker.helpers.arrayElement(['Sunny', 'Cloudy', 'Rainy']),
        attendance: faker.number.int({ min: 10000, max: 80000 })
      },
      createdAt: faker.date.recent().toISOString()
    };
    
    setCommentaries(prev => [newCommentary, ...prev.slice(0, 19)]);
    
    // Clear the payload after creation
    setCommentaryPayload({
      message: '',
      minute: 0,
      eventType: '',
      team: '',
      sequence: 0,
      matchId: 0
    });
  };

  const getEventTypeColor = (eventType: string) => {
    switch (eventType.toLowerCase()) {
      case 'goal':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'yellow card':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'red card':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'substitution':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'penalty':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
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
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Live Commentary Feed</h1>
          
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

        {/* Commentary Creation Form */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Create New Commentary</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Match</label>
              <select
                value={commentaryPayload.matchId || ''}
                onChange={(e) => setCommentaryPayload(prev => ({ ...prev, matchId: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a match</option>
                {sampleMatches.map((match) => (
                  <option key={match.id} value={match.id}>
                    {match.homeTeam} vs {match.awayTeam} ({match.sport})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <input
                type="text"
                value={commentaryPayload.message}
                onChange={(e) => setCommentaryPayload(prev => ({ ...prev, message: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter commentary message"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
              <select
                value={commentaryPayload.eventType}
                onChange={(e) => setCommentaryPayload(prev => ({ ...prev, eventType: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select event type</option>
                {eventTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Team</label>
              <input
                type="text"
                value={commentaryPayload.team}
                onChange={(e) => setCommentaryPayload(prev => ({ ...prev, team: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter team name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Minute</label>
              <input
                type="number"
                min="1"
                max="90"
                value={commentaryPayload.minute || ''}
                onChange={(e) => setCommentaryPayload(prev => ({ ...prev, minute: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter match minute"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sequence</label>
              <input
                type="number"
                min="1000"
                max="9999"
                value={commentaryPayload.sequence || ''}
                onChange={(e) => setCommentaryPayload(prev => ({ ...prev, sequence: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter sequence number"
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
              onClick={createCommentary}
              disabled={!commentaryPayload.message || !commentaryPayload.eventType || !commentaryPayload.team || !commentaryPayload.minute || !commentaryPayload.sequence || !commentaryPayload.matchId}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Create Commentary
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {commentaries.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-500">No commentaries available. Pull random data to get started.</p>
            </div>
          ) : (
            commentaries.map((commentary) => (
              <div key={commentary.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border-l-4 border-blue-500">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-bold text-gray-700">
                        {commentary.minute}&apos;
                      </span>
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                        {commentary.period}
                      </span>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getEventTypeColor(commentary.eventType)}`}>
                      {commentary.eventType}
                    </span>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                      Match ID: {commentary.matchId}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatDateTime(commentary.createdAt)}
                  </div>
                </div>
                
                <div className="mb-3">
                  <p className="text-gray-800 font-medium">{commentary.message}</p>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <span className="text-gray-500">Actor:</span>
                      <span className="font-medium text-gray-700">{commentary.actor}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="text-gray-500">Team:</span>
                      <span className="font-medium text-gray-700">{commentary.team}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {commentary.tags.map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                
                {commentary.metadata && (
                  <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                    <div className="flex items-center space-x-4">
                      <span>Stadium: {String(commentary.metadata.stadium)}</span>
                      <span>Weather: {String(commentary.metadata.weather)}</span>
                      <span>Attendance: {commentary.metadata.attendance?.toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
