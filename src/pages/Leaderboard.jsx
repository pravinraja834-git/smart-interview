import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Star } from 'lucide-react';

const Leaderboard = () => {
  const users = [
    { name: 'Sarah Connor', points: 12500, rank: 1, streak: 12 },
    { name: 'John Doe', points: 11200, rank: 2, streak: 5 },
    { name: 'Alex Smith', points: 9800, rank: 3, streak: 8 },
    { name: 'Emma Wilson', points: 8500, rank: 4, streak: 3 },
    { name: 'James Bond', points: 7200, rank: 5, streak: 1 },
  ];

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '800px' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '2.5rem' }}>
        <Trophy color="var(--warning)" size={40} style={{ marginRight: '15px' }}/>
        Global Leaderboard
      </h1>

      <div className="glass" style={{ padding: '20px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 10px' }}>
          <thead>
            <tr style={{ color: 'var(--text-secondary)', textAlign: 'left' }}>
              <th style={{ padding: '15px' }}>Rank</th>
              <th>User</th>
              <th>Streak</th>
              <th style={{ textAlign: 'right', paddingRight: '20px' }}>Total Points</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, idx) => (
              <motion.tr 
                key={user.name} 
                initial={{ opacity: 0, x: -20 }} 
                animate={{ opacity: 1, x: 0 }} 
                transition={{ delay: idx * 0.1 }}
                style={{ 
                  background: idx < 3 ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                  cursor: 'pointer'
                }}
              >
                <td style={{ padding: '20px', borderRadius: '12px 0 0 12px' }}>
                  {idx === 0 ? <Medal color="#ffd700"/> : idx === 1 ? <Medal color="#c0c0c0"/> : idx === 2 ? <Medal color="#cd7f32"/> : `#${user.rank}`}
                </td>
                <td style={{ fontWeight: 600 }}>{user.name}</td>
                <td style={{ color: 'var(--warning)', fontWeight: 'bold' }}>{user.streak}🔥</td>
                <td style={{ textAlign: 'right', paddingRight: '20px', borderRadius: '0 12px 12px 0', fontWeight: 'bold' }}>
                  {user.points.toLocaleString()}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Leaderboard;
