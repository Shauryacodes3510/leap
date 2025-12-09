import { TrendingIdea, Testimonial, Post, User, PromptLog, ActivityFeedItem, SprintChallenge, Community, LearningResource, Badge, Notification, MvpProject, ArenaChallenge, ArenaProject, ToolRecommendation, StartupProfile, Masterclass, Prize, PlatformUpdate, Requirement, Opportunity } from './types';

// Extended User type for mock DB to include password for login simulation
type UserWithPassword = User & { password?: string };

export const allLeapTools: ToolRecommendation[] = [
    { name: 'Blueprint Generator', icon: '🗺️', description: 'Generate a full startup plan.', view: 'project' },
    { name: 'Pitch Deck Generator', icon: '📄', description: 'Create an investor-ready pitch deck.', view: 'pitch' },
    { name: 'Learning Pathfinder', icon: '📚', description: 'Get a custom learning roadmap.', view: 'learning' },
    { name: 'Reels-to-Riches AI', icon: '🎥', description: 'Generate viral content ideas.', view: 'reels' },
    { name: 'Compliance AI', icon: '🛡️', description: 'Create essential legal documents.', view: 'compliance' },
    { name: 'Competitor Funnel AI', icon: '🔭', description: 'Reverse-engineer competitor strategy.', view: 'funnel' },
    { name: 'Customer Interview AI', icon: '👤', description: 'Simulate interviews with an AI persona.', view: 'interview' },
];

export const badgesDB: Badge[] = [
    { id: 'badge-1', name: 'First MVP', icon: '🚀', description: 'Launched your first MVP in a sprint.' },
    { id: 'badge-2', name: 'Pitch King', icon: '👑', description: 'Generated 5 pitch decks.' },
    { id: 'badge-3', name: 'Solo Hustler', icon: '🏃', description: 'Completed a sprint challenge alone.' },
    { id: 'badge-4', name: 'Design Ninja', icon: '🎨', description: 'Submitted a project with a Figma link.' },
];

// FIX: Updated `notificationsDB` to match the `Notification` type.
// Changed `text` to `message`, `timestamp` to `created_at`, `read` to `is_read`,
// and added missing required fields (`user_id`, `link`, `type`, `sender_id`, `sender_type`).
export const notificationsDB: Notification[] = [
    {
        id: 'notif-1',
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        user_id: 'user-2',
        message: 'You ranked #2 in your college! Keep pushing!',
        is_read: false,
        link: '/leaderboard',
        type: 'rank',
        sender_id: null,
        sender_type: 'system',
    },
    {
        id: 'notif-2',
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        user_id: 'user-1',
        message: 'A VC saw your profile!',
        is_read: false,
        link: '/profile/user-1',
        type: 'profile_view',
        sender_id: null,
        sender_type: 'system',
    },
    {
        id: 'notif-3',
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        user_id: 'user-2',
        message: 'You earned the "First MVP" badge! +100 XP',
        is_read: true,
        link: '/profile/user-2',
        type: 'badge',
        sender_id: null,
        sender_type: 'system',
    },
];

