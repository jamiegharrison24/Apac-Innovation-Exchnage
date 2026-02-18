import { PrismaClient, SkillType, EventFormat, EventStatus, MediaType, MediaCategory } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";
import bcrypt from 'bcryptjs';
import { REFERENCE_DATA } from '../../modules/reference-data/reference-data.constants';

const db = new PrismaClient();

// Utility functions
function getRandomDateInPastYears(yearsAgo: number = 5): Date {
  const now = new Date();
  const past = new Date(now.setFullYear(now.getFullYear() - yearsAgo));
  return new Date(past.getTime() + Math.random() * (Date.now() - past.getTime()));
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

const rand = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pick = <T,>(arr: T[]) => arr[rand(0, arr.length - 1)];

const pickMany = <T,>(arr: T[], n: number) =>
  [...arr].sort(() => 0.5 - Math.random()).slice(0, n);

const estimateReadMins = (html: string) => {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = text ? text.split(' ').length : 0;
  return Math.min(15, Math.max(4, Math.ceil(words / 200)));
};

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomSubset<T>(arr: T[], min = 1, max?: number) {
  const n = max ? getRandomInt(min, max) : min;
  const pool = [...arr];
  const out: T[] = [];
  while (out.length < n && pool.length) {
    const idx = getRandomInt(0, pool.length - 1);
    out.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return out;
}

function randomDateInPastMonths(months = 9) {
  const now = new Date();
  const past = new Date();
  past.setMonth(past.getMonth() - months);
  const ts = getRandomInt(past.getTime(), now.getTime());
  return new Date(ts);
}

// Hash password properly for seed data
async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

async function main() {
  console.log('🌱 Starting database seeding...');
  
  // 1) ------------------------ SKILLS ------------------------
  console.log('📚 Seeding Skills...');
  const skillNames = [
    "JavaScript",
    "TypeScript",
    "Python",
    "Node.js",
    "React",
    "PostgreSQL",
    "Docker",
    "Kubernetes",
    "GraphQL",
    "AWS",
  ];
  
  // Use upsert for idempotency
  const skills = [];
  for (const name of skillNames) {
    const skill = await db.skill.upsert({
      where: { name },
      update: {},
      create: { id: uuidv4(), name },
    });
    skills.push(skill);
  }
  console.log(`✅ Created ${skills.length} skills`);

  // 2) ------------------------ USERS & RELATED DATA ------------------------
  console.log('👥 Seeding Users with proper authentication and relations...');
  const userData = [
    { email: "alice@example.com", firstName: "Alice", lastName: "Anderson" },
    { email: "bob@example.com", firstName: "Bob", lastName: "Brown" },
    { email: "carol@example.com", firstName: "Carol", lastName: "Clark" },
    { email: "dave@example.com", firstName: "Dave", lastName: "Davis" },
    { email: "eve@example.com", firstName: "Eve", lastName: "Evans" },
    { email: "frank@example.com", firstName: "Frank", lastName: "Foster" },
    { email: "grace@example.com", firstName: "Grace", lastName: "Green" },
    { email: "heidi@example.com", firstName: "Heidi", lastName: "Hill" },
    { email: "ivan@example.com", firstName: "Ivan", lastName: "Ingram" },
    { email: "judy@example.com", firstName: "Judy", lastName: "Jones" },
    { email: "kevin@example.com", firstName: "Kevin", lastName: "King" },
    { email: "lisa@example.com", firstName: "Lisa", lastName: "Lee" },
    { email: "mike@example.com", firstName: "Mike", lastName: "Miller" },
    { email: "nancy@example.com", firstName: "Nancy", lastName: "Nelson" },
    { email: "oscar@example.com", firstName: "Oscar", lastName: "Owen" },
    { email: "paula@example.com", firstName: "Paula", lastName: "Parker" },
    { email: "quinn@example.com", firstName: "Quinn", lastName: "Quinn" },
    { email: "rachel@example.com", firstName: "Rachel", lastName: "Roberts" },
    { email: "sam@example.com", firstName: "Sam", lastName: "Smith" },
    { email: "tina@example.com", firstName: "Tina", lastName: "Taylor" },
  ];
  
  const hashedPassword = await hashPassword("TestPassword123!"); // Strong password
  const users = [];
  
  for (const { email, firstName, lastName } of userData) {
    const usernameSlug = `${firstName.toLowerCase()}-${lastName.toLowerCase()}`;
    
    // Use transaction to ensure data consistency
    const user = await db.$transaction(async (tx) => {
      // Create user with proper hashed password
      const newUser = await tx.user.upsert({
        where: { email },
        update: {},
        create: {
          id: uuidv4(),
          email,
          password: hashedPassword,
          emailVerified: true, // All users verified for discovery
          firstName,
          lastName,
          displayName: Math.random() < 0.5 ? `${firstName} ${lastName}` : null,
          profileImageUrl: `https://ui-avatars.com/api/?name=${firstName}+${lastName}&background=random`,
          bio: `${firstName} is a technology professional passionate about innovation and collaboration across the APAC region.`,
          mobile: Math.random() < 0.6 ? `+61 4${Math.floor(Math.random() * 10000000).toString().padStart(8, '0')}` : null,
          languagesSpoken: ['English'],
          profileCompletionPercentage: Math.floor(Math.random() * 30) + 70, // 70-100%
          onboardingCompleted: true, // All users onboarded for discovery
          industryFocus: pickMany(['Technology', 'Healthcare', 'Finance', 'Education', 'Manufacturing'], rand(1, 3)),
          geographicPreferences: pickMany(['Australia', 'China', 'Singapore', 'Japan', 'South Korea'], rand(1, 2)),
        },
      });
      
      // Create social links
      await tx.socialLinks.upsert({
        where: { userId: newUser.id },
        update: {},
        create: {
          userId: newUser.id,
          linkedinUrl: `https://www.linkedin.com/in/${usernameSlug}/`,
          githubUrl: Math.random() < 0.4 ? `https://github.com/${usernameSlug}` : null,
          twitterUrl: Math.random() < 0.3 ? `https://twitter.com/${usernameSlug}` : null,
          websiteUrl: Math.random() < 0.2 ? `https://${usernameSlug}.dev` : null,
        },
      });
      
      // Create privacy settings
      await tx.privacySettings.upsert({
        where: { userId: newUser.id },
        update: {},
        create: {
          userId: newUser.id,
          profileVisibility: 'members',
          showInSearch: true, 
          appearInSuggestions: true, 
          messagingOptions: pick(['everyone', 'connections', 'off']),
          newsletter: Math.random() < 0.6,
          recommendedMatches: Math.random() < 0.8,
          industryAlert: Math.random() < 0.9,
          marketingEmails: Math.random() < 0.3,
          profileAnalytics: Math.random() < 0.5,
        },
      });
      
      // Create availability
      await tx.availability.upsert({
        where: { userId: newUser.id },
        update: {},
        create: {
          userId: newUser.id,
          status: pick(['Available', 'Busy', 'Away']),
          availableForTypes: pickMany(['Collaboration', 'Mentoring', 'Consulting', 'Speaking'], rand(1, 3)),
          timeCommitment: pick(['Part-time', 'Full-time', 'Project-based', 'Flexible']),
          preferredMeetingTimes: pickMany(REFERENCE_DATA.meetingTimes, rand(1, 3)),
          location: pick(['Remote', 'InPerson', 'Both']),
          responseTime: pick(['Within 24 hours', 'Within 48 hours', 'Within a week']),
          nextAvailable: Math.random() < 0.7 ? new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000) : null,
        },
      });
      
      return newUser;
    });
    
    users.push(user);
  }
  
  console.log(`✅ Created ${users.length} users with complete profiles`);

  // 3) ------------------------ USER SKILLS ------------------------
  console.log('🎯 Assigning skills to users...');
  for (const user of users) {
    const selectedSkills = getRandomSubset(skills, 2, 5);
    
    for (const skill of selectedSkills) {
      await db.userSkill.upsert({
        where: {
          userId_skillId: {
            userId: user.id,
            skillId: skill.id,
          },
        },
        update: {},
        create: {
          id: uuidv4(),
          userId: user.id,
          skillId: skill.id,
          type: Math.random() < 0.6 ? SkillType.known : SkillType.needed,
        },
      });
    }
  }
  console.log('✅ User skills assigned');

  // 4) ------------------------ INNOVATION AREAS & COLLABORATION INTERESTS ------------------------
  console.log('💡 Seeding Innovation Areas and Collaboration Interests...');
  
  const innovationAreaNames = [
    'Artificial Intelligence',
    'Quantum Computing',
    'Blockchain Technology',
    'Internet of Things',
    'Renewable Energy',
    'Biotechnology',
    'Cybersecurity',
    'Edge Computing',
    'Autonomous Systems',
    'Digital Health'
  ];
  
  const collaborationInterestNames = [
    'Research Collaboration',
    'Technology Transfer',
    'Joint Ventures',
    'Mentoring',
    'Knowledge Exchange',
    'Investment Opportunities',
    'Policy Development',
    'Standards Development',
    'Training Programs',
    'Market Entry Support'
  ];
  
  // Create innovation areas
  const innovationAreas = [];
  for (const name of innovationAreaNames) {
    const area = await db.innovationArea.upsert({
      where: { name },
      update: {},
      create: {
        id: uuidv4(),
        name,
        description: `Innovation area focused on ${name.toLowerCase()} development and applications.`,
      },
    });
    innovationAreas.push(area);
  }
  
  // Create collaboration interests
  const collaborationInterests = [];
  for (const name of collaborationInterestNames) {
    const interest = await db.collaborationInterest.upsert({
      where: { name },
      update: {},
      create: {
        id: uuidv4(),
        name,
        description: `Collaboration opportunity in ${name.toLowerCase()}.`,
      },
    });
    collaborationInterests.push(interest);
  }
  
  // Assign to users
  for (const user of users) {
    const selectedAreas = getRandomSubset(innovationAreas, 1, 3);
    for (const area of selectedAreas) {
      await db.userInnovationArea.upsert({
        where: {
          userId_innovationAreaId: {
            userId: user.id,
            innovationAreaId: area.id,
          },
        },
        update: {},
        create: {
          userId: user.id,
          innovationAreaId: area.id,
        },
      });
    }
    
    const selectedInterests = getRandomSubset(collaborationInterests, 1, 4);
    for (const interest of selectedInterests) {
      await db.userCollaborationInterest.upsert({
        where: {
          userId_collaborationInterestId: {
            userId: user.id,
            collaborationInterestId: interest.id,
          },
        },
        update: {},
        create: {
          userId: user.id,
          collaborationInterestId: interest.id,
          goalDescriptor: `Looking to ${pick(['expand', 'develop', 'improve', 'establish', 'enhance'])} ${interest.name.toLowerCase()} capabilities.`,
        },
      });
    }
  }
  
  console.log('✅ Innovation areas and collaboration interests created');
  
  // 5) ------------------------ EDUCATION & EMPLOYMENT ------------------------
  console.log('🎓 Adding education and employment history...');
  
  const degrees = [
    'Bachelor of Computer Science',
    'Master of Engineering',
    'PhD in Artificial Intelligence',
    'Bachelor of Information Technology',
    'Master of Business Administration',
    'Bachelor of Mathematics',
    'Master of Data Science',
    'Bachelor of Software Engineering'
  ];
  
  const institutions = [
    'University of Melbourne',
    'University of Sydney',
    'Australian National University',
    'Tsinghua University',
    'Peking University',
    'National University of Singapore',
    'University of Queensland',
    'Monash University'
  ];
  
  const jobTitles = [
    "Software Engineer",
    "Frontend Developer",
    "Backend Developer",
    "Data Analyst",
    "DevOps Engineer",
    "Cloud Architect",
    "Machine Learning Engineer",
    "Technical Support",
    "QA Engineer",
    "Product Manager",
  ];
  
  const companies = [
    "TechNova Inc.",
    "Cloudify Labs",
    "InnoWare Solutions",
    "DataBridge",
    "NexGen Systems",
    "SkyNet Corp",
    "AlgoWorks",
    "PixelPushers",
    "QuantumSoft",
    "ByteShift",
  ];
  
  const locations = [
    'Melbourne, VIC',
    'Sydney, NSW',
    'Brisbane, QLD',
    'Shanghai, China',
    'Singapore',
    'Hong Kong',
    'Tokyo, Japan',
    'Seoul, South Korea'
  ];
  
  const industries = [
    'Technology',
    'Healthcare',
    'Finance',
    'Education',
    'Manufacturing',
    'Retail',
    'Energy',
    'Transportation'
  ];
  
  for (const user of users) {
    // Add 1-2 education records
    const educationCount = rand(1, 2);
    for (let i = 0; i < educationCount; i++) {
      const startDate = getRandomDateInPastYears(10);
      const endDate = new Date(startDate.getTime() + (2 + Math.random() * 4) * 365 * 24 * 60 * 60 * 1000);

      // 20% chance of currently studying (first education entry only)
      const isCurrent = i === 0 && Math.random() < 0.2;

      await db.education.create({
        data: {
          id: uuidv4(),
          userId: user.id,
          degree: pick(degrees),
          institution: pick(institutions),
          startDate,
          endDate: isCurrent ? null : (Math.random() < 0.9 ? endDate : null), // No end date if currently studying
          isCurrent,
          description: 'Focused on software development, algorithms, and system design with practical industry applications.',
        },
      });
    }
    
    // Add 1-3 employment records
    const employmentCount = rand(1, 3);
    let currentStart = getRandomDateInPastYears(8);
    
    for (let i = 0; i < employmentCount; i++) {
      const jobTitle = pick(jobTitles);
      const company = pick(companies);
      const startDate = new Date(currentStart);
      const isCurrent = i === 0 && Math.random() > 0.3;
      const endDate = isCurrent ? null : new Date(startDate.getTime() + Math.random() * 3 * 365 * 24 * 60 * 60 * 1000);
      
      await db.employment.create({
        data: {
          id: uuidv4(),
          userId: user.id,
          company,
          jobTitle,
          location: pick(locations),
          primaryIndustrySector: pick(industries),
          startDate,
          endDate,
          isCurrent,
          description: `Worked as ${jobTitle} at ${company}, focusing on software development, system design, and cross-functional collaboration.`,
        },
      });
      
      // Move to previous job timeframe
      currentStart = new Date(startDate.getTime() - Math.random() * 2 * 365 * 24 * 60 * 60 * 1000);
    }
    
    // Add certifications for some users
    if (Math.random() < 0.6) {
      const certNames = ['AWS Solutions Architect', 'Google Cloud Professional', 'Microsoft Azure Fundamentals', 'Kubernetes Administrator', 'Docker Certified Associate'];
      const issuers = ['Amazon Web Services', 'Google Cloud', 'Microsoft', 'Linux Foundation', 'Docker Inc.'];
      
      const certCount = rand(1, 2);
      for (let i = 0; i < certCount; i++) {
        const issueDate = getRandomDateInPastYears(3);
        
        await db.certification.create({
          data: {
            id: uuidv4(),
            userId: user.id,
            name: pick(certNames),
            issuer: pick(issuers),
            issueDate,
            expiryDate: Math.random() < 0.7 ? new Date(issueDate.getTime() + 3 * 365 * 24 * 60 * 60 * 1000) : null,
            credentialId: Math.random().toString(36).substring(7).toUpperCase(),
          },
        });
      }
    }
  }
  
  console.log('✅ Education and employment history added');
  
  // 6) ------------------------ Profiles ------------------------
  console.log('👤 Creating content author profiles...');
  const profileData = [
    // ---- News (5) ----
    {
      name: 'Alice Anderson',
      title: 'Tech Reporter',
      organization: 'APAC Innovation Exchange',
      bio: 'Covers AI, cloud, and cross-border tech stories across APAC.',
    },
    {
      name: 'Michael Tan',
      title: 'Senior Correspondent',
      organization: 'Pacific Technology Newsroom',
      bio: 'Focus on Australia–China research collaborations and policy impacts.',
    },
    {
      name: 'Sarah Chen',
      title: 'Investigative Journalist',
      organization: 'Southern Cross Chronicle',
      bio: 'Investigations into standards, safety, and emerging AI ecosystems.',
    },
    {
      name: 'James Li',
      title: 'Editorial Writer',
      organization: 'Australasian Daily',
      bio: 'Opinion and analysis on APAC digital transformation and trade.',
    },
    {
      name: 'Priya Patel',
      title: 'News Analyst',
      organization: 'Trans-Pacific Bulletin',
      bio: 'Tracks funding, talent flows, and commercialization outcomes.',
    },

    // ---- Event (5) ----
    {
      name: 'Lucas Nguyen',
      title: 'Keynote Speaker',
      organization: 'Melbourne Tech Summit',
      bio: 'Talks on practical AI safety and evaluation benchmarks.',
    },
    {
      name: 'Emily Wong',
      title: 'Panel Moderator',
      organization: 'Sydney AI Forum',
      bio: 'Moderates discussions on regulation, standards, and ethics.',
    },
    {
      name: 'David Zhang',
      title: 'Workshop Facilitator',
      organization: 'Shenzhen Innovation Week',
      bio: 'Hands-on sessions for edge AI and robotics interoperability.',
    },
    {
      name: 'Grace Thompson',
      title: 'Conference Chair',
      organization: 'APAC Cloud Expo',
      bio: 'Oversees multi-track programs across cloud, security, and data.',
    },
    {
      name: 'Henry Zhao',
      title: 'Event Strategist',
      organization: 'Harbour City Events',
      bio: 'Designs technical programs and cross-border matchmaking.',
    },

    // ---- Report (5) ----
    {
      name: 'Olivia Park',
      title: 'Lead Researcher',
      organization: 'East-West Policy Lab',
      bio: 'Comparative studies on digital trade and AI competitiveness.',
    },
    {
      name: 'Aaron Kumar',
      title: 'Data Analyst',
      organization: 'APAC Market Institute',
      bio: 'Builds datasets on funding, exports, and tech workforce.',
    },
    {
      name: 'Rebecca Lin',
      title: 'Policy Analyst',
      organization: 'Regional Innovation Council',
      bio: 'Standards alignment and cross-border compliance analysis.',
    },
    {
      name: 'Daniel Wright',
      title: 'Research Fellow',
      organization: 'Monash–Tsinghua Centre',
      bio: 'Joint papers on 6G, PQC, and edge networks.',
    },
    {
      name: 'Jing Xu',
      title: 'Report Editor',
      organization: 'Pacific Analytics Group',
      bio: 'Edits bilingual research summaries and executive briefs.',
    },

    // ---- Media (5) ----
    {
      name: 'Sophia Liu',
      title: 'Podcast Host',
      organization: 'Port to Port Podcast',
      bio: 'Interviews founders and researchers across AU–CN corridors.',
    },
    {
      name: 'Ethan Brown',
      title: 'Video Producer',
      organization: 'Southern Tech Studio',
      bio: 'Produces event highlight reels and lab walkthroughs.',
    },
    {
      name: 'Chloe Martin',
      title: 'Content Strategist',
      organization: 'Red Sand Media',
      bio: 'Explainers on quantum, AI, and clean tech.',
    },
    {
      name: 'Wei Chen',
      title: 'Photojournalist',
      organization: 'Horizon Visuals',
      bio: 'Covers labs, ports, and manufacturing sites across APAC.',
    },
    {
      name: 'Natalie Rogers',
      title: 'Media Relations Manager',
      organization: 'Bluegum Communications',
      bio: 'Coordinates press for academic–industry partnerships.',
    },
  ];

  const profiles = [];
  for (const p of profileData) {
    // Check if profile exists by name
    let profile = await db.profile.findFirst({
      where: { name: p.name },
    });
    
    if (!profile) {
      // Create new profile if it doesn't exist
      profile = await db.profile.create({
        data: { id: uuidv4(), ...p },
      });
    }
    profiles.push(profile);
  }
  console.log(`✅ Created ${profiles.length} content author profiles`);

  // 7) ------------------------ NEWS ARTICLES ------------------------
  console.log('📰 Creating news articles...');
  
  // A few reusable content blocks to build long HTML bodies
  const FILLER_PARAGRAPHS: string[] = [
    `<p>In a <strong>historic announcement</strong> earlier this week, Australia and China formalized a groundbreaking joint research initiative focused on artificial intelligence and quantum technologies, marking a significant milestone in cross-border cooperation.</p>`,
    `<p>The program will establish twin hubs in Beijing and Melbourne, enabling teams to collaborate through shared datasets, compute, and aligned evaluation protocols for transparent measurement of progress across APAC.</p>`,
    `<p>Early pilots will emphasize reliability, safety benchmarks, and robust deployment patterns, aiming to reduce time-to-impact while maintaining rigorous oversight and traceability.</p>`,
    `<p>Industry and academic partners will provide testbeds for shipping, energy, healthcare, and public infrastructure—prioritizing real-world constraints like latency, privacy, and regulatory compliance.</p>`,
    `<p>Stakeholders highlighted the importance of bilingual documentation and common taxonomies to ensure reproducibility, with open artifacts proposed for community validation wherever feasible.</p>`,
    `<p>Working groups plan to align on model cards, risk assessment, and post-deployment monitoring, creating a living body of guidance that can evolve with the technology landscape.</p>`,
    `<p>Both sides emphasized talent exchange, enabling students and practitioners to rotate between labs to accelerate skill transfer and build resilient teams capable of operating in diverse environments.</p>`,
    `<p>Independent reviewers will be invited to audit artifacts and share findings, ensuring that governance mechanisms remain adaptable and anchored in empirical evidence.</p>`,
    `<p>Participants also noted the value of harmonized metrics for energy efficiency, cost of inference, and lifecycle carbon impact—key to balancing innovation with sustainability goals.</p>`,
  ];
  
  const SECTION_BLOCKS: string[] = [
    `<h2>Bridging Innovation Across Borders</h2><p>The initiative establishes a dedicated research corridor to co-develop standards, benchmarks, and best practices.</p>`,
    `<h2>Key Research Areas</h2><ul><li>Quantum-ready cryptography and secure data exchange</li><li>AI safety evaluations and red-team coordination</li><li>Edge intelligence for ports, energy, and health</li><li>Bilingual NLP for contracts and education</li></ul>`,
    `<blockquote><p>“By combining strengths in quantum research and artificial intelligence, we are creating a platform for measurable progress,” said program leads.</p></blockquote>`,
    `<h2>Investment and Timeline</h2><p>Initial funds target shared infrastructure and long-horizon evaluations. Early results are expected within 12–18 months.</p>`,
    `<h2>Implications for APAC</h2><p>Analysts expect faster commercialization cycles and deeper university-industry ties, with an emphasis on safety and compliance.</p>`,
  ];
  
  const HERO_IMAGES: string[] = [
    "https://images.unsplash.com/photo-1716436329475-4c55d05383bb?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1694903089438-bf28d4697d9a?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1507146153580-69a1fe6d8aa1?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1576400883215-7083980b6193n?q=80&w=2000&auto=format&fit=crop",
  ];
  
  const ALL_TAGS = [
    "AI", "NLP", "Quantum", "Cybersecurity", "Cloud", "Edge Computing",
    "Computer Vision", "MedTech", "Robotics", "6G", "FinTech", "Clean Tech",
  ];
  
  const CATEGORIES = [
    "Technology", "Policy", "Research", "Industry", "Education",
  ];
  
  const TITLES: string[] = [
    "Australia–China Launch Joint AI Safety Benchmarking Lab",
    "Quantum Sensors Pilot Between Melbourne and Shenzhen Hospitals",
    "Bilateral Cyber Range Opens for Critical Infrastructure Drills",
    "Austrade & Shenzhen Tech Park Ink Robotics MoU",
    "Monash–Tsinghua 6G Waveform Experiment Over Bass Strait",
    "Clean Tech Exchange: Grid-Scale Batteries Trial in Victoria & Guangdong",
    "Sydney–Shanghai FinTech Sandbox for Cross-Border Payments",
    "EdTech Collaboration: Bilingual AI Tutors for STEM",
    "Semiconductor Packaging Workshop: Adelaide & Suzhou Labs",
    "Joint Cloud Compliance Patterns for APAC Startups",
    "Medical Imaging Dataset Sharing Framework (De-identified)",
    "AI for Climate Models: Typhoon–Bushfire Simulator",
    "Quantum-Ready Cryptography Pilot for Trade Documents",
    "Edge AI Cameras for Ports: Safety & Throughput",
    "University Startup Exchange: 12 Teams Swap for 90 Days",
    "NLP for Cross-Cultural Contracts: Legal Tech Pilot",
    "Satellite–5G Backhaul Testbed Over the Coral Sea",
    "Green Data Centre PUE Challenge (Melb–Hangzhou)",
    "AI Safety Red Team Exchange Program",
    "Smart Agriculture Sensors: Riverina–Yunnan Trial",
  ];
  
  // Build a long HTML content body by mixing blocks
  function buildLongContent(): string {
    const pCount = getRandomInt(6, 14); // number of paragraphs/sections to mix
    const parts: string[] = [];
    // Start with a lead paragraph
    parts.push(FILLER_PARAGRAPHS[getRandomInt(0, FILLER_PARAGRAPHS.length - 1)]);
    // Mix paragraphs and sections
    for (let i = 0; i < pCount; i++) {
      if (Math.random() < 0.35) {
        parts.push(SECTION_BLOCKS[getRandomInt(0, SECTION_BLOCKS.length - 1)]);
      } else {
        parts.push(FILLER_PARAGRAPHS[getRandomInt(0, FILLER_PARAGRAPHS.length - 1)]);
      }
    }
    return parts.join("\n");
  }
  
  function estimateReadMinutes(html: string) {
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const words = text ? text.split(" ").length : 0;
    return Math.min(15, Math.max(4, Math.ceil(words / 200)));
  }
  
  // Pick authors from existing profiles
  const authors = await db.profile.findMany({
    select: { id: true, name: true, title: true },
  });
  if (!authors.length) {
    throw new Error("No profiles found. Seed profiles before news articles.");
  }

  // Build article rows
  type ArticleRow = {
    date: Date;
    title: string;
    summary: string;
    readTime?: string | null;
    tags: string[];
    heroImageUrl?: string | null;
    heroImageAlt?: string | null;
    content: string;
    category?: string | null;
    sourceUrl?: string | null;
    updatedAtRaw?: Date | null;
    authorId: string;
  };

  const rows: ArticleRow[] = TITLES.map((title, i) => {
    const date = randomDateInPastMonths(9);
    const content = buildLongContent();
    const minutes = estimateReadMinutes(content);
    const readTime = `${minutes} min read`;

    const tags = getRandomSubset(ALL_TAGS, 2, 4);
    const heroImageUrl = HERO_IMAGES[i % HERO_IMAGES.length];
    const heroImageAlt = `${title} — illustrative image`;
    const category = CATEGORIES[i % CATEGORIES.length];
    const sourceUrl = `https://news.example.com/${slugify(title)}`;
    const updatedAtRaw =
      Math.random() < 0.3 ? new Date(date.getTime() + 1000 * 60 * 60 * 24 * getRandomInt(1, 45)) : null;

    const summary = ` ${title} — ${
      [
        "a new phase of collaboration across labs and industry.",
        "a shared push for measurable, safe innovation.",
        "coordinated pilots with real-world constraints.",
        "governance, transparency, and bilingual assets.",
        "long-horizon studies with near-term pilots.",
      ][i % 5]
    }`;

    const author = authors[getRandomInt(0, authors.length - 1)];

    return {
      date,
      title,
      summary,
      readTime,
      tags,
      heroImageUrl,
      heroImageAlt,
      content,
      category,
      sourceUrl,
      updatedAtRaw,
      authorId: author.id,
    };
  });

  // Ensure Skill rows exist for all tags used
  const allTagNames = Array.from(new Set(rows.flatMap(r => r.tags)));
  for (const tagName of allTagNames) {
    await db.skill.upsert({
      where: { name: tagName },
      update: {},
      create: { id: uuidv4(), name: tagName },
    });
  }

  const skillRows = await db.skill.findMany({
    where: { name: { in: allTagNames } },
    select: { id: true, name: true },
  });
  const skillIdByName = new Map(skillRows.map(s => [s.name, s.id]));

  // Insert articles using findFirst/create for idempotency
  const createdArticles = [];
  for (const row of rows) {
    // Check if article exists by title
    let article = await db.newsArticle.findFirst({
      where: { title: row.title },
    });
    
    if (!article) {
      // Create new article if it doesn't exist
      article = await db.newsArticle.create({
        data: row,
      });
    }
    createdArticles.push(article);
  }

  // Link article ↔ skill via join table
  for (const article of createdArticles) {
    const tags = article.tags ?? [];
    for (const tag of tags) {
      const skillId = skillIdByName.get(tag);
      if (skillId) {
        await db.newsArticleSkill.upsert({
          where: {
            newsArticleId_skillId: {
              newsArticleId: article.id,
              skillId,
            },
          },
          update: {},
          create: {
            newsArticleId: article.id,
            skillId,
          },
        });
      }
    }
  }

  console.log(`✅ Seeded ${createdArticles.length} news articles with skills`);

  // 8) ------------------------ REPORTS ------------------------
  console.log('📊 Creating reports...');
  const REPORT_TITLES = [
    'APAC Research Collaboration Index',
    'Quantum Sensors Pilot Outcomes',
    'Secure Data Exchange: Cloud Blueprints',
    'Semiconductor Packaging: Cross-Lab Methods',
    'AI Safety Benchmarks: Regional Survey',
    '6G Waveform Experiments Across APAC',
    'Grid-scale Batteries: Trial Synthesis',
    'Cross-border Payments: FinTech Patterns',
    'Bilingual AI Tutors: STEM Outcomes',
    'Satellite–5G Backhaul Testbed Notes',
    'Green DC PUE Challenge: Findings',
    'Ports: Edge AI Safety & Throughput',
    'Medical Imaging Data: Sharing Framework',
    'Typhoon–Bushfire Simulator Methods',
    'PQC for Trade Docs: Pilot Report',
    'Smart Agriculture: Sensor Trials',
    'University Startup Exchange Review',
    'Cloud Compliance Playbooks',
    'MedTech Interop Observations',
    'APAC Talent Exchange Metrics',
  ];

  const SECTION_NAMES = [
    'Executive Summary',
    'Methodology',
    'Results & Discussion',
    'Implementation Guidance',
    'Limitations & Future Work',
  ];

  const COVER_IMAGES = [
    'https://images.unsplash.com/photo-1691643158804-d3f02eb456a3',
    'https://images.unsplash.com/photo-1581093577421-f561a654a353',
    'https://images.unsplash.com/photo-1696258686454-60082b2c33e2',
    'https://images.unsplash.com/photo-1665690399857-9de8bbbeb108',
  ];

  const TAGS = ['AI', 'Quantum', 'Cloud', 'Clean Tech', 'FinTech', 'MedTech', 'Cybersecurity'];  

  const REPORT_FILLER_PARAGRAPHS: string[] = [
    `<p>This section summarizes the project context, scope, and objectives, outlining the questions we set out to answer and the constraints that shaped our approach.</p>`,
    `<p>We adopted a mixed-methods design combining quantitative benchmarks with qualitative interviews to capture both performance signals and practitioner insight.</p>`,
    `<p>Datasets were curated using clear inclusion criteria, documented lineage, and reproducible preprocessing steps to ensure consistency across experiments.</p>`,
    `<p>All models were evaluated with the same prompts, seeds, and hardware profiles; deviations are explicitly called out in footnotes where applicable.</p>`,
    `<p>Results indicate improvements on core accuracy metrics while maintaining latency budgets suitable for production-grade deployments.</p>`,
    `<p>Cost analysis reflects both training and inference, normalizing for utilization and regional pricing to enable apples-to-apples comparisons.</p>`,
    `<p>We tracked energy consumption (kWh) and calculated PUE-adjusted emissions to account for differences in data center efficiency.</p>`,
    `<p>Security reviews covered data access paths, key management, and red-team scenarios focused on prompt injection, exfiltration, and abuse handling.</p>`,
    `<p>Reliability testing included chaos experiments such as node failures and network jitter to validate graceful degradation and auto-recovery.</p>`,
    `<p>Human evaluation was double-blind with calibrated rubrics; inter-rater agreement exceeded our target threshold for all critical tasks.</p>`,
    `<p>We observed meaningful gains in sample efficiency when domain-specific signals were incorporated into the training curriculum.</p>`,
    `<p>Throughput profiling shows stable tail latencies (p95/p99) after applying batching and caching strategies tuned to real request distributions.</p>`,
    `<p>Governance artifacts—model cards, data sheets, and change logs—were updated at each milestone to preserve traceability.</p>`,
    `<p>Limitations include potential sample bias, small-n edge cases, and the absence of multilingual error analysis for low-resource dialects.</p>`,
    `<p>We propose staged rollouts with feature flags and guardrails, enabling rapid rollback and targeted exposure by segment or geography.</p>`,
    `<p>Operational dashboards surfaced live SLOs, anomaly alerts, and budget burn rates, reducing detection and response times for regressions.</p>`,
    `<p>Stakeholder interviews highlighted integration friction around identity, observability, and cross-team ownership boundaries.</p>`,
    `<p>Benchmark deltas persisted after ablation studies, suggesting the effect is robust to regularization and optimizer choice.</p>`,
    `<p>Where results diverged from prior literature, we include replication notes and pointers to code paths that most influenced outcomes.</p>`,
    `<p>Future work will expand stress testing, broaden demographic coverage, and evaluate long-horizon impacts under real traffic patterns.</p>`,
    `<p>Compliance mapping shows alignment with current regulatory guidance; outstanding items are tracked with owners and target dates.</p>`,
    `<p>We validated exportability of artifacts and provided reference configurations to accelerate adoption in comparable environments.</p>`,
    `<p>Sensitivity analysis indicates the system remains stable within expected parameter ranges; outside those ranges, guardrails are recommended.</p>`,
    `<p>Finally, we summarize actionable next steps, ownership, and success criteria to transition from pilot to scaled deployment.</p>`
  ];
  
  // categories (idempotent)
  const categoryNames = ['Technology', 'Policy', 'Research', 'Industry', 'Education'];
  await db.reportCategory.createMany({
    data: categoryNames.map((name) => ({ name })),
    skipDuplicates: true,
  });
  const categories = await db.reportCategory.findMany();

  // authors (use existing profiles)
  const reportProfiles = await db.profile.findMany({
    select: { id: true, name: true },
  });
  if (!reportProfiles.length) {
    throw new Error('Seed profiles first (needed to attach report authors).');
  }

  // create 20 reports
  for (let i = 0; i < 20; i++) {
    const title = REPORT_TITLES[i % REPORT_TITLES.length];
    const slug = slugify(title);
    const date = new Date(Date.now() - rand(5, 320) * 24 * 60 * 60 * 1000);
    const summary =
      `${title} — a consolidated analysis with emphasis on safety, reproducibility, and deployment guidance.`;
    const coverImage = COVER_IMAGES[i % COVER_IMAGES.length];
    const categoryId = pick(categories).id;
    const authorList = pickMany(reportProfiles, rand(1, 3));

    const sectionCount = rand(3, 5);
    const sections = Array.from({ length: sectionCount }).map((_, idx) => {
      const name = SECTION_NAMES[idx % SECTION_NAMES.length];
      const content =
        `<p>${name} content for <strong>${title}</strong>.` +
        ` Focus on real-world constraints (latency, privacy, compliance) and measurable outcomes.</p>\n` +
        `<p>${REPORT_FILLER_PARAGRAPHS[rand(0, REPORT_FILLER_PARAGRAPHS.length - 1)]}</p>\n` +
        `<p>${REPORT_FILLER_PARAGRAPHS[rand(0, REPORT_FILLER_PARAGRAPHS.length - 2)]}</p>\n` +
        `<p>${REPORT_FILLER_PARAGRAPHS[rand(0, REPORT_FILLER_PARAGRAPHS.length - 3)]}</p>\n` +
        `<p>${REPORT_FILLER_PARAGRAPHS[rand(0, REPORT_FILLER_PARAGRAPHS.length - 4)]}</p>`;
      return { title: name, content, order: idx };
    });
    const readingTime = `${estimateReadMins(sections.map(s => s.content).join('\n'))} min read`;

    // upsert report to be idempotent across runs
    const existing = await db.report.findUnique({ where: { slug } });
    if (!existing) {
      await db.report.create({
        data: {
          title,
          slug,
          date,
          formattedDate: undefined,
          summary,
          pageCount: rand(25, 120),
          coverImage,
          downloadUrl: `https://file-examples.com/storage/fef6248bef689f7bb9c274f/2017/10/file-sample_150kB.pdf`,

          categoryId,
          tags: pickMany(TAGS, rand(2, 4)),
          keyFindings: [
            `Finding 1: ${title} shows measurable progress.`,
            `Finding 2: ${title} identifies gaps and next steps.`,
          ],
          downloads: rand(100, 10000),
          views: rand(1000, 50000),
          readingTime,
          lastUpdated: new Date(),

          authors: {
            create: authorList.map((p, order) => ({ profileId: p.id, order })),
          },

          sections: {
            create: sections.map((s) => ({
              title: s.title,
              content: s.content, // using your existing column name
              order: s.order,
              visuals: { create: [] }, // add visuals later if you want
            })),
          },
        },
      });
    }
  }

  console.log('✅ Seeded Reports (20)');

  // 9) ------------------------ EVENTS ------------------------
  console.log('🎉 Creating events...');
const EVENT_TITLES = [
  'APAC Cloud & AI Summit 2025',
  'Quantum Methods for Secure Data',
  'Clean Tech Investment Forum',
  'AI Safety Evaluation Workshop',
  'Cross-border FinTech Sandbox',
  'Edge AI for Smart Ports',
  'MedTech Interoperability Day',
  '6G Waveforms & Networking',
  'Cyber Range: Critical Infra',
  'University–Industry Exchange',
  'Green DC PUE Challenge Live',
  'Satellite–5G Backhaul Demo',
  'Robotics Interop Lab Tour',
  'Bilingual NLP in Education',
  'Smart Agriculture Showcase',
  'Digital Trade & PQC Briefing'
];

const EVENT_IMAGES = [
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
  'https://images.unsplash.com/photo-1526662092594-e98c1e356d6a',
  'https://images.unsplash.com/photo-1518779578993-ec3579fee39f',
  'https://images.unsplash.com/photo-1485827404703-89b55fcc595e',
  'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2',
  'https://images.unsplash.com/photo-1492724441997-5dc865305da7'
];

const EVENT_TAGS = [
  'AI', 'Quantum', 'Cloud', 'Cybersecurity',
  'Clean Tech', 'FinTech', 'MedTech', 'Edge'
];

const TIMEZONES = [
  'Australia/Melbourne',
  'Australia/Sydney',
  'Australia/Brisbane',
  'Asia/Shanghai',
  'Asia/Hong_Kong'
];

const EVENT_CATEGORY_NAMES = [
  'Conference',
  'Workshop',
  'Webinar',
  'Meetup',
  'Summit'
];

function randomDateFromNow(daysMin: number, daysMax: number): Date {
  const now = Date.now();
  const deltaDays = rand(daysMin, daysMax);
  return new Date(now + deltaDays * 24 * 60 * 60 * 1000);
}

function durationHours(min = 2, max = 8): number {
  return rand(min, max);
}

// 7.1) Seed Event Categories (idempotent)
await db.eventCategory.createMany({
  data: EVENT_CATEGORY_NAMES.map((name) => ({ name })),
  skipDuplicates: true,
});
const eventCategories = await db.eventCategory.findMany();
if (!eventCategories.length) {
  throw new Error('Event categories missing after createMany.');
}

// 7.2) Speakers come from Profile (must exist)
const speakerProfiles = await db.profile.findMany({
  select: { id: true, name: true, title: true, organization: true },
});
if (!speakerProfiles.length) {
  throw new Error('Seed profiles first (needed to attach event speakers).');
}

// 7.3) Create events (idempotent by slug)
const createdEventIds: string[] = [];

for (let i = 0; i < EVENT_TITLES.length; i++) {
  const title = EVENT_TITLES[i];
  // add index to avoid accidental slug collision across runs
  const slug = slugify(`${title}-${i + 1}`);

  const categoryId = pick(eventCategories).id;
  const tz = pick(TIMEZONES);

  // Some past, some future: [-60, +120] days window
  const startsAt = randomDateFromNow(-60, 120);
  const endsAt = new Date(startsAt.getTime() + durationHours() * 60 * 60 * 1000);

  const isPast = endsAt.getTime() < Date.now();
  const status = isPast ? EventStatus.completed : EventStatus.scheduled;

  // Randomize format and derive a basic location
  const format = pick([EventFormat.in_person, EventFormat.online, EventFormat.hybrid]);
  const location =
    format === EventFormat.online
      ? 'Online'
      : pick(['Melbourne, VIC', 'Sydney, NSW', 'Brisbane, QLD', 'Shanghai, CN', 'Hong Kong, HK']);

  const venueName =
    format === EventFormat.online
      ? null
      : pick(['Convention Centre', 'Innovation Hub', 'Tech Park', 'City Hall', 'Campus Auditorium']);

  const summary = `${title} — hands-on sessions, case studies, and expert talks across APAC.`;
  const description = `
    <p><strong>${title}</strong> brings together practitioners and researchers to share applied insights,
    stress-test ideas, and align on interoperable patterns.</p>
    <p>Expect a focus on measurable outcomes, reproducible methods, and real-world constraints.</p>
  `;

  const registerUrl = isPast ? null : 'https://example.com/register';
  const registerLabel = isPast ? null : 'Register Now';

  const base = {
    title,
    slug,
    categoryId,
    startsAt,
    endsAt,
    timezone: tz,
    status,
    format,
    location,
    venueName: venueName ?? undefined,
    addressLine1: venueName ? '123 Innovation Way' : null,
    city: venueName ? (location.split(',')[0] ?? null) : null,
    region: venueName ? (location.split(',')[1]?.trim() ?? null) : null,
    country: venueName ? (location.includes('CN') ? 'China' : location.includes('HK') ? 'Hong Kong' : 'Australia') : null,
    postalCode: venueName ? '3000' : null,
    mapUrl: venueName ? 'https://maps.example.com/example' : null,

    platformName: format !== EventFormat.online ? null : pick(['Zoom', 'Teams', 'Google Meet']),
    joinUrl: format !== EventFormat.online ? null : 'https://example.com/join',

    summary,
    description,
    imageUrl: pick(EVENT_IMAGES),

    registerUrl: registerUrl ?? undefined,
    registerLabel: registerLabel ?? undefined,

    attendees: rand(20, 250),
    capacity: rand(40, 500),

    tags: pickMany(EVENT_TAGS, rand(2, 4)),
    keyHighlights: [
      'Expert speakers across industry & academia',
      'Live demos and reproducible methods',
      'Actionable templates & checklists',
    ],
    communityFocus: pickMany(
      ['Developers', 'Researchers', 'Policy', 'Startups', 'Operators', 'Students'],
      rand(2, 3),
    ),
    benefits: pickMany(
      ['Networking', 'Templates', 'Hands-on Labs', 'Benchmark Data', 'Office Hours'],
      rand(2, 3),
    ),
  };

  // Idempotency: skip if slug exists
  const existing = await db.event.findUnique({ where: { slug } });
  if (existing) {
    createdEventIds.push(existing.id);
    continue;
  }

  const speakerList = pickMany(speakerProfiles, rand(1, 3));
  const faqCount = rand(2, 4);

  const created = await db.event.create({
    data: {
      ...base,

      // Speakers (ordered)
      speakers: {
        create: speakerList.map((p, order) => ({
          profileId: p.id,
          order,
        })),
      },

      // FAQs
      faqs: {
        create: Array.from({ length: faqCount }).map((_, idx) => ({
          question: [
            'Who should attend?',
            'Is there a recording?',
            'Do I need prior experience?',
            'Will slides be shared?',
            'How do I join online?',
          ][idx % 5],
          answer:
            'Yes — we will share recordings and materials with registered participants along with a summary of key takeaways.',
        })),
      },
    },
    select: { id: true },
  });

  createdEventIds.push(created.id);
}

// 7.4) Attach skills to events via explicit join (EventSkill)
const allSkillIds = (await db.skill.findMany({ select: { id: true } })).map((s) => s.id);
if (allSkillIds.length) {
  await db.eventSkill.createMany({
    data: createdEventIds.flatMap((eventId) => {
      const chosen = pickMany(allSkillIds, rand(2, 4));
      return chosen.map((skillId) => ({ eventId, skillId }));
    }),
    skipDuplicates: true,
  });
}

console.log(`✅ Seeded Events (${createdEventIds.length}) with speakers, faqs, and skills`);

  // // 8) ------------------------ MEDIA ------------------------
  // const mediaFiles = [
  //   "intro_ml.pdf",
  //   "docker_tutorial.mp4",
  //   "react_hooks.png",
  //   "graphql_guide.pdf",
  //   "k8s_infra.mp4",
  //   "aws_architecture.png",
  //   "ts_cheatsheet.pdf",
  //   "nodejs_logo.png",
  //   "postgres_guide.pdf",
  //   "graphql_schema.svg",
  // ];
  // const media = mediaFiles.map((file) => ({
  //   id: uuidv4(),
  //   bucketUrl: `https://example-bucket.com/media/${file}`,
  // }));
  // await db.media.createMany({ data: media });

  // 10) ------------------------ COURSES ------------------------
  console.log('📚 Creating courses...');
  const courseTitles = [
    "Intro to JavaScript",
    "Advanced TypeScript",
    "Python for Data Analysis",
    "Building APIs with Node.js",
    "Full-Stack with React & Node",
    "Managing PostgreSQL",
    "Containerization with Docker",
    "Kubernetes Essentials",
    "GraphQL Crash Course",
    "AWS Cloud Practitioner",
  ];
  const courses = courseTitles.map((title) => ({
    id: uuidv4(),
    title,
    content: `Learn ${title.toLowerCase()} through hands-on examples and exercises.`,
  }));
  await db.course.createMany({ data: courses });

  // Link courses to skills
  for (const course of courses) {
    const selectedSkills = getRandomSubset(skills, 1, 3);
    for (const skill of selectedSkills) {
      await db.courseSkill.upsert({
        where: {
          courseId_skillId: {
            courseId: course.id,
            skillId: skill.id,
          },
        },
        update: {},
        create: {
          courseId: course.id,
          skillId: skill.id,
        },
      });
    }
  }
  console.log('✅ Courses created with skill associations');

  // 11) ------------------------ MEDIA ------------------------
  console.log('🎬 Creating media items...');
  const MEDIA_TITLES = [
    'Intro to APAC Innovation – Season 1',
    'Fireside: AI Safety Metrics',
    'Webinar: Cloud Compliance Playbooks',
    'Interview: Quantum Sensing in Industry',
    'Training: Kubernetes for Data Teams',
    'Keynote: Interop Standards in Robotics',
    'Panel: Clean Tech Investment Patterns',
    'Workshop: Bilingual AI Tutors',
    'Presentation: Satellite–5G Backhaul',
    'Podcast: Talent Exchange Stories',
    'Lesson: PostgreSQL Indexing Deep Dive',
    'Lesson: GraphQL Schema Design',
    'Interview: MedTech Interoperability',
    'Webinar: Grid-scale Batteries',
    'Training: Docker to Kubernetes',
    'Keynote: Ports & Edge AI Cameras',
    'Panel: Cybersecurity in Critical Infra',
    'Lesson: React Hooks in Practice',
    'Presentation: PQC for Trade Docs',
    'Webinar: AI Evaluation Benchmarks',
    'Training: TypeScript Advanced Types',
    'Interview: APAC Policy Landscape',
    'Workshop: Reliability & Chaos Testing',
    'Podcast: University–Industry Exchange',
    'Presentation: Green DC PUE Challenge',
    'Webinar: 6G Waveform Experiments',
    'Training: Python for Data Analysis',
    'Lesson: Node.js Performance Tips',
    'Interview: Digital Health Outcomes',
    'Panel: FinTech Cross-border Sandbox',
    'Keynote: Startup Exchange Review',
    'Workshop: Edge AI on Microcontrollers',
    'Lesson: Docker Images & Layers',
    'Presentation: Observability Playbook',
    'Webinar: Data Governance & Traceability',
    'Training: GitHub Actions CI/CD',
    'Podcast: Open Standards Wins',
    'Interview: Quantum Methods Recap',
    'Lesson: Advanced Prisma Modeling',
    'Training: API Hardening & Threats',
  ];

  const MEDIA_TAGS = [
    'AI', 'Cloud', 'Security', 'Quantum', 'Clean Tech',
    'Edge', 'MedTech', 'FinTech', 'DevOps', 'Data', 'Education', 'Interop',
  ];

  const SAMPLE_VIDEO_URL = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
  const THUMBS = [
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
    'https://images.unsplash.com/photo-1518779578993-ec3579fee39f',
    'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2',
    'https://images.unsplash.com/photo-1526662092594-e98c1e356d6a',
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e',
  ];

  const MEDIA_TYPES: MediaType[] = [
    MediaType.training, MediaType.interview, MediaType.webinar, MediaType.presentation,
    MediaType.podcast, MediaType.lesson, MediaType.video,
  ];
  const MEDIA_CATEGORIES: MediaCategory[] = [
    MediaCategory.training, MediaCategory.interview, MediaCategory.webinar, MediaCategory.presentation,
  ];

  function mmss(total: number) {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  const mediaCreated: { id: string; title: string }[] = [];

  for (let i = 0; i < MEDIA_TITLES.length; i++) {
    const title = MEDIA_TITLES[i];
    const existing = await db.media.findFirst({ where: { title } });
    if (existing) {
      mediaCreated.push({ id: existing.id, title });
      continue;
    }

    const minutes = rand(4, 70);
    const seconds = rand(0, 59);
    const durationSeconds = minutes * 60 + seconds;
    const durationLabel = mmss(durationSeconds);

    const type = pick(MEDIA_TYPES);
    const category = Math.random() < 0.7 ? pick(MEDIA_CATEGORIES) : undefined;
    const isTrending = i < 8 || Math.random() < 0.15; // ensure some trending
    const trendingRank = isTrending ? (i % 8) + 1 : undefined;
    const isFeatured = i % 5 === 0 || Math.random() < 0.2;
    const publishedAt = randomDateInPastMonths(12);
    const authorName = [
      'APAC Innovation Exchange',
      'TechNova Institute',
      'Cloudify Labs',
      'MedTech Alliance',
      'Quantum APAC'
    ][i % 5];
    const thumbnailUrl = THUMBS[i % THUMBS.length];
    const thumbnailAlt = `${title} — thumbnail`;
    const views = BigInt(rand(200, 120000));
    const likes = BigInt(rand(20, Number(views) / 10 | 0));
    const tags = getRandomSubset(MEDIA_TAGS, 2, 4);

    const created = await db.media.create({
      data: {
        title,
        description: `${title} — practical insights and takeaways across the region.`,
        durationSeconds,
        durationLabel,
        thumbnailUrl,
        thumbnailAlt,
        type,
        category,
        isTrending,
        trendingRank: trendingRank ?? null,
        isFeatured,
        publishedAt,
        authorName,
        videoUrl: SAMPLE_VIDEO_URL,
        views,
        likes,
        tags,
      },
      select: { id: true, title: true },
    });
    mediaCreated.push(created);
  }

  // Create related media links (2–3 per media)
  if (mediaCreated.length) {
    const relRows: { mediaId: string; relatedMediaId: string; sortOrder: number }[] = [];
    for (let i = 0; i < mediaCreated.length; i++) {
      const base = mediaCreated[i];
      const others = pickMany(mediaCreated.filter((_, idx) => idx !== i), rand(2, 3));
      others.forEach((o, order) => {
        relRows.push({ mediaId: base.id, relatedMediaId: o.id, sortOrder: order });
      });
    }
    await db.mediaRelated.createMany({ data: relRows, skipDuplicates: true });
  }

  console.log(`✅ Media created: ${mediaCreated.length}, with related links.`);

  // Employment history was created earlier in the user creation section

  console.log("\n🎊 Database seeding completed successfully!");
  console.log(`📊 Summary:`);
  console.log(`   • ${skills.length} skills`);
  console.log(`   • ${users.length} users with complete profiles`);
  console.log(`   • ${profiles.length} content author profiles`);
  console.log(`   • ${createdArticles?.length || 0} news articles`);
  console.log(`   • 20 reports`);
  console.log(`   • ${createdEventIds?.length || 0} events`);
  console.log(`   • ${courses.length} courses`);
  console.log(`   • ${mediaCreated.length} medias`);
  console.log(`   • Innovation areas and collaboration interests`);
  console.log(`   • Education, employment, and certification records`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
