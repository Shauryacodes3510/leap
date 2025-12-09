import React from 'react';
import { View } from '../types';

interface UtopianModeCTAProps {
    onNavigate: (view: View) => void;
    onPublishToCommunity?: () => void;
}

const UtopianModeCTA: React.FC<UtopianModeCTAProps> = ({ onNavigate, onPublishToCommunity }) => {
    const continueOnAIStudio = () => {
        window.open("https://aistudio.google.com/", "_blank");
    };

    const redirectToCommunity = () => {
        onNavigate('hub');
    };

    const goHome = () => {
        onNavigate('home');
    };

    return (
        <div className="premium-card mt-10 text-center rounded-2xl p-6 text-white">
            <h3 className="text-2xl font-bold">🚀 What’s Next?</h3>
            <p className="text-slate-400 mt-2 mb-6">Your blueprint is ready. Take the next big step.</p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-4">
                {onPublishToCommunity && (
                    <button
                        onClick={onPublishToCommunity}
                        className="futuristic-button text-[15px] py-[10px] px-[18px] rounded-[10px] cursor-pointer text-white font-bold bg-gradient-to-r from-green-500 to-emerald-600 hover:shadow-emerald-500/40 shadow-lg border border-white/10"
                    >
                        📢 Share with Community
                    </button>
                )}
                
                <button
                    onClick={continueOnAIStudio}
                    className="text-[15px] py-[10px] px-[18px] rounded-[10px] cursor-pointer bg-purple-600 hover:bg-purple-700 text-white font-semibold transition shadow-lg shadow-purple-500/30 border border-white/10"
                >
                    Build on AI Studio
                </button>
                
                <button
                    onClick={redirectToCommunity}
                    className="text-[15px] py-[10px] px-[18px] rounded-[10px] cursor-pointer bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] text-white hover:bg-white/20 transition font-semibold"
                >
                    Go to Hub
                </button>
            </div>
        </div>
    );
};

export default UtopianModeCTA;