export const usersDB: UserWithPassword[] = [
    {
        id: 'admin-shaurya',
        username: 'Shaurya@leapstartup.com',
        email: 'Shaurya@leapstartup.com',
        // FIX: Changed fullName to full_name to match User type.
        full_name: 'Shaurya',
        password: '@Shauryag3510',
        role: 'Admin',
        is_admin: true,
        institution: 'LEAP HQ',
        degree: 'Super Admin',
        // FIX: Added 'education_level' property.
        education_level: 'N/A',
        graduation_year: 'N/A',
        skills: 'Platform Management, Scaling, User Experience',
        interests: 'All',
        bio: 'Super Admin for the LEAP Platform.',
        profile_picture_url: 'https://api.dicebear.com/8.x/initials/svg?seed=S',
        followers: [],
        following: [],
        location: 'Remote',
        status: 'active',
    },
    {
        id: 'user-1',
        username: 'shreya',
        email: 'shreya@iitb.ac.in',
        full_name: 'Shreya Kolhatkar',
        institution: 'IIT Bombay',
        degree: 'B.Tech in CS',
        // FIX: Added 'education_level' property.
        education_level: 'Undergraduate',
        graduation_year: '2025',
        skills: 'React, Python, UI/UX',
        interests: 'EdTech, AI, Startup News',
        is_admin: false,
        bio: 'Building the future of education, one line of code at a time. Part of the LEAP community at IIT Bombay.',
        profile_picture_url: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Shreya&backgroundColor=c0aede',
        followers: ['user-2', 'admin-1'],
        following: ['user-2', 'admin-1', 'user-3', 'user-4'],
        password: 'password123',
        role: 'Student Founder',
        location: 'Mumbai, India',
        xp: 2500,
        badges: [badgesDB[1], badgesDB[2]],
        notifications: [notificationsDB[1]],
        joined_communities: ['comm-1', 'comm-3'],
        journey_progress: {
            ideaGenerated: true,
        },
        status: 'active',
        startup: {
            name: 'Attend.ly',
            // FIX: Changed oneLiner to one_liner to match StartupProfile type.
            one_liner: 'An AI-powered attendance tracker for college students.',
            domain: 'EdTech',
            product_type: 'Software',
            target_audience: 'College students in India',
            stage: 'MVP',
            team_members: '1 founder',
            has_tech_team: true,
            website: 'https://attendly.leap.io',
            metrics: {
                weeklyActiveUsers: 50,
                monthlyActiveUsers: 200,
                totalUsers: 500,
                monthlyRevenue: 50000,
                engagementRate: 15,
                userAcquisition: 10,
                churnRate: 8
            },
        },
    },
    {
        id: 'user-2',
        username: 'pratiksha',
        email: 'pratiksha@somaiya.edu',
        full_name: 'Pratiksha Satpute',
        institution: 'K J Somaiya College',
        degree: 'B.Sc in IT',
        // FIX: Added 'education_level' property.
        education_level: 'Undergraduate',
        graduation_year: '2024',
        skills: 'Flutter, Firebase, Marketing',
        interests: 'FinTech, D2C',
        is_admin: false,
        bio: 'Aspiring founder, currently working on a FinTech app to help students manage their finances. Love discussing new ideas!',
        profile_picture_url: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Pratiksha&backgroundColor=ffdfbf',
        followers: ['user-1'],
        following: ['user-1', 'admin-1'],
        password: 'password123',
        role: 'Student Founder',
        location: 'Mumbai, India',
        xp: 180,
        badges: [badgesDB[0]],
        notifications: notificationsDB,
        total_mvp_score: 180,
        sprint_consistency_score: 90,
        status: 'active',
        mvp_projects: [
            {
                sprint_id: 'sprint-1',
                project_name: 'CampusSafe',
                submission_date: new Date().toLocaleDateString('en-IN'),
                status: 'Rated',
                ai_summary: 'A no-code app for campus safety with a panic button and live location sharing features.',
                public: true,
                earned_xp: 150,
                submission_details: {
                    projectName: 'CampusSafe',
                    ideaSummary: 'A simple app for campus safety.',
                    designLink: 'https://figma.com/...',
                    buildLink: 'https://bubble.io/...',
                    demoLink: 'https://loom.com/...',
                    teamInfo: 'Pratiksha Satpute - K J Somaiya College',
                    noCodeTool: 'Bubble.io',
                    features: ['Panic Button', 'Live Location Sharing']
                },
                evaluation: {
                    startupReadinessScore: 88,
                    strengthWeaknessReport: {
                        strengths: ['Clear problem-solution fit', 'Smart use of no-code tools'],
                        weaknesses: ['Needs a clearer go-to-market plan']
                    },
                    investorQuestions: ['How will you acquire your first 100 users?'],
                    growthSuggestions: {
                        nextWeekActions: ['Create a landing page'],
                        pitchImprovements: ['Add a business model slide'],
                        toolRecommendations: [{ name: 'Framer', url: 'https://framer.com' }]
                    }
                }
            }
        ],
        startup: {
            name: 'PocketSave',
            // FIX: Changed oneLiner to one_liner to match StartupProfile type.
            one_liner: 'A micro-investment and savings app for Indian students.',
            domain: 'FinTech',
            product_type: 'Software',
            target_audience: 'Indian college students',
            stage: 'Early Traction',
            team_members: '2 co-founders',
            has_tech_team: true,
            metrics: { weeklyActiveUsers: 250, monthlyActiveUsers: 1200, totalUsers: 3000, monthlyRevenue: 250000, engagementRate: 20, userAcquisition: 50, churnRate: 6 },
        },
    },
    {
        id: 'user-adi',
        username: 'adi',
        email: 'aditya@djsce.ac.in',
        full_name: 'Aditya Sharma',
        institution: 'D.J. Sanghvi College of Engineering',
        degree: 'B.E. in IT',
        // FIX: Added 'education_level' property.
        education_level: 'Undergraduate',
        graduation_year: '2026',
        skills: 'Webflow, Figma, Social Media Marketing',
        interests: 'D2C, E-commerce, Marketing',
        is_admin: false,
        bio: 'Building cool D2C brands for students. Let\'s connect and build!',
        profile_picture_url: 'https://api.dicebear.com/8.x/adventurer/svg?seed=AdityaSharma&backgroundColor=d1d4f9',
        followers: [],
        following: [],
        password: '123456',
        role: 'Student Founder',
        location: 'Mumbai, India',
        xp: 50,
        badges: [],
        notifications: [],
        total_mvp_score: 0,
        sprint_consistency_score: 0,
        mvp_projects: [],
        status: 'active',
        startup: {
            name: 'Campus Threads',
            // FIX: Changed oneLiner to one_liner to match StartupProfile type.
            one_liner: 'Limited edition apparel for college fests.',
            domain: 'D2C',
            product_type: 'Service-based',
            target_audience: 'College students attending fests',
            stage: 'Idea',
            team_members: '1 founder',
            has_tech_team: false,
            metrics: { weeklyActiveUsers: 0, monthlyActiveUsers: 0, totalUsers: 0, monthlyRevenue: 0, engagementRate: 0, userAcquisition: 0, churnRate: 0 },
        },
    },
    {
        id: 'user-3',
        username: 'arjun',
        email: 'arjun@iitd.ac.in',
        full_name: 'Arjun Verma',
        institution: 'IIT Delhi',
        degree: 'M.Tech in AI',
        // FIX: Added 'education_level' property.
        education_level: 'Postgraduate',
        graduation_year: '2024',
        skills: 'PyTorch, TensorFlow, NLP',
        interests: 'AI, DeepTech',
        is_admin: false,
        bio: 'Working on foundational models for Indian languages. Fascinated by the potential of generative AI.',
        profile_picture_url: 'https://api.dicebear.com/8.x/bottts/svg?seed=ArjunVerma',
        followers: ['user-1'],
        following: ['admin-1'],
        password: 'password123',
        role: 'AI Researcher',
        location: 'Delhi, India',
        xp: 1200,
        badges: [],
        notifications: [],
        status: 'active',
        startup: {
            name: 'Bhasha AI',
            // FIX: Changed oneLiner to one_liner to match StartupProfile type.
            one_liner: 'Foundation models for vernacular Indian languages.',
            domain: 'B2B SaaS',
            product_type: 'AI tool',
            target_audience: 'Indian businesses',
            stage: 'Scaling',
            team_members: '1 researcher',
            has_tech_team: true,
            metrics: { weeklyActiveUsers: 150, monthlyActiveUsers: 5000, totalUsers: 12000, monthlyRevenue: 1000000, engagementRate: 40, userAcquisition: 2, churnRate: 2 },
        },
    },
    {
        id: 'user-4',
        username: 'neha',
        email: 'neha@srishti.ac.in',
        full_name: 'Neha Sharma',
        institution: 'Srishti Institute of Art, Design and Technology',
        degree: 'B.Des in UI/UX',
        // FIX: Added 'education_level' property.
        education_level: 'Undergraduate',
        graduation_year: '2025',
        skills: 'Figma, Prototyping, User Research',
        interests: 'HealthTech, UI/UX',
        is_admin: false,
        bio: 'Designing user-centric products that make a difference. Currently exploring opportunities in HealthTech.',
        profile_picture_url: 'https://api.dicebear.com/8.x/rings/svg?seed=NehaSharma',
        followers: ['user-2'],
        following: ['user-1', 'admin-1'],
        password: 'password123',
        role: 'Designer',
        location: 'Bengaluru, India',
        xp: 165,
        badges: [badgesDB[3]],
        notifications: [],
        total_mvp_score: 165,
        sprint_consistency_score: 80,
        status: 'active',
    },
    {
        id: 'user-konnekt',
        username: 'rahul',
        email: 'rahul@konnekt.app',
        full_name: 'Rahul Desai',
        institution: 'VIT Vellore',
        degree: 'B.Tech ECE',
        // FIX: Added 'education_level' property.
        education_level: 'Undergraduate',
        graduation_year: '2025',
        skills: 'React Native, Node.js, Community Building',
        interests: 'Social Networking, D2C, Growth Hacking',
        is_admin: false,
        bio: 'Building Konnekt to bring back real-world campus connections.',
        profile_picture_url: 'https://api.dicebear.com/8.x/adventurer/svg?seed=RahulDesai&backgroundColor=b6e3f4',
        followers: [],
        following: [],
        password: 'password123',
        role: 'Student Founder',
        location: 'Vellore, India',
        xp: 450,
        status: 'active',
        startup: {
            name: 'Konnekt',
            // FIX: Changed oneLiner to one_liner to match StartupProfile type.
            one_liner: 'A hyperlocal social network for college campuses.',
            domain: 'D2C',
            product_type: 'Software',
            target_audience: 'College students in Tier-1 Indian cities',
            stage: 'Early Traction',
            team_members: '2 co-founders',
            has_tech_team: true,
            logo: 'https://api.dicebear.com/8.x/icons/svg?seed=Konnekt',
            metrics: {
                weeklyActiveUsers: 400,
                monthlyActiveUsers: 1500,
                totalUsers: 4000,
                monthlyRevenue: 75000,
                engagementRate: 25,
                userAcquisition: 120,
                churnRate: 7,
                cac: 80,
                ltv: 400
            },
        }
    },
    {
        id: 'admin-1',
        username: 'sabeer',
        email: 'sabeer.bhatia@leap.io',
        // FIX: Changed fullName to full_name to match User type.
        full_name: 'Sabeer Bhatia',
        institution: 'Hotmail',
        degree: 'Co-founder',
        // FIX: Added 'education_level' property.
        education_level: 'N/A',
        graduation_year: 'N/A',
        skills: 'Entrepreneurship, Scaling, Product Vision',
        interests: 'AI, EdTech, FinTech, Funding',
        is_admin: true,
        bio: 'Co-founder of Hotmail. Passionate about helping the next generation of Indian entrepreneurs build world-class products.',
        profile_picture_url: 'https://api.dicebear.com/8.x/pixel-art/svg?seed=SabeerBhatia&backgroundColor=b6e3f4',
        followers: ['user-1', 'user-2'],
        following: ['user-1', 'user-2'],
        password: '123456',
        role: 'Admin',
        location: 'Silicon Valley, USA',
        status: 'active',
        startup: {
            name: "LEAP",
            // FIX: Changed oneLiner to one_liner to match StartupProfile type.
            one_liner: "An AI-powered project builder and community for student entrepreneurs in India.",
            domain: "EdTech",
            product_type: "AI tool",
            target_audience: "Indian students (age 15-24) with ideas.",
            stage: "Scaling",
            team_members: "10+",
            has_tech_team: true,
            website: "https://leap.io",
            customer_acquisition_channels: "Campus Programs, Social Media, University Partnerships",
            metrics: {
                weeklyActiveUsers: 500,
                monthlyActiveUsers: 2000,
                totalUsers: 10000,
                monthlyRevenue: 500000,
                engagementRate: 25,
                userAcquisition: 150,
                churnRate: 5
            }
        },
    },
    {
        id: 'admin-user-2',
        username: 'admin1',
        email: 'admin1@leap.io',
        // FIX: Changed fullName to full_name to match User type.
        full_name: 'Admin One',
        institution: 'LEAP HQ',
        degree: 'Platform Admin',
        // FIX: Added 'education_level' property.
        education_level: 'N/A',
        graduation_year: 'N/A',
        skills: 'User Management',
        interests: 'Platform Health',
        is_admin: true,
        bio: 'Managing the LEAP platform.',
        profile_picture_url: 'https://api.dicebear.com/8.x/initials/svg?seed=A1',
        followers: [],
        following: [],
        password: '123456',
        role: 'Admin',
        location: 'Remote',
        status: 'active',
    },
    {
        id: 'admin-user-3',
        username: 'admin3',
        email: 'admin3@leap.io',
        // FIX: Changed fullName to full_name to match User type.
        full_name: 'Admin Three',
        institution: 'LEAP HQ',
        degree: 'Platform Admin',
        // FIX: Added 'education_level' property.
        education_level: 'N/A',
        graduation_year: 'N/A',
        skills: 'User Management, System Monitoring',
        interests: 'Platform Health, User Growth',
        is_admin: true,
        bio: 'Keeping the LEAP platform running smoothly.',
        profile_picture_url: 'https://api.dicebear.com/8.x/initials/svg?seed=A3',
        followers: [],
        following: [],
        password: '123456',
        role: 'Admin',
        location: 'Remote',
        status: 'active',
    },
];

