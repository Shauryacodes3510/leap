import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Masterclass, View, MasterclassInteraction, MasterclassResponse, MasterclassQnA } from '../types';
import { BackIcon, MicrophoneIcon, SparklesIcon, StopIcon } from './Icons';
import { summarizeLiveTranscript } from '../services/geminiService';
import { supabase } from '../supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataProvider';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface MasterclassLivePageProps {
    masterclassId: string;
    onNavigate: (view: View, contextId?: string) => void;
    masterclasses: Masterclass[];
}

const getYouTubeVideoId = (url: string | undefined): string | null => {
    if (!url) return null;
    // Use a more robust regex to handle various YouTube URL formats including /live/
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e|embed|live)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i;
    const match = url.match(regExp);
    return (match && match[1]) ? match[1] : null;
};

// Main Component
const MasterclassLivePage: React.FC<MasterclassLivePageProps> = ({ masterclassId, onNavigate, masterclasses }) => {
    const [activeTab, setActiveTab] = useState('Polls & Q&A');
    const masterclass = useMemo(() => masterclasses.find(mc => mc.id === masterclassId), [masterclassId, masterclasses]);
    const videoId = useMemo(() => getYouTubeVideoId(masterclass?.join_url), [masterclass]);

    if (!masterclass) {
        return <div className="text-center p-8"><h2 className="text-2xl font-bold text-red-500">Masterclass Not Found</h2></div>;
    }

    return (
        <div className="animate-fade-in space-y-8">
            <header className="flex items-center gap-4">
                <button onClick={() => onNavigate('masterclassDetail', masterclass.id)} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800">
                    <BackIcon className="w-6 h-6" />
                </button>
                <div>
                    <h1 className="text-3xl font-bold">{masterclass.title}</h1>
                    <p className="text-slate-500">Live session with {masterclass.speaker_name}</p>
                </div>
            </header>

            <div className="aspect-video w-full bg-black rounded-xl overflow-hidden shadow-2xl border border-slate-700">
                {videoId ? (
                    <iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`} title="YouTube video player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                ) : (
                    <div className="flex items-center justify-center h-full"><p className="text-red-400">Invalid YouTube URL provided for this masterclass.</p></div>
                )}
            </div>
            
            <div className="flex border-b border-slate-700">
                <TabButton name="AI Summary" activeTab={activeTab} setActiveTab={setActiveTab} />
                <TabButton name="Polls & Q&A" activeTab={activeTab} setActiveTab={setActiveTab} />
                <TabButton name="Audience Q&A" activeTab={activeTab} setActiveTab={setActiveTab} />
            </div>
            
            <div className="p-4 rounded-lg bg-slate-800/50">
                {activeTab === 'AI Summary' && <AISummary />}
                {activeTab === 'Polls & Q&A' && <LiveInteractions masterclassId={masterclassId} />}
                {activeTab === 'Audience Q&A' && <AudienceQnA masterclassId={masterclassId} />}
            </div>
        </div>
    );
};

// Sub-components for Tabs
const TabButton: React.FC<{ name: string, activeTab: string, setActiveTab: (name: string) => void }> = ({ name, activeTab, setActiveTab }) => (
    <button onClick={() => setActiveTab(name)} className={`px-4 py-2 font-semibold border-b-2 transition-colors ${activeTab === name ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400 hover:text-white'}`}>
        {name}
    </button>
);

const AISummary: React.FC = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [summaryPoints, setSummaryPoints] = useState<string[]>([]);
    const recognitionRef = useRef<any>(null);
    const transcriptChunkRef = useRef('');

    const handleToggleRecording = () => {
        if (isRecording) {
            recognitionRef.current?.stop();
            setIsRecording(false);
        } else {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) {
                alert("Speech recognition is not supported in your browser.");
                return;
            }
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;

            recognitionRef.current.onresult = (event: any) => {
                let interim_transcript = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        transcriptChunkRef.current += event.results[i][0].transcript;
                    } else {
                        interim_transcript += event.results[i][0].transcript;
                    }
                }
            };

            recognitionRef.current.onend = () => setIsRecording(false);
            recognitionRef.current.start();
            setIsRecording(true);
        }
    };
    
    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (isRecording) {
            interval = setInterval(async () => {
                if (transcriptChunkRef.current.trim().length > 50) { // Send for summary if chunk is long enough
                    const transcript = transcriptChunkRef.current;
                    transcriptChunkRef.current = '';
                    const summary = await summarizeLiveTranscript(transcript);
                    const newPoints = summary.split('\n').map(s => s.replace(/^- /, '')).filter(Boolean);
                    setSummaryPoints(prev => [...prev, ...newPoints]);
                }
            }, 15000); // Process every 15 seconds
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    return (
        <div className="space-y-4">
            <button onClick={handleToggleRecording} className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${isRecording ? 'bg-red-500 text-white' : 'bg-purple-600 hover:bg-purple-700 text-white'}`}>
                {isRecording ? <><StopIcon className="w-5 h-5"/> Stop Live Summary</> : <><MicrophoneIcon className="w-5 h-5"/> Start Live Summary</>}
            </button>
            <div className="p-4 bg-slate-900/50 rounded-lg min-h-[200px]">
                <h4 className="font-bold flex items-center gap-2"><SparklesIcon className="w-5 h-5 text-purple-400"/> Key Points</h4>
                <ul className="list-disc list-inside mt-2 space-y-1 text-sm text-slate-300">
                    {summaryPoints.map((point, i) => <li key={i}>{point}</li>)}
                </ul>
                {isRecording && <p className="text-xs text-slate-500 animate-pulse mt-4">Listening for content...</p>}
            </div>
        </div>
    );
};

const LiveInteractions: React.FC<{ masterclassId: string }> = ({ masterclassId }) => {
    const { currentUser } = useAuth();
    const [interactions, setInteractions] = useState<MasterclassInteraction[]>([]);
    const [responses, setResponses] = useState<MasterclassResponse[]>([]);
    
    useEffect(() => {
        const fetchInitial = async () => {
            const { data: iData } = await supabase.from('masterclass_interactions').select('*').eq('masterclass_id', masterclassId).order('created_at', { ascending: false });
            setInteractions(iData || []);
            if (iData && iData.length > 0) {
                const { data: rData } = await supabase.from('masterclass_responses').select('*').in('interaction_id', iData.map(i => i.id));
                setResponses(rData || []);
            }
        };
        fetchInitial();
        const channel = supabase.channel(`live-interactions-${masterclassId}`)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'masterclass_interactions', filter: `masterclass_id=eq.${masterclassId}` }, payload => setInteractions(prev => [payload.new as MasterclassInteraction, ...prev]))
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'masterclass_responses' }, payload => setResponses(prev => [...prev, payload.new as MasterclassResponse]))
            .subscribe();
        return () => { supabase.removeChannel(channel); };
    }, [masterclassId]);
    
    const handleAnswer = async (interactionId: string, answer: string) => {
        if (!currentUser) return;
        await supabase.from('masterclass_responses').insert({ interaction_id: interactionId, user_id: currentUser.id, response_data: { answer } });
    };

    return (
        <div className="space-y-4">
            {interactions.map(interaction => {
                const userResponse = responses.find(r => r.interaction_id === interaction.id && r.user_id === currentUser?.id);
                if (interaction.type === 'POLL') {
                    const pollResponses = responses.filter(r => r.interaction_id === interaction.id);
                    const results = interaction.content.options?.map(opt => ({ name: opt, votes: pollResponses.filter(r => r.response_data.answer === opt).length })) || [];
                    return (
                        <div key={interaction.id} className="p-3 bg-slate-900/50 rounded-lg">
                            <p className="font-semibold">{interaction.content.question}</p>
                            {userResponse ? (
                                <div className="h-40 w-full mt-2">
                                     <ResponsiveContainer>
                                        <BarChart data={results} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                            <XAxis type="number" hide />
                                            <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                            <Tooltip cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                                            <Bar dataKey="votes" fill="#8b5cf6" background={{ fill: '#475569' }} radius={[0, 4, 4, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="mt-2 space-y-2">
                                    {interaction.content.options?.map(opt => <button key={opt} onClick={() => handleAnswer(interaction.id, opt)} className="w-full text-left p-2 bg-slate-700 rounded-md hover:bg-purple-700">{opt}</button>)}
                                </div>
                            )}
                        </div>
                    );
                }
                 if (interaction.type === 'QUESTION') {
                    return (
                        <div key={interaction.id} className="p-3 bg-slate-900/50 rounded-lg">
                            <p className="font-semibold">{interaction.content.question}</p>
                            {userResponse ? <p className="text-sm italic mt-2 text-green-400">Your answer: "{userResponse.response_data.answer}"</p> : (
                                <form onSubmit={e => { e.preventDefault(); handleAnswer(interaction.id, (e.target as any).elements.answer.value); }} className="mt-2 flex gap-2">
                                    <input name="answer" type="text" className="input-field text-sm flex-grow" placeholder="Your answer..."/>
                                    <button type="submit" className="btn-primary text-sm">Submit</button>
                                </form>
                            )}
                        </div>
                    );
                 }
                 return null;
            })}
             <style>{`.input-field { padding: 8px; border-radius: 6px; background-color: #1e293b; border: 1px solid #334155; } .btn-primary { padding: 8px 12px; background-color: #8b5cf6; border-radius: 6px; }`}</style>
        </div>
    );
};

const AudienceQnA: React.FC<{ masterclassId: string }> = ({ masterclassId }) => {
    const { currentUser } = useAuth();
    const { users } = useData();
    const [questions, setQuestions] = useState<MasterclassQnA[]>([]);
    const [newQuestion, setNewQuestion] = useState('');

    useEffect(() => {
        const fetchInitial = async () => {
            const { data } = await supabase.from('masterclass_q_and_a').select('*, upvoted_by:masterclass_q_and_a_upvotes(user_id)').eq('masterclass_id', masterclassId).order('upvotes', { ascending: false });
            if(data) setQuestions(data.map(q => ({...q, upvoted_by: q.upvoted_by.map((u:any) => u.user_id)})));
        };
        fetchInitial();
        const channel = supabase.channel(`audience-qna-${masterclassId}`)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'masterclass_q_and_a', filter: `masterclass_id=eq.${masterclassId}` }, () => fetchInitial())
            .subscribe();
        return () => { supabase.removeChannel(channel); };
    }, [masterclassId]);

    const handleAsk = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newQuestion.trim() || !currentUser) return;
        await supabase.from('masterclass_q_and_a').insert({ masterclass_id: masterclassId, user_id: currentUser.id, question_text: newQuestion });
        setNewQuestion('');
    };

    const handleUpvote = async (questionId: string) => {
        if (!currentUser) return;
        const question = questions.find(q => q.id === questionId);
        if(!question || question.upvoted_by?.includes(currentUser.id)) return;
        
        await supabase.rpc('upvote_question', { question_id_to_upvote: questionId, user_id_voting: currentUser.id });
    };

    return (
        <div className="space-y-4">
            <form onSubmit={handleAsk} className="flex gap-2">
                <input type="text" value={newQuestion} onChange={e => setNewQuestion(e.target.value)} placeholder="Ask a question..." className="input-field flex-grow text-sm"/>
                <button type="submit" className="btn-primary text-sm">Ask</button>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">
                {questions.map(q => {
                    const author = users.find(u => u.id === q.user_id);
                    const isUpvoted = currentUser && q.upvoted_by?.includes(currentUser.id);
                    return (
                        <div key={q.id} className="p-3 bg-slate-900/50 rounded-lg flex gap-3 items-start">
                            <button onClick={() => handleUpvote(q.id)} disabled={isUpvoted} className={`flex flex-col items-center p-1 rounded-md ${isUpvoted ? 'text-purple-400 bg-purple-900/50' : 'hover:bg-slate-700'}`}>
                                <span>▲</span>
                                <span className="text-xs font-bold">{q.upvotes}</span>
                            </button>
                            <div>
                                <p className="text-sm">{q.question_text}</p>
                                <p className="text-xs text-slate-500 mt-1">Asked by {author?.full_name}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
             <style>{`.input-field { padding: 8px; border-radius: 6px; background-color: #1e293b; border: 1px solid #334155; } .btn-primary { padding: 8px 12px; background-color: #8b5cf6; border-radius: 6px; }`}</style>
        </div>
    );
};

export default MasterclassLivePage;