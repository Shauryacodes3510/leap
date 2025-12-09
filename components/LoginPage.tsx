
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import TestimonialsSlider from './TestimonialsSlider';
import { Testimonial } from '../types';

interface LoginPageProps {
    onSwitchToSignup: () => void;
    testimonials: Testimonial[];
}

const LoginPage: React.FC<LoginPageProps> = ({ onSwitchToSignup, testimonials }) => {
    const { login, resetPassword } = useAuth();
    const [view, setView] = useState<'login' | 'forgot_password'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    // Forgot Password State
    const [resetEmail, setResetEmail] = useState('');
    const [resetStatus, setResetStatus] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        const { error } = await login(email, password);
        if (error) {
            setError(error.message || "Failed to log in. Please check your credentials.");
            setIsLoading(false);
        }
        // On success, component unmounts via AuthProvider
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setResetStatus(null);
        setIsLoading(true);
        
        const { error } = await resetPassword(resetEmail);
        setIsLoading(false);

        if (error) {
            setResetStatus({ message: error.message || "Failed to send reset email.", type: 'error' });
        } else {
            setResetStatus({ message: "Check your email for the password reset link.", type: 'success' });
            setResetEmail('');
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 animate-fade-in">
            <div className="w-full max-w-md p-8 space-y-6 futuristic-card">
                
                {view === 'login' ? (
                    <>
                        <div className="text-center">
                            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-slate-100">Welcome Back</h1>
                            <p className="text-slate-500 dark:text-slate-400 mt-2">Log in to continue your journey on LEAP.</p>
                        </div>

                        {error && <p className="text-red-500 text-center bg-red-100 dark:bg-red-900/50 p-3 rounded-lg">{error}</p>}
                        
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full mt-1 px-3 py-2 futuristic-input rounded-md"
                                />
                            </div>
                            <div>
                                <label htmlFor="password"className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full mt-1 px-3 py-2 futuristic-input rounded-md"
                                />
                            </div>
                            
                            <div className="flex justify-end">
                                <button 
                                    type="button" 
                                    onClick={() => { setView('forgot_password'); setError(''); }}
                                    className="text-sm text-teal-600 dark:text-teal-400 hover:underline"
                                >
                                    Forgot Password?
                                </button>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex justify-center py-3 px-4 rounded-md shadow-sm text-sm font-medium text-white futuristic-button disabled:bg-slate-600"
                            >
                               {isLoading ? 'Logging in...' : 'Login'}
                            </button>
                        </form>
                        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                            Don't have an account?{' '}
                            <button onClick={onSwitchToSignup} className="font-medium text-teal-600 dark:text-teal-400 hover:text-teal-500 dark:hover:text-teal-300">
                                Sign up
                            </button>
                        </p>
                    </>
                ) : (
                    <>
                        <div className="text-center">
                            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Reset Password</h1>
                            <p className="text-slate-500 dark:text-slate-400 mt-2">Enter your email to receive a reset link.</p>
                        </div>
                        
                        {resetStatus && (
                            <p className={`text-center p-3 rounded-lg text-sm ${resetStatus.type === 'error' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                                {resetStatus.message}
                            </p>
                        )}

                        <form onSubmit={handleResetPassword} className="space-y-6">
                            <div>
                                <label htmlFor="reset-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
                                <input
                                    id="reset-email"
                                    type="email"
                                    value={resetEmail}
                                    onChange={(e) => setResetEmail(e.target.value)}
                                    required
                                    className="w-full mt-1 px-3 py-2 futuristic-input rounded-md"
                                    placeholder="Enter your email"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex justify-center py-3 px-4 rounded-md shadow-sm text-sm font-medium text-white futuristic-button disabled:bg-slate-600"
                            >
                               {isLoading ? 'Sending Link...' : 'Send Reset Link'}
                            </button>
                        </form>
                        
                        <button 
                            onClick={() => { setView('login'); setResetStatus(null); }} 
                            className="w-full text-center text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 mt-4 transition-colors"
                        >
                            &larr; Back to Login
                        </button>
                    </>
                )}
            </div>
            <div className="w-full max-w-5xl mt-8">
                <TestimonialsSlider testimonials={testimonials} />
            </div>
        </div>
    );
};

export default LoginPage;