export const masterclassesDB: Masterclass[] = [
  {
    id: 'mc-1',
    speaker_name: 'Anupam Mittal',
    speaker_photo_url: 'https://api.dicebear.com/8.x/adventurer/svg?seed=AnupamMittal&backgroundColor=b6e3f4',
    title: 'How to Craft Irresistible Pitches',
    date_time: new Date('2025-08-30T19:00:00').toISOString(),
    session_type: 'LIVE',
    status: 'Limited Seats',
    seat_limit: 50,
    applicants: [
      // FIX: Changed userId to user_id to match MasterclassApplicant type.
      // FIX: Added missing 'profile' property to match MasterclassApplicant type.
      { user_id: 'user-1', status: 'Approved', motivation: 'I really admire Anupam Mittal and want to learn how to pitch my EdTech startup effectively.', applied_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), profile: usersDB.find(u => u.id === 'user-1')! },
      // FIX: Changed userId to user_id to match MasterclassApplicant type.
      // FIX: Added missing 'profile' property to match MasterclassApplicant type.
      { user_id: 'user-2', status: 'Pending', motivation: 'Looking to improve my fundraising skills for my FinTech app.', applied_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), profile: usersDB.find(u => u.id === 'user-2')! },
      // FIX: Changed userId to user_id to match MasterclassApplicant type.
      // FIX: Added missing 'profile' property to match MasterclassApplicant type.
      { user_id: 'user-adi', status: 'Pending', motivation: 'My D2C brand needs a better story. Hope to learn that here.', applied_at: new Date().toISOString(), profile: usersDB.find(u => u.id === 'user-adi')! },
      // FIX: Changed userId to user_id to match MasterclassApplicant type.
      // FIX: Added missing 'profile' property to match MasterclassApplicant type.
      { user_id: 'user-3', status: 'Rejected', motivation: 'Interested in the topic.', applied_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), profile: usersDB.find(u => u.id === 'user-3')! },
    ],
    join_url: 'https://meet.google.com/xyz-abc-pqr',
    agenda: [
      'Introduction & The Founder Mindset (10 min)',
      'Deconstructing a Winning Pitch (20 min)',
      'Live Pitch Teardown with 2 Volunteers (25 min)',
      'Open Q&A with Anupam (15 min)'
    ],
    duration_minutes: 70
  },
  {
    id: 'mc-2',
    // FIX: Changed speakerName to speaker_name to match Masterclass type.
    speaker_name: 'Namita Thapar',
    speaker_photo_url: 'https://api.dicebear.com/8.x/adventurer/svg?seed=NamitaThapar&backgroundColor=c0aede',
    title: 'Scaling from Idea to Enterprise',
    date_time: new Date('2025-09-02T17:00:00').toISOString(),
    session_type: 'LIVE',
    status: 'Closed',
    seat_limit: 100,
    applicants: [
       // FIX: Changed userId to user_id to match MasterclassApplicant type.
       // FIX: Added missing 'profile' property to match MasterclassApplicant type.
       { user_id: 'user-3', status: 'Approved', motivation: 'Her expertise in scaling is exactly what I need for my deep tech project.', applied_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), profile: usersDB.find(u => u.id === 'user-3')! },
       // FIX: Changed userId to user_id to match MasterclassApplicant type.
       // FIX: Added missing 'profile' property to match MasterclassApplicant type.
       { user_id: 'user-4', status: 'Approved', motivation: 'As a designer, I want to understand the business side of scaling a product.', applied_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), profile: usersDB.find(u => u.id === 'user-4')! },
    ]
  },
  {
    id: 'mc-3',
    // FIX: Changed speakerName to speaker_name to match Masterclass type.
    speaker_name: 'Aman Gupta',
    speaker_photo_url: 'https://api.dicebear.com/8.x/adventurer/svg?seed=AmanGupta&backgroundColor=d1d4f9',
    title: 'Brand Building for Gen-Z Startups',
    date_time: new Date('2025-09-10T18:00:00').toISOString(),
    session_type: 'LIVE',
    status: 'Open',
    seat_limit: 200,
    applicants: []
  },
   {
    id: 'mc-4',
    // FIX: Changed speakerName to speaker_name to match Masterclass type.
    speaker_name: 'Peyush Bansal',
    speaker_photo_url: 'https://api.dicebear.com/8.x/adventurer/svg?seed=PeyushBansal&backgroundColor=ffdfbf',
    title: 'Vision, Mission, and Product-Market Fit',
    date_time: new Date('2025-09-15T19:30:00').toISOString(),
    session_type: 'RECORDING',
    status: 'Open',
    seat_limit: 1000,
    applicants: []
  },
];

