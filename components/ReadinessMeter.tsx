import React, { useEffect, useState } from 'react';

interface ReadinessMeterProps {
    score: number; // A score from 0 to 10
}

const ReadinessMeter: React.FC<ReadinessMeterProps> = ({ score }) => {
    const [animatedScore, setAnimatedScore] = useState(0);
    
    useEffect(() => {
        // Animate score number
        let start = 0;
        const end = score;
        if (start === end) return;
        
        const duration = 1500;
        const startTime = performance.now();
        
        const step = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const currentVal = progress * end;
            
            setAnimatedScore(parseFloat(currentVal.toFixed(1)));

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                setAnimatedScore(end); // Ensure it ends on the exact value
            }
        };
        requestAnimationFrame(step);

    }, [score]);

    const getColor = (s: number) => {
        if (s < 4) return "text-red-500";
        if (s < 8) return "text-yellow-500";
        return "text-green-500";
    };

    const getBarColor = (s: number) => {
        if (s < 4) return "bg-red-500";
        if (s < 8) return "bg-yellow-500";
        return "bg-green-500";
    };

    const percentage = (score / 10) * 100;

    return (
        <div className="w-full max-w-sm p-4">
            <div className="text-center mb-2">
                <span className={`text-6xl font-extrabold ${getColor(score)}`}>
                    {animatedScore}
                </span>
                <span className="text-2xl font-semibold text-slate-500 dark:text-slate-400">/ 10</span>
                <p className="font-semibold text-slate-600 dark:text-slate-400 mt-1">Interview Readiness</p>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-4">
                <div
                    className={`h-4 rounded-full ${getBarColor(score)}`}
                    style={{ width: `${percentage}%`, transition: 'width 1.5s ease-in-out' }}
                ></div>
            </div>
        </div>
    );
};

export default ReadinessMeter;
