import React, { useState, useEffect } from 'react';

const mockActivities = [
    "🏆 Shaurya from Symbiosis just submitted a sustainability startup MVP!",
    "🔥 Aditya’s idea got 45 upvotes on Hostel Waste Tracker 🚀",
    "🔔 New 3-Day Challenge is live. Join now!",
    "💡 Raj completed the 7-Day MVP Sprint",
    "📈 Sneha published her Growth Plan for GreenCart.ai",
    "🎓 Arjun joined the AI Stack Learning Track",
];


const CommunityFeed: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [currentItem, setCurrentItem] = useState(mockActivities[0]);
    const [isFading, setIsFading] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            setIsFading(true);
            setTimeout(() => {
                const nextIndex = (currentIndex + 1) % mockActivities.length;
                setCurrentIndex(nextIndex);
                setCurrentItem(mockActivities[nextIndex]);
                setIsFading(false);
            }, 500); // fade out duration
        }, 4000); // 4 seconds per item

        return () => clearInterval(interval);
    }, [currentIndex]);

    return (
        <div className="animate-fade-in">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">📣 Live from the LEAP Community</h2>
                <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">What's everyone building right now?</p>
            </div>

            <div className="p-6 rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                <div className={`transition-opacity duration-500 ${isFading ? 'opacity-0' : 'opacity-100'}`}>
                     <p className="text-lg font-semibold text-center text-slate-700 dark:text-slate-200">
                        {currentItem}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CommunityFeed;