export const opportunitiesDB: Opportunity[] = [
    {
        id: 'opp-1',
        title: 'Product Management Internship at a YC-backed SaaS Startup',
        description: 'We are looking for a passionate and driven Product Management Intern to join our fast-growing team. You will work directly with our Head of Product to define, spec, and ship features that delight our users. This is a unique opportunity to gain hands-on experience in a top-tier startup environment.',
        // FIX: Changed imageUrl to image_url to match Opportunity type.
        image_url: 'https://images.placeholders.dev/?width=600&height=300&text=SaaS%20Internship&bgColor=%238B5CF6&textColor=%23FFFFFF',
        external_link: 'https://ycombinator.com/apply',
        category: 'Internship',
        status: 'Active',
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: 'opp-2',
        title: 'LEAP Annual Pitch Competition 2024',
        description: 'Showcase your startup to a panel of renowned investors and entrepreneurs. Win up to ₹5,00,000 in non-dilutive funding, mentorship from industry experts, and a chance to get fast-tracked into our accelerator program.',
        // FIX: Changed imageUrl to image_url to match Opportunity type.
        image_url: 'https://images.placeholders.dev/?width=600&height=300&text=Pitch%20Competition&bgColor=%23EC4899&textColor=%23FFFFFF',
        external_link: 'https://leap.io/pitch-competition',
        category: 'Event',
        status: 'Active',
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: 'opp-3',
        title: 'Early-Stage FinTech Grant by SEBI',
        description: 'The Securities and Exchange Board of India (SEBI) is offering grants of up to ₹25 Lakhs for innovative FinTech startups focused on financial inclusion and capital market access for retail investors. Startups must be at the MVP or early traction stage.',
        // FIX: Changed externalLink to external_link to match Opportunity type.
        external_link: 'https://sebi.gov.in/grants',
        category: 'Funding',
        status: 'Active',
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: 'opp-4',
        title: 'Looking for a Backend Developer for HealthTech Project',
        description: 'Our team is building a platform to connect patients with mental health professionals. We have the UI/UX and business plan ready. We are looking for a skilled backend developer (Node.js/Python) to join as a co-founder or on an equity basis.',
        category: 'Collaboration',
        status: 'Active',
        // FIX: Changed createdAt to created_at to match Opportunity type.
        created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
    },
];

