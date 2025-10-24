'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, CameraOff, Zap, MapPin, Trophy, Share2 } from 'lucide-react';
import { WalletStatus } from '@/components/WalletStatus';
import { Wallet, WalletDropdown, WalletDropdownLink, WalletDropdownDisconnect } from '@coinbase/onchainkit/wallet';
import { Address, Avatar, Name, Identity, EthBalance } from '@coinbase/onchainkit/identity';
import BasePay from '@/components/BasePay';
import Image from 'next/image';

interface Monument {
  id: number;
  name: string;
  location: string;
  year: number;
  description: string;
  funFacts: string[];
}

interface UserRewards {
  totalPoints: number;
  level: number;
  discoveries: number;
  lastUpdated: Date;
}

export default function Home() {
  const [isCamera, setIsCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [monument, setMonument] = useState<Monument | null>(null);
  const [loading, setLoading] = useState(false);
  const [rewards, setRewards] = useState<UserRewards>({
    totalPoints: 0,
    level: 1,
    discoveries: 0,
    lastUpdated: new Date()
  });
  const [showRewards, setShowRewards] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Load rewards from localStorage on component mount
  useEffect(() => {
    const savedRewards = localStorage.getItem('historyOnchainRewards');
    if (savedRewards) {
      setRewards(JSON.parse(savedRewards));
    }
  }, []);

  // Save rewards to localStorage whenever rewards change
  useEffect(() => {
    localStorage.setItem('historyOnchainRewards', JSON.stringify(rewards));
  }, [rewards]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCamera(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Unable to access camera. Please ensure camera permissions are granted.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCamera(false);
    setCapturedImage(null);
    setMonument(null);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (context) {
        context.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg');
        setCapturedImage(imageData);
        recognizeMonument(imageData);
      }
    }
  };

  const recognizeMonument = async (imageData: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/recognize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageData }),
      });

      const result = await response.json();
      
      if (result.success && result.monument) {
        setMonument(result.monument);
        // Award points for discovery
        addPoints('discover');
      } else {
        alert('Monument not recognized. Please try again with a clearer photo.');
      }
    } catch (error) {
      console.error('Error recognizing monument:', error);
      alert('Error processing image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const addPoints = (action: 'discover' | 'share' | 'daily_login') => {
    const pointsMap = {
      discover: 25,
      share: 15,
      daily_login: 10
    };

    const pointsToAdd = pointsMap[action];
    const newTotalPoints = rewards.totalPoints + pointsToAdd;
    const newLevel = Math.floor(newTotalPoints / 100) + 1;
    const newDiscoveries = action === 'discover' ? rewards.discoveries + 1 : rewards.discoveries;

    setRewards({
      totalPoints: newTotalPoints,
      level: newLevel,
      discoveries: newDiscoveries,
      lastUpdated: new Date()
    });
  };

  const shareDiscovery = () => {
    if (monument) {
      const shareText = `I just discovered ${monument.name} in ${monument.location} using History Onchain! 🏛️ #HistoryOnchain #MonumentDiscovery`;
      
      if (navigator.share) {
        navigator.share({
          title: 'History Onchain Discovery',
          text: shareText,
          url: window.location.href
        });
      } else {
        navigator.clipboard.writeText(shareText);
        alert('Discovery copied to clipboard!');
      }
      
      addPoints('share');
    }
  };

  const progressToNextLevel = ((rewards.totalPoints % 100) / 100) * 100;

  return (
    <WalletStatus>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div className="text-center flex-1">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">History Onchain</h1>
              <p className="text-gray-600">Discover monuments, learn history, earn rewards</p>
            </div>
            <div className="ml-4">
              <Wallet>
                <WalletDropdown>
                  <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
                     <Avatar />
                     <Name />
                     <Address />
                     <EthBalance />
                   </Identity>
                  <WalletDropdownLink
                    icon="wallet"
                    href="https://keys.coinbase.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Wallet
                  </WalletDropdownLink>
                  <WalletDropdownDisconnect />
                </WalletDropdown>
              </Wallet>
            </div>
          </div>

        {/* Rewards Display */}
        <div 
          className="bg-white rounded-lg shadow-md p-4 mb-6 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setShowRewards(!showRewards)}
        >
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-600">Level {rewards.level}</p>
              <p className="text-2xl font-bold text-indigo-600">{rewards.totalPoints} Points</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">{rewards.discoveries} Discoveries</p>
              <div className="w-20 h-2 bg-gray-200 rounded-full mt-1">
                <div 
                  className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                  style={{ width: `${progressToNextLevel}%` }}
                ></div>
              </div>
            </div>
          </div>
          
          {showRewards && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h3 className="font-semibold text-gray-800 mb-2">How to Earn Points:</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Discover a monument: +25 points</li>
                <li>• Share a discovery: +15 points</li>
                <li>• Daily app usage: +10 points</li>
              </ul>
              <p className="text-xs text-gray-500 mt-2">
                Next level: {100 - (rewards.totalPoints % 100)} points to go
              </p>
            </div>
          )}
        </div>

        {/* BasePay Integration */}
        <div className="mb-6">
          <BasePay 
            theme="light"
            recipientAddress="0x742d35Cc6634C0532925a3b8D4C9db96C4b5Da5e"
            amount="0.01"
            description="Support Historical Preservation"
          />
        </div>

        {/* Main Content */}
        {!isCamera && !monument && (
          <div className="text-center">
            <div className="bg-white rounded-lg shadow-md p-8 mb-6">
              <div className="w-24 h-24 mx-auto mb-4 bg-indigo-100 rounded-full flex items-center justify-center">
                <svg className="w-12 h-12 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Start Your Discovery</h2>
              <p className="text-gray-600 mb-6">Point your camera at a historical monument to learn about its history and earn points!</p>
              <button
                onClick={startCamera}
                className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
              >
                Start Camera
              </button>
            </div>
          </div>
        )}

        {/* Camera Interface */}
        {isCamera && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-64 object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />
              
              {capturedImage && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  <Image src={capturedImage} alt="Captured" className="max-w-full max-h-full object-contain" width={800} height={600} />
                </div>
              )}
              
              {loading && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  <div className="text-white text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                    <p>Recognizing monument...</p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4">
              <div className="flex gap-3">
                <button
                  onClick={capturePhoto}
                  disabled={loading || !!capturedImage}
                  className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Capture Photo
                </button>
                <button
                  onClick={stopCamera}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Monument Information */}
        {monument && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center mb-4">
              <div className="w-16 h-16 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-800">{monument.name}</h2>
              <p className="text-gray-600">{monument.location} • {monument.year}</p>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Description</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{monument.description}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Fun Facts</h3>
                <ul className="space-y-1">
                  {monument.funFacts.map((fact, index) => (
                    <li key={index} className="text-gray-600 text-sm flex items-start">
                      <span className="text-indigo-600 mr-2">•</span>
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={shareDiscovery}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                Share Discovery (+15 pts)
              </button>
              <button
                onClick={() => {
                  setMonument(null);
                  setCapturedImage(null);
                  setIsCamera(false);
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Discover More
              </button>
            </div>
          </div>
        )}



        {/* Footer */}
          <div className="text-center mt-8 text-gray-500 text-sm">
            <p>Explore history, one monument at a time</p>
          </div>
        </div>
      </div>
    </WalletStatus>
  );
}
