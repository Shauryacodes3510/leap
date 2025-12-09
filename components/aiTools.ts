
import { FunctionDeclaration, Type } from "@google/genai";

const viewEnum = [
    'home', 'project', 'pitch', 'learning', 'reels', 'compliance', 'hub', 'profile', 'explore', 'growth', 
    'examiner', 'admin', 'grants', 'funnel', 'rebuild', 'interview', 'sprint', 'leaderboard', 
    'learn', 'arena', 'arenaChallenge', 'arenaCreate', 'portfolios', 'publicProfile', 'groupPage', 'opportunities', 'arenaProject'
];

const reelsPlatforms: ('Instagram' | 'LinkedIn' | 'YouTube Shorts')[] = ['Instagram', 'LinkedIn', 'YouTube Shorts'];
const reelsStages: ('Idea' | 'MVP' | 'Launch' | 'Revenue')[] = ['Idea', 'MVP', 'Launch', 'Revenue'];
const reelsLanguages: ('English' | 'Hindi' | 'Hinglish')[] = ['English', 'Hindi', 'Hinglish'];

const complianceTargets: ('India' | 'International')[] = ['India', 'International'];
const complianceRegTypes: ('Not registered yet' | 'Individual' | 'Partnership' | 'Private Limited (Pvt Ltd)' | 'LLP')[] = ['Not registered yet', 'Individual', 'Partnership', 'Private Limited (Pvt Ltd)', 'LLP'];

const grantsStages: ('Idea' | 'Prototype' | 'MVP' | 'Post-Revenue' | 'Scaling')[] = ['Idea', 'Prototype', 'MVP', 'Post-Revenue', 'Scaling'];
const grantsDomains: ('EdTech' | 'FinTech' | 'HealthTech' | 'AgriTech' | 'SaaS' | 'DeepTech' | 'D2C' | 'Other')[] = ['EdTech', 'FinTech', 'HealthTech', 'AgriTech', 'SaaS', 'DeepTech', 'D2C', 'Other'];

const rebuildDomains: ('EdTech' | 'FinTech' | 'SaaS' | 'D2C' | 'HealthTech' | 'Other')[] = ['EdTech', 'FinTech', 'SaaS', 'D2C', 'HealthTech', 'Other'];
const rebuildGoals: ('Signups' | 'Waitlist' | 'App Download' | 'Sales')[] = ['Signups', 'Waitlist', 'App Download', 'Sales'];

const interviewModes: ('Soft' | 'Realistic' | 'Tough')[] = ['Soft', 'Realistic', 'Tough'];


