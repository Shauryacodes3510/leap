
import { GoogleGenAI, Part } from "@google/genai";
import { 
    ApiResponse, 
    PitchApiResponse, 
    StartupProfile, 
    LearningPathApiResponse, 
    ReelsContentInput, 
    ReelsContentApiResponse, 
    ComplianceInput, 
    ComplianceApiResponse, 
    GrantsFinderInput, 
    GrantsFinderApiResponse, 
    CompetitorFunnelInput, 
    CompetitorFunnelApiResponse, 
    LandingPageRebuildInput, 
    LandingPageRebuildApiResponse, 
    LandingPageRefineInput, 
    CustomerInterviewInput, 
    InterviewStartApiResponse, 
    InterviewEvaluationApiResponse, 
    StartupDataInput, 
    StudentGrowthDashboardApiResponse, 
    AIEvaluationApiResponse, 
    SprintChallengeApiResponse, 
    SprintEvaluationApiResponse, 
    SprintSubmission,
    LearningResource,
    Clarification
} from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function parseJsonResponse<T>(text: string): T {
    try {
        const cleanedText = text.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(cleanedText) as T;
    } catch (e) {
        console.error("Failed to parse JSON response:", text);
        throw new Error("AI response was not valid JSON.");
    }
}

// === PROJECT BUILDER SERVICE ===

const getProjectPrompt = (idea: string) => `
You are LEAP, an AI-Powered Project Builder for young Indian students (age 15-24). Your tone is beginner-friendly and encouraging. A student has provided an idea: "${idea}"

Generate a complete startup plan. The plan should be comprehensive and actionable for a student founder. It must include a problem statement, target audience, solution, business model, go-to-market strategy, and a high-level MVP roadmap.

Then, act as CollabMatch™, an AI teammate matcher. Your task is to identify 2-3 essential roles and skills needed for collaboration on THIS specific project.
**CRITICAL INSTRUCTIONS for CollabMatch:**
1.  **Analyze the Project:** First, analyze the project plan you just generated (tech stack, features, domain).
2.  **Identify Key Roles:** Based on the analysis, identify 2-3 essential roles needed (e.g., Frontend Developer, UI/UX Designer, Marketing Lead).
3.  **Define Skills:** For each role, list the specific technical or business skills required.
4.  **Sophisticated Reasoning:** The \`matchReason\` MUST explicitly connect the role's \`topSkills\` to THIS project's requirements. Be specific. Example: 'A Frontend Developer is needed to build the user interface, especially using React as recommended in the tech stack.'

Your entire response MUST be a single, valid JSON object with no text outside of it. The JSON must follow this structure:

{
  "problemUnderstanding": { "rephrased": "A clear problem statement based on the user's idea.", "targetAudience": "A specific description of the target audience." },
  "solution": { "description": "A description of the product/solution.", "features": ["Core Feature 1", "Core Feature 2", "Core Feature 3"] },
  "businessModel": {
    "revenueStreams": [
      { "stream": "Primary Stream (e.g., Subscription)", "description": "How this stream works." },
      { "stream": "Secondary Stream (e.g., B2B Partnerships)", "description": "How this stream works." }
    ],
    "pricingStrategy": "A suggested pricing strategy (e.g., Freemium with a Pro tier at ₹99/month)."
  },
  "goToMarketStrategy": {
    "channels": [
      { "channel": "Primary Channel (e.g., Campus Ambassador Program)", "description": "How to execute this channel." },
      { "channel": "Secondary Channel (e.g., Instagram Content Marketing)", "description": "How to execute this channel." }
    ],
    "first1000UsersPlan": "A brief, actionable plan to acquire the first 1000 users."
  },
  "mvpRoadmap": [
    { "phase": "Phase 1: Core Functionality", "duration": "4 Weeks", "features": ["User Signup/Login", "Main feature X", "Basic Dashboard"] },
    { "phase": "Phase 2: Feedback & Iteration", "duration": "2 Weeks", "features": ["Implement user feedback", "Analytics Integration", "Improve UI/UX"] }
  ],
  "mvpFlowchart": "A simple Mermaid syntax flowchart for the MVP's core user journey using 'graph TD;'. CRITICAL RULES: 1. ALL node text MUST be enclosed in double quotes. Example: A[\\"User lands on page\\"]. 2. If the node text itself contains a double quote, it MUST be escaped using the HTML entity '&quot;'. Example: B[\\"Browse &quot;Fest Collections&quot;\\"]. Do NOT use unescaped double quotes inside node text under any circumstances.",
  "techStack": { "description": "...", "recommendations": [{ "name": "...", "tool": "...", "reason": "..." }] },
  "codeSnippet": { "title": "...", "language": "...", "code": "..." },
  "geminiIntegration": { "suggestion": "...", "apiEndpoint": "..." },
  "learningResources": [{ "title": "...", "url": "..." }],
  "studentBlueprint": { "title": "A catchy project title", "tagline": "A powerful tagline" },
  "collaboratorRoles": [{ 
    "matchType": "The primary role match (e.g., 'Frontend Developer', 'UI/UX Designer').",
    "matchReason": "A detailed explanation of WHY this role is needed for THIS project. Specifically mention how the skills align with the project's tech stack, features, or domain.",
    "topSkills": ["Specific Skill 1", "Specific Skill 2", "Specific Skill 3"]
  }]
}

If the user's idea is too vague, instead return a JSON object with this structure:
{ "clarificationNeeded": "A friendly, gentle question to help the user clarify their idea." }
`;

