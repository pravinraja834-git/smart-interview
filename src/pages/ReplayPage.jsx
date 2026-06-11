import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Rewind, FastForward, MessageSquare, Brain, Volume2 } from 'lucide-react';

const ReplayPage = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(45);
  
  const simulationData = [
    { time: "0:12", event: "Question Asked", type: "system" },
    { time: "0:25", event: "Candidate Start", type: "user" },
    { time: "0:35", event: "Hesitation Detected", type: "ai", desc: "Long pause + filler word 'um' detected." },
    { time: "0:50", event: "Confidence Boost", type: "ai", desc: "Tone stabilized, eye contact maintained." },
  ];

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <h1 style={{ marginBottom: '30px' }}>Interview Replay & Breakdown</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '30px' }}>
        
        {/* Replay View */}
        <div className="glass" style={{ padding: '30px', position: 'relative' }}>
          <div style={{ background: '#000', borderRadius: '20px', height: '400px', width: '100%', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
             <img src="/ai_hr_avatar.png" alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'contain', opacity: 0.8 }} />
             <div style={{ position: 'absolute', bottom: '20px', left: '20px', background: 'rgba(0,0,0,0.5)', padding: '5px 15px', borderRadius: '10px' }}>
                <span style={{ fontSize: '0.8rem', color: '#fff' }}>Candidate Feed (Simulated)</span>
             </div>
          </div>
          
          <div style={{ padding: '0 10px' }}>
             <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', position: 'relative', overflow: 'hidden', marginBottom: '20px' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent-color)' }}></div>
             </div>
             <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', alignItems: 'center' }}>
                <Rewind style={{ cursor: 'pointer' }}/>
                <button onClick={() => setIsPlaying(!isPlaying)} style={{ border: 'none', background: 'var(--accent-color)', color: '#fff', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer' }}>
                   {isPlaying ? <Pause /> : <Play />}
                </button>
                <FastForward style={{ cursor: 'pointer' }}/>
             </div>
          </div>
        </div>

        {/* Timeline Breakdown */}
        <div className="glass" style={{ padding: '30px' }}>
          <h3 style={{ marginBottom: '20px' }}>AI Event Timeline</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
             {simulationData.map((event, i) => (
                <div key={i} style={{ display: 'flex', gap: '15px', position: 'relative' }}>
                   <div style={{ flexShrink: 0, width: '50px', fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>{event.time}</div>
                   <div style={{ 
                      flex: 1, 
                      padding: '15px', 
                      borderRadius: '12px', 
                      background: event.type === 'ai' ? 'rgba(59, 130, 246, 0.1)' : 'var(--bg-secondary)',
                      borderLeft: event.type === 'ai' ? '3px solid var(--accent-color)' : 'none'
                   }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: event.desc ? '5px' : 0 }}>{event.event}</div>
                      {event.desc && <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>{event.desc}</p>}
                   </div>
                </div>
             ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ReplayPage;
