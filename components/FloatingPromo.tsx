import React from 'react';
import { FloatingPromoConfig } from '../types';

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

interface FloatingPromoProps {
    onClose: () => void;
    config: FloatingPromoConfig;
}

const FloatingPromo: React.FC<FloatingPromoProps> = ({ onClose, config }) => {
    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
            <div 
                className="w-full max-w-sm bg-slate-100 dark:bg-slate-900 rounded-2xl shadow-2xl animate-zoom-in border border-slate-300 dark:border-slate-700 overflow-hidden relative"
                onClick={e => e.stopPropagation()}
            >
                <button onClick={onClose} className="absolute top-2 right-2 p-2 rounded-full text-slate-500 bg-white/50 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors z-10">
                    <CloseIcon className="h-5 w-5" />
                </button>
                
                {config.image_url && <img src={config.image_url} alt="Promotion" className="w-full h-auto" />}
                
                <div className="p-6 text-center">
                    <a 
                        href={config.button_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={onClose}
                        className="inline-block px-8 py-3 font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-transform hover:scale-105"
                    >
                        {config.button_text}
                    </a>
                </div>
            </div>
        </div>
    );
};

export default FloatingPromo;