export const aiTools: FunctionDeclaration[] = [
    // Navigation & General
    {
        name: 'navigate',
        description: 'Navigate to a different page or view within the LEAP platform. Closes the chat panel upon successful navigation.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                view: { type: Type.STRING, description: 'The view or page to navigate to.', enum: viewEnum },
                contextId: { type: Type.STRING, description: 'Optional ID for specific context, like a user profile ID or challenge ID.' }
            },
            required: ['view']
        }
    },
    {
        name: 'openCommandBar',
        description: 'Opens the command bar (keyboard shortcut palette) for the user.',
        parameters: { type: Type.OBJECT, properties: {} }
    },
    {
        name: 'logout',
        description: 'Logs the current user out of the platform.',
        parameters: { type: Type.OBJECT, properties: {} }
    },
    
    // --- DATA RETRIEVAL TOOLS (New) ---
    {
        name: 'searchPlatform',
        description: 'Search for users, projects, challenges, or tools across the entire platform. Use this to find specific entities.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                query: { type: Type.STRING, description: 'The search keywords.' }
            },
            required: ['query']
        }
    },
    {
        name: 'getUserDetails',
        description: 'Get full profile details (bio, skills, startup info) of a specific user by their ID.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                userId: { type: Type.STRING, description: 'The ID of the user to fetch.' }
            },
            required: ['userId']
        }
    },
    {
        name: 'getProjectDetails',
        description: 'Get full details (problem, solution, tech stack) of a specific project by its ID.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                projectId: { type: Type.STRING, description: 'The ID of the project.' }
            },
            required: ['projectId']
        }
    },
    {
        name: 'getCommunityDetails',
        description: 'Get full details of a community (description, rules, member count).',
        parameters: {
            type: Type.OBJECT,
            properties: {
                communityId: { type: Type.STRING, description: 'The ID of the community.' }
            },
            required: ['communityId']
        }
    },

    // --- ACTIONS ---
    {
        name: 'applyToMasterclass',
        description: 'Apply the user to a specific masterclass. Requires a motivation string.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                masterclassId: { type: Type.STRING, description: 'The ID of the masterclass.' },
                motivation: { type: Type.STRING, description: 'A short motivation text for joining. Generate a polite one based on user profile if not provided.' }
            },
            required: ['masterclassId', 'motivation']
        }
    },
    {
        name: 'joinCommunity',
        description: 'Join a specific community group.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                communityId: { type: Type.STRING, description: 'The ID of the community.' }
            },
            required: ['communityId']
        }
    },
    {
        name: 'postToCommunity',
        description: 'Post a message to a specific community group.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                communityId: { type: Type.STRING, description: 'The ID of the community.' },
                content: { type: Type.STRING, description: 'The text content of the post.' }
            },
            required: ['communityId', 'content']
        }
    },
    {
        name: 'createPost',
        description: 'Create a general post on the platform (not linked to a specific community).',
        parameters: {
            type: Type.OBJECT,
            properties: {
                content: { type: Type.STRING, description: 'The text content of the post.' }
            },
            required: ['content']
        }
    },
    {
        name: 'upvoteProject',
        description: 'Upvote a specific student project.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                projectId: { type: Type.STRING, description: 'The ID of the project.' }
            },
            required: ['projectId']
        }
    },
    {
        name: 'sendDirectMessage',
        description: 'Send a direct message to another user.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                userId: { type: Type.STRING, description: 'The ID of the recipient user.' },
                message: { type: Type.STRING, description: 'The message content.' }
            },
            required: ['userId', 'message']
        }
    },
    {
        name: 'expressInterestInRequirement',
        description: 'Express interest in a posted requirement (job/gig).',
        parameters: {
            type: Type.OBJECT,
            properties: {
                requirementId: { type: Type.STRING, description: 'The ID of the requirement.' }
            },
            required: ['requirementId']
        }
    },
    // Contextual Actions
    {
        name: 'markDayComplete',
        description: "For a user inside a startup challenge, mark the current day's task as complete. This only works if the user is on the 'arenaChallenge' view.",
        parameters: { type: Type.OBJECT, properties: {} }
    },
    {
        name: 'getWeeklyFeaturedChallenges',
        description: 'Retrieves the list and details of current weekly featured startup challenges available on the platform.',
        parameters: { type: Type.OBJECT, properties: {} }
    },
    // Generator Tools
    {
        name: 'generateBlueprint',
        description: 'Generate a complete startup blueprint for a given idea. If no idea is provided, ask the user for one.',
        parameters: {
            type: Type.OBJECT,
            properties: { idea: { type: Type.STRING, description: 'The startup idea to generate a blueprint for.' } },
            required: ['idea']
        }
    },
    {
        name: 'generatePitch',
        description: "Generate a complete pitch deck, one-liner, and other assets for the user's current startup defined in their profile.",
        parameters: { type: Type.OBJECT, properties: {} }
    },
    {
        name: 'generateLearningPath',
        description: "Generate a personalized learning path based on the user's startup idea and domain, using information from their profile.",
        parameters: { type: Type.OBJECT, properties: {} }
    },
    {
        name: 'generateGrowthPlan',
        description: "Generate a weekly growth plan for the user's startup based on the metrics in their profile.",
        parameters: { type: Type.OBJECT, properties: {} }
    },
    {
        name: 'generateReelsContent',
        description: 'Generate viral social media content ideas, scripts, and storyboards.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                startupName: { type: Type.STRING },
                domain: { type: Type.STRING },
                stage: { type: Type.STRING, enum: reelsStages },
                platforms: { type: Type.ARRAY, items: { type: Type.STRING, enum: reelsPlatforms } },
                language: { type: Type.STRING, enum: reelsLanguages }
            },
            required: ['startupName', 'domain', 'stage', 'platforms', 'language']
        }
    },
    {
        name: 'generateComplianceDocs',
        description: 'Generate essential legal documents like NDAs and co-founder agreements for an Indian startup.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                startupName: { type: Type.STRING },
                numFounders: { type: Type.INTEGER },
                businessType: { type: Type.STRING },
                targetCustomers: { type: Type.STRING, enum: complianceTargets },
                registrationType: { type: Type.STRING, enum: complianceRegTypes }
            },
            required: ['startupName', 'numFounders', 'businessType', 'targetCustomers', 'registrationType']
        }
    },
    {
        name: 'generateGrants',
        description: 'Find relevant government grants, CSR funds, and competitions for a student founder in India.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                startupIdea: { type: Type.STRING },
                startupStage: { type: Type.STRING, enum: grantsStages },
                industryDomain: { type: Type.STRING, enum: grantsDomains }
            },
            required: ['startupIdea', 'startupStage', 'industryDomain']
        }
    },
    {
        name: 'generateCompetitorFunnel',
        description: "Analyze a competitor's website to reverse-engineer their growth and marketing strategy.",
        parameters: {
            type: Type.OBJECT,
            properties: {
                competitorName: { type: Type.STRING },
                websiteUrl: { type: Type.STRING, description: 'The full URL of the competitor\'s website, e.g., https://example.com' },
                industry: { type: Type.STRING },
                userStartupStage: { type: Type.STRING, enum: ['Idea', 'MVP', 'Growing', 'Funded'] }
            },
            required: ['competitorName', 'websiteUrl', 'industry', 'userStartupStage']
        }
    },
    {
        name: 'generateLandingPage',
        description: "Generate a high-converting landing page inspired by a successful startup's website.",
        parameters: {
            type: Type.OBJECT,
            properties: {
                startupName: { type: Type.STRING },
                domain: { type: Type.STRING, enum: rebuildDomains },
                targetAudience: { type: Type.STRING },
                inspirationUrl: { type: Type.STRING, description: 'The full URL of the inspiration website.' },
                primaryGoal: { type: Type.STRING, enum: rebuildGoals }
            },
            required: ['startupName', 'domain', 'targetAudience', 'inspirationUrl', 'primaryGoal']
        }
    },
    {
        name: 'startInterview',
        description: 'Start a customer interview simulation with an AI persona to validate a startup idea.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                startupName: { type: Type.STRING },
                pitch: { type: Type.STRING, description: 'A one-line pitch for the startup idea.' },
                targetUser: { type: Type.STRING, description: 'A description of the target user persona.' },
                industry: { type: Type.STRING },
                mode: { type: Type.STRING, enum: interviewModes }
            },
            required: ['startupName', 'pitch', 'targetUser', 'industry', 'mode']
        }
    }
];

export const tools = [{ functionDeclarations: aiTools }];
