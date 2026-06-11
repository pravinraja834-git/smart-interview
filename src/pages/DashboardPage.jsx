import React from 'react';
import { motion } from 'framer-motion';
import { Line, Radar } from 'react-chartjs-2';
import { Play, Book, Map, Calendar, ArrowRight } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, RadialLinearScale, ArcElement } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, RadialLinearScale, ArcElement);

const DashboardPage = () => {
  const heatmapWeeks = Array.from({ length: 4 }, (_, i) => `Week ${i + 1}`);
  const heatmapDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  
  // Mock performance heatmap data (0-10 intensity)
  const heatmapData = [
    [8, 2, 9, 4, 1, 0, 0],
    [5, 6, 8, 2, 7, 0, 0],
    [3, 9, 4, 8, 2, 0, 0],
    [7, 4, 8, 2, 9, 0, 0]
  ];

  const studyPlan = [
    { topic: "Closures & Scopes", status: "Critical", time: "2h", resources: "Video + Quiz" },
    { topic: "System Design Pattern", status: "Focus", time: "5h", resources: "Case Study" },
    { topic: "Behavioral STAR Method", status: "Practice", time: "1h", resources: "Mirror Practice" }
  ];

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '40px' }}>AI Insights Center</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '30px' }}>
          
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Heatmap */}
            <div className="glass" style={{ padding: '30px' }}>
              <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}><Calendar size={20} color="var(--accent-color)"/> Performance Heatmap</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '10px', marginLeft: '50px' }}>
                  {heatmapDays.map(d => <span key={d} style={{ width: '25px', textAlign: 'center', fontSize: '0.7rem' }}>{d}</span>)}
                </div>
                {heatmapData.map((week, widx) => (
                  <div key={widx} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.7rem', width: '40px' }}>W{widx + 1}</span>
                    {week.map((val, didx) => (
                      <motion.div 
                        key={didx}
                        whileHover={{ scale: 1.2 }}
                        style={{ 
                          width: '25px', 
                          height: '25px', 
                          borderRadius: '4px', 
                          background: val === 0 ? 'rgba(255,255,255,0.05)' : `rgba(59, 130, 246, ${val/10})`,
                          border: val > 7 ? '1px solid var(--accent-color)' : 'none'
                        }}
                        title={`Score: ${val}/10`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Personalized Study Plan */}
            <div className="glass" style={{ padding: '30px' }}>
              <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}><Map size={20} color="var(--success)"/> AI-Generated Learning Path</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {studyPlan.map((step, i) => (
                  <div key={i} className="glass" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)' }}>
                    <div>
                      <h4 style={{ margin: 0 }}>{step.topic}</h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{step.resources} • {step.time}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <span style={{ 
                        padding: '4px 12px', 
                        borderRadius: '20px', 
                        fontSize: '0.7rem', 
                        background: step.status === 'Critical' ? 'rgba(229, 62, 62, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                        color: step.status === 'Critical' ? 'var(--danger)' : 'var(--accent-color)'
                      }}>
                        {step.status}
                      </span>
                      <ArrowRight size={18} style={{ cursor: 'pointer' }}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
             {/* Recent Session / Replay System */}
             <div className="glass" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}><Play size={20} color="var(--warning)"/> Session Replay</h3>
                <div style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--glass-border)', textAlign: 'center' }}>
                    <div style={{ background: 'var(--bg-primary)', height: '150px', borderRadius: '12px', marginBottom: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Play size={40} color="rgba(255,255,255,0.3)" />
                    </div>
                    <h4 style={{ margin: 0 }}>Mock Technical Interview #12</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '15px' }}>Apr 08, 2026 • 15:20</p>
                    <button className="btn btn-primary" style={{ width: '100%', borderRadius: '10px' }}>Watch Replay</button>
                </div>
             </div>

             {/* Skills Radar */}
             <div className="glass" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Competency Radar</h3>
                <div style={{ height: '250px' }}>
                    <Radar 
                        data={{
                            labels: ['Technical', 'Communication', 'Confidence', 'Pacing', 'Grammar'],
                            datasets: [{
                                label: 'Alex S.',
                                data: [85, 72, 90, 65, 80],
                                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                                borderColor: 'var(--accent-color)',
                                pointBackgroundColor: 'var(--accent-color)',
                            }]
                        }} 
                        options={{ responsive: true, maintainAspectRatio: false, scales: { r: { grid: { color: 'rgba(255,255,255,0.05)' }, angleLines: { color: 'rgba(255,255,255,0.05)' }, ticks: { display: false } } } }}
                    />
                </div>
             </div>
          </div>

        </div>

      </motion.div>
    </div>
  );
};

export default DashboardPage;