export const prizesDB: Prize[] = [
    {
        id: 'prize-gold',
        rank: 'Rank #1',
        icon: '🥇',
        title: 'VIP Startup Internship Opportunity',
        subtitle: 'Direct 1:1 internship under a funded startup founder.',
        tag: 'Top Innovator Badge',
    },
    {
        id: 'prize-silver',
        rank: 'Rank #2',
        icon: '🥈',
        title: 'Exclusive Shark Tank Masterclass Pass',
        subtitle: 'Live access + backstage networking opportunity.',
        tag: 'Mentorship Access',
    },
    {
        id: 'prize-bronze',
        rank: 'Rank #3',
        icon: '🥉',
        title: 'Featured on LEAP Wall of Fame',
        subtitle: 'Get spotlighted to 10,000+ peers & mentors.',
        tag: 'Hall of Fame Entry',
    },
    {
        id: 'prize-runnerup',
        rank: 'Ranks 4-10',
        icon: '🎖️',
        title: 'Priority Access to Next Startup Challenge',
        subtitle: 'Early invites to upcoming growth sprints & events.',
        tag: 'Community Rockstar',
    }
];

export const arenaChallengesDB: ArenaChallenge[] = [
    {
        id: 'challenge-1',
        title: 'Build an AI-Powered Study Tool',
        duration: '7 Day MVP',
        mode: 'Team',
        prize_pool: '₹25,000 + Internship Opportunities',
        topics: ['AI', 'EdTech', 'SaaS'],
        brief: 'Create an MVP of a tool that uses AI to help students study more effectively. This could be a note summarizer, a quiz generator, or a personalized learning path creator.',
        prizes: [
            { title: '₹5,000 Cash Prize', description: 'Direct cash reward for the winning team.', icon: '💰' },
            { title: 'Mentorship Session', description: 'A 1-on-1 session with an industry expert.', icon: '💡' }
        ],
        sprint_plan: [
            { 
                day: 1, 
                title: 'Problem & Persona Definition',
                objective: 'Clearly define the problem you are solving and for whom. A solid foundation is key.',
                tools: [allLeapTools[0], allLeapTools[6]],
                actionableTask: 'Use the Blueprint Generator to define your problem statement and target user persona. Upload a screenshot or PDF of your generated persona.',
                resources: [{ title: 'The Mom Test (Summary)', type: 'Video', url: 'https://www.youtube.com/watch?v=Hla1v6bPCgI' }],
                communityPrompt: 'Share your problem statement in the community hub for feedback!'
            },
            { 
                day: 2, 
                title: 'Ideation & Wireframing',
                objective: 'Translate your idea into a visual user flow and low-fidelity wireframes.',
                tools: [allLeapTools[0]],
                actionableTask: 'Design the main 3 screens of your app in Figma and create a simple user flow diagram. Submit your Figma link.',
                resources: [{ title: 'Figma UI/UX Design Tutorial for Beginners', type: 'Video', url: 'https://www.youtube.com/watch?v=c9Wg6i_1c8s' }],
                communityPrompt: 'Ask the community for feedback on your wireframes.'
            },
            { 
                day: 3, 
                title: 'MVP Build: Frontend Setup',
                objective: 'Set up the basic structure of your frontend application and build the core UI components.',
                tools: [],
                actionableTask: 'Create a new project in your chosen framework (e.g., React, Vue) and build the static UI for the screens you designed yesterday. Submit your GitHub repository link.',
                resources: [{ title: 'React for Beginners - Full Course', type: 'Video', url: 'https://www.youtube.com/watch?v=SqcY0GlETPk' }],
                communityPrompt: 'Facing a coding issue? Ask for help in the #dev-help channel.'
            },
            { 
                day: 4, 
                title: 'MVP Build: AI Integration',
                objective: 'Integrate the core AI functionality using the Gemini API to bring your app to life.',
                tools: [],
                actionableTask: 'Connect your frontend to a backend service (like Firebase Functions or a simple Node/Express server) that calls the Gemini API. Implement the logic for your main AI feature (e.g., note summarization).',
                resources: [{ title: 'Quickstart: Use the Gemini API in your apps', type: 'Article', url: 'https://ai.google.dev/docs/gemini_api_overview' }],
                communityPrompt: 'Share your Gemini API integration snippets for review!'
            },
            { 
                day: 5, 
                title: 'Testing & Feedback',
                objective: 'Get your MVP in front of real users to gather crucial feedback and identify bugs.',
                tools: [allLeapTools[6]],
                actionableTask: 'Deploy your MVP to a public URL (e.g., Vercel, Netlify) and share the link with at least 5 fellow students. Collect and categorize their feedback in a Notion doc or spreadsheet.',
                resources: [],
                communityPrompt: 'Post your MVP in the #beta-testing channel and get feedback from other LEAP users!'
            },
             { 
                day: 6, 
                title: 'Iteration & Polish',
                objective: 'Fix the most critical bugs and implement the most requested UI/UX improvements.',
                tools: [],
                actionableTask: 'Based on the feedback from Day 5, create a list of priority fixes and improvements. Implement at least 3 major changes.',
                resources: [],
                communityPrompt: 'Share your "before and after" screenshots to showcase your improvements.'
            },
             { 
                day: 7, 
                title: 'Launch & Submit',
                objective: 'Finalize your project, record a demo, and submit it for evaluation.',
                tools: [allLeapTools[1]],
                actionableTask: 'Record a 3-minute Loom video demonstrating your final product and explaining your journey. Update your GitHub README. Submit your final project links.',
                resources: [],
                communityPrompt: 'Announce your launch on the community hub and share your portfolio link!'
            },
        ],
        submissions: {},
        feedback: [
            // FIX: Changed authorId to author_id to match CommunityFeedback type.
            {id: 'fb-1', author_id: 'user-2', comment: 'This is a great idea! I would suggest making the summary output copyable with a single click.', rating: 4, timestamp: new Date().toISOString()},
            // FIX: Changed authorId to author_id to match CommunityFeedback type.
            {id: 'fb-2', author_id: 'user-4', comment: 'The UI is clean, but I found a bug when uploading PDF files. It seems to time out.', rating: 3, timestamp: new Date().toISOString()},
        ]
    },
    {
        id: 'challenge-2',
        title: 'Social Impact FinTech App',
        duration: '3 Day Sprint',
        mode: 'Solo',
        // FIX: Changed prizePool to prize_pool to match ArenaChallenge type.
        prize_pool: '₹5,000 + Certificate of Excellence',
        topics: ['FinTech', 'Social Impact'],
        brief: 'Design and prototype a FinTech solution aimed at improving financial literacy or access for an underserved community in India.',
        sprint_plan: [
            { day: 1, title: 'Research & Ideate', objective: '...', tools: [], actionableTask: 'Identify a specific financial challenge.', resources: [], communityPrompt: '...' },
            { day: 2, title: 'Design & Prototype', objective: '...', tools: [], actionableTask: 'Create a high-fidelity prototype in Figma.', resources: [], communityPrompt: '...' },
            { day: 3, title: 'Pitch & Submit', objective: '...', tools: [], actionableTask: 'Record a 3-minute video pitch.', resources: [], communityPrompt: '...' },
        ],
        submissions: {},
        feedback: []
    },
     {
        id: 'challenge-3',
        title: 'Offline-First Business Solution',
        duration: 'Monthly Theme',
        mode: 'Team',
        // FIX: Changed prizePool to prize_pool to match ArenaChallenge type.
        prize_pool: '₹50,000 + Mentorship from Industry Experts',
        topics: ['Offline Biz', 'SaaS', 'B2B'],
        brief: 'Develop a business idea that caters to small, offline businesses in your local area. This could be a simple inventory management tool, a customer loyalty program, or a digital menu system.',
        sprint_plan: [
            { day: 1, title: 'Local Market Research', objective: '...', tools: [], actionableTask: 'Interview 5 local business owners.', resources: [], communityPrompt: '...' },
        ],
        submissions: {},
        feedback: []
    }
];

