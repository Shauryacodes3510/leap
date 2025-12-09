import React, { useState } from 'react';
import { ReelsContentResponse } from '../types';
import GoogleAttribution from './GoogleAttribution';

interface ReelsDisplayProps {
    content: ReelsContentResponse;
}

const ReelsDisplay: React.FC<ReelsDisplayProps> = ({ content }) => {
    const [activeTab, setActiveTab] = useState(0);
    const activeContent = content[activeTab];

    return (
        <div className="animate-fade-in">
            <div className="text-center mb-6">
                <h2 className="text-3xl font-bold">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500">Your Reels-to-Riches Content Plan</span>
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Here are your AI-generated content ideas. Ready to go viral?</p>
            </div>

            <div className="flex justify-center border-b border-slate-300 dark:border-slate-700 mb-6">
                {content.map((item, index) => (
                    <button 
                        key={item.platform}
                        onClick={() => setActiveTab(index)}
                        className={`px-4 py-2 font-semibold border-b-2 transition-colors ${activeTab === index ? 'border-pink-500 text-pink-500' : 'border-transparent text-slate-500 hover:text-pink-400'}`}
                    >
                        {item.platform}
                    </button>
                ))}
            </div>

            {activeContent && (
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-4 rounded-lg bg-slate-200/50 dark:bg-slate-800/50">
                        <h4 className="font-bold text-lg mb-2">💡 The Idea</h4>
                        <p><strong>Hook:</strong> {activeContent.idea.hook}</p>
                        <p><strong>Title:</strong> {activeContent.idea.title}</p>
                        <p><strong>Purpose:</strong> {activeContent.idea.purpose}</p>
                    </div>
                     <div className="p-4 rounded-lg bg-slate-200/50 dark:bg-slate-800/50">
                        <h4 className="font-bold text-lg mb-2">✍️ Script & Caption</h4>
                        <p><strong>Caption:</strong> {activeContent.script.shortCaption}</p>
                        <p><strong>Hashtags:</strong> {activeContent.script.hashtags.join(' ')}</p>
                    </div>
                     <div className="p-4 rounded-lg bg-slate-200/50 dark:bg-slate-800/50">
                        <h4 className="font-bold text-lg mb-2">🎬 Storyboard</h4>
                        <ul className="list-disc list-inside text-sm">
                            {activeContent.storyboard.scenes.map((scene, i) => <li key={i}>{scene}</li>)}
                        </ul>
                    </div>
                     <div className="p-4 rounded-lg bg-slate-200/50 dark:bg-slate-800/50">
                        <h4 className="font-bold text-lg mb-2">✨ Vibe & CTA</h4>
                        <p><strong>Mood:</strong> {activeContent.storyboard.moodboard}</p>
                        <p><strong>Audio:</strong> {activeContent.audio.recommendation}</p>
                        <p><strong>CTA:</strong> {activeContent.cta.suggestion}</p>
                    </div>
                </div>
            )}
             <GoogleAttribution className="mt-8" />
        </div>
    );
};

export default ReelsDisplay;
