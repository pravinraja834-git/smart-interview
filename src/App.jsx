import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Home, LayoutDashboard, User, Settings, Award, MessageSquare, X, Send, Building2 } from 'lucide-react';
import './index.css';

import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import InterviewPage from './pages/InterviewPage';
import ResultsPage from './pages/ResultsPage';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import Leaderboard from './pages/Leaderboard';
import ReplayPage from './pages/ReplayPage';
import LoginPage from './pages/LoginPage';
import CompanyInterviewPage from './pages/CompanyInterviewPage';
import { LanguageProvider, useTranslation } from './context/LanguageContext';

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

function AppContent() {
  const [theme, setTheme] = useState('dark');
  const { lang, setLang, t } = useTranslation();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <Router>
      <div className="App">
        {/* Navigation */}
        <nav className="glass" style={{
          position: 'fixed', top: '10px', left: '50%', transform: 'translateX(-50%)',
          width: '95%', maxWidth: '1200px', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', padding: '15px 30px', zIndex: 1000
        }}>
          <div style={{ fontWeight: '800', fontSize: '1.5rem', fontFamily: 'Outfit, sans-serif' }}>
            <span style={{ color: 'var(--accent-color)' }}>Smart</span>Interview
          </div>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <Link to="/" style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Home size={18}/> {t('home')}
            </Link>
            <Link to="/dashboard" style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <LayoutDashboard size={18}/> {t('dashboard')}
            </Link>
            <Link to="/interview" style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <User size={18}/> {t('startInterview')}
            </Link>
            <Link to="/company-interview" style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Building2 size={18}/> Company Mode
            </Link>
            <button 
               onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
               className="btn-outline"
               style={{ padding: '4px 12px', fontSize: '0.8rem', borderRadius: '15px', fontWeight: 'bold' }}
            >
               {lang === 'en' ? 'தமிழ்' : 'EN'}
            </button>
            <Link to="/resume" style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}>
               Resume Analyzer
            </Link>
            <Link to="/leaderboard" style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}>
               Leaderboard
            </Link>
            <button onClick={toggleTheme} className="btn-outline" style={{ borderRadius: '50%', width: '40px', height: '40px', padding: 0, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            {localStorage.getItem('isLoggedIn') === 'true' ? (
              <div style={{ display: 'flex', gap: '15px' }}>
                 <Link to="/dashboard" className="btn btn-outline" style={{ padding: '8px 20px' }}>Profile</Link>
                 <button onClick={() => { localStorage.removeItem('isLoggedIn'); window.location.reload(); }} className="btn-outline" style={{ padding: '8px' }}>Logout</button>
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary" style={{ padding: '8px 20px' }}>Login</Link>
            )}
          </div>
        </nav>

        {/* Page Content */}
        <div style={{ paddingTop: '100px', minHeight: '100vh' }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/interview" element={<InterviewPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/resume" element={<ResumeAnalyzer />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/replay" element={<ReplayPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/company-interview" element={<CompanyInterviewPage />} />
          </Routes>
        </div>

        {/* Chatbot */}
        <ChatBot />
      </div>
    </Router>
  );
}

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ text: "Hi! I'm your AI Interview Coach. How can I help you today?", isBot: true }]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    const newMessages = [...messages, { text: input, isBot: false }];
    setMessages(newMessages);
    setInput('');
    
    setTimeout(() => {
      setMessages([...newMessages, { text: "That's a great question! For technical interviews, I recommend focusing on the fundamental principles first.", isBot: true }]);
    }, 1000);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ position: 'fixed', bottom: '30px', right: '30px', width: '60px', height: '60px', borderRadius: '50%', background: 'var(--accent-color)', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.3)', border: 'none', cursor: 'pointer', zIndex: 2000 }}
      >
        {isOpen ? <X /> : <MessageSquare />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.8 }}
            className="glass"
            style={{ position: 'fixed', bottom: '100px', right: '30px', width: '350px', height: '450px', zIndex: 2000, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
          >
            <div style={{ background: 'var(--accent-color)', padding: '15px', color: 'white', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
              <span>AI Coach Assistant</span>
            </div>
            <div style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {messages.map((m, i) => (
                <div key={i} style={{ alignSelf: m.isBot ? 'flex-start' : 'flex-end', background: m.isBot ? 'var(--bg-secondary)' : 'var(--accent-color)', color: m.isBot ? 'var(--text-primary)' : 'white', padding: '8px 12px', borderRadius: '12px', maxWidth: '80%', fontSize: '0.9rem' }}>
                  {m.text}
                </div>
              ))}
            </div>
            <div style={{ padding: '15px', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '10px' }}>
              <input 
                type="text" 
                className="input-neo" 
                placeholder="Ask anything..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              />
              <button 
                onClick={handleSend}
                style={{ background: 'var(--accent-color)', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer' }}
              >
                <Send size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default App;