export const arenaProjectsDB: ArenaProject[] = [
    {
        id: 'project-1',
        // FIX: Changed challengeId to challenge_id to match ArenaProject type.
        challenge_id: 'challenge-1',
        title: 'StudyBuddy AI',
        one_liner: 'AI-powered flashcard and quiz generator from lecture notes.',
        problem: 'Students spend hours creating study materials from their notes.',
        persona_description: 'A busy engineering student who wants to optimize their study time.',
        features: ['Note Upload', 'AI Quiz Generation', 'Spaced Repetition'],
        stack: ['React', 'Firebase', 'Gemini API'],
        demo_url: 'https://loom.com/share/12345',
        learnings: 'Learned how to parse complex text and generate structured JSON using Gemini.',
        status: 'published',
        upvotes: 128,
        author_id: 'user-1',
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        cover_image_url: 'https://images.placeholders.dev/?width=400&height=200&text=StudyBuddy%20AI&bgColor=%23A855F7&textColor=%23FFFFFF',
    },
    {
        id: 'project-2',
        title: 'FinLit for Teens',
        // FIX: Changed oneLiner to one_liner to match ArenaProject type.
        one_liner: 'A gamified mobile app that teaches teenagers about investing and budgeting.',
        problem: 'Financial literacy is not taught effectively in Indian schools.',
        persona_description: 'A 16-year-old high school student who is curious about money but finds finance boring.',
        features: ['Interactive Lessons', 'Stock Market Simulator', 'Budgeting Challenges'],
        stack: ['Flutter', 'Firebase'],
        demo_url: 'https://loom.com/share/67890',
        learnings: 'Designing for a young audience requires a lot of visual appeal and simplification of complex topics.',
        status: 'published',
        upvotes: 95,
        author_id: 'user-2',
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        cover_image_url: 'https://images.placeholders.dev/?width=400&height=200&text=FinLit%20App&bgColor=%2310B981&textColor=%23FFFFFF',
    },
];

export const trendingIdeasData: TrendingIdea[] = [
    {
        emoji: '🔥',
        title: 'EdTech MVPs trending',
        description: 'Tap to explore 6+ real ideas',
        domain: 'EdTech'
    },
    {
        emoji: '💡',
        title: 'FinTech ideas this week',
        description: 'See who’s building in this space',
        domain: 'FinTech'
    },
    {
        emoji: '🌱',
        title: 'AgriTech matches for you',
        description: 'Generate an idea instantly',
        domain: 'AgriTech'
    },
    {
        emoji: '🛒',
        title: 'D2C tools gaining traction',
        description: 'Explore direct-to-consumer tools',
        domain: 'E-commerce'
    },
    {
        emoji: '🧠',
        title: 'AI + Mental Health buzz',
        description: 'Innovations in mental wellness',
        domain: 'HealthTech'
    },
];

export const testimonialsDB: Testimonial[] = [
    {
        id: 'test-1',
        name: 'Sabeer Bhatia',
        role: 'Co-founder, Hotmail',
        quote: 'Empowering entrepreneurship is critical for India’s future — and platforms like LEAP are making it happen.',
        // FIX: Changed avatarUrl to avatar_url to match Testimonial type.
        avatar_url: 'https://api.dicebear.com/8.x/pixel-art/svg?seed=SabeerBhatia&backgroundColor=b6e3f4'
    },
    {
        id: 'test-2',
        name: 'Shreya Kolhatkar',
        role: 'Student Founder, IIT Bombay',
        quote: 'LEAP’s AI tools helped me build my first MVP in just a week. The project builder is a game-changer for non-technical founders.',
        // FIX: Changed avatarUrl to avatar_url to match Testimonial type.
        avatar_url: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Shreya&backgroundColor=c0aede'
    },
    {
        id: 'test-3',
        name: 'Rohan Mehta',
        role: 'Partner, Growth Ventures',
        quote: 'The quality of startups coming out of LEAP is impressive. It’s a fantastic platform for sourcing early-stage deals.',
        // FIX: Changed avatarUrl to avatar_url to match Testimonial type.
        avatar_url: 'https://api.dicebear.com/8.x/initials/svg?seed=RM'
    },
];