export const generateProjectPlan = async (idea: string): Promise<ApiResponse> => {
  try {
    const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: getProjectPrompt(idea),
        config: { responseMimeType: "application/json", temperature: 0.5 }
    });
    return parseJsonResponse<ApiResponse>(response.text || "");
  } catch (error) {
    console.error("Error calling Gemini API for Project Plan:", error);
    throw new Error("Failed to get a response from the AI. Please check your connection and API key.");
  }
};

// === PITCH GENERATOR ===
export const generatePitchContent = async (startup: StartupProfile): Promise<PitchApiResponse> => {
    const prompt = `Generate a pitch kit for a startup named "${startup.name}".
    Description: ${startup.one_liner}
    Target Audience: ${startup.target_audience}
    Domain: ${startup.domain}
    
    Return JSON:
    {
        "nameSuggestions": [{ "name": "...", "rationale": "...", "domains": ["..."] }],
        "oneLiner": "...",
        "elevatorPitch": "...",
        "pitchDeck": [{ "title": "Slide Title", "content": ["Bullet 1", "Bullet 2"] }],
        "videoScript": "...",
        "linkedInPost": "..."
    }`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<PitchApiResponse>(response.text || "");
};

// === LEARNING PATH ===
export const generateLearningPath = async (idea: string, domain: string): Promise<LearningPathApiResponse> => {
    const prompt = `Create a 4-week learning roadmap for a student building: "${idea}" in domain: "${domain}".
    Return JSON:
    {
        "youtubePlaylist": [{ "title": "...", "url": "...", "description": "..." }],
        "techStackCrashCourse": [{ "name": "...", "description": "...", "url": "..." }],
        "caseStudies": [{ "startupName": "...", "summary": "...", "keyTakeaways": ["..."] }],
        "roadmap": [{ "week": 1, "title": "...", "tasks": ["..."] }]
    }`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<LearningPathApiResponse>(response.text || "");
};

// === REELS CONTENT ===
export const generateReelsContent = async (inputs: ReelsContentInput): Promise<ReelsContentApiResponse> => {
    const prompt = `Generate viral content ideas for ${inputs.startupName} (${inputs.domain}, Stage: ${inputs.stage}). Platforms: ${inputs.platforms.join(', ')}. Language: ${inputs.language}.
    Return JSON array of objects:
    [{
        "platform": "...",
        "idea": { "hook": "...", "purpose": "...", "title": "..." },
        "script": { "shortCaption": "...", "longDescription": "...", "hashtags": ["..."] },
        "audio": { "recommendation": "..." },
        "storyboard": { "scenes": ["..."], "moodboard": "...", "transitions": "..." },
        "cta": { "suggestion": "..." }
    }]`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<ReelsContentApiResponse>(response.text || "");
};

// === COMPLIANCE DOCS ===
export const generateComplianceDocs = async (inputs: ComplianceInput): Promise<ComplianceApiResponse> => {
    const prompt = `Generate compliance guide for Indian startup "${inputs.startupName}". Type: ${inputs.businessType}, Registration: ${inputs.registrationType}.
    Return JSON:
    {
        "registrationGuide": { "title": "...", "summary": "...", "steps": [{"step": 1, "title": "...", "description": "...", "link": "...", "notes": "..."}], "estimatedTime": "...", "estimatedCost": "..." },
        "cofounderAgreement": { "title": "...", "description": "...", "template": "..." },
        "nda": { "title": "...", "description": "...", "template": "..." },
        "taxChecklist": { "title": "...", "items": [{"title": "...", "details": "...", "link": "..."}] },
        "pitchSafeDeck": { "title": "...", "footerText": "...", "disclaimerText": "...", "sharingTips": ["..."] }
    }`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<ComplianceApiResponse>(response.text || "");
};

