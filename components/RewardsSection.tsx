



import React from 'react';

// --- Main Component ---

const rewardsData = [
    {
        rank: '1st Place',
        icon: '🏆',
        title: 'Internship at Leap Partner Startup',
        subtitle: 'Guaranteed Internship with a fast-scaling startup.',
        tag: '🔥 Top Rank Reward',
        tagColor: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
        bgGradient: 'from-yellow-300/40 via-amber-300/40 to-orange-400/40 dark:from-yellow-400/20 dark:via-amber-400/20 dark:to-orange-500/20',
        glowColor: 'hover:shadow-yellow-400/40'
    },
    {
        rank: '2nd Place',
        icon: '🥈',
        title: '1-on-1 Mentorship',
        subtitle: 'Book a direct call with a VC-backed founder.',
        tag: '💡 Mentorship Access',
        tagColor: 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-300',
        bgGradient: 'from-slate-200/40 via-gray-300/40 to-slate-400/40 dark:from-slate-400/20 dark:via-gray-500/20 dark:to-slate-600/20',
        glowColor: 'hover:shadow-slate-400/40'
    },
    {
        rank: '3rd Place',
        icon: '🥉',
        title: 'Wall of Fame Spotlight',
        subtitle: 'Featured across Leap platforms + NFT Badge.',
        tag: '🎖️ Hall of Fame Entry',
        tagColor: 'bg-amber-200 text-amber-900 dark:bg-amber-800/50 dark:text-amber-200',
        bgGradient: 'from-amber-300/40 via-yellow-600/30 to-orange-400/40 dark:from-amber-500/20 dark:via-yellow-700/20 dark:to-orange-600/20',
        glowColor: 'hover:shadow-orange-500/40'
    },
    {
        rank: 'Top 10',
        icon: '👍',
        title: 'Community Appreciation',
        subtitle: 'Badge + extra XP on your profile.',
        tag: '🧠 Community Rockstar',
        tagColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300',
        bgGradient: 'from-indigo-200/40 via-purple-300/40 to-blue-300/40 dark:from-indigo-400/20 dark:via-purple-500/20 dark:to-blue-500/20',
        glowColor: 'hover:shadow-indigo-500/40'
    }
];

interface RewardCardProps {
    reward: typeof rewardsData[0];
}

const RewardCard: React.FC<RewardCardProps> = ({ reward }) => {
    const { icon, rank, title, subtitle, tag, tagColor, bgGradient, glowColor } = reward;
    
    return (
        <div 
          className={`group relative p-6 rounded-2xl shadow-lg backdrop-blur-lg border border-slate-200/80 dark:border-slate-700/70 flex flex-col items-center text-center transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 bg-gradient-to-br ${bgGradient} ${glowColor}`}
          title="You’re currently ranked #5. Submit your final project before Sunday to climb."
        >
            <div className="text-6xl mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-6deg]">
              {icon}
            </div>
            
            <span className={`px-3 py-1 text-xs font-bold rounded-full ${tagColor}`}>{tag}</span>
            
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-4">{title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 flex-grow">{subtitle}</p>
            
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-4 pt-4 border-t border-slate-300/50 dark:border-slate-700/50 w-full">
                {rank}
            </p>
        </div>
    );
}

const RewardsSection: React.FC = () => {
    return (
        <div className="animate-fade-in">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">🏆 This Week’s Leaderboard Rewards</h2>
                <p className="mt-2 text-lg text-slate-500 dark:text-slate-400 max-w-3xl mx-auto">
                    It's not just about the prize. It's about recognition, access, and career-defining opportunities. Aim for the top.
                </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {rewardsData.map(reward => (
                    <RewardCard key={reward.rank} reward={reward} />
                ))}
            </div>
            <p className="text-center mt-12 text-lg font-semibold text-slate-600 dark:text-slate-300">
                Climb the leaderboard. Prove your potential. Let your startup journey begin here 🚀
            </p>
        </div>
    );
};

export default RewardsSection;