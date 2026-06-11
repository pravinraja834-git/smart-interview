import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2, Briefcase, ArrowRight, ArrowLeft, Loader, Send, CheckCircle,
  AlertTriangle, TrendingUp, Award, Target, Brain, BookOpen, Lightbulb,
  BarChart3, Zap, Star, ChevronRight, ThumbsUp, ThumbsDown, Clock
} from 'lucide-react';

const API = 'http://localhost:8000/api';

/* ─── Step indicator bar ─────────────────────────────────────── */
const StepBar = ({ current, total }) => (
  <div style={{ display: 'flex', gap: '8px', marginBottom: '40px', justifyContent: 'center' }}>
    {Array.from({ length: total }, (_, i) => (
      <div key={i} style={{
        width: i === current ? '40px' : '12px',
        height: '12px',
        borderRadius: '6px',
        background: i < current ? 'var(--success)' : i === current ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)',
        transition: 'all 0.4s ease',
        boxShadow: i === current ? '0 0 12px var(--accent-color)' : 'none',
      }} />
    ))}
  </div>
);

/* ─── Animated score ring ────────────────────────────────────── */
const ScoreRing = ({ score, size = 140, color }) => {
  const circumference = 2 * Math.PI * 56;
  const offset = circumference - (score / 100) * circumference;
  const ringColor = color || (score >= 75 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)');
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
      <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
      <motion.circle
        cx="60" cy="60" r="56" fill="none" stroke={ringColor} strokeWidth="8"
        strokeLinecap="round" strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
      />
      <text x="60" y="66" textAnchor="middle" fill="var(--text-primary)"
        fontSize="28" fontWeight="bold" style={{ transform: 'rotate(90deg)', transformOrigin: '60px 60px' }}>
        {score}
      </text>
    </svg>
  );
};

/* ─── Metric progress bar ────────────────────────────────────── */
const MetricBar = ({ label, value, color }) => (
  <div style={{ marginBottom: '18px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: '0.85rem', color }}>{value}%</span>
    </div>
    <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1, ease: 'easeOut' }}
        style={{ height: '100%', background: color, borderRadius: '4px' }}
      />
    </div>
  </div>
);