// === GRANTS FINDER ===
export const generateGrantsRecommendations = async (inputs: GrantsFinderInput): Promise<GrantsFinderApiResponse> => {
    const prompt = `Recommend funding options for Indian student startup. Idea: "${inputs.startupIdea}". Stage: ${inputs.startupStage}. Domain: ${inputs.industryDomain}.
    Return JSON:
    {
        "recommendedFundingOptions": [{
            "title": "...", "type": "Government Grant", "amount": "...", "eligibility": "...", "applicationDeadline": "...", "applicationLink": "...", "autoFilledFields": {"key": "value"}
        }],
        "notes": "..."
    }`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<GrantsFinderApiResponse>(response.text || "");
};

// === COMPETITOR ANALYSIS ===
export const generateCompetitorAnalysis = async (inputs: CompetitorFunnelInput): Promise<CompetitorFunnelApiResponse> => {
    const prompt = `Analyze competitor "${inputs.competitorName}" (${inputs.websiteUrl}) in ${inputs.industry}.
    Return JSON:
    {
        "competitorName": "...",
        "overview": "...",
        "acquisitionFunnel": { "awareness": [{"channel": "...", "description": "..."}], "conversion": [{"step": "...", "description": "..."}], "retention": [{"channel": "...", "description": "..."}], "funnelFlowchart": "graph TD; A-->B;" },
        "adSpend": { "totalMonthlyEstimate": 0, "channels": [{"platform": "...", "spend": 0}] },
        "topLandingPages": [{"url": "...", "screenshotUrl": "...", "estimatedCtr": "...", "estimatedBounceRate": "...", "analysis": "..."}],
        "techStack": [{"category": "...", "tools": [{"name": "...", "logoUrl": "..."}]}],
        "suggestedLandingPage": { "headline": "...", "subheadline": "...", "ctaButtonText": "...", "sections": [{"name": "...", "content": ["..."]}], "earlyUserCallout": "..." }
    }`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<CompetitorFunnelApiResponse>(response.text || "");
};

