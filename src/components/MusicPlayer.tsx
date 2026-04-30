import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Binary } from 'lucide-react';
import { Track } from '../types';

const DUMMY_TRACKS: Track[] = [
  {
    id: '1',
    title: 'MALFORMED_DATA_01',
    artist: 'SYS_ADMIN',
    duration: 184,
    coverUrl: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=400&h=400&fit=crop&blur=3'
  },
  {
    id: '2',
    title: 'CORRUPT_SECTOR',
    artist: 'KERNEL_PANIC',
    duration: 215,
    coverUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=400&fit=crop&blur=2'
  },
  {
    id: '3',
    title: 'NULL_POINTER',
    artist: 'DEFRAGMENT',
    duration: 162,
    coverUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=400&fit=crop&blur=5'
  }
];

export const MusicPlayer: React.FC = () => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);

  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (isPlaying) {
      progressInterval.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= currentTrack.duration) {
            handleNext();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (progressInterval.current) clearInterval(progressInterval.current);
    }
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, [isPlaying, currentTrackIndex]);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setProgress(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Cover representation (Glitch block) */}
      <div className="w-full h-32 relative overflow-hidden flex items-center justify-center bg-zinc-900 border-2 border-glitch-magenta">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-40 mix-blend-overlay" />
        <img 
          src={currentTrack.coverUrl} 
          alt={currentTrack.title} 
          className={`w-full h-full object-cover filter contrast-200 hue-rotate-180 brightness-75 ${isPlaying ? 'animate-pulse' : 'grayscale'}`}
        />
        <div className="absolute inset-0 bg-glitch-magenta mix-blend-color opacity-30" />
        <Binary className={`w-16 h-16 absolute text-glitch-cyan drop-shadow-[2px_2px_0_#ff00ff] ${isPlaying ? 'animate-bounce' : ''}`} />
      </div>

      {/* Info */}
      <div className="text-left w-full border-l-4 border-glitch-cyan pl-3">
        <h3 className="text-xl font-display text-white truncate uppercase tracking-widest max-w-[250px]">
          {currentTrack.title}
        </h3>
        <p className="text-lg text-glitch-cyan mt-1">
          EXEC: <span className="text-zinc-400">{currentTrack.artist}</span>
        </p>
      </div>

      {/* Progress */}
      <div className="w-full space-y-1">
        <div className="flex justify-between text-lg text-zinc-500 border-b border-zinc-800 pb-1 mb-2">
          <span>{formatTime(progress)}</span>
          <span className={isPlaying ? "text-glitch-lime animate-pulse" : ""}>
             {isPlaying ? "STREAMING" : "HALTED"}
          </span>
          <span>{formatTime(currentTrack.duration)}</span>
        </div>
        <div className="h-4 w-full bg-black border-2 border-zinc-800 relative">
          <div 
            className="h-full bg-glitch-cyan" 
            style={{ width: `${(progress / currentTrack.duration) * 100}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mt-2">
        <button
          onClick={handlePrev}
          className="raw-button px-4 py-2 text-xl"
        >
          <SkipBack className="w-6 h-6 inline-block mr-1" />
          PREV
        </button>
        
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="raw-button px-6 py-2 text-xl bg-glitch-magenta !border-glitch-magenta !text-black hover:!bg-glitch-cyan hover:!border-glitch-cyan"
        >
          {isPlaying ? (
            <>
              <Pause className="w-6 h-6 inline-block mr-2" />
              HALT
            </>
          ) : (
            <>
              <Play className="w-6 h-6 inline-block mr-2" />
              EXEC
            </>
          )}
        </button>

        <button
          onClick={handleNext}
          className="raw-button px-4 py-2 text-xl"
        >
          NEXT
          <SkipForward className="w-6 h-6 inline-block ml-1" />
        </button>
      </div>
    </div>
  );
};