/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════ */
const CompanyInterviewPage = () => {
  // ─── state ──────────────────────────────────────────────────
  const [step, setStep] = useState(0);       // 0-7 for the 8 steps
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [companyAnalysis, setCompanyAnalysis] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answer, setAnswer] = useState('');
  const [answerHistory, setAnswerHistory] = useState([]);  // {question, answer, evaluation, type}
  const [currentFeedback, setCurrentFeedback] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [report, setReport] = useState(null);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);
  const chatRef = useRef(null);

  // Timer
  useEffect(() => {
    if (step === 3 && !currentFeedback) {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [step, currentQ, currentFeedback]);

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // ─── Step 1+2: Start interview & get company analysis ──────
  const handleStartInterview = async () => {
    if (!role.trim() || !company.trim()) return;
    setIsGenerating(true);
    try {
      const res = await fetch(`${API}/interview/start/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, company }),
      });
      const data = await res.json();
      setCompanyAnalysis(data.company_analysis);
      setQuestions(data.questions);
      setStep(1);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  // ─── Step 4: Evaluate a single answer ──────────────────────
  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return;
    setIsEvaluating(true);
    clearInterval(timerRef.current);
    const q = questions[currentQ];
    try {
      const res = await fetch(`${API}/interview/evaluate/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answer,
          question_data: { keywords: q.keywords },
        }),
      });
      const evaluation = await res.json();
      const entry = {
        question: q.question,
        type: q.type,
        round: q.round,
        answer,
        evaluation,
      };
      setAnswerHistory(prev => [...prev, entry]);
      setCurrentFeedback(evaluation);
    } catch (err) {
      console.error(err);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Next question or finish
  const handleNextQuestion = () => {
    setCurrentFeedback(null);
    setAnswer('');
    setTimer(0);
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      // All questions answered — generate report with full history
      handleGenerateReport(answerHistory);
    }
  };

  // ─── Step 6-8: Generate final report ──────────────────────
  const handleGenerateReport = async (finalAnswers) => {
    const allAnswers = finalAnswers || answerHistory;
    setStep(4); // Report loading step
    try {
      const res = await fetch(`${API}/interview/report/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: allAnswers, role, company }),
      });
      const data = await res.json();
      setReport(data);
      setStep(5);
    } catch (err) {
      console.error(err);
      setStep(3);
    }
  };


  /* ═══════════════════════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════════════════════ */
  return (
    <div className="container" style={{ padding: '20px 20px 80px', maxWidth: '1100px' }}>
      <StepBar current={step <= 3 ? step : (step === 4 ? 4 : 5)} total={6} />

      <AnimatePresence mode="wait">

        {/* ──────────────────────────────────────────────────────
            STEP 0: Candidate Input (Role + Company)
            ────────────────────────────────────────────────────── */}
        {step === 0 && (
          <motion.div key="step0" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}>
            <div className="glass" style={{ maxWidth: '700px', margin: '0 auto', padding: '50px 40px', textAlign: 'center' }}>
              <div style={{ width: '70px', height: '70px', borderRadius: '20px', background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 25px' }}>
                <Building2 size={36} color="var(--accent-color)" />
              </div>
              <h1 style={{ fontSize: '2.2rem', marginBottom: '10px' }}>Company Interview Simulator</h1>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '40px' }}>
                Practice for your dream company with AI-generated questions that match their real interview patterns.
              </p>

              <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '25px' }}>
                {/* Role Input */}
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '0.9rem' }}>
                    <Briefcase size={16} style={{ marginRight: '8px', verticalAlign: '-3px' }} />
                    Target Job Role <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    className="input-neo"
                    placeholder="e.g. Software Developer, Data Analyst, Web Developer"
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    style={{ borderColor: !role.trim() && company.trim() ? 'var(--danger)' : undefined }}
                  />
                  {!role.trim() && company.trim() && (
                    <span style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '5px', display: 'block' }}>Please specify your target job role</span>
                  )}
                </div>

                {/* Company Selector */}
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '0.9rem' }}>
                    <Building2 size={16} style={{ marginRight: '8px', verticalAlign: '-3px' }} />
                    Target Company <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>Select a company or type your own below:</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                    {[
                      { name: 'Google', color: '#4285F4' },
                      { name: 'Amazon', color: '#FF9900' },
                      { name: 'Microsoft', color: '#00A4EF' },
                      { name: 'Meta', color: '#0081FB' },
                      { name: 'TCS', color: '#006699' },
                      { name: 'Infosys', color: '#007CC3' },
                      { name: 'Wipro', color: '#43287F' },
                    ].map(c => (
                      <div
                        key={c.name}
                        onClick={() => setCompany(c.name)}
                        className="glass"
                        style={{
                          padding: '10px 20px',
                          cursor: 'pointer',
                          border: company === c.name ? `2px solid ${c.color}` : '1px solid var(--glass-border)',
                          background: company === c.name ? `${c.color}15` : 'transparent',
                          transition: 'all 0.2s ease',
                          fontWeight: company === c.name ? 'bold' : 'normal',
                          fontSize: '0.9rem',
                        }}
                      >
                        {c.name}
                      </div>
                    ))}
                  </div>
                  <input
                    className="input-neo"
                    placeholder="Or type any company name..."
                    value={company}
                    onChange={e => setCompany(e.target.value)}
                    style={{ borderColor: !company.trim() && role.trim() ? 'var(--danger)' : undefined }}
                  />
                  {!company.trim() && role.trim() && (
                    <span style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '5px', display: 'block' }}>Please specify or select a target company</span>
                  )}
                </div>
              </div>

              {/* Warning */}
              <div style={{ background: 'rgba(237, 137, 54, 0.1)', padding: '15px', borderRadius: '12px', borderLeft: '4px solid var(--warning)', textAlign: 'left', marginTop: '25px' }}>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--warning)' }}>⚠ Important:</strong> You must answer <strong>all</strong> generated questions to receive your final assessment report. No questions can be skipped.
                </p>
              </div>

              <button
                className="btn btn-primary"
                onClick={handleStartInterview}
                disabled={!role.trim() || !company.trim() || isGenerating}
                style={{ marginTop: '25px', padding: '15px 40px', fontSize: '1.1rem', borderRadius: '30px', width: '100%', opacity: (!role.trim() || !company.trim()) ? 0.5 : 1 }}
              >
                {isGenerating ? <><Loader className="spin" size={20} style={{ marginRight: '10px' }} /> Analyzing {company}...</> : <>Analyze & Start <ArrowRight size={20} style={{ marginLeft: '10px' }} /></>}
              </button>
            </div>
          </motion.div>
        )}



        {/* ──────────────────────────────────────────────────────
            STEP 1: Company Analysis + Interview Pattern
            ────────────────────────────────────────────────────── */}
        {step === 1 && companyAnalysis && (
          <motion.div key="step1" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}>
            <div className="glass" style={{ maxWidth: '800px', margin: '0 auto', padding: '40px' }}>
              <h2 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Target color="var(--accent-color)" /> Interview Analysis: {companyAnalysis.name}
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', lineHeight: 1.7 }}>
                {companyAnalysis.interview_style}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                <div className="glass" style={{ padding: '25px', background: 'var(--bg-secondary)' }}>
                  <h4 style={{ marginBottom: '15px', color: 'var(--accent-color)' }}>Interview Rounds</h4>
                  {companyAnalysis.interview_rounds.map((r, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ background: 'var(--accent-color)', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', flexShrink: 0 }}>{i + 1}</span>
                      <span style={{ fontSize: '0.9rem' }}>{r}</span>
                    </div>
                  ))}
                </div>
                <div className="glass" style={{ padding: '25px', background: 'var(--bg-secondary)' }}>
                  <h4 style={{ marginBottom: '15px', color: 'var(--warning)' }}>Key Focus Areas</h4>
                  {companyAnalysis.focus_areas.map((f, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0' }}>
                      <ChevronRight size={16} color="var(--warning)" />
                      <span style={{ fontSize: '0.9rem' }}>{f}</span>
                    </div>
                  ))}
                  <div style={{ marginTop: '15px', padding: '10px', borderRadius: '10px', background: 'rgba(59,130,246,0.1)', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Difficulty Level</span>
                    <p style={{ fontWeight: 'bold', color: companyAnalysis.difficulty === 'Hard' ? 'var(--danger)' : companyAnalysis.difficulty === 'Medium' ? 'var(--warning)' : 'var(--success)', margin: '5px 0 0' }}>{companyAnalysis.difficulty}</p>
                  </div>
                </div>
              </div>

              <div style={{ background: 'rgba(72, 187, 120, 0.1)', padding: '20px', borderRadius: '12px', borderLeft: '4px solid var(--success)', marginBottom: '25px' }}>
                <p style={{ margin: 0, fontSize: '0.95rem' }}>
                  <strong>{questions.length} personalized questions</strong> have been generated for the <strong>{role}</strong> role at <strong>{companyAnalysis.name}</strong>.
                </p>
              </div>

              <button className="btn btn-primary" onClick={() => setStep(3)} style={{ width: '100%', padding: '15px', fontSize: '1.1rem', borderRadius: '15px' }}>
                Begin Interview <ArrowRight size={20} style={{ marginLeft: '10px' }} />
              </button>
            </div>
          </motion.div>
        )}


        {/* ──────────────────────────────────────────────────────
            STEP 3: Q&A — Answer + Evaluate (Steps 3-5)
            ────────────────────────────────────────────────────── */}
        {step === 3 && questions.length > 0 && (
          <motion.div key="step3" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '25px' }}>

              {/* Question + Answer Card */}
              <div className="glass" style={{ padding: '35px' }}>
                {/* Mandatory Banner */}
                <div style={{ background: 'rgba(59,130,246,0.08)', padding: '12px 18px', borderRadius: '10px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    📋 <strong>{answerHistory.length}</strong> of <strong>{questions.length}</strong> answered — Complete all to get your report
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-color)', fontWeight: 'bold' }}>
                    {Math.round((answerHistory.length / questions.length) * 100)}%
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{ padding: '5px 14px', borderRadius: '20px', background: 'rgba(59,130,246,0.15)', color: 'var(--accent-color)', fontSize: '0.8rem', fontWeight: 'bold' }}>{questions[currentQ].type}</span>
                    <span style={{ padding: '5px 14px', borderRadius: '20px', background: 'var(--bg-secondary)', fontSize: '0.8rem' }}>{questions[currentQ].round}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <Clock size={16} color="var(--text-secondary)" />
                    <span style={{ fontFamily: 'monospace', fontSize: '1.1rem', color: timer > 120 ? 'var(--danger)' : 'var(--text-primary)' }}>{formatTime(timer)}</span>
                  </div>
                </div>

                <div style={{ padding: '25px', borderRadius: '16px', background: 'var(--bg-secondary)', marginBottom: '25px' }}>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Question {currentQ + 1} of {questions.length}</p>
                  <h2 style={{ fontSize: '1.5rem', lineHeight: 1.5, margin: 0 }}>{questions[currentQ].question}</h2>
                </div>

                {!currentFeedback ? (
                  <>
                    <textarea
                      className="input-neo"
                      placeholder="Type your answer here... Be detailed and use relevant keywords. (Minimum 10 words)"
                      style={{ minHeight: '200px', resize: 'none', fontSize: '1.05rem', lineHeight: 1.6 }}
                      value={answer}
                      onChange={e => setAnswer(e.target.value)}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
                      <span style={{ fontSize: '0.8rem', color: answer.trim().split(/\s+/).filter(Boolean).length < 10 ? 'var(--danger)' : 'var(--text-secondary)' }}>
                        {answer.trim().split(/\s+/).filter(Boolean).length} words {answer.trim().split(/\s+/).filter(Boolean).length < 10 && '(min 10 required)'}
                      </span>
                      <button
                        className="btn btn-primary"
                        onClick={handleSubmitAnswer}
                        disabled={answer.trim().split(/\s+/).filter(Boolean).length < 10 || isEvaluating}
                        style={{ padding: '12px 30px', borderRadius: '12px', opacity: answer.trim().split(/\s+/).filter(Boolean).length < 10 ? 0.5 : 1 }}
                      >
                        {isEvaluating ? <><Loader className="spin" size={18} /> Evaluating...</> : <><Send size={18} style={{ marginRight: '8px' }} /> Submit Answer</>}
                      </button>
                    </div>
                  </>
                ) : (
                  /* ── Feedback Panel ── */
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '25px' }}>
                      <ScoreRing score={currentFeedback.score} size={100} />
                      <div>
                        <h3 style={{ margin: '0 0 8px', fontSize: '1.4rem' }}>{currentFeedback.score >= 75 ? 'Excellent!' : currentFeedback.score >= 50 ? 'Decent effort' : 'Needs work'}</h3>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{currentFeedback.feedback}</p>
                      </div>
                    </div>

                    {/* Keywords */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '25px' }}>
                      <div style={{ padding: '15px', borderRadius: '12px', background: 'rgba(72,187,120,0.08)' }}>
                        <p style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 'bold', marginBottom: '8px' }}>✓ Keywords Found</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {currentFeedback.keywords_found.length > 0
                            ? currentFeedback.keywords_found.map(k => <span key={k} style={{ padding: '3px 10px', borderRadius: '15px', background: 'rgba(72,187,120,0.2)', color: 'var(--success)', fontSize: '0.8rem' }}>{k}</span>)
                            : <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>None detected</span>}
                        </div>
                      </div>
                      <div style={{ padding: '15px', borderRadius: '12px', background: 'rgba(229,62,62,0.08)' }}>
                        <p style={{ fontSize: '0.8rem', color: 'var(--danger)', fontWeight: 'bold', marginBottom: '8px' }}>✗ Keywords Missing</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {currentFeedback.keywords_missing.length > 0
                            ? currentFeedback.keywords_missing.map(k => <span key={k} style={{ padding: '3px 10px', borderRadius: '15px', background: 'rgba(229,62,62,0.15)', color: 'var(--danger)', fontSize: '0.8rem' }}>{k}</span>)
                            : <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>All covered!</span>}
                        </div>
                      </div>
                    </div>

                    <button className="btn btn-primary" onClick={handleNextQuestion} style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '1.05rem' }}>
                      {currentQ < questions.length - 1 ? <>Next Question <ArrowRight size={20} style={{ marginLeft: '8px' }} /></> : <>Finish & Generate Report <BarChart3 size={20} style={{ marginLeft: '8px' }} /></>}
                    </button>
                  </motion.div>
                )}
              </div>

              {/* Sidebar — Progress + Metrics */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="glass" style={{ padding: '25px' }}>
                  <h4 style={{ marginBottom: '15px', fontSize: '0.95rem' }}>Question Progress</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                    {questions.map((q, i) => (
                      <div key={i} style={{
                        width: '100%', aspectRatio: '1', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold',
                        background: i < answerHistory.length ? 'rgba(72,187,120,0.2)' : i === currentQ ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.03)',
                        color: i < answerHistory.length ? 'var(--success)' : i === currentQ ? 'var(--accent-color)' : 'var(--text-secondary)',
                        border: i === currentQ ? '2px solid var(--accent-color)' : 'none',
                      }}>
                        {i < answerHistory.length ? <CheckCircle size={16} /> : i + 1}
                      </div>
                    ))}
                  </div>
                </div>

                {currentFeedback && (
                  <motion.div className="glass" style={{ padding: '25px' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <h4 style={{ marginBottom: '15px', fontSize: '0.95rem' }}>Performance Breakdown</h4>
                    <MetricBar label="Correctness" value={currentFeedback.metrics.correctness} color="var(--accent-color)" />
                    <MetricBar label="Clarity" value={currentFeedback.metrics.clarity} color="var(--success)" />
                    <MetricBar label="Confidence" value={currentFeedback.metrics.confidence} color="var(--warning)" />
                    <MetricBar label="Depth" value={currentFeedback.metrics.depth} color="#9f7aea" />
                  </motion.div>
                )}

                {answerHistory.length > 0 && (
                  <div className="glass" style={{ padding: '25px' }}>
                    <h4 style={{ marginBottom: '12px', fontSize: '0.95rem' }}>Score History</h4>
                    {answerHistory.map((a, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Q{i + 1}</span>
                        <span style={{ fontWeight: 'bold', color: a.evaluation.score >= 70 ? 'var(--success)' : 'var(--warning)' }}>{a.evaluation.score}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}


        {/* ──────────────────────────────────────────────────────
            STEP 4: Loading Report
            ────────────────────────────────────────────────────── */}
        {step === 4 && (
          <motion.div key="step4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', textAlign: 'center' }}>
            <Loader className="spin" size={60} color="var(--accent-color)" />
            <h2 style={{ marginTop: '30px' }}>Generating Your Assessment...</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Our AI is analyzing {answerHistory.length} answers, extracting keywords, and preparing your personalized report.</p>
          </motion.div>
        )}


        {/* ──────────────────────────────────────────────────────
            STEP 5: Final Report (Steps 6-8)
            ────────────────────────────────────────────────────── */}
        {step === 5 && report && (
          <motion.div key="step5" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}>

            {/* Hero Score Card */}
            <div className="glass" style={{ padding: '40px', textAlign: 'center', marginBottom: '30px' }}>
              <ScoreRing score={report.overall_score} size={180} />
              <h2 style={{ marginTop: '20px', fontSize: '2rem' }}>
                {report.is_suitable ? '🎯 ' : '📈 '}{report.verdict}
              </h2>
              <div style={{ display: 'inline-flex', gap: '15px', marginTop: '15px' }}>
                <span style={{ padding: '8px 20px', borderRadius: '25px', background: report.is_suitable ? 'rgba(72,187,120,0.15)' : 'rgba(237,137,54,0.15)', color: report.is_suitable ? 'var(--success)' : 'var(--warning)', fontWeight: 'bold' }}>
                  {report.readiness_level}
                </span>
                <span style={{ padding: '8px 20px', borderRadius: '25px', background: 'rgba(59,130,246,0.1)', color: 'var(--accent-color)' }}>
                  {role} @ {company}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '25px' }}>

              {/* Metrics */}
              <div className="glass" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <BarChart3 size={20} color="var(--accent-color)" /> Performance Metrics
                </h3>
                <MetricBar label="Correctness" value={report.avg_metrics.correctness} color="var(--accent-color)" />
                <MetricBar label="Clarity" value={report.avg_metrics.clarity} color="var(--success)" />
                <MetricBar label="Confidence" value={report.avg_metrics.confidence} color="var(--warning)" />
                <MetricBar label="Depth" value={report.avg_metrics.depth} color="#9f7aea" />
              </div>

              {/* Strengths & Weaknesses */}
              <div className="glass" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Zap size={20} color="var(--warning)" /> Strengths & Weaknesses
                </h3>
                {report.strengths.map((s, i) => (
                  <div key={`s${i}`} style={{ display: 'flex', gap: '10px', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <ThumbsUp size={16} color="var(--success)" />
                    <span style={{ fontSize: '0.9rem' }}>{s}</span>
                  </div>
                ))}
                {report.weaknesses.map((w, i) => (
                  <div key={`w${i}`} style={{ display: 'flex', gap: '10px', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <ThumbsDown size={16} color="var(--danger)" />
                    <span style={{ fontSize: '0.9rem' }}>{w}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Keyword Coverage */}
            <div className="glass" style={{ padding: '30px', marginBottom: '25px' }}>
              <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Brain size={20} color="#9f7aea" /> Keyword & Concept Coverage
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <p style={{ fontWeight: 'bold', color: 'var(--success)', marginBottom: '10px' }}>Concepts You Covered</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {Object.keys(report.keyword_coverage.found).map(k => (
                      <span key={k} style={{ padding: '5px 12px', borderRadius: '20px', background: 'rgba(72,187,120,0.15)', color: 'var(--success)', fontSize: '0.8rem' }}>{k}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p style={{ fontWeight: 'bold', color: 'var(--danger)', marginBottom: '10px' }}>Concepts You Missed</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {Object.keys(report.keyword_coverage.missing).map(k => (
                      <span key={k} style={{ padding: '5px 12px', borderRadius: '20px', background: 'rgba(229,62,62,0.12)', color: 'var(--danger)', fontSize: '0.8rem' }}>{k}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Question-by-Question Results */}
            <div className="glass" style={{ padding: '30px', marginBottom: '25px' }}>
              <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <BookOpen size={20} color="var(--accent-color)" /> Question Breakdown
              </h3>
              {report.question_results.map((qr, i) => (
                <div key={i} style={{ padding: '20px', marginBottom: '12px', borderRadius: '12px', background: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.7rem', padding: '2px 10px', borderRadius: '15px', background: 'rgba(59,130,246,0.1)', color: 'var(--accent-color)' }}>{qr.type}</span>
                    </div>
                    <p style={{ fontSize: '0.95rem', margin: '0 0 5px', fontWeight: 600 }}>{qr.question}</p>
                    <p style={{ fontSize: '0.8rem', margin: 0, color: 'var(--text-secondary)' }}>{qr.feedback}</p>
                  </div>
                  <div style={{ fontWeight: 'bold', fontSize: '1.3rem', color: qr.score >= 70 ? 'var(--success)' : qr.score >= 50 ? 'var(--warning)' : 'var(--danger)', flexShrink: 0 }}>
                    {qr.score}%
                  </div>
                </div>
              ))}
            </div>

            {/* Improvement Suggestions + Tips */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
              <div className="glass" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Lightbulb size={20} color="var(--warning)" /> Improvement Plan
                </h3>
                {report.improvement_suggestions.map((s, i) => (
                  <div key={i} style={{ display: 'flex', gap: '12px', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ color: 'var(--warning)', fontWeight: 'bold', flexShrink: 0 }}>{i + 1}.</span>
                    <span style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>{s}</span>
                  </div>
                ))}
              </div>
              <div className="glass" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Star size={20} color="var(--success)" /> Interview Tips
                </h3>
                {report.interview_tips.map((t, i) => (
                  <div key={i} style={{ display: 'flex', gap: '12px', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ color: 'var(--success)', fontSize: '1.1rem' }}>💡</span>
                    <span style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>{t}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Retry */}
            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <button className="btn btn-primary" onClick={() => { setStep(0); setAnswerHistory([]); setReport(null); setCurrentQ(0); setAnswer(''); }}
                style={{ padding: '15px 40px', borderRadius: '30px', fontSize: '1.1rem' }}>
                Start New Interview
              </button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};

export default CompanyInterviewPage;