export const postsDB: Post[] = [
    {
        id: 'post-1',
        author_id: 'user-1',
        content: 'Just launched the v2 of my AI attendance tracker, Attend.ly! Now with real-time analytics. Would love some feedback from the community! #BuildInPublic',
        timestamp: '2 hours ago',
        // FIX: Added missing createdAt property to satisfy Post type
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        reactions: [
            // FIX: Changed userId to user_id to match Reaction type.
            { emoji: '❤️', user_id: 'user-2' },
            // FIX: Changed userId to user_id to match Reaction type.
            { emoji: '🔥', user_id: 'admin-1' }
        ],
        comments: [
            // FIX: Changed authorId to author_id and timestamp to created_at to match Comment type.
            { id: 'comment-1', author_id: 'user-2', content: 'Looks amazing, Shreya! The UI is so clean.', created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() }
        ],
        community_id: 'comm-1',
        status: 'published',
    },
    {
        id: 'post-2',
        author_id: 'user-2',
        content: 'Struggling with user acquisition for my FinTech app. Any suggestions for reaching college students with zero budget?',
        timestamp: '1 day ago',
        // FIX: Added missing createdAt property to satisfy Post type
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        reactions: [
            // FIX: Changed userId to user_id to match Reaction type.
            { emoji: '👍', user_id: 'user-1' }
        ],
        comments: [],
        community_id: 'comm-2',
        status: 'published',
    },
     {
        id: 'post-3',
        author_id: 'admin-1',
        content: '📢 Announcing the LEAP Startup Arena! A new way to build, compete, and win. The first challenge is now live. Check it out in the Arena tab!',
        timestamp: '2 days ago',
        // FIX: Added missing createdAt property to satisfy Post type
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        reactions: [
             // FIX: Changed userId to user_id to match Reaction type.
             { emoji: '🚀', user_id: 'user-1' },
             // FIX: Changed userId to user_id to match Reaction type.
             { emoji: '🚀', user_id: 'user-2' },
             // FIX: Changed userId to user_id to match Reaction type.
             { emoji: '🚀', user_id: 'user-3' },
             // FIX: Changed userId to user_id to match Reaction type.
             { emoji: '🚀', user_id: 'user-4' },
        ],
        comments: [],
        status: 'published',
    },
    {
        id: 'post-pending-1',
        // FIX: Changed authorId to author_id to match Post type.
        author_id: 'user-adi',
        content: 'Is it okay to use copyrighted images for my MVP design if it\'s just for a sprint challenge? #legal #design This might be against the rules.',
        timestamp: '5 minutes ago',
        // FIX: Added missing createdAt property to satisfy Post type
        created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        reactions: [],
        comments: [],
        community_id: 'comm-3',
        status: 'pending'
    }
];

