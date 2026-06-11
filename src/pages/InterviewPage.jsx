import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Video, Send, Loader, Info, Keyboard, Activity, Volume2 } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';

const InterviewPage = () => {
  const { t } = useTranslation();
  const [isRecording, setIsRecording] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [answer, setAnswer] = useState('');
  
  // Real-time metrics
  const [wpm, setWpm] = useState(0);
  const [confidence, setConfidence] = useState(100);
  const typingTimer = useRef(null);
  const startTime = useRef(null);

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [skills, setSkills] = useState([]); // User selected skills
  const [isInterviewStarted, setIsInterviewStarted] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
        setLoading(true);
        try {
            // In a real app, you would iterate skills or filter on backend
            const response = await fetch('http://localhost:8000/api/questions/');
            const data = await response.json();
            // Simple personalization: Filter by category if matches any skill
            const filtered = data.filter(q => skills.includes(q.category));
            setQuestions(filtered.length > 0 ? filtered : data);
        } catch (error) {
            console.error("Error fetching questions:", error);
        } finally {
            setLoading(false);
        }
    };
    fetchQuestions();
  }, [skills]);

  const handleTextChange = (e) => {
    const val = e.target.value;
    setAnswer(val);

    // WPM Calculation
    if (!startTime.current && val.length > 0) startTime.current = Date.now();
    if (startTime.current) {
        const minutes = (Date.now() - startTime.current) / 60000;
        const words = val.trim().split(/\s+/).length;
        if (minutes > 0) setWpm(Math.round(words / minutes));
    }

    // Confidence heuristic (backspacing reduces confidence temporarily)
    if (val.length < answer.length) {
        setConfidence(prev => Math.max(prev - 2, 60));
    } else {
        setConfidence(prev => Math.min(prev + 0.5, 100));
    }
  };

  const handleRecord = () => {
    setIsRecording(!isRecording);
    if (isRecording) {
      setTimeout(() => {
        setFeedback("Good answer! You maintained a positive tone, but try to be more specific with examples.");
      }, 1500);
    } else {
      setFeedback(null);
      setAnswer('');
      startTime.current = null;
    }
  };

  return (
    <div className="container" style={{ padding: '20px', display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
      
      {/* Left Column: AI Avatar */}
      <motion.div 
        className="glass"
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        style={{ width: '350px', padding: '20px', textAlign: 'center', flexShrink: 0 }}
      >
        <div style={{ position: 'relative', width: '200px', height: '200px', margin: '0 auto 20px', borderRadius: '50%', overflow: 'hidden', border: '4px solid var(--accent-color)', boxShadow: '0 0 20px rgba(59, 130, 246, 0.4)' }}>
           <img src="/ai_hr_avatar.png" alt="AI Interviewer" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
           {isRecording && (
             <motion.div 
               animate={{ opacity: [0.3, 0.8, 0.3] }} 
               transition={{ repeat: Infinity, duration: 2 }}
               style={{ position: 'absolute', inset: 0, background: 'rgba(59, 130, 246, 0.2)' }}
             />
           )}
        </div>
        <h3 style={{ marginBottom: '10px' }}>Nova (AI HR)</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Analyzing your response patterns in real-time...</p>
        
        <div style={{ marginTop: '30px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div className="glass" style={{ padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)' }}>
                <span style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}><Keyboard size={14}/> {t('typingSpeed')}</span>
                <span style={{ fontWeight: 'bold', color: 'var(--accent-color)' }}>{wpm} {t('wpm')}</span>
            </div>
            <div className="glass" style={{ padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)' }}>
                <span style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}><Activity size={14}/> {t('confidence')}</span>
                <span style={{ fontWeight: 'bold', color: confidence > 80 ? 'var(--success)' : 'var(--warning)' }}>{Math.round(confidence)}%</span>
            </div>
            <div className="glass" style={{ padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)' }}>
                <span style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}><Volume2 size={14}/> Voice Tone</span>
                <span style={{ fontWeight: 'bold', color: 'var(--success)' }}>Positive</span>
            </div>
        </div>
      </motion.div>

      {/* Right Column: Interview Workspace */}
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass" style={{ flex: 1, padding: '40px', borderRadius: '24px', position: 'relative' }}>
        
        {!isInterviewStarted ? (
            <div style={{ textAlign: 'center' }}>
                <h2 style={{ marginBottom: '20px' }}>Personalize Your Interview</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>Select the skills you want to be tested on:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', justifyContent: 'center', marginBottom: '40px' }}>
                    {['React', 'Python', 'Django', 'JavaScript', 'Technical', 'Behavioral'].map(skill => (
                        <div 
                            key={skill}
                            onClick={() => {
                                setSkills(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]);
                            }}
                            className="glass"
                            style={{ 
                                padding: '12px 24px', 
                                cursor: 'pointer', 
                                border: skills.includes(skill) ? '2px solid var(--accent-color)' : '1px solid var(--glass-border)',
                                background: skills.includes(skill) ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            {skill}
                        </div>
                    ))}
                </div>
                <button 
                    className="btn btn-primary" 
                    disabled={skills.length === 0}
                    onClick={() => setIsInterviewStarted(true)}
                    style={{ fontSize: '1.2rem', padding: '15px 40px', borderRadius: '30px' }}
                >
                    Launch Interview
                </button>
            </div>
        ) : (
            <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '15px', height: '15px', borderRadius: '50%', backgroundColor: isRecording ? 'var(--danger)' : 'var(--success)', boxShadow: isRecording ? '0 0 10px var(--danger)' : 'none' }}></div>
                    <span style={{ fontWeight: 600 }}>{isRecording ? t('statusRecording') : t('statusReady')}</span>
                </div>
                <div style={{ background: 'var(--bg-secondary)', padding: '8px 16px', borderRadius: '20px', fontSize: '0.9rem' }}>
                    Question {questionIndex + 1} of {questions.length}
                </div>
                </div>

                <div style={{ minHeight: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {loading ? (
                    <Loader className="spin" size={40} />
                ) : (
                    <h2 style={{ fontSize: '1.8rem', textAlign: 'center', lineHeight: 1.4 }}>
                    "{questions[questionIndex]?.text || 'No questions found for your skills.'}"
                    </h2>
                )}
                </div>

                <div style={{ marginTop: '30px' }}>
                    <textarea 
                        className="input-neo" 
                        placeholder="Type your answer here or use the mic..." 
                        style={{ minHeight: '150px', resize: 'none', fontSize: '1.1rem' }}
                        value={answer}
                        onChange={handleTextChange}
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '30px' }}>
                <button 
                    onClick={handleRecord}
                    className={`btn ${isRecording ? 'btn-outline' : 'btn-primary'}`} 
                    style={{ borderRadius: '50%', width: '70px', height: '70px', padding: 0 }}
                >
                    {isRecording ? <Activity className="spin" size={28}/> : <Mic size={28} />}
                </button>
                </div>

                <AnimatePresence>
                {feedback && (
                    <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="glass"
                    style={{ marginTop: '30px', padding: '20px', background: 'rgba(59, 130, 246, 0.1)', borderLeft: '4px solid var(--accent-color)', display: 'flex', gap: '15px', alignItems: 'flex-start' }}
                    >
                    <Info color="var(--accent-color)" size={24} style={{ flexShrink: 0 }} />
                    <div>
                        <h4 style={{ margin: '0 0 5px 0' }}>AI Real-time Feedback</h4>
                        <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-secondary)' }}>{feedback}</p>
                    </div>
                    </motion.div>
                )}
                </AnimatePresence>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px' }}>
                <button 
                    className="btn btn-outline" 
                    disabled={questionIndex === 0}
                    onClick={() => { setQuestionIndex(questionIndex - 1); setFeedback(null); }}
                >
                    {t('previous')}
                </button>
                <button 
                    className="btn btn-primary"
                    onClick={() => { 
                        if(questionIndex < questions.length - 1) {
                            setQuestionIndex(questionIndex + 1); setFeedback(null); 
                        }
                    }}
                >
                    {questionIndex === questions.length - 1 ? 'Finish Interview' : t('next')}
                </button>
                </div>
            </>
        )}

      </motion.div>
    </div>
  );
};

export default InterviewPage;
