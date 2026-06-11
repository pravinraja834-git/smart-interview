import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Brain, Mic, BarChart, Bot } from 'lucide-react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div className="container" style={{ paddingBottom: '100px' }}>
      {/* Hero Section */}
      <section style={{ 
        minHeight: '80vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        flexDirection: 'column',
        textAlign: 'center'
      }}>
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div style={{ display: 'inline-block', padding: '8px 20px', borderRadius: '30px', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent-color)', marginBottom: '20px', fontWeight: 'bold' }}>
            AI-Powered Future of Hiring
          </div>
          <h1 style={{ fontSize: '4.5rem', marginBottom: '20px', lineHeight: '1.2' }}>
            Master Your Next <br />
            <span style={{ color: 'var(--accent-color)' }}>Tech Interview</span>
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 40px' }}>
            Experience the most realistic AI-driven interview simulation. Get real-time feedback on your answers, emotion detection, and perfectly curated questions.
          </p>
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
            <Link to="/interview" className="btn btn-primary" style={{ fontSize: '1.1rem', padding: '15px 35px', borderRadius: '30px' }}>
              Start Free Trial <ArrowRight size={20} style={{ marginLeft: '10px' }}/>
            </Link>
            <Link to="/dashboard" className="btn btn-outline" style={{ fontSize: '1.1rem', padding: '15px 35px', borderRadius: '30px', background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)' }}>
              View Dashboard
            </Link>
          </div>
        </motion.div>
        
        {/* Floating elements animation */}
        <div style={{ position: 'relative', width: '100%', height: '300px', marginTop: '50px' }}>
           <motion.div 
             className="glass floating"
             style={{ position: 'absolute', top: '20px', left: '15%', padding: '20px', display: 'flex', alignItems: 'center', gap: '15px', borderRadius: '20px' }}
             animate={{ y: [0, -20, 0] }} transition={{ repeat: Infinity, duration: 4 }}
           >
             <Brain color="var(--accent-color)" size={32} />
             <div style={{ textAlign: 'left' }}>
               <h4 style={{ margin: 0 }}>Smart Analytics</h4>
               <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>NLP processing active</span>
             </div>
           </motion.div>

           <motion.div 
             className="glass floating"
             style={{ position: 'absolute', top: '100px', right: '15%', padding: '20px', display: 'flex', alignItems: 'center', gap: '15px', borderRadius: '20px' }}
             animate={{ y: [0, -30, 0] }} transition={{ repeat: Infinity, duration: 5, delay: 1 }}
           >
             <Bot color="var(--success)" size={32} />
             <div style={{ textAlign: 'left' }}>
               <h4 style={{ margin: 0 }}>AI Agent</h4>
               <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Analyzing emotions...</span>
             </div>
           </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '80px 0' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '60px' }}>Platform Features</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
          {[
            { icon: <Mic size={40} color="var(--accent-color)"/>, title: 'Voice Analysis', desc: 'Real-time NLP to assess tone, confidence, and context accuracy.' },
            { icon: <Brain size={40} color="var(--warning)"/>, title: 'Custom Questions', desc: 'Questions tailored to your resume using advanced ML models.' },
            { icon: <BarChart size={40} color="var(--success)"/>, title: 'Detailed Feedback', desc: 'Actionable metrics to pinpoint weaknesses and improve.' }
          ].map((feat, i) => (
            <motion.div 
              key={i} 
              className="glass" 
              style={{ padding: '40px 30px', textAlign: 'center', transition: 'all 0.3s ease', cursor: 'pointer' }}
              whileHover={{ y: -10, scale: 1.02, boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}
            >
              <div style={{ marginBottom: '20px' }}>{feat.icon}</div>
              <h3 style={{ marginBottom: '15px', fontSize: '1.5rem' }}>{feat.title}</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
