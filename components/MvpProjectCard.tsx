
import React from 'react';
import { MvpProject } from '../types';
import { sprintChallengesDB } from '../mockDB';

interface MvpProjectCardProps {
    mvp: MvpProject;
}

const LinkButton: React.FC<{ href: string, label: string, icon: string }> = ({ href, label, icon }) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
    >
        {icon} {label}
    </a>
);


const MvpProjectCard: React.FC<MvpProjectCardProps> = ({ mvp }) => {
    const challenge = sprintChallengesDB.find(c => c.id === mvp.sprint_id);

    return (
        <div className="p-5 rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 flex flex-col">
            <div className="flex justify-between items-start">
                <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{mvp.project_name}</h3>
                <div className="text-right">
                    <span className="text-lg font-bold text-purple-600 dark:text-purple-400">{mvp.evaluation.startupReadinessScore}/100</span>
                    <p className="text-xs text-slate-500">Readiness Score</p>
                </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Submitted on {mvp.submission_date} | <span className="font-semibold">{mvp.public ? 'Public' : 'Private'}</span></p>
            <p className="text-sm text-slate-600 dark:text-slate-300 flex-grow mb-4">
                {mvp.ai_summary}
            </p>

            <div className="mb-4">
                <h4 className="text-sm font-semibold mb-1">Strengths Identified by AI:</h4>
                <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300">
                    {mvp.evaluation.strengthWeaknessReport.strengths.slice(0, 2).map((strength, i) => (
                        <li key={i}>{strength}</li>
                    ))}
                </ul>
            </div>
             <p className="font-bold text-yellow-500 text-sm mb-3">+{mvp.earned_xp} XP Earned</p>

            <div className="flex flex-wrap gap-2 mt-auto pt-3 border-t border-slate-200 dark:border-slate-700">
                <LinkButton href={mvp.submission_details.buildLink} label="MVP" icon="💻" />
                <LinkButton href={mvp.submission_details.designLink} label="Figma" icon="🎨" />
                <LinkButton href={mvp.submission_details.demoLink} label="Loom" icon="🎥" />
            </div>
        </div>
    );
};

export default MvpProjectCard;