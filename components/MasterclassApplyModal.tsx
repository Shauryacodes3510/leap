import React, { useState } from 'react';
import confetti from "https://esm.sh/canvas-confetti@1.9.3";
import { Masterclass } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface MasterclassApplyModalProps {
    masterclass: Masterclass;
    onClose: () => void;
    onConfirmApplication: (masterclassId: string, motivation: string) => Promise<void>;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

const MasterclassApplyModal: React.FC<MasterclassApplyModalProps> = ({ masterclass, onClose, onConfirmApplication }) => {
    const { currentUser } = useAuth();
    const [step, setStep] = useState(1);
    const [motivation, setMotivation] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await onConfirmApplication(masterclass.id, motivation);
            setStep(3); // Move to success step
            confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const renderStepContent = () => {
        switch (step) {
            case 1:
                return (
                    <>
                        <h3 className="text-xl font-bold">Confirm Your Details</h3>
                        <p className="text-sm text-slate-500 mt-1 mb-4">You're applying to "{masterclass.title}"</p>
                        <div className="space-y-3 text-left">
                            {/* FIX: Changed fullName to full_name to match User type */}
                            <div><label className="label">Full Name</label><input type="text" value={currentUser?.full_name} disabled className="input-field disabled" /></div>
                            <div><label className="label">Email Address</label><input type="email" value={currentUser?.email} disabled className="input-field disabled" /></div>
                        </div>
                        <div className="mt-6 flex justify-end">
                            <button onClick={() => setStep(2)} className="btn-primary">Next</button>
                        </div>
                    </>
                );
            case 2:
                return (
                     <>
                        <h3 className="text-xl font-bold">Motivation</h3>
                        <p className="text-sm text-slate-500 mt-1 mb-4">Seats are limited. Let us know why you'd be a great fit.</p>
                        <form onSubmit={handleSubmit}>
                            <label htmlFor="motivation" className="label text-left">Why do you want to attend this masterclass? (100 words)</label>
                            <textarea 
                                id="motivation" 
                                value={motivation} 
                                onChange={e => setMotivation(e.target.value)}
                                rows={4}
                                maxLength={500}
                                className="input-field"
                                required
                            />
                            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                            <div className="mt-6 flex justify-between items-center">
                                <button type="button" onClick={() => setStep(1)} className="btn-secondary">Back</button>
                                <button type="submit" disabled={!motivation.trim() || isLoading} className="btn-primary">
                                    {isLoading ? 'Submitting...' : 'Submit Application'}
                                </button>
                            </div>
                        </form>
                    </>
                );
            case 3:
                 return (
                    <div className="text-center">
                        <div className="text-6xl mb-4">✅</div>
                        <h2 className="text-3xl font-extrabold mb-2">You're In!</h2>
                        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8">
                            We've received your application for "{masterclass.title}". We'll notify you via email if you're selected.
                        </p>
                         <button onClick={onClose} className="btn-primary">Awesome!</button>
                    </div>
                );
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-900/80 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in">
            <div className="w-full max-w-lg bg-slate-100 dark:bg-slate-900 rounded-2xl shadow-2xl animate-zoom-in border border-slate-300 dark:border-slate-700">
                <div className="p-6 relative">
                     <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                    {renderStepContent()}
                </div>
                 <style>{`
                    .label { display: block; font-size: 0.875rem; font-weight: 500; color: #475569; margin-bottom: 0.5rem; } .dark .label { color: #d1d5db; }
                    .input-field { width: 100%; padding: 0.5rem 0.75rem; background-color: rgba(255,255,255,0.5); border: 1px solid #cbd5e1; border-radius: 0.375rem; transition: all 0.2s; } 
                    .dark .input-field { background-color: rgba(30,41,59,0.6); border-color: #475569; }
                    .input-field.disabled { background-color: #e2e8f0; cursor: not-allowed; } .dark .input-field.disabled { background-color: #334155; }
                    .btn-primary { padding: 8px 16px; background-color: #8b5cf6; color: white; border-radius: 8px; font-weight: 600; transition: background-color 0.2s; }
                    .btn-primary:disabled { background-color: #9ca3af; cursor: not-allowed; }
                    .btn-secondary { padding: 8px 16px; background-color: #e5e7eb; color: #1f2937; border-radius: 8px; font-weight: 600; }
                    .dark .btn-secondary { background-color: #4b5563; color: #e5e7eb; }
                `}</style>
            </div>
        </div>
    );
};

export default MasterclassApplyModal;