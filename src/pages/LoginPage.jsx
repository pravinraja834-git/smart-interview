import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, LogIn, UserPlus, Fingerprint, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [showOtp, setShowOtp] = useState(false);
    const navigate = useNavigate();

    const handleAction = (e) => {
        e.preventDefault();
        if (isLogin && !showOtp) {
            setShowOtp(true); // Simulate OTP request
        } else {
            // Mock successful login/signup
            localStorage.setItem('isLoggedIn', 'true');
            navigate('/dashboard');
        }
    };

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass"
                style={{ width: '100%', maxWidth: '450px', padding: '40px', borderRadius: '30px' }}
            >
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ background: 'var(--accent-color)', width: '60px', height: '60px', borderRadius: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 15px', boxShadow: '0 10px 20px rgba(59, 130, 246, 0.3)' }}>
                        <ShieldCheck color="white" size={32} />
                    </div>
                    <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {isLogin ? 'Access your AI-powered career dashboard' : 'Start your journey to tech mastery'}
                    </p>
                </div>

                <form onSubmit={handleAction} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ position: 'relative' }}>
                        <Mail style={{ position: 'absolute', left: '15px', top: '15px', color: 'var(--text-secondary)' }} size={18} />
                        <input 
                            type="email" 
                            className="input-neo" 
                            placeholder="Email Address" 
                            style={{ paddingLeft: '45px' }}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {!showOtp ? (
                        <div style={{ position: 'relative' }}>
                            <Lock style={{ position: 'absolute', left: '15px', top: '15px', color: 'var(--text-secondary)' }} size={18} />
                            <input 
                                type="password" 
                                className="input-neo" 
                                placeholder="Password" 
                                style={{ paddingLeft: '45px' }}
                                required
                            />
                        </div>
                    ) : (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                            <div style={{ position: 'relative' }}>
                                <Fingerprint style={{ position: 'absolute', left: '15px', top: '15px', color: 'var(--accent-color)' }} size={18} />
                                <input 
                                    type="text" 
                                    className="input-neo" 
                                    placeholder="Enter 4-digit OTP" 
                                    style={{ paddingLeft: '45px', letterSpacing: '10px', textAlign: 'center', fontWeight: 'bold' }}
                                    maxLength={4}
                                    required
                                />
                            </div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--accent-color)', marginTop: '10px', textAlign: 'center', cursor: 'pointer' }}>Resend OTP in 30s</p>
                        </motion.div>
                    )}

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '50px', fontSize: '1.1rem', borderRadius: '15px' }}>
                        {showOtp ? 'Verify & Continue' : (isLogin ? 'Login' : 'Sign Up')}
                    </button>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0' }}>
                        <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }}></div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>OR</span>
                        <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }}></div>
                    </div>

                    <button type="button" className="btn-outline" style={{ width: '100%', height: '50px', borderRadius: '15px', display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center', background: 'white', color: '#1a202c', border: '1px solid #e2e8f0' }}>
                        <img src="https://www.svgrepo.com/show/475656/google-color.svg" width="20" alt="Google" />
                        Continue with Google
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '30px' }}>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {isLogin ? "Don't have an account?" : "Already have an account?"} 
                        <span 
                            onClick={() => { setIsLogin(!isLogin); setShowOtp(false); }} 
                            style={{ color: 'var(--accent-color)', cursor: 'pointer', fontWeight: 'bold', marginLeft: '5px' }}
                        >
                            {isLogin ? 'Sign Up' : 'Login'}
                        </span>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;
