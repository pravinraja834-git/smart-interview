import React, { createContext, useState, useContext } from 'react';

const translations = {
  en: {
    home: 'Home',
    dashboard: 'Dashboard',
    startInterview: 'Start Interview',
    resumeAnalyzer: 'Resume Analyzer',
    leaderboard: 'Leaderboard',
    heroTitle: 'Master Your Next Tech Interview',
    heroSubtitle: 'Experience the most realistic AI-driven interview simulation.',
    statusReady: 'Ready',
    statusRecording: 'Recording...',
    next: 'Next Question',
    previous: 'Previous',
    typingSpeed: 'Typing Speed',
    confidence: 'Confidence',
    wpm: 'WPM',
    language: 'Language',
    aiCoach: 'AI Coach Assistant',
  },
  ta: {
    home: 'முகப்பு',
    dashboard: 'டாஷ்போர்டு',
    startInterview: 'நேர்காணலைத் தொடங்கு',
    resumeAnalyzer: 'ரெஸ்யூம் பகுப்பாய்வி',
    leaderboard: 'முன்னணிப் பட்டியல்',
    heroTitle: 'உங்கள் அடுத்த நேர்காணலை வெல்லுங்கள்',
    heroSubtitle: 'மிகவும் யதார்த்தமான AI நேர்காணலை அனுபவியுங்கள்.',
    statusReady: 'தயார்',
    statusRecording: 'பதிவு செய்யப்படுகிறது...',
    next: 'அடுத்த கேள்வி',
    previous: 'முந்தைய',
    typingSpeed: 'தட்டச்சு வேகம்',
    confidence: 'நம்பிக்கை',
    wpm: 'வார்த்தைகள்/நிமிடம்',
    language: 'மொழி',
    aiCoach: 'AI பயிற்ச்சியாளர்',
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState('en');

  const t = (key) => translations[lang][key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => useContext(LanguageContext);