export const requirementsDB: Requirement[] = [
    // FIX: Changed authorId to author_id to match Requirement type.
    { id: 'req-1', title: 'Looking for a UI/UX Designer', description: 'Need a designer for a new EdTech mobile app. Must have experience with Figma and creating user-friendly interfaces for students.', tags: ['UI/UX', 'Figma', 'Mobile App'], author_id: 'user-1', interested_user_ids: ['user-2', 'user-3'], created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
    // FIX: Changed authorId to author_id to match Requirement type.
    { id: 'req-2', title: 'Technical Co-founder for FinTech Startup', description: 'I have a validated idea for a micro-investment app. Looking for a co-founder with a strong backend (Node.js, Python) and fintech experience.', tags: ['Co-founder', 'Backend', 'FinTech', 'Node.js'], author_id: 'user-2', interested_user_ids: ['user-3', 'user-4'], created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
    // FIX: Changed authorId to author_id to match Requirement type.
    { id: 'req-3', title: 'Need Beta Testers for Social App', description: 'Launching a new social networking app for college campuses. Looking for students to test and provide feedback. Early access + perks!', tags: ['Beta Testers', 'Feedback', 'Social Media'], author_id: 'user-konnekt', interested_user_ids: [], created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
    // FIX: Changed authorId to author_id to match Requirement type.
    { id: 'req-4', title: 'Marketing Intern for D2C Brand', description: 'Our D2C apparel brand is looking for a marketing intern to handle social media and campus outreach. Must be creative and active on Instagram.', tags: ['Marketing', 'Internship', 'D2C', 'Social Media'], author_id: 'user-adi', interested_user_ids: ['user-1'], created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
    // FIX: Changed authorId to author_id to match Requirement type.
    { id: 'req-5', title: 'Help with Python NLP Project', description: 'I am working on a project involving NLP for Indian languages and need someone with experience in PyTorch or TensorFlow for collaboration.', tags: ['Collaboration', 'AI/ML', 'Python', 'NLP'], author_id: 'user-3', interested_user_ids: [], created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() },
];

export const activityFeedData: ActivityFeedItem[] = [
    // FIX: Changed userId to user_id to match ActivityFeedItem type.
    { id: 'act-1', type: 'new_user', timestamp: '1h ago', text: 'Aditya from D.J. Sanghvi just joined the platform.', user_id: 'user-adi' },
    // FIX: Changed userId to user_id to match ActivityFeedItem type.
    { id: 'act-2', type: 'new_startup', timestamp: '4h ago', text: 'Shreya published her latest MVP: Attend.ly v2.', user_id: 'user-1' },
    { id: 'act-3', type: 'funding_update', timestamp: '1d ago', text: 'PocketSave is now open for seed funding on the Marketplace.' },
    { id: 'act-4', type: 'new_tool', timestamp: '2d ago', text: 'New tool launched: AI Fundraising Co-pilot is now live!' },
];

export const sprintChallengesDB: SprintChallenge[] = [
    { id: 'sprint-1', title: 'Build a No-Code Campus App', problemBrief: 'Many campus activities are disorganized and rely on WhatsApp groups.', targetUser: 'College Students', mvpBrief: 'Create a one-stop app for all campus events, clubs, and announcements.', durationHours: 72, endDate: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString() },
    { id: 'sprint-2', title: 'AI for Social Good', problemBrief: 'Identify a local community problem that can be addressed with AI.', targetUser: 'Local NGOs or community members', mvpBrief: 'Build a prototype that demonstrates how AI can solve the problem.', durationHours: 168, endDate: new Date(Date.now() + 168 * 60 * 60 * 1000).toISOString() },
];

export const promptLogsDB: PromptLog[] = [
    // FIX: Changed userId to user_id to match PromptLog type.
    { id: 'log-1', user_id: 'user-1', timestamp: '2024-05-20T10:00:00Z', tool: 'Project Builder', prompt: 'An AI-powered attendance tracker', response: '{...projectPlan}' },
    // FIX: Changed userId to user_id to match PromptLog type.
    { id: 'log-2', user_id: 'user-2', timestamp: '2024-05-20T11:30:00Z', tool: 'Pitch Generator', prompt: 'PocketSave, a micro-investment app', response: '{...pitchContent}' },
    // FIX: Changed userId to user_id to match PromptLog type.
    { id: 'log-3', user_id: 'user-1', timestamp: '2024-05-21T09:00:00Z', tool: 'Growth Dashboard', prompt: 'Startup: Attend.ly, Metrics: {...}', response: '{...growthData}' },
];

export const communitiesDB: Community[] = [
    { 
        id: 'comm-1', 
        name: 'IIT Bombay Builders', 
        description: 'A community for student founders, builders, and innovators from IIT Bombay. Share your projects, find co-founders, and get feedback on your ideas.', 
        category: 'Tech',
        cover_image_url: 'https://api.dicebear.com/8.x/initials/svg?seed=IITB',
        members: [
            // FIX: Changed userId to user_id to match CommunityMember type.
            { user_id: 'user-1', role: 'Group Admin' },
            // FIX: Changed userId to user_id to match CommunityMember type.
            { user_id: 'user-3', role: 'Moderator' },
            // FIX: Changed userId to user_id to match CommunityMember type.
            { user_id: 'admin-1', role: 'Member' },
        ],
        capacity: 100,
        visibility: 'Public',
        status: 'Active',
        campus: 'IIT Bombay',
        pinned: true,
        pinned_announcement: {
            text: 'The annual "Tech for India" hackathon is now open for registrations! Winning team gets direct entry to the E-Cell finals.',
            author_id: 'admin-1'
        },
        rules: ["Be respectful", "Share your work in progress", "No spam"],
        creation_date: '2024-01-15T10:00:00Z'
    },
    { 
        id: 'comm-2', 
        name: 'FinTech Founders Circle', 
        description: 'Building the future of finance in India.',
        category: 'Investment',
        cover_image_url: 'https://api.dicebear.com/8.x/icons/svg?seed=Fintech',
        members: [
            // FIX: Changed userId to user_id to match CommunityMember type.
            { user_id: 'user-2', role: 'Group Admin' },
        ],
        visibility: 'Private',
        status: 'Active',
        campus: 'Pan-India',
        rules: ["Focus on FinTech topics", "Share valuable insights", "No investment advice"],
        creation_date: '2024-02-01T12:00:00Z'
    },
    { 
        id: 'comm-3', 
        name: 'First-Time Founders', 
        description: 'Your first step into the startup world.',
        category: 'Startup',
        cover_image_url: 'https://api.dicebear.com/8.x/adventurer/svg?seed=FirstTime',
        members: [
            // FIX: Changed userId to user_id to match CommunityMember type.
            { user_id: 'user-1', role: 'Member' },
            // FIX: Changed userId to user_id to match CommunityMember type.
            { user_id: 'user-2', role: 'Member' },
            // FIX: Changed userId to user_id to match CommunityMember type.
            { user_id: 'user-adi', role: 'Member' },
            // FIX: Changed userId to user_id to match CommunityMember type.
            { user_id: 'user-konnekt', role: 'Moderator' },
        ],
        capacity: 500,
        visibility: 'Public',
        status: 'Active',
        campus: 'Pan-India',
        pinned_announcement: {
            text: 'Weekly AMA session every Friday at 6 PM with a guest founder. This week: The founder of a YC-backed SaaS startup!',
            author_id: 'admin-1'
        },
        rules: ["Be supportive", "Ask anything", "Celebrate small wins"],
        creation_date: '2023-12-20T18:00:00Z'
    }
];

export const learningResourcesDB: LearningResource[] = [
    { id: 'lr-1', title: 'How to Build a Startup - Y Combinator', url: 'https://www.youtube.com/watch?v=C29-A5_za3o', category: 'Fundraising', type: 'Video', description: 'A foundational series from YC on the basics of starting a company.', tags: ['startup', 'yc'], visibility: 'public' },
    { id: 'lr-2', title: 'Framer for Beginners', url: 'https://www.framer.com/learn/', category: 'No-Code', type: 'Tool', description: 'Learn how to build stunning websites without code using Framer.', tags: ['design', 'no-code'], visibility: 'public' },
    { id: 'lr-3', title: 'The Mom Test', url: 'https://www.youtube.com/watch?v=Hla1v6bPCgI', category: 'Growth', type: 'Video', description: 'A must-watch on how to talk to customers and validate your idea.', tags: ['user-research', 'validation'], visibility: 'public' },
    { id: 'lr-4', title: 'Gemini API Quickstart', url: 'https://ai.google.dev/docs/gemini_api_overview', category: 'AI', type: 'Article', description: 'Official documentation for integrating Google\'s Gemini API into your projects.', tags: ['ai', 'dev'], visibility: 'public' },
];

export const platformUpdatesDB: PlatformUpdate[] = [
    {
        id: 'update-1',
        tag: 'New Feature',
        icon: '🔥',
        title: 'New Masterclass with Shark Tank Entrepreneur',
        description: 'Join an exclusive live session with Aman Gupta, co-founder of boAt, on building a Gen-Z brand.',
        timestamp: '2 days ago',
        cta: {
            text: 'Apply Now',
            view: 'home',
        },
        // FIX: Changed isNew to is_new to match PlatformUpdate type.
        is_new: true,
    },
    {
        id: 'update-2',
        tag: 'Startup Opportunity',
        icon: '🚀',
        title: 'VC Connect: Early-Stage Funding Fair',
        description: 'Apply to pitch your startup to our network of 10+ Angel Investors and VCs. Spots are limited!',
        timestamp: '4 days ago',
        cta: {
            text: 'Learn More',
            view: 'opportunities',
        },
        // FIX: Changed isNew to is_new to match PlatformUpdate type.
        is_new: true,
    },
    {
        id: 'update-3',
        tag: 'Announcement',
        icon: '📣',
        title: 'Startup Arena Season 2 is Live!',
        description: 'New challenges, bigger prizes, and more opportunities to showcase your MVP. Check out the new briefs.',
        timestamp: '1 week ago',
        cta: {
            text: 'Explore Challenges',
            view: 'arena',
        },
    },
    {
        id: 'update-4',
        tag: 'Community Highlight',
        icon: '🌟',
        title: 'Shreya K. from IIT-B launches StudyBuddy AI',
        description: 'Check out the top-voted project from last week\'s EdTech sprint on the public portfolio launchboard.',
        timestamp: '1 week ago',
        cta: {
            text: 'View Portfolio',
            view: 'portfolios',
        },
    },
];
