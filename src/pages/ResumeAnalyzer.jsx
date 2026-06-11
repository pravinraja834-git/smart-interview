import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Check, AlertCircle } from 'lucide-react';

const ResumeAnalyzer = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [report, setReport] = useState(null);

  const handleUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setReport({
        score: 72,
        found_skills: ['React', 'JavaScript', 'Python', 'CSS'],
        missing_skills: ['Docker', 'AWS', 'TypeScript'],
        recommendations: "You should add more quantifiable achievements. For example, 'Improved performance by 20%' instead of 'Created a fast app'."
      });
    }, 2000);
  };

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <h1 style={{ marginBottom: '30px' }}>Resume AI Analyzer</h1>
      
      <div className="glass" style={{ padding: '50px', textAlign: 'center', marginBottom: '40px' }}>
        <div style={{ border: '2px dashed var(--glass-border)', borderRadius: '20px', padding: '40px', background: 'rgba(59, 130, 246, 0.05)' }}>
          <Upload size={48} color="var(--accent-color)" style={{ marginBottom: '20px' }}/>
          <h3>Upload your Resume (PDF)</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Our AI will extract skills and suggest improvements.</p>
          <button 
            className="btn btn-primary" 
            style={{ marginTop: '20px' }}
            disabled={isUploading}
            onClick={handleUpload}
          >
            {isUploading ? 'Analyzing...' : 'Select File'}
          </button>
        </div>
      </div>

      {report && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass" style={{ padding: '30px' }}>
          <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText color="var(--accent-color)"/> Analysis Report
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            <div className="glass" style={{ padding: '20px', background: 'var(--bg-secondary)' }}>
              <h4>ATS Compatibility</h4>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--success)' }}>{report.score}%</p>
            </div>
            <div className="glass" style={{ padding: '20px', background: 'var(--bg-secondary)' }}>
              <h4>Found Skills</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '10px' }}>
                {report.found_skills.map(skill => (
                  <span key={skill} style={{ padding: '4px 10px', background: 'rgba(72, 187, 120, 0.2)', color: 'var(--success)', borderRadius: '15px', fontSize: '0.8rem' }}>{skill}</span>
                ))}
              </div>
            </div>
            <div className="glass" style={{ padding: '20px', background: 'var(--bg-secondary)' }}>
              <h4>Critical Missing Skills</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '10px' }}>
                {report.missing_skills.map(skill => (
                  <span key={skill} style={{ padding: '4px 10px', background: 'rgba(229, 62, 62, 0.2)', color: 'var(--danger)', borderRadius: '15px', fontSize: '0.8rem' }}>{skill}</span>
                ))}
              </div>
            </div>
          </div>
          <div style={{ marginTop: '30px', padding: '20px', borderLeft: '4px solid var(--warning)', background: 'rgba(237, 137, 54, 0.1)' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><AlertCircle size={18} color="var(--warning)"/> Suggestions</h4>
            <p style={{ marginTop: '10px' }}>{report.recommendations}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ResumeAnalyzer;