// === LANDING PAGE REBUILD ===
export const generateLandingPageRebuild = async (inputs: LandingPageRebuildInput): Promise<LandingPageRebuildApiResponse> => {
    const prompt = `Generate a high-converting HTML landing page for "${inputs.startupName}" (${inputs.domain}) targeting "${inputs.targetAudience}" with goal "${inputs.primaryGoal}". Inspired by ${inputs.inspirationUrl}.
    Return JSON:
    {
        "pageTitle": "...",
        "fullHtml": "<html>...</html> (Provide full, valid HTML with inline CSS/Tailwind)",
        "conversionStrategy": "...",
        "inspirationSource": "..."
    }`;
    const response = await ai.models.generateContent({ model: "gemini-3-pro-preview", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<LandingPageRebuildApiResponse>(response.text || "");
};

export const refineLandingPageRebuild = async (inputs: LandingPageRefineInput): Promise<LandingPageRebuildApiResponse> => {
    const prompt = `Refine this HTML landing page based on request: "${inputs.refinementRequest}".
    Current HTML: ${inputs.originalHtml}
    Return JSON:
    {
        "pageTitle": "...",
        "fullHtml": "<html>...</html>",
        "conversionStrategy": "...",
        "inspirationSource": "Refined based on user request"
    }`;
    const response = await ai.models.generateContent({ model: "gemini-3-pro-preview", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<LandingPageRebuildApiResponse>(response.text || "");
};

// === CUSTOMER INTERVIEW ===
export const startCustomerInterview = async (inputs: CustomerInterviewInput): Promise<InterviewStartApiResponse> => {
    const prompt = `Create a customer persona for testing a startup idea: "${inputs.pitch}". Mode: ${inputs.mode}. Target: ${inputs.targetUser}.
    Return JSON:
    {
        "persona": { "name": "...", "occupation": "...", "attitude": "...", "avatarUrl": "..." },
        "questions": ["Question 1", "Question 2", "Question 3"]
    }`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<InterviewStartApiResponse>(response.text || "");
};

export const evaluateCustomerAnswer = async (question: string, answer: string, personaName: string, attitude: string): Promise<InterviewEvaluationApiResponse> => {
    const prompt = `Evaluate this answer from a startup founder.
    Persona: ${personaName} (${attitude}). Question: "${question}". Answer: "${answer}".
    Return JSON:
    {
        "feedback": "...",
        "score": 0 (0-10),
        "customerMood": "Skeptical" | "Neutral" | "Interested"
    }`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<InterviewEvaluationApiResponse>(response.text || "");
};

// === GROWTH DASHBOARD ===
export const generateGrowthInsights = async (startupData: StartupDataInput): Promise<StudentGrowthDashboardApiResponse> => {
    const prompt = `Generate weekly growth plan for startup: ${JSON.stringify(startupData)}.
    Return JSON:
    {
        "weeklyTarget": { "metric": "...", "targetValue": "...", "rationale": "..." },
        "sprintPlan": [{"day": 1, "task": "...", "focus": "..."}],
        "kpisToTrack": [{"metric": "...", "reason": "..."}],
        "mentorUpdateEmail": { "subject": "...", "body": "..." }
    }`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<StudentGrowthDashboardApiResponse>(response.text || "");
};

// === AI EXAMINER ===
export const generateAIEvaluation = async (transcript: { speaker: 'AI' | 'Candidate'; text: string }[], imageParts: Part[]): Promise<AIEvaluationApiResponse> => {
    const transcriptText = transcript.map(t => `${t.speaker}: ${t.text}`).join('\n');
    const prompt = `Evaluate this interview transcript for a startup pitch. Consider confidence, clarity, and problem-solution fit.
    Transcript:
    ${transcriptText}
    
    Return JSON:
    {
        "overallScore": 0,
        "strengths": ["..."],
        "areasForImprovement": [{"area": "...", "suggestion": "..."}],
        "suggestedResources": [{"title": "...", "url": "...", "description": "..."}]
    }`;
    
    // If using images (multimodal), we would pass imageParts. For simple text eval:
    const response = await ai.models.generateContent({ 
        model: "gemini-2.5-flash", 
        contents: [
            { role: 'user', parts: [...imageParts, { text: prompt }] }
        ], 
        config: { responseMimeType: "application/json" } 
    });
    return parseJsonResponse<AIEvaluationApiResponse>(response.text || "");
};

// === SPRINT CHALLENGE ===
export const generateSprintChallenge = async (inputs: { interests: string, idea?: string | null }): Promise<SprintChallengeApiResponse> => {
    const prompt = `Generate a 3-day startup sprint challenge based on interests: "${inputs.interests}" or idea: "${inputs.idea || 'None'}".
    Return JSON:
    {
        "id": "sprint-${Date.now()}",
        "title": "...",
        "problemBrief": "...",
        "targetUser": "...",
        "mvpBrief": "...",
        "durationHours": 72,
        "endDate": "${new Date(Date.now() + 72*60*60*1000).toISOString()}"
    }`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<SprintChallengeApiResponse>(response.text || "");
};

export const evaluateSprintSubmission = async (submission: SprintSubmission): Promise<SprintEvaluationApiResponse> => {
    const prompt = `Evaluate this MVP submission: ${JSON.stringify(submission)}.
    Return JSON:
    {
        "startupReadinessScore": 0,
        "strengthWeaknessReport": { "strengths": ["..."], "weaknesses": ["..."] },
        "investorQuestions": ["..."],
        "growthSuggestions": { "nextWeekActions": ["..."], "pitchImprovements": ["..."], "toolRecommendations": [{"name": "...", "url": "..."}] }
    }`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonResponse<SprintEvaluationApiResponse>(response.text || "");
};

// === RESOURCE FINDER ===
export const findAndAnalyzeResources = async (topic: string): Promise<LearningResource[] | Clarification> => {
    const prompt = `Find 5 high-quality learning resources (videos, articles, tools) for: "${topic}".
    Return JSON Array:
    [{ "id": "res-${Date.now()}-1", "title": "...", "url": "...", "category": "Growth", "type": "Video", "description": "...", "tags": ["..."], "visibility": "public" }, ...]
    If unclear, return { "clarificationNeeded": "..." }`;
    
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
    const result = parseJsonResponse<any>(response.text || "");
    if (Array.isArray(result)) return result as LearningResource[];
    return result as Clarification;
};

// === LIVE TRANSCRIPT SUMMARY ===
export const summarizeLiveTranscript = async (transcript: string): Promise<string> => {
    const prompt = `Summarize the following live masterclass transcript into key bullet points:\n${transcript}`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt });
    return response.text || "No summary available.";
};
