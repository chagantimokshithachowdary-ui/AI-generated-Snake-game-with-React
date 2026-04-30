import React, { useState } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { Terminal } from 'lucide-react';

export default function App() {
  const [highScore, setHighScore] = useState(0);

  const handleScoreUpdate = (score: number) => {
    if (score > highScore) {
      setHighScore(score);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 sm:p-8 font-sans selection:bg-glitch-magenta selection:text-black">
      <div className="static-noise" />
      <div className="screen-tear" />

      <header className="mb-8 border-b-4 border-glitch-cyan pb-4 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 relative z-10">
        <div>
          <h1 
            className="text-4xl md:text-5xl font-display text-glitch-cyan glitch-text uppercase tracking-tighter" 
            data-text="SYS.OVERRIDE//SNAKE"
          >
            SYS.OVERRIDE//SNAKE
          </h1>
          <p className="text-xl text-glitch-magenta uppercase mt-2">
            WARNING: ANOMALY DETECTED IN AUDIO SUBROUTINE
          </p>
        </div>
        <div className="text-right border-l-4 border-glitch-magenta pl-4 bg-zinc-900 p-2">
          <p className="text-sm text-zinc-400 uppercase">MAX_DATA_ALLOC</p>
          <p className="text-3xl font-display text-glitch-lime tracking-widest">{highScore.toString().padStart(4, '0')}</p>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10 max-w-7xl mx-auto">
        <aside className="lg:col-span-4 flex flex-col gap-6">
          <div className="raw-border p-4 bg-black">
            <h2 className="flex items-center gap-2 text-2xl font-display text-glitch-magenta mb-4 border-b-2 border-glitch-magenta pb-2">
              <Terminal className="w-6 h-6" />
              SEQ_PLAYER
            </h2>
            <MusicPlayer />
          </div>
          
          <div className="raw-border p-4 bg-zinc-900 border-glitch-lime shadow-[6px_6px_0_#39ff14]">
             <h3 className="text-xl font-display text-glitch-lime mb-2">SYSTEM_LOGs</h3>
             <ul className="text-lg text-zinc-400 space-y-1">
               <li>&gt; Booting kernel... [OK]</li>
               <li>&gt; Loading audio stream... [GLITCH]</li>
               <li>&gt; Entity isolated.</li>
               <li>&gt; Input required.</li>
               <li className="animate-pulse">&gt; _</li>
             </ul>
          </div>
        </aside>

        <section className="lg:col-span-8 flex justify-center items-start">
          <div className="w-full max-w-2xl relative">
            <div className="absolute -inset-4 bg-glitch-cyan/20 blur-xl -z-10" />
            <SnakeGame onScoreUpdate={handleScoreUpdate} />
          </div>
        </section>
      </main>
    </div>
  );
}
