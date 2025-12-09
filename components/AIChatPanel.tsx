
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { View, ArenaChallenge, ReelsContentInput, ComplianceInput, GrantsFinderInput, CompetitorFunnelInput, LandingPageRebuildInput, CustomerInterviewInput, Masterclass, Prize, Requirement, Opportunity, Community, PlatformUpdate, ToolRecommendation, AIConversationMessage, User, ArenaProject } from '../types';
import { SendIcon, MicrophoneIcon, StopIcon, GradientCopilotIcon } from './Icons';
import { GoogleGenAI, Chat, FunctionCall, Modality, LiveServerMessage, Blob } from "@google/genai";
import { useAuth } from '../contexts/AuthContext';
import { tools } from './aiTools';
import { useData } from '../contexts/DataProvider';
import { allLeapTools } from '../mockDB'; // Importing tools list directly

interface AIChatPanelProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (view: View, contextId?: string) => void;
    // Generator Callbacks (still passed as they trigger specific UI states in App)
    onGenerateBlueprint: (idea: string) => void;
    onGeneratePitch: (inputs: any) => void;
    onGenerateLearningPath: (inputs: any) => void;
    onGenerateReelsContent: (inputs: ReelsContentInput) => void;
    onGenerateComplianceDocs: (inputs: ComplianceInput) => void;
    onGenerateGrants: (inputs: GrantsFinderInput) => void;
    onGenerateCompetitorFunnel: (inputs: CompetitorFunnelInput) => void;
    onGenerateLandingPage: (inputs: LandingPageRebuildInput) => void;
    onStartInterview: (inputs: CustomerInterviewInput) => void;
    onGenerateGrowthPlan: () => void;
    onMarkDayComplete: () => string;
    onOpenCommandBar: () => void;
    onLogout: () => void;
    onSearchPlatform: (query: string) => string;
    
    // View Context
    activeView: View;
    activeChallengeId: string | null;
    viewingProfileId: string | null;
    activeCommunityId: string | null;
    activeMasterclassId: string | null;
    activeProjectId: string | null;
    activeOpportunityId: string | null;
    completedDays: number[];
    aiCopilotContext?: string | null;
}

type Message = {
    id: string;
    role: 'user' | 'model';
    parts: { text: string }[];
};

