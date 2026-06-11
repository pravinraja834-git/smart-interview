import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, TrendingUp } from 'lucide-react';

const ResultsPage = () => {
  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '900px' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        
        <div className="glass" style={{ padding: '40px', textAlign: 'center', borderRadius: '24px', marginBottom: '30px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '120px', height: '120px', borderRadius: '50%', background: 'rgba(72, 187, 120, 0.1)', marginBottom: '20px' }}>
            <h1 style={{ fontSize: '3rem', color: 'var(--success)', margin: 0 }}>85<span style={{ fontSize: '1.5rem' }}>%</span></h1>
          </div>
          <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>Great Job!</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>You performed better than 78% of candidates in similar roles.</p>
        </div>

        <h3 style={{ marginBottom: '20px', fontSize: '1.5rem' }}>Detailed Analysis</h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {[
            { icon: <CheckCircle color="var(--success)"/>, title: 'Strong Points', desc: 'Clear communication, excellent understanding of abstract concepts, positive tone.', score: '92/100' },
            { icon: <AlertTriangle color="var(--warning)"/>, title: 'Areas for Improvement', desc: 'Used too many filler words ("um", "like"). Lacked concrete metrics in behavioral examples.', score: '74/100' },
            { icon: <TrendingUp color="var(--accent-color)"/>, title: 'Emotions Detected', desc: 'Confident (45%), Engaged (30%), Nervous (25%). Try maintaining steady eye contact to boost confidence score.', score: '88/100' },
          ].map((item, idx) => (
            <div key={idx} className="glass" style={{ padding: '25px', display: 'flex', gap: '20px', alignItems: 'center', borderRadius: '16px' }}>
              <div style={{ padding: '15px', background: 'var(--bg-secondary)', borderRadius: '50%' }}>
                {item.icon}
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 5px 0', fontSize: '1.2rem' }}>{item.title}</h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{item.desc}</p>
              </div>
              <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{item.score}</div>
            </div>
          ))}
        </div>

      </motion.div>
    </div>
  );
}

export default ResultsPage;
