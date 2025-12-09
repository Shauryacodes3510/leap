import React, { useState } from 'react';
import { InterviewState, CustomerInterviewInput } from '../types';
import LoadingSpinner from './LoadingSpinner';
import ReadinessMeter from './ReadinessMeter';
import GoogleAttribution from './GoogleAttribution';

interface CustomerInterviewSimulatorProps {
    interviewState: InterviewState;
    onAnswerSubmit: (answer: string) => void;
    onRestart: (inputs: CustomerInterviewInput) => void;
}

const moodEmojis = {
    Skeptical: '🤨',
    Neutral: '😐',
    Interested: '🤔',
};

const FeedbackMeter: React.FC<{ score: number }> = ({ score }) => {
    let emoji, text, color;
    if (score <= 4) {
        emoji = '😕';
        text = 'Confused';
        color = 'bg-red-500';
    } else if (score <= 7) {
        emoji = '🤔';
        text = 'Curious';
        color = 'bg-yellow-500';
    } else {
        emoji = '😎';
        text = 'Impressed';
        color = 'bg-green-500';
    }

    return (
        <div className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded-full ${color}`}></div>
            <span className="text-sm font-semibold">{emoji} {text}</span>
        </div>
    );
};


const CustomerInterviewSimulator: React.FC<CustomerInterviewSimulatorProps> = ({ interviewState, onAnswerSubmit, onRestart }) => {
    const [answer, setAnswer] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (answer.trim()) {
            onAnswerSubmit(answer);
            setAnswer('');
        }
    };
    
    const handleRestartInterview = () => {
         // This is a simplified restart; a real app might need to fetch the initial inputs again
        const dummyInputs: CustomerInterviewInput = {
            startupName: 'My Startup',
            pitch: 'A new way to do things',
            targetUser: 'Everyone',
            industry: 'SaaS',
            mode: interviewState.mode,
        };
        onRestart(dummyInputs);
    };

    if (interviewState.status === 'generating_persona') {
        return <LoadingSpinner message="Generating a customer persona..." />;
    }

    if (interviewState.status === 'error' || !interviewState.persona) {
        return <div className="text-center text-red-500 p-4 bg-red-100 dark:bg-red-900/50 rounded-lg">Error: {interviewState.error || "Could not load persona."}</div>;
    }

    const { persona, questions, currentQuestionIndex, history, status, finalScore } = interviewState;
    const currentQuestion = questions[currentQuestionIndex];
    const lastEvaluation = history[history.length - 1]?.evaluation;

    if (status === 'finished') {
        return (
            <div className="space-y-6 animate-fade-in">
                <div className="text-center">
                    <h2 className="text-3xl font-bold">Interview Complete!</h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Here's your performance breakdown.</p>
                </div>
                 <div className="p-6 rounded-2xl shadow-xl backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 flex flex-col items-center">
                    <ReadinessMeter score={finalScore} />
                </div>
                <div className="p-6 rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                    <h3 className="text-xl font-bold mb-4">Full Transcript</h3>
                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                        {history.map((item, index) => (
                             <details key={index} className="p-3 bg-slate-100 dark:bg-slate-800/50 rounded-lg">
                                <summary className="font-semibold cursor-pointer">Q{index + 1}: {item.question}</summary>
                                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 italic">Your Answer: "{item.answer}"</p>
                                <div className="mt-2 p-2 bg-amber-100/50 dark:bg-amber-900/30 rounded-md border-l-4 border-amber-500">
                                    <p className="font-bold text-amber-800 dark:text-amber-300">AI Feedback:</p>
                                    <p className="text-sm text-amber-700 dark:text-amber-300">{item.evaluation.feedback}</p>
                                    <div className="flex justify-between items-center mt-2 text-xs">
                                        <span>Score: <strong>{item.evaluation.score}/10</strong></span>
                                        <FeedbackMeter score={item.evaluation.score} />
                                    </div>
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
                <div className="text-center space-y-2">
                     <p className="text-slate-600 dark:text-slate-300">Would you like to improve your answers with AI feedback or redo the session with a new persona?</p>
                    <button onClick={handleRestartInterview} className="px-6 py-2 font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">
                        Redo Session
                    </button>
                     <GoogleAttribution className="pt-2" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="p-6 rounded-2xl shadow-xl backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                <div className="flex items-center gap-4">
                    <img src={persona.avatarUrl} alt={persona.name} className="w-20 h-20 rounded-full border-2 border-white/50 dark:border-slate-700" />
                    <div>
                        <h3 className="text-2xl font-bold">{persona.name}</h3>
                        <p className="text-slate-500 dark:text-slate-400">{persona.occupation}</p>
                        <p className="text-sm italic mt-1">Attitude: {persona.attitude}</p>
                    </div>
                     <div className="ml-auto text-4xl">{moodEmojis[lastEvaluation?.customerMood || 'Neutral']}</div>
                </div>
            </div>
            
             <div className="p-6 rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                {status === 'evaluating_answer' && <LoadingSpinner message="AI is evaluating your answer..." />}
                
                {status === 'asking_question' && (
                    <div className="animate-fade-in">
                        {lastEvaluation && (
                             <div className="mb-4 p-3 bg-amber-100/50 dark:bg-amber-900/30 rounded-lg border-l-4 border-amber-500">
                                <p className="font-bold text-amber-800 dark:text-amber-300">AI Feedback on Last Answer:</p>
                                <p className="text-sm text-amber-700 dark:text-amber-300">{lastEvaluation.feedback}</p>
                                 <div className="flex justify-between items-center mt-2 text-xs">
                                    <span>Score: <strong>{lastEvaluation.score}/10</strong></span>
                                    <FeedbackMeter score={lastEvaluation.score} />
                                </div>
                            </div>
                        )}
                        <h4 className="font-semibold text-lg mb-3">Question {currentQuestionIndex + 1}/{questions.length}:</h4>
                        <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">"{currentQuestion}"</p>
                        <form onSubmit={handleSubmit}>
                            <textarea
                                value={answer}
                                onChange={e => setAnswer(e.target.value)}
                                placeholder="Your answer..."
                                rows={5}
                                className="w-full p-3 bg-white/50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-amber-500 transition-all resize-none"
                            />
                            <div className="mt-3 flex justify-end">
                                <button type="submit" disabled={!answer.trim()} className="px-6 py-2 font-semibold rounded-lg text-white bg-amber-500 hover:bg-amber-600 disabled:bg-slate-400">
                                    Submit Answer
                                </button>
                            </div>
                        </form>
                    </div>
                )}
             </div>
        </div>
    );
};

export default CustomerInterviewSimulator;