// --- Audio Utility Functions ---
function encode(bytes: Uint8Array) { let binary = ''; const len = bytes.byteLength; for (let i = 0; i < len; i++) { binary += String.fromCharCode(bytes[i]); } return btoa(binary); }
function decode(base64: string) { const binaryString = atob(base64); const len = binaryString.length; const bytes = new Uint8Array(len); for (let i = 0; i < len; i++) { bytes[i] = binaryString.charCodeAt(i); } return bytes;}
async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> { const dataInt16 = new Int16Array(data.buffer); const frameCount = dataInt16.length / numChannels; const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate); for (let channel = 0; channel < numChannels; channel++) { const channelData = buffer.getChannelData(channel); for (let i = 0; i < frameCount; i++) { channelData[i] = dataInt16[i * numChannels + channel] / 32768.0; } } return buffer;}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const AIChatPanel: React.FC<AIChatPanelProps> = (props) => {
    const { 
        isOpen, onClose, activeView, activeChallengeId, completedDays, onMarkDayComplete, onNavigate, 
        onGenerateBlueprint, onGeneratePitch, onGenerateLearningPath, onGenerateReelsContent, onGenerateComplianceDocs, 
        onGenerateGrants, onGenerateCompetitorFunnel, onGenerateLandingPage, onStartInterview, onGenerateGrowthPlan, 
        onOpenCommandBar, onLogout,
        // Context IDs
        viewingProfileId, activeCommunityId, activeMasterclassId, activeProjectId, activeOpportunityId,
        aiCopilotContext,
    } = props;
    
    // Access full platform data directly from context
    const { 
        users, communities, masterclasses, arenaProjects, arenaChallenges, requirements, opportunities, platformUpdates, prizes,
        applyToMasterclass, joinCommunity, addPost, upvoteProject, sendDirectMessage, addRequirement,
        createAiConversation, saveAiMessage 
    } = useData();

    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const chatRef = useRef<Chat | null>(null);
    const { currentUser } = useAuth();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [conversationId, setConversationId] = useState<string | null>(null);
    
    // Live Conversation State
    type SessionState = 'idle' | 'connecting' | 'connected' | 'error';
    const [sessionState, setSessionState] = useState<SessionState>('idle');
    const [transcripts, setTranscripts] = useState<{ role: 'user' | 'model', text: string, id: string }[]>([]);
    const [currentTurn, setCurrentTurn] = useState({ user: '', model: '' });

    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const sourcesRef = useRef(new Set<AudioBufferSourceNode>());
    const nextStartTimeRef = useRef(0);
    const inputTranscriptionRef = useRef('');
    const outputTranscriptionRef = useRef('');

    const getMicButtonClass = (state: SessionState) => {
        switch (state) {
            case 'connecting': return 'bg-yellow-500 animate-pulse';
            case 'connected': return 'bg-red-500 animate-pulse ring-4 ring-red-500/30';
            case 'error': return 'bg-red-600';
            case 'idle': default: return 'bg-purple-600 hover:bg-purple-700';
        }
    };

    const systemInstruction = useMemo(() => {
        const today = new Date().toDateString();
        
        // Prepare simplified data summaries for the AI to understand available entities (Knowledge Graph)
        const userList = users.map(u => ({ id: u.id, name: u.full_name, role: u.role }));
        const communityList = communities.map(c => ({ id: c.id, name: c.name, category: c.category }));
        const masterclassList = masterclasses.map(m => ({ id: m.id, title: m.title, speaker: m.speaker_name, date: m.date_time }));
        const projectList = arenaProjects.map(p => ({ id: p.id, title: p.title, authorId: p.author_id }));
        const challengeList = arenaChallenges.map(c => ({ id: c.id, title: c.title }));
        const opportunityList = opportunities.map(o => ({ id: o.id, title: o.title, category: o.category }));

        // Current User Startup Context
        const myStartupContext = currentUser?.startup ? 
            `\n**CURRENT USER STARTUP PROFILE:**
            - Name: ${currentUser.startup.name}
            - Description: ${currentUser.startup.one_liner}
            - Stage: ${currentUser.startup.stage}
            - Domain: ${currentUser.startup.domain}
            - Target Audience: ${currentUser.startup.target_audience}
            - Metrics: ${JSON.stringify(currentUser.startup.metrics)}
            Use this context when the user asks about "my startup", "my pitch", or "my growth".` 
            : "\n**CURRENT USER STARTUP:** User has not created a startup profile yet.";

        let context = `You are "Leap CoPilot", an all-knowing, action-oriented AI agent for the LEAP platform. Your goal is to help the student founder navigate, build, and connect.

**CAPABILITIES:**
1.  **ANSWER QUESTIONS:** Use the provided REAL-TIME PLATFORM DATA summaries below. If you need details (like bio, skills, full project description), USE THE RETRIEVAL TOOLS (getUserDetails, getProjectDetails, etc).
2.  **EXECUTE ACTIONS:** When a user asks to do something (e.g., "Join the Design group", "Apply to Anupam's masterclass"), call the appropriate tool function immediately.
3.  **NAVIGATE:** Use the \`navigate\` tool to take the user to specific pages.

**RESPONSE PROTOCOL:**
-   **Silent Execution:** When calling a tool, your text response should be empty or a brief confirmation (e.g., "Processing...").
-   **Data-Driven:** Always prefer specific IDs from the data provided below.
-   **No Code:** Do not show code snippets unless asked for a coding task.

**USER CONTEXT:**
-   User: ${currentUser?.full_name} (${currentUser?.role}, ID: ${currentUser?.id})
-   Current View: "${activeView}"
-   Today: "${today}"
${myStartupContext}

**KNOWLEDGE GRAPH (Summaries - Use tools to get details):**
-   **Communities:** ${JSON.stringify(communityList)}
-   **Masterclasses:** ${JSON.stringify(masterclassList)}
-   **Challenges:** ${JSON.stringify(challengeList)}
-   **Projects (Recent):** ${JSON.stringify(projectList.slice(0, 50))}
-   **Opportunities:** ${JSON.stringify(opportunityList)}
-   **Users (Sample):** ${JSON.stringify(userList.slice(0, 50))}
`;

        // Context-specific injections
        if (activeView === 'profile' && viewingProfileId) {
            const user = users.find(u => u.id === viewingProfileId);
            if (user) context += `\n[CONTEXT] Currently viewing profile of: ${user.full_name} (ID: ${user.id}).`;
        } else if (activeView === 'groupPage' && activeCommunityId) {
            const community = communities.find(c => c.id === activeCommunityId);
            if (community) context += `\n[CONTEXT] Currently inside community: ${community.name} (ID: ${community.id}).`;
        } else if (activeView === 'arenaProject' && activeProjectId) {
            const project = arenaProjects.find(p => p.id === activeProjectId);
            if (project) context += `\n[CONTEXT] Currently viewing project: ${project.title} (ID: ${project.id}).`;
        }

        if (aiCopilotContext) {
            context += `\n[ADDITIONAL CONTEXT]: ${aiCopilotContext}`;
        }
        
        return context;
    }, [
        currentUser, activeView, users, communities, masterclasses, arenaProjects, arenaChallenges, opportunities, 
        viewingProfileId, activeCommunityId, activeProjectId, aiCopilotContext
    ]);
    
    const toolFunctionMap: { [key: string]: Function } = useMemo(() => ({
        navigate: (args: { view: View, contextId?: string }) => { onNavigate(args.view, args.contextId); return "Navigating..."; },
        openCommandBar: () => { onOpenCommandBar(); return "Command bar opened."; },
        logout: () => { onLogout(); return "Logging out."; },
        
        // --- Data Retrieval Tools ---
        searchPlatform: (args: { query: string }) => {
            const q = args.query.toLowerCase();
            const foundUsers = users.filter(u => u.full_name.toLowerCase().includes(q)).map(u => ({ id: u.id, name: u.full_name, type: 'User' }));
            const foundProjects = arenaProjects.filter(p => p.title.toLowerCase().includes(q)).map(p => ({ id: p.id, title: p.title, type: 'Project' }));
            const foundCommunities = communities.filter(c => c.name.toLowerCase().includes(q)).map(c => ({ id: c.id, name: c.name, type: 'Community' }));
            const foundTools = allLeapTools.filter(t => t.name.toLowerCase().includes(q)).map(t => ({ name: t.name, view: t.view, type: 'Tool' }));
            
            const results = [...foundUsers, ...foundProjects, ...foundCommunities, ...foundTools];
            return results.length > 0 ? JSON.stringify(results) : "No results found.";
        },
        getUserDetails: (args: { userId: string }) => {
            const user = users.find(u => u.id === args.userId);
            return user ? JSON.stringify(user) : "User not found.";
        },
        getProjectDetails: (args: { projectId: string }) => {
            const project = arenaProjects.find(p => p.id === args.projectId);
            return project ? JSON.stringify(project) : "Project not found.";
        },
        getCommunityDetails: (args: { communityId: string }) => {
            const comm = communities.find(c => c.id === args.communityId);
            return comm ? JSON.stringify(comm) : "Community not found.";
        },

        // --- Actions ---
        applyToMasterclass: async (args: { masterclassId: string, motivation: string }) => {
            try { await applyToMasterclass({ masterclass_id: args.masterclassId, user_id: currentUser!.id, motivation: args.motivation }); return "Application submitted successfully!"; } catch(e:any) { return `Error applying: ${e.message}`; }
        },
        joinCommunity: async (args: { communityId: string }) => {
            try { await joinCommunity(args.communityId); return "Joined community successfully!"; } catch(e:any) { return `Error joining: ${e.message}`; }
        },
        postToCommunity: async (args: { communityId: string, content: string }) => {
            try { await addPost(args.content, args.communityId); return "Posted to community successfully!"; } catch(e:any) { return `Error posting: ${e.message}`; }
        },
        createPost: async (args: { content: string }) => {
            try { await addPost(args.content); return "Post created successfully!"; } catch(e:any) { return `Error creating post: ${e.message}`; }
        },
        upvoteProject: async (args: { projectId: string }) => {
            const project = arenaProjects.find(p => p.id === args.projectId);
            if (!project) return "Project not found.";
            try { await upvoteProject(args.projectId, (project.upvotes || 0) + 1); return "Project upvoted!"; } catch(e:any) { return `Error upvoting: ${e.message}`; }
        },
        sendDirectMessage: async (args: { userId: string, message: string }) => {
            try { await sendDirectMessage(args.userId, args.message); return "Message sent!"; } catch(e:any) { return `Error sending message: ${e.message}`; }
        },
        expressInterestInRequirement: async (args: { requirementId: string }) => {
            // Simulated as hook isn't directly exposed for arbitrary IDs in context yet
            return "Interest expressed (simulation)."; 
        },

        // --- Generators ---
        generateBlueprint: (args: { idea: string }) => { onGenerateBlueprint(args.idea); return "Blueprint generation started."; },
        generatePitch: () => { onGeneratePitch({}); return "Pitch generation started."; },
        generateLearningPath: () => {
            if (currentUser?.startup) { onGenerateLearningPath({ idea: currentUser.startup.one_liner, domain: currentUser.startup.domain }); return "Learning path generation started."; }
            return "Please set up your startup profile first.";
        },
        generateReelsContent: (args: ReelsContentInput) => { onGenerateReelsContent(args); return "Reels content generation started."; },
        generateComplianceDocs: (args: ComplianceInput) => { onGenerateComplianceDocs(args); return "Compliance docs generation started."; },
        generateGrants: (args: GrantsFinderInput) => { onGenerateGrants(args); return "Grant recommendation started."; },
        generateCompetitorFunnel: (args: CompetitorFunnelInput) => { onGenerateCompetitorFunnel(args); return "Competitor analysis started."; },
        generateLandingPage: (args: LandingPageRebuildInput) => { onGenerateLandingPage(args); return "Landing page rebuild started."; },
        startInterview: (args: CustomerInterviewInput) => { onStartInterview(args); return "Customer interview simulation started."; },
        generateGrowthPlan: () => { onGenerateGrowthPlan(); return "Growth plan generation started."; },
        markDayComplete: () => onMarkDayComplete(),
        getWeeklyFeaturedChallenges: () => {
            const featured = arenaChallenges.slice(0, 3);
            if (featured.length === 0) return "No featured challenges right now.";
            return `Found ${featured.length} challenges: ${featured.map(c => c.title).join(', ')}.`;
        },
    }), [
        currentUser, onNavigate, onGenerateBlueprint, onGeneratePitch, onGenerateLearningPath, onGenerateReelsContent, onGenerateComplianceDocs, 
        onGenerateGrants, onGenerateCompetitorFunnel, onGenerateLandingPage, onStartInterview, onGenerateGrowthPlan, onMarkDayComplete, 
        onOpenCommandBar, onLogout, arenaChallenges, applyToMasterclass, joinCommunity, addPost, upvoteProject, sendDirectMessage, 
        arenaProjects, users, communities
    ]);
    
    // --- Message Rendering Helper ---
    const renderMessageContent = (text: string) => {
        const buttonRegex = /\[button:\s*(.*?)\]\((.*?)\)/g;
        const parts: (string | React.ReactElement)[] = [];
        let lastIndex = 0;
        let match;

        while ((match = buttonRegex.exec(text)) !== null) {
            if (match.index > lastIndex) {
                parts.push(text.substring(lastIndex, match.index));
            }
            const buttonText = match[1].trim();
            const actionString = match[2].trim();
            const [action, view, contextId] = actionString.split(':');

            const handleAction = () => {
                if (action === 'navigate' && view) {
                    props.onNavigate(view as View, contextId);
                    props.onClose();
                }
            };

            parts.push(
                <button key={match.index} onClick={handleAction} className="inline-block mt-2 px-3 py-1.5 text-xs font-semibold rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900 transition-colors">
                    {buttonText}
                </button>
            );
            lastIndex = buttonRegex.lastIndex;
        }
        if (lastIndex < text.length) {
            parts.push(text.substring(lastIndex));
        }
        return parts.map((part, i) => typeof part === 'string' ? <span key={`text-${i}`}>{part}</span> : part);
    };

    // --- Live Session Logic ---
    const cleanupLiveSession = useCallback(() => {
        mediaStreamRef.current?.getTracks().forEach(track => track.stop());
        if (scriptProcessorRef.current && inputAudioContextRef.current) scriptProcessorRef.current.disconnect();
        inputAudioContextRef.current?.close().catch(console.error);
        outputAudioContextRef.current?.close().catch(console.error);
        
        mediaStreamRef.current = null;
        scriptProcessorRef.current = null;
        inputAudioContextRef.current = null;
        outputAudioContextRef.current = null;
        sessionPromiseRef.current = null;
        
        setSessionState('idle');
        setTranscripts([]);
        setCurrentTurn({ user: '', model: '' });
        inputTranscriptionRef.current = '';
        outputTranscriptionRef.current = '';
        sourcesRef.current.clear();
        nextStartTimeRef.current = 0;
        setConversationId(null);
    }, []);

    const stopLiveSession = useCallback(async () => {
        if (!sessionPromiseRef.current) return;
        const session = await sessionPromiseRef.current;
        if (session) session.close();
    }, [cleanupLiveSession]);
    
    const startLiveSession = useCallback(async () => {
        if (sessionState !== 'idle') return;
        setSessionState('connecting');
        setTranscripts([]);

        const newConversationId = await createAiConversation(systemInstruction);
        if (!newConversationId) {
            setSessionState('error');
            return;
        }
        setConversationId(newConversationId);
        
        function createBlob(data: Float32Array): Blob {
            const l = data.length; const int16 = new Int16Array(l);
            for (let i = 0; i < l; i++) { int16[i] = data[i] * 32768; }
            return { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
        }

        try {
            inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;

            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                config: { responseModalities: [Modality.AUDIO], inputAudioTranscription: {}, outputAudioTranscription: {}, systemInstruction, tools },
                callbacks: {
                    onopen: () => {
                        const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
                        const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
                        scriptProcessorRef.current = scriptProcessor;
                        scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromiseRef.current?.then((session) => session.sendRealtimeInput({ media: pcmBlob }));
                        };
                        source.connect(scriptProcessor);
                        scriptProcessor.connect(inputAudioContextRef.current!.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        if (message.toolCall) {
                            for (const call of message.toolCall.functionCalls) {
                                const { name, args } = call;
                                const executor = toolFunctionMap[name];
                                let result = `Unknown function: ${name}`;
                                if (executor) {
                                    try { result = await executor(args); } catch (e: any) { result = `Error: ${e.message}`; }
                                }
                                sessionPromiseRef.current?.then(session => session.sendToolResponse({ functionResponses: { id: call.id, name: call.name, response: { result: JSON.stringify(result) } } }));
                            }
                        }
                        if (message.serverContent?.inputTranscription) {
                            inputTranscriptionRef.current += message.serverContent.inputTranscription.text;
                            setCurrentTurn(prev => ({ ...prev, user: inputTranscriptionRef.current }));
                        }
                        if (message.serverContent?.outputTranscription) {
                            outputTranscriptionRef.current += message.serverContent.outputTranscription.text;
                            setCurrentTurn(prev => ({ ...prev, model: outputTranscriptionRef.current }));
                        }
                        if (message.serverContent?.turnComplete) {
                            const fullInput = inputTranscriptionRef.current;
                            const fullOutput = outputTranscriptionRef.current;
                            setTranscripts(prev => [...prev, 
                                ...(fullInput ? [{ role: 'user' as const, text: fullInput, id: `user-${Date.now()}` }] : []),
                                ...(fullOutput ? [{ role: 'model' as const, text: fullOutput, id: `model-${Date.now()}` }] : [])
                            ]);
                            if (fullInput) saveAiMessage({ conversation_id: newConversationId, role: 'user', content: fullInput });
                            if (fullOutput) saveAiMessage({ conversation_id: newConversationId, role: 'model', content: fullOutput });
                            inputTranscriptionRef.current = '';
                            outputTranscriptionRef.current = '';
                            setCurrentTurn({ user: '', model: '' });
                        }
                        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
                        if (base64Audio && outputAudioContextRef.current) {
                            const outputCtx = outputAudioContextRef.current;
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
                            const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
                            const source = outputCtx.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outputCtx.destination);
                            source.addEventListener('ended', () => sourcesRef.current.delete(source));
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                            sourcesRef.current.add(source);
                        }
                        if (message.serverContent?.interrupted) {
                            for (const source of sourcesRef.current.values()) { source.stop(); sourcesRef.current.delete(source); }
                            nextStartTimeRef.current = 0;
                        }
                    },
                    onerror: (e: ErrorEvent) => { setSessionState('error'); cleanupLiveSession(); },
                    onclose: (e: CloseEvent) => { cleanupLiveSession(); },
                }
            });
            await sessionPromiseRef.current;
            setSessionState('connected');
        } catch (error) { setSessionState('error'); cleanupLiveSession(); }
    }, [ai, cleanupLiveSession, systemInstruction, toolFunctionMap, createAiConversation, saveAiMessage, sessionState]);
    
    const handleToggleLiveSession = () => {
        if (sessionState === 'connected' || sessionState === 'connecting') stopLiveSession();
        else startLiveSession();
    };

    const wasOpenRef = useRef(false);
    useEffect(() => {
        if (isOpen && !wasOpenRef.current) {
            setIsLoading(false);
            setInput('');
            // Reset state to force fresh init
            if (!conversationId) {
                // Initial welcome message
                setMessages([{ id: `msg-init-${Date.now()}`, role: 'model', parts: [{ text: `Hey ${currentUser?.full_name?.split(' ')[0] || 'there'}! I'm LeapAI.\nI can navigate, answer questions about the platform, and even perform actions for you.\nWhat can I do for you today?` }] }]);
            }
        }
        if (!isOpen && sessionState !== 'idle') { stopLiveSession(); setConversationId(null); }
        wasOpenRef.current = isOpen;
    }, [isOpen, systemInstruction, stopLiveSession, createAiConversation, sessionState, currentUser, conversationId]);

    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, transcripts, currentTurn, isLoading]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return; 
        
        let currentConversationId = conversationId;
        if (!currentConversationId) {
             currentConversationId = await createAiConversation(systemInstruction);
             setConversationId(currentConversationId);
        }
        
        if (!chatRef.current) chatRef.current = ai.chats.create({ model: 'gemini-2.5-flash', config: { systemInstruction, tools } });

        const userInput = input;
        setMessages(prev => [...prev, { id: `msg-${Date.now()}`, role: 'user', parts: [{ text: userInput }] }]);
        if (currentConversationId) saveAiMessage({ conversation_id: currentConversationId, role: 'user', content: userInput });
        setInput('');
        setIsLoading(true);

        try {
            const stream = await chatRef.current.sendMessageStream({ message: userInput });
            let accumulatedText = '';
            const accumulatedFunctionCalls: FunctionCall[] = [];
            const modelMsgId = `msg-${Date.now()}`;
            setMessages(prev => [...prev, { id: modelMsgId, role: 'model', parts: [{ text: '' }] }]);

            for await (const chunk of stream) {
                if (chunk.text) {
                    accumulatedText += chunk.text;
                    setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, parts: [{ text: accumulatedText }] } : m));
                }
                if (chunk.functionCalls) accumulatedFunctionCalls.push(...chunk.functionCalls);
            }
            
            if (currentConversationId) await saveAiMessage({ conversation_id: currentConversationId, role: 'model', content: accumulatedText, function_calls: accumulatedFunctionCalls.length > 0 ? accumulatedFunctionCalls : undefined });

            if (accumulatedFunctionCalls.length > 0) {
                 if (!accumulatedText.trim()) setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, parts: [{ text: "Processing your request... ⚙️" }] } : m));
                
                const functionResponses = [];
                for (const call of accumulatedFunctionCalls) {
                    const { name, args } = call;
                    const executor = toolFunctionMap[name];
                    let result = `Unknown function: ${name}`;
                    if (executor) {
                        try { result = await executor(args); } catch (error: any) { result = `Error executing ${name}: ${error.message}`; }
                    }
                    functionResponses.push({ name, response: { result }});
                }
                const functionResponseParts = functionResponses.map(fr => ({ functionResponse: fr }));
                if (currentConversationId) await saveAiMessage({ conversation_id: currentConversationId, role: 'model', content: "Function results", function_responses: functionResponseParts });

                const finalStream = await chatRef.current.sendMessageStream({ message: functionResponseParts as any });
                let finalResponseText = '';
                const finalMsgId = `msg-${Date.now()}`;
                setMessages(prev => [...prev, { id: finalMsgId, role: 'model', parts: [{ text: '' }] }]);

                for await (const chunk of finalStream) {
                    finalResponseText += chunk.text;
                    setMessages(prev => prev.map(m => m.id === finalMsgId ? { ...m, parts: [{ text: finalResponseText }] } : m));
                }
                if (currentConversationId) await saveAiMessage({ conversation_id: currentConversationId, role: 'model', content: finalResponseText });
            }
        } catch (error) {
            console.error("Gemini Error:", error);
            setMessages(prev => [...prev, { id: `msg-err-${Date.now()}`, role: 'model', parts: [{ text: "Sorry, I encountered an error. Please try again." }] }]);
        } finally { setIsLoading(false); }
    };
    
    if (!isOpen) return null;
    const isLive = sessionState === 'connected' || sessionState === 'connecting';

    return (
        <>
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden" onClick={onClose} />
            <div className="fixed inset-0 md:inset-auto md:bottom-6 md:right-6 z-50 w-full md:w-[400px] h-full md:max-h-[600px] flex flex-col bg-slate-100/70 dark:bg-slate-900/75 backdrop-blur-xl rounded-none md:rounded-2xl shadow-2xl overflow-hidden animate-slide-up-mobile md:animate-zoom-in border border-slate-300 dark:border-slate-700" onClick={(e) => e.stopPropagation()}>
                <div className="p-4 text-center border-b border-slate-200 dark:border-slate-800 flex justify-between items-center flex-shrink-0">
                    <div><h3 className="text-lg font-bold">LEAP AI CoPilot 🤖</h3><p className="text-xs text-slate-500">Your personal startup assistant</p></div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-2xl leading-none">&times;</button>
                </div>
                <div className="flex-grow p-4 overflow-y-auto space-y-4">
                    {!isLive && messages.map((msg) => (
                        <div key={msg.id} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.role === 'model' && <GradientCopilotIcon className="w-6 h-6 mt-1 flex-shrink-0" />}
                            <div className={`relative max-w-md px-4 py-3 rounded-2xl group ${msg.role === 'user' ? 'bg-purple-600 text-white rounded-br-none' : 'bg-white dark:bg-slate-800 rounded-bl-none'}`}>
                                <div className="whitespace-pre-wrap">{msg.role === 'model' ? renderMessageContent(msg.parts[0].text) : msg.parts[0].text}</div>
                            </div>
                        </div>
                    ))}
                    {isLive && (
                        <>
                            {transcripts.map(t => (
                                <div key={t.id} className={`flex items-start gap-3 ${t.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {t.role === 'model' && <GradientCopilotIcon className="w-6 h-6 mt-1 flex-shrink-0" />}
                                    <div className={`relative max-w-md px-4 py-3 rounded-2xl whitespace-pre-wrap ${t.role === 'user' ? 'bg-purple-600 text-white rounded-br-none' : 'bg-white dark:bg-slate-800 rounded-bl-none'}`}>{t.text}</div>
                                </div>
                            ))}
                             {currentTurn.user && <div className="flex items-start gap-3 justify-end"><div className="relative max-w-md px-4 py-3 rounded-2xl whitespace-pre-wrap bg-purple-600/70 text-white/80 rounded-br-none">{currentTurn.user}</div></div>}
                             {currentTurn.model && <div className="flex items-start gap-3 justify-start"><GradientCopilotIcon className="w-6 h-6 mt-1 flex-shrink-0" /><div className="relative max-w-md px-4 py-3 rounded-2xl whitespace-pre-wrap bg-white/80 dark:bg-slate-800/80 rounded-bl-none">{currentTurn.model}</div></div>}
                        </>
                    )}
                    {isLoading && !isLive && (
                         <div className="flex items-start gap-3 justify-start"><GradientCopilotIcon className="w-6 h-6 mt-1 flex-shrink-0" /><div className="px-4 py-3 rounded-2xl bg-white dark:bg-slate-700 rounded-bl-none"><div className="flex items-center gap-1.5"><span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span><span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span><span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span></div></div></div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex-shrink-0">
                     <form onSubmit={handleSend} className="flex items-center gap-2">
                        <div className="relative flex-grow">
                             <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder={sessionState === 'connected' ? 'Live session active...' : "Ask Leap anything..."} className="w-full px-4 py-2 pr-12 rounded-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-purple-500 focus:outline-none" disabled={isLive}/>
                             <button type="button" onClick={handleToggleLiveSession} className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center transition-colors duration-300 text-white ${getMicButtonClass(sessionState)}`}>{sessionState === 'connected' ? <StopIcon className="w-5 h-5" /> : <MicrophoneIcon className="w-5 h-5" />}</button>
                        </div>
                        <button type="submit" disabled={isLoading || !input.trim() || isLive} className="w-10 h-10 flex-shrink-0 rounded-full bg-purple-600 text-white flex items-center justify-center disabled:bg-slate-400 transition-transform hover:scale-105 active:scale-95"><SendIcon className="w-5 h-5" /></button>
                    </form>
                </div>
            </div>
        </>
    );
};

export default AIChatPanel;
