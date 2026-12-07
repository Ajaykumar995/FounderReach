import mongoose from 'mongoose';
import { config } from '../config/env.js';
import Startup from '../models/Startup.js';
import Founder from '../models/Founder.js';
import { setServers } from 'dns';

setServers(['8.8.8.8', '8.8.4.4']);

// Unified seed data from the new structure
const sampleSeedRecords = [
  {
    companyName: "Agnikul Cosmos",
    website: "https://agnikul.in/",
    industry: "SpaceTech",
    companyDescription: "A space technology company focused on developing customizable orbital launch vehicles and space transportation solutions.",
    companyTags: ["SpaceTech", "Aerospace", "Engineering", "DeepTech"],
    founderName: "Srinath Ravichandran",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/srinath-ravichandran-09679a7/",
    email: "srinath@agnikul.in",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://agnikul.in/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["JavaScript", "React", "Node.js", "Python", "C++", "MongoDB", "REST APIs", "Cloud Computing"],
    companyProblems: ["Building reliable telemetry dashboards", "Automating internal engineering workflows", "Managing high-frequency sensor data", "Developing scalable mission monitoring apps"],
    companyInterests: ["Space exploration", "Launch vehicle technology", "Engineering automation", "DeepTech innovation"],
    targetProfiles: ["Full Stack Developer", "Backend Developer", "Software Engineer", "Frontend Developer", "Engineering Intern"],
    openRoles: [
      {
        title: "Full Stack Developer Intern",
        type: "Internship",
        location: "Chennai",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["JavaScript", "React", "Node.js", "MongoDB"],
        preferredSkills: ["Express.js", "Git", "Docker"],
        description: "Build internal web applications and engineering telemetry dashboards.",
        status: "sample"
      },
      {
        title: "Backend Developer Intern",
        type: "Internship",
        location: "Chennai",
        workMode: "Hybrid",
        experience: "0-1 years",
        requiredSkills: ["Node.js", "Python", "REST APIs", "SQL"],
        preferredSkills: ["Docker", "AWS", "MongoDB"],
        description: "Develop backend services and real-time data processing APIs.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Full Stack Developer Intern",
        education: "B.Tech / B.E. in Computer Science or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["JavaScript", "React", "Node.js", "MongoDB"],
        preferredSkills: ["Express.js", "Git", "Docker"],
        responsibilities: ["Develop frontend components", "Build REST APIs", "Integrate databases", "Test and debug applications"]
      }
    ]
  },
  {
    companyName: "BrainSightAI",
    website: "https://www.brainsightai.com/",
    industry: "HealthTech / AI",
    companyDescription: "An AI-focused healthcare technology company working on connectomics, brain imaging, and clinical intelligence.",
    companyTags: ["HealthTech", "Artificial Intelligence", "Healthcare", "DeepTech"],
    founderName: "Laina Emmanuel",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/laina-emmanuel-8a873b33/",
    email: "laina@brainsightai.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.brainsightai.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["React", "Python", "JavaScript", "Node.js", "Machine Learning", "MongoDB", "REST APIs", "TensorFlow"],
    companyProblems: ["Processing complex neuroimaging data", "Building intuitive clinical dashboards", "Improving 3D brain data visualization", "Automating medical analysis workflows"],
    companyInterests: ["Artificial Intelligence", "Medical technology", "Brain imaging", "Machine Learning", "Healthcare innovation"],
    targetProfiles: ["Frontend Developer", "Full Stack Developer", "AI Engineer", "Python Developer", "Software Engineer Intern"],
    openRoles: [
      {
        title: "Frontend Developer Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["JavaScript", "React", "HTML", "CSS"],
        preferredSkills: ["Tailwind CSS", "TypeScript", "REST APIs"],
        description: "Develop responsive interfaces for AI-powered healthcare products.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Frontend Developer Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["JavaScript", "React", "HTML", "CSS"],
        preferredSkills: ["Tailwind CSS", "TypeScript"],
        responsibilities: ["Develop responsive interfaces", "Integrate frontend APIs", "Improve application usability", "Debug UI issues"]
      }
    ]
  },
  {
    companyName: "Dhruva Space",
    website: "https://www.dhruvaspace.com/",
    industry: "SpaceTech",
    companyDescription: "An Indian full-stack space engineering company developing satellite platforms, orbital deployers, and ground stations.",
    companyTags: ["SpaceTech", "Satellites", "Aerospace", "DeepTech"],
    founderName: "Sanjay Nekkanti",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/sanjaynekkanti/",
    email: "sanjay@dhruvaspace.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.dhruvaspace.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["JavaScript", "Node.js", "Python", "React", "SQL", "MongoDB", "Cloud Computing", "REST APIs"],
    companyProblems: ["Managing satellite operational telemetry", "Developing ground-station monitoring applications", "Automating flight software verification", "Building data visualization platforms"],
    companyInterests: ["Satellite technology", "Space infrastructure", "Earth observation", "Engineering software"],
    targetProfiles: ["Software Engineer", "Full Stack Developer", "Backend Developer", "Python Developer", "Data Engineer"],
    openRoles: [
      {
        title: "Software Engineer Intern",
        type: "Internship",
        location: "Hyderabad",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["JavaScript", "Node.js", "SQL", "REST APIs"],
        preferredSkills: ["React", "Python", "Docker"],
        description: "Develop software tools and internal satellite operations applications.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Software Engineer Intern",
        education: "B.Tech / B.E. in Computer Science or related field",
        minimumExperience: "Fresher",
        requiredSkills: ["JavaScript", "Node.js", "SQL", "REST APIs"],
        preferredSkills: ["React", "Python", "Docker"],
        responsibilities: ["Develop backend APIs", "Work with relational databases", "Build internal tools", "Write maintainable code"]
      }
    ]
  },
  {
    companyName: "Digantara",
    website: "https://digantara.co.in/",
    industry: "SpaceTech / Space Surveillance",
    companyDescription: "A space technology company focused on space situational awareness and tracking active satellites and orbital debris.",
    companyTags: ["SpaceTech", "Space Surveillance", "AI", "DeepTech"],
    founderName: "Anirudh Sharma",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/anirudh-sharma-digantara/",
    email: "anirudh@digantara.co.in",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://digantara.co.in/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["Python", "JavaScript", "React", "Node.js", "MongoDB", "PostgreSQL", "Machine Learning", "REST APIs"],
    companyProblems: ["Processing large-scale orbital tracking data", "Building real-time collision avoidance dashboards", "Visualizing 3D orbital catalogs", "Developing scalable data ingestion pipelines"],
    companyInterests: ["Space situational awareness", "Artificial Intelligence", "Data analytics", "Satellite tracking"],
    targetProfiles: ["Backend Developer", "Full Stack Developer", "Python Developer", "Software Engineer", "Data Engineer"],
    openRoles: [
      {
        title: "Backend Developer Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["Node.js", "Express.js", "MongoDB", "REST APIs"],
        preferredSkills: ["Python", "Docker", "AWS"],
        description: "Build backend services and orbital data APIs.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Backend Developer Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["Node.js", "Express.js", "MongoDB", "REST APIs"],
        preferredSkills: ["Python", "Docker", "AWS"],
        responsibilities: ["Build backend services", "Design REST APIs", "Integrate databases", "Optimize application performance"]
      }
    ]
  },
  {
    companyName: "Dozee",
    website: "https://www.dozee.io/",
    industry: "HealthTech",
    companyDescription: "A healthcare technology company developing contactless remote patient monitoring and early warning systems.",
    companyTags: ["HealthTech", "Healthcare", "IoT", "AI"],
    founderName: "Mudit Dandwate",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/mudit-dandwate-4326209a/",
    email: "mudit@dozee.io",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.dozee.io/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["React", "JavaScript", "Node.js", "Python", "MongoDB", "SQL", "IoT", "REST APIs"],
    companyProblems: ["Monitoring continuous patient vitals", "Building hospital command-center dashboards", "Improving clinical alert workflows", "Visualizing real-time biometric streams"],
    companyInterests: ["Healthcare technology", "Remote patient monitoring", "Internet of Things", "Health analytics"],
    targetProfiles: ["React Developer", "Frontend Developer", "Full Stack Developer", "Backend Developer", "Software Engineer Intern"],
    openRoles: [
      {
        title: "React Developer Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["React", "JavaScript", "HTML", "CSS"],
        preferredSkills: ["Redux", "Tailwind CSS", "REST APIs"],
        description: "Develop frontend experiences for clinical monitoring dashboards.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "React Developer Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "JavaScript", "HTML", "CSS"],
        preferredSkills: ["Redux", "Tailwind CSS"],
        responsibilities: ["Build reusable React components", "Integrate APIs", "Create responsive layouts", "Improve frontend performance"]
      }
    ]
  },
  {
    companyName: "Postman",
    website: "https://www.postman.com/",
    industry: "Developer Tools / SaaS",
    companyDescription: "A collaborative API platform that helps engineering teams design, test, document, and monitor APIs.",
    companyTags: ["SaaS", "Developer Tools", "API", "Software"],
    founderName: "Abhinav Asthana",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/abhinav-asthana/",
    email: "abhinav@postman.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.postman.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["JavaScript", "TypeScript", "React", "Node.js", "REST APIs", "Git", "Cloud Computing", "Testing"],
    companyProblems: ["Simplifying API development workflows", "Improving developer collaboration at scale", "Automating API contract testing", "Building high-throughput SaaS platforms"],
    companyInterests: ["Developer productivity", "API development", "Software testing", "Cloud collaboration", "Developer experience"],
    targetProfiles: ["Full Stack Developer", "Frontend Developer", "Backend Developer", "Software Engineer", "Developer Tools Engineer"],
    openRoles: [
      {
        title: "Full Stack Engineering Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["JavaScript", "React", "Node.js", "REST APIs"],
        preferredSkills: ["TypeScript", "MongoDB", "Testing"],
        description: "Build and improve developer-focused product experiences.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Full Stack Engineering Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["JavaScript", "React", "Node.js", "REST APIs"],
        preferredSkills: ["TypeScript", "Testing", "Git"],
        responsibilities: ["Develop product features", "Build reusable components", "Integrate backend APIs", "Write automated tests"]
      }
    ]
  },
  {
    companyName: "Meesho",
    website: "https://www.meesho.com/",
    industry: "E-commerce",
    companyDescription: "An Indian e-commerce marketplace connecting millions of sellers and value-conscious consumers across Tier 2+ cities.",
    companyTags: ["E-commerce", "RetailTech", "Marketplace", "Technology"],
    founderName: "Vidit Aatrey",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/viditaatrey/",
    email: "vidit@meesho.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.meesho.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["Java", "Python", "JavaScript", "React", "SQL", "Redis", "Microservices", "Cloud Computing"],
    companyProblems: ["Scaling high-volume e-commerce applications", "Optimizing vernacular product discovery", "Managing flash-sale transaction spikes", "Improving marketplace logistics visibility"],
    companyInterests: ["E-commerce innovation", "Distributed systems", "Scalable backend engineering", "Product development", "Data analytics"],
    targetProfiles: ["Backend Developer", "Java Developer", "Software Engineer", "Full Stack Developer", "Data Engineer"],
    openRoles: [
      {
        title: "Backend Engineering Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["Java", "SQL", "Data Structures"],
        preferredSkills: ["Spring Boot", "Microservices", "Redis"],
        description: "Work on scalable backend services and marketplace APIs.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Backend Engineering Intern",
        education: "B.Tech / B.E. in Computer Science or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["Java", "SQL", "Data Structures"],
        preferredSkills: ["Spring Boot", "Microservices", "Redis"],
        responsibilities: ["Develop backend services", "Work with databases", "Write maintainable code", "Improve application scalability"]
      }
    ]
  },
  {
    companyName: "Freshworks",
    website: "https://www.freshworks.com/",
    industry: "SaaS / Enterprise Software",
    companyDescription: "A global SaaS company building AI-powered customer service and IT service management software.",
    companyTags: ["SaaS", "Enterprise Software", "CRM", "Cloud"],
    founderName: "Girish Mathrubootham",
    founderRole: "Co-founder & Executive Chairman",
    linkedinUrl: "https://www.linkedin.com/in/girishmathrubootham/",
    email: "girish@freshworks.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.freshworks.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["JavaScript", "React", "Node.js", "Ruby", "Python", "SQL", "REST APIs", "Cloud Computing"],
    companyProblems: ["Improving customer support ticketing workflows", "Building multi-tenant SaaS applications", "Automating enterprise ITSM processes", "Creating intuitive analytics dashboards"],
    companyInterests: ["SaaS innovation", "Customer experience", "Enterprise automation", "Cloud software", "Product engineering"],
    targetProfiles: ["Frontend Developer", "Full Stack Developer", "Backend Developer", "Software Engineer", "React Developer"],
    openRoles: [
      {
        title: "Frontend Engineering Intern",
        type: "Internship",
        location: "Chennai",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["JavaScript", "React", "HTML", "CSS"],
        preferredSkills: ["TypeScript", "Redux", "Jest"],
        description: "Build user-friendly interfaces for enterprise SaaS products.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Frontend Engineering Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["JavaScript", "React", "HTML", "CSS"],
        preferredSkills: ["TypeScript", "Redux", "Jest"],
        responsibilities: ["Build responsive interfaces", "Develop reusable UI components", "Integrate APIs", "Write frontend tests"]
      }
    ]
  },
  {
    companyName: "Sarvam AI",
    website: "https://www.sarvam.ai/",
    industry: "Artificial Intelligence",
    companyDescription: "A full-stack sovereign generative AI company building Indic language models and voice AI platforms.",
    companyTags: ["Artificial Intelligence", "LLMs", "Voice AI", "DeepTech"],
    founderName: "Dr. Vivek Raghavan",
    founderRole: "Co-founder",
    linkedinUrl: "https://www.linkedin.com/in/vivek-raghavan-25b272/",
    email: "vivek@sarvam.ai",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.sarvam.ai/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["Python", "PyTorch", "React", "Node.js", "FastAPI", "REST APIs", "Cloud Computing", "Docker"],
    companyProblems: ["Serving low-latency Indic speech-to-text APIs", "Building developer playgrounds for LLMs", "Scaling model inference pipelines", "Creating multilingual voice agent workflows"],
    companyInterests: ["Generative AI", "Indic languages", "Developer APIs", "Distributed AI systems"],
    targetProfiles: ["Full Stack Developer", "Backend Developer", "AI Engineer", "Python Developer", "Software Engineer"],
    openRoles: [
      {
        title: "Full Stack AI Developer Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["React", "Python", "JavaScript", "REST APIs"],
        preferredSkills: ["FastAPI", "Tailwind CSS", "WebSockets"],
        description: "Build interactive AI model playgrounds and developer console interfaces.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Full Stack AI Developer Intern",
        education: "B.Tech / B.E. in Computer Science or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "Python", "JavaScript", "REST APIs"],
        preferredSkills: ["FastAPI", "WebSockets"],
        responsibilities: ["Build developer dashboards", "Integrate inference APIs", "Optimize streaming UI latency", "Write clean modular code"]
      }
    ]
  },
  {
    companyName: "Composio",
    website: "https://composio.dev/",
    industry: "AI Infrastructure / DevTools",
    companyDescription: "An integration platform enabling AI agents to authenticate and execute reliable actions across 250+ apps.",
    companyTags: ["AI Agents", "DevTools", "SaaS", "API"],
    founderName: "Soham Ganatra",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/sohamganatra/",
    email: "soham@composio.dev",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://composio.dev/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["TypeScript", "Node.js", "Python", "React", "REST APIs", "OAuth", "PostgreSQL", "Docker"],
    companyProblems: ["Managing OAuth token lifecycles for AI agents", "Building unified tool-calling SDKs", "Reducing integration latency across SaaS APIs", "Creating developer onboarding dashboards"],
    companyInterests: ["Agentic workflows", "Open-source developer tools", "API integrations", "Developer experience"],
    targetProfiles: ["Full Stack Developer", "Backend Developer", "TypeScript Developer", "Software Engineer", "Developer Advocate"],
    openRoles: [
      {
        title: "Full Stack Software Engineer Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["TypeScript", "Node.js", "React", "REST APIs"],
        preferredSkills: ["Python", "PostgreSQL", "Git"],
        description: "Build tool integrations and developer dashboard features for AI agents.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Full Stack Software Engineer Intern",
        education: "B.Tech / B.E. in Computer Science or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["TypeScript", "Node.js", "React", "REST APIs"],
        preferredSkills: ["Python", "PostgreSQL"],
        responsibilities: ["Develop API connectors", "Build React developer tools", "Write integration tests", "Improve SDK documentation"]
      }
    ]
  },
  {
    companyName: "Weekday",
    website: "https://www.weekday.works/",
    industry: "HR Tech / AI",
    companyDescription: "A Y Combinator-backed AI recruiting platform automating outbound candidate sourcing and reference checks.",
    companyTags: ["HR Tech", "SaaS", "Artificial Intelligence", "Recruiting"],
    founderName: "Amit Singh",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/amit-singh-weekday/",
    email: "founders@weekday.works",
    emailType: "publicly_listed",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.weekday.works/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["React", "Node.js", "JavaScript", "TypeScript", "MongoDB", "PostgreSQL", "REST APIs", "Python"],
    companyProblems: ["Automating resume parsing and candidate ranking", "Building Chrome extensions for recruiter workflows", "Scaling outbound email sequencing", "Improving search relevance across talent pools"],
    companyInterests: ["Recruiting automation", "B2B SaaS", "Full-stack web apps", "Growth engineering"],
    targetProfiles: ["Full Stack Developer", "Frontend Developer", "Backend Developer", "MERN Stack Developer"],
    openRoles: [
      {
        title: "MERN Stack Developer Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["MongoDB", "Express.js", "React", "Node.js"],
        preferredSkills: ["TypeScript", "Tailwind CSS", "REST APIs"],
        description: "Build end-to-end recruiting workflows and candidate search interfaces.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "MERN Stack Developer Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["MongoDB", "Express.js", "React", "Node.js"],
        preferredSkills: ["TypeScript", "Tailwind CSS"],
        responsibilities: ["Develop full-stack features", "Optimize database queries", "Build responsive UI screens", "Ship fast iterations"]
      }
    ]
  },
  {
    companyName: "Appsmith",
    website: "https://www.appsmith.com/",
    industry: "Developer Tools / Open Source",
    companyDescription: "An open-source low-code framework enabling developers to build internal tools, admin panels, and workflows rapidly.",
    companyTags: ["Open Source", "DevTools", "SaaS", "Low-Code"],
    founderName: "Abhishek Nayak",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/abhisheknayak/",
    email: "abhishek@appsmith.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.appsmith.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["React", "TypeScript", "Java", "Spring Boot", "MongoDB", "Redis", "REST APIs", "Docker"],
    companyProblems: ["Improving drag-and-drop canvas rendering performance", "Building secure database and API connectors", "Enhancing browser-based JavaScript execution sandboxes", "Scaling open-source community plugins"],
    companyInterests: ["Open-source software", "Frontend architecture", "Developer productivity", "Internal tooling"],
    targetProfiles: ["Frontend Developer", "Full Stack Developer", "Java Backend Developer", "React Developer"],
    openRoles: [
      {
        title: "Frontend Engineer Intern (React)",
        type: "Internship",
        location: "Bengaluru",
        workMode: "Remote",
        experience: "Fresher",
        requiredSkills: ["React", "JavaScript", "TypeScript", "CSS"],
        preferredSkills: ["Redux", "Jest", "Git"],
        description: "Contribute to open-source UI widgets and canvas interactions.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Frontend Engineer Intern (React)",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "JavaScript", "TypeScript", "CSS"],
        preferredSkills: ["Redux", "Jest"],
        responsibilities: ["Build interactive UI components", "Fix open-source GitHub issues", "Write unit tests", "Improve editor responsiveness"]
      }
    ]
  },
  {
    companyName: "LimeChat",
    website: "https://www.limechat.ai/",
    industry: "Conversational AI / SaaS",
    companyDescription: "An AI-powered conversational commerce and customer support platform built on WhatsApp for D2C brands.",
    companyTags: ["Conversational AI", "SaaS", "E-commerce", "Chatbots"],
    founderName: "Nikhil Gupta",
    founderRole: "Co-founder",
    linkedinUrl: "https://www.linkedin.com/in/nikhil-gupta-9a712b115/",
    email: "nikhil@limechat.ai",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.limechat.ai/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["Node.js", "React", "Python", "MongoDB", "Redis", "REST APIs", "WebSockets", "JavaScript"],
    companyProblems: ["Handling high-concurrency WhatsApp webhook events", "Building real-time agent inbox interfaces", "Reducing LLM response latency in live chat", "Automating D2C cart recovery flows"],
    companyInterests: ["Conversational AI", "Real-time messaging", "E-commerce automation", "Full-stack engineering"],
    targetProfiles: ["Full Stack Developer", "Backend Developer", "Node.js Developer", "Frontend Developer"],
    openRoles: [
      {
        title: "Full Stack Developer Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["Node.js", "React", "MongoDB", "JavaScript"],
        preferredSkills: ["WebSockets", "Redis", "Tailwind CSS"],
        description: "Build real-time agent helpdesk features and webhook integrations.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Full Stack Developer Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["Node.js", "React", "MongoDB", "JavaScript"],
        preferredSkills: ["WebSockets", "Redis"],
        responsibilities: ["Build real-time chat interfaces", "Develop webhook APIs", "Optimize database queries", "Debug production flows"]
      }
    ]
  },
  {
    companyName: "SuperAGI",
    website: "https://superagi.com/",
    industry: "Agentic AI / SaaS",
    companyDescription: "An open-source autonomous AI agent framework and AI-native sales and customer engagement platform.",
    companyTags: ["Agentic AI", "Open Source", "SaaS", "Automation"],
    founderName: "Mukunda NS",
    founderRole: "Co-founder & CTO",
    linkedinUrl: "https://www.linkedin.com/in/nsmukund/",
    email: "mukunda@superagi.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://superagi.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["Python", "React", "Next.js", "Node.js", "PostgreSQL", "Redis", "Docker", "REST APIs"],
    companyProblems: ["Orchestrating multi-step autonomous agent execution", "Building visual agent workflow builders", "Managing vector memory and tool sandboxes", "Scaling outbound outreach automation"],
    companyInterests: ["Autonomous AI agents", "Open-source frameworks", "Backend systems", "Developer tools"],
    targetProfiles: ["Full Stack Developer", "Python Developer", "Backend Developer", "Frontend Developer"],
    openRoles: [
      {
        title: "Software Engineer Intern (Full Stack)",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["React", "Python", "JavaScript", "SQL"],
        preferredSkills: ["Next.js", "Docker", "REST APIs"],
        description: "Develop agent workflow UIs and backend execution pipelines.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Software Engineer Intern (Full Stack)",
        education: "B.Tech / B.E. in Computer Science or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "Python", "JavaScript", "SQL"],
        preferredSkills: ["Next.js", "Docker"],
        responsibilities: ["Build UI workflows", "Integrate LLM tool APIs", "Maintain relational schemas", "Write automated tests"]
      }
    ]
  },
  {
    companyName: "Emergent",
    website: "https://emergent.sh/",
    industry: "AI Coding Agents",
    companyDescription: "An autonomous software engineering platform enabling builders to create and deploy full-stack apps using AI agents.",
    companyTags: ["AI Coding", "DevTools", "Full Stack", "Artificial Intelligence"],
    founderName: "Mukund Jha",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/mukundjha/",
    email: "mukund@emergent.sh",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://emergent.sh/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["TypeScript", "React", "Node.js", "Python", "Docker", "MongoDB", "REST APIs", "Cloud Computing"],
    companyProblems: ["Sandboxing live full-stack code generation", "Building real-time browser preview environments", "Automating end-to-end debugging loops", "Scaling multi-agent code execution"],
    companyInterests: ["Autonomous software engineering", "Developer productivity", "Full-stack web architectures"],
    targetProfiles: ["Full Stack Developer", "Backend Developer", "Frontend Developer", "Software Engineer"],
    openRoles: [
      {
        title: "Full Stack Product Engineer Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["React", "Node.js", "JavaScript", "MongoDB"],
        preferredSkills: ["TypeScript", "Docker", "Python"],
        description: "Build interactive coding studio features and sandbox deployment flows.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Full Stack Product Engineer Intern",
        education: "B.Tech / B.E. in Computer Science or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "Node.js", "JavaScript", "MongoDB"],
        preferredSkills: ["TypeScript", "Docker"],
        responsibilities: ["Build web IDE interfaces", "Develop backend orchestration APIs", "Debug container workflows", "Ship user-facing features"]
      }
    ]
  },
  {
    companyName: "Sprinto",
    website: "https://sprinto.com/",
    industry: "Cybersecurity / Compliance SaaS",
    companyDescription: "An automated security compliance and risk governance platform helping cloud companies achieve SOC 2 and ISO 27001.",
    companyTags: ["Cybersecurity", "SaaS", "Compliance", "Cloud"],
    founderName: "Girish Redekar",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/girishredekar/",
    email: "girish@sprinto.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://sprinto.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["Node.js", "React", "TypeScript", "GraphQL", "PostgreSQL", "AWS", "REST APIs", "Docker"],
    companyProblems: ["Automating continuous cloud security checks", "Integrating 100+ SaaS identity and cloud APIs", "Building real-time compliance audit dashboards", "Reducing manual evidence collection"],
    companyInterests: ["Cloud security", "B2B SaaS", "API integrations", "Enterprise automation"],
    targetProfiles: ["Full Stack Developer", "Backend Developer", "Frontend Developer", "Node.js Developer"],
    openRoles: [
      {
        title: "Software Engineer Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["Node.js", "React", "JavaScript", "SQL"],
        preferredSkills: ["TypeScript", "GraphQL", "AWS"],
        description: "Build automated compliance connectors and risk monitoring dashboards.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Software Engineer Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["Node.js", "React", "JavaScript", "SQL"],
        preferredSkills: ["TypeScript", "GraphQL"],
        responsibilities: ["Develop API integrations", "Build React compliance views", "Write clean backend logic", "Maintain test coverage"]
      }
    ]
  },
  {
    companyName: "smallcase",
    website: "https://www.smallcase.com/",
    industry: "FinTech / WealthTech",
    companyDescription: "A WealthTech platform enabling retail investors to invest in curated model portfolios of stocks and ETFs.",
    companyTags: ["FinTech", "WealthTech", "Consumer Tech", "APIs"],
    founderName: "Vasanth Kamath",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/vasanthkamath/",
    email: "vasanth@smallcase.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.smallcase.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["React", "Node.js", "JavaScript", "TypeScript", "MongoDB", "PostgreSQL", "REST APIs", "Redis"],
    companyProblems: ["Executing multi-stock basket orders reliably", "Building real-time portfolio analytics charts", "Integrating broker authentication gateways", "Scaling consumer financial apps"],
    companyInterests: ["Retail investing", "FinTech infrastructure", "Data visualization", "Mobile & web engineering"],
    targetProfiles: ["Full Stack Developer", "Frontend Developer", "Backend Developer", "React Developer"],
    openRoles: [
      {
        title: "Frontend Developer Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["React", "JavaScript", "HTML", "CSS"],
        preferredSkills: ["TypeScript", "Redux", "REST APIs"],
        description: "Build interactive portfolio analytics and investment flows.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Frontend Developer Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "JavaScript", "HTML", "CSS"],
        preferredSkills: ["TypeScript", "Redux"],
        responsibilities: ["Develop responsive React views", "Integrate financial APIs", "Optimize page load speed", "Collaborate with product designers"]
      }
    ]
  },
  {
    companyName: "Ultrahuman",
    website: "https://www.ultrahuman.com/",
    industry: "HealthTech / Wearables",
    companyDescription: "A metabolic health and smart wearable company building Ring AIR and continuous biomarker tracking platforms.",
    companyTags: ["HealthTech", "Wearables", "Consumer Tech", "Analytics"],
    founderName: "Mohit Kumar",
    founderRole: "Founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/mohitkumar1/",
    email: "mohit@ultrahuman.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.ultrahuman.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["React", "Node.js", "Python", "TypeScript", "PostgreSQL", "MongoDB", "REST APIs", "Cloud Computing"],
    companyProblems: ["Processing continuous sleep and recovery telemetry", "Building personalized health insight dashboards", "Scaling global e-commerce and sizing workflows", "Visualizing longitudinal biomarker trends"],
    companyInterests: ["Metabolic health", "Consumer hardware", "Health data analytics", "Full-stack development"],
    targetProfiles: ["Full Stack Developer", "Backend Developer", "Frontend Developer", "Data Engineer"],
    openRoles: [
      {
        title: "Full Stack Web Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["React", "Node.js", "JavaScript", "REST APIs"],
        preferredSkills: ["TypeScript", "Tailwind CSS", "SQL"],
        description: "Build web portals and health telemetry analytics tools.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Full Stack Web Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "Node.js", "JavaScript", "REST APIs"],
        preferredSkills: ["TypeScript", "Tailwind CSS"],
        responsibilities: ["Develop web storefront features", "Build internal analytics tools", "Integrate backend services", "Ensure cross-browser performance"]
      }
    ]
  },
  {
    companyName: "Hasura",
    website: "https://hasura.io/",
    industry: "Developer Tools / Data Infrastructure",
    companyDescription: "A data-access and GraphQL engine company providing instant, secure APIs over enterprise databases.",
    companyTags: ["DevTools", "GraphQL", "Databases", "Open Source"],
    founderName: "Tanmai Gopal",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/tanmai-gopal/",
    email: "tanmai@hasura.io",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://hasura.io/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["TypeScript", "React", "Node.js", "GraphQL", "PostgreSQL", "Docker", "REST APIs", "Cloud Computing"],
    companyProblems: ["Compiling real-time GraphQL queries to SQL", "Building visual schema modeling consoles", "Managing role-based access control at the data layer", "Improving developer onboarding"],
    companyInterests: ["GraphQL & APIs", "Databases", "Open-source developer tools", "Distributed systems"],
    targetProfiles: ["Full Stack Developer", "Frontend Developer", "Backend Developer", "Developer Tools Engineer"],
    openRoles: [
      {
        title: "Developer Console Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["React", "TypeScript", "JavaScript", "SQL"],
        preferredSkills: ["GraphQL", "Node.js", "Docker"],
        description: "Enhance the browser-based database and API management console.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Developer Console Intern",
        education: "B.Tech / B.E. in Computer Science or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "TypeScript", "JavaScript", "SQL"],
        preferredSkills: ["GraphQL", "Node.js"],
        responsibilities: ["Build schema explorer components", "Integrate GraphQL APIs", "Write unit tests", "Improve developer UX"]
      }
    ]
  },
  {
    companyName: "Khatabook",
    website: "https://khatabook.com/",
    industry: "FinTech / MSME SaaS",
    companyDescription: "A digital ledger, invoicing, and business management platform empowering millions of Indian MSMEs.",
    companyTags: ["FinTech", "MSME", "Mobile Tech", "Payments"],
    founderName: "Ravish Naresh",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/ravishnaresh/",
    email: "ravish@khatabook.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://khatabook.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["Java", "Node.js", "React", "JavaScript", "SQL", "MongoDB", "Redis", "REST APIs"],
    companyProblems: ["Building offline-first ledger synchronization", "Simplifying GST invoicing and accounting workflows", "Scaling UPI payment reconciliation", "Designing vernacular-friendly web tools"],
    companyInterests: ["MSME digitization", "FinTech", "Scalable backend systems", "Product engineering"],
    targetProfiles: ["Backend Developer", "Full Stack Developer", "Frontend Developer", "Java Developer"],
    openRoles: [
      {
        title: "Backend Engineering Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["Node.js", "Java", "SQL", "REST APIs"],
        preferredSkills: ["MongoDB", "Redis", "Docker"],
        description: "Build accounting and payment reconciliation APIs for MSMEs.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Backend Engineering Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["Node.js", "Java", "SQL", "REST APIs"],
        preferredSkills: ["MongoDB", "Redis"],
        responsibilities: ["Develop RESTful microservices", "Optimize SQL queries", "Ensure transaction reliability", "Write integration tests"]
      }
    ]
  },
  {
    companyName: "Observe.AI",
    website: "https://www.observe.ai/",
    industry: "Enterprise AI / Voice",
    companyDescription: "An AI-powered conversation intelligence and real-time agent assist platform for enterprise contact centers.",
    companyTags: ["Enterprise AI", "Voice AI", "SaaS", "NLP"],
    founderName: "Swapnil Jain",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/swapniljain/",
    email: "swapnil@observe.ai",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.observe.ai/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["React", "Node.js", "Python", "TypeScript", "MongoDB", "PostgreSQL", "REST APIs", "AWS"],
    companyProblems: ["Visualizing call transcripts and sentiment analytics", "Delivering real-time AI coaching prompts during calls", "Processing millions of audio interactions", "Building enterprise QA dashboards"],
    companyInterests: ["Conversation intelligence", "Enterprise SaaS", "Full-stack web apps", "NLP"],
    targetProfiles: ["Full Stack Developer", "Frontend Developer", "Backend Developer", "Python Developer"],
    openRoles: [
      {
        title: "Frontend Engineering Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["React", "JavaScript", "TypeScript", "CSS"],
        preferredSkills: ["Redux", "REST APIs", "Jest"],
        description: "Build interactive call analytics and transcript player components.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Frontend Engineering Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "JavaScript", "TypeScript", "CSS"],
        preferredSkills: ["Redux", "REST APIs"],
        responsibilities: ["Build audio waveform and transcript UIs", "Integrate analytics APIs", "Optimize React rendering", "Write unit tests"]
      }
    ]
  },
  {
    companyName: "Razorpay",
    website: "https://razorpay.com/",
    industry: "FinTech / Payments",
    companyDescription: "India's leading full-stack payments and business banking platform powering online commerce.",
    companyTags: ["FinTech", "Payments", "B2B SaaS", "APIs"],
    founderName: "Harshil Mathur",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/harshilmathur/",
    email: "harshil@razorpay.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://razorpay.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["React", "JavaScript", "Node.js", "Java", "Go", "SQL", "Redis", "REST APIs"],
    companyProblems: ["Ensuring 99.99% payment gateway uptime", "Simplifying merchant checkout UX", "Automating payroll and business banking payouts", "Detecting real-time payment fraud"],
    companyInterests: ["FinTech infrastructure", "Developer APIs", "High-availability systems", "Payments"],
    targetProfiles: ["Full Stack Developer", "Frontend Developer", "Backend Developer", "SDE-1"],
    openRoles: [
      {
        title: "Frontend Engineering Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["React", "JavaScript", "HTML", "CSS"],
        preferredSkills: ["TypeScript", "Redux", "REST APIs"],
        description: "Build merchant dashboard widgets and checkout UI flows.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Frontend Engineering Intern",
        education: "B.Tech / B.E. in Computer Science or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "JavaScript", "HTML", "CSS"],
        preferredSkills: ["TypeScript", "Redux"],
        responsibilities: ["Develop accessible checkout components", "Integrate payment APIs", "Improve bundle size", "Write automated tests"]
      }
    ]
  },
  {
    companyName: "Groww",
    website: "https://groww.in/",
    industry: "FinTech / Investing",
    companyDescription: "An investment platform making stocks, mutual funds, ETFs, and UPI accessible to millions of Indians.",
    companyTags: ["FinTech", "Investing", "Consumer Tech", "Mobile"],
    founderName: "Lalit Keshre",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/lalitkeshre/",
    email: "lalit@groww.in",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://groww.in/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["React", "JavaScript", "TypeScript", "Java", "Spring Boot", "SQL", "Redis", "REST APIs"],
    companyProblems: ["Streaming real-time market ticks to millions of users", "Building clean and fast order execution UIs", "Scaling concurrent trading hours traffic", "Simplifying financial data visualization"],
    companyInterests: ["Retail investing", "Consumer FinTech", "High-scale web apps", "UI/UX engineering"],
    targetProfiles: ["Frontend Developer", "Backend Developer", "Full Stack Developer", "Java Developer"],
    openRoles: [
      {
        title: "Web Engineering Intern (React)",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["React", "JavaScript", "HTML", "CSS"],
        preferredSkills: ["TypeScript", "Next.js", "WebSockets"],
        description: "Build responsive stock screener and market analytics web pages.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Web Engineering Intern (React)",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "JavaScript", "HTML", "CSS"],
        preferredSkills: ["TypeScript", "Next.js"],
        responsibilities: ["Build interactive charts and screeners", "Optimize Core Web Vitals", "Integrate market APIs", "Collaborate with design teams"]
      }
    ]
  },
  {
    companyName: "BrowserStack",
    website: "https://www.browserstack.com/",
    industry: "Developer Tools / Cloud Testing",
    companyDescription: "A cloud web and mobile testing platform providing instant access to 20,000+ real devices and browsers.",
    companyTags: ["DevTools", "Cloud Testing", "SaaS", "Infrastructure"],
    founderName: "Ritesh Arora",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/ritesharora/",
    email: "ritesh@browserstack.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.browserstack.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["JavaScript", "React", "Node.js", "Ruby", "Python", "Docker", "REST APIs", "WebSockets"],
    companyProblems: ["Streaming low-latency remote browser sessions", "Orchestrating thousands of real mobile devices", "Building automated visual regression dashboards", "Integrating CI/CD testing pipelines"],
    companyInterests: ["Developer tools", "Automated testing", "Cloud infrastructure", "WebRTC & streaming"],
    targetProfiles: ["Full Stack Developer", "Frontend Developer", "Backend Developer", "Software Engineer"],
    openRoles: [
      {
        title: "Full Stack Developer Intern",
        type: "Internship",
        location: "Mumbai",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["JavaScript", "React", "Node.js", "REST APIs"],
        preferredSkills: ["Docker", "SQL", "Testing"],
        description: "Build test reporting dashboards and developer integration tools.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Full Stack Developer Intern",
        education: "B.Tech / B.E. in Computer Science or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["JavaScript", "React", "Node.js", "REST APIs"],
        preferredSkills: ["Docker", "SQL"],
        responsibilities: ["Develop test analytics dashboards", "Build backend APIs", "Debug cross-browser issues", "Write automated tests"]
      }
    ]
  },
  {
    companyName: "Chargebee",
    website: "https://www.chargebee.com/",
    industry: "SaaS / Revenue Operations",
    companyDescription: "A subscription billing and revenue growth management platform powering global SaaS businesses.",
    companyTags: ["SaaS", "FinTech", "Billing", "Enterprise"],
    founderName: "Krish Subramanian",
    founderRole: "Co-founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/krish-subramanian/",
    email: "krish@chargebee.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://www.chargebee.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["Java", "React", "JavaScript", "TypeScript", "SQL", "REST APIs", "Microservices", "Cloud Computing"],
    companyProblems: ["Automating complex subscription invoicing and tax rules", "Building self-serve customer billing portals", "Integrating payment gateways and CRMs", "Scaling multi-currency revenue analytics"],
    companyInterests: ["B2B SaaS", "Subscription economy", "Enterprise APIs", "Full-stack engineering"],
    targetProfiles: ["Full Stack Developer", "Java Developer", "Frontend Developer", "Backend Developer"],
    openRoles: [
      {
        title: "Software Engineer Intern",
        type: "Internship",
        location: "Chennai",
        workMode: "Hybrid",
        experience: "Fresher",
        requiredSkills: ["Java", "JavaScript", "React", "SQL"],
        preferredSkills: ["TypeScript", "REST APIs", "Git"],
        description: "Build subscription management UI components and billing APIs.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Software Engineer Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["Java", "JavaScript", "React", "SQL"],
        preferredSkills: ["TypeScript", "REST APIs"],
        responsibilities: ["Build billing configuration UIs", "Develop REST endpoints", "Write clean unit tests", "Collaborate in Agile sprints"]
      }
    ]
  },
  {
    companyName: "Darwinbox",
    website: "https://darwinbox.com/",
    industry: "HR Tech / Enterprise SaaS",
    companyDescription: "A cloud-based human capital management (HCM) platform automating the entire employee lifecycle for enterprises.",
    companyTags: ["HR Tech", "SaaS", "Enterprise Software", "Cloud"],
    founderName: "Chaitanya Peddi",
    founderRole: "Co-founder & Product Head",
    linkedinUrl: "https://www.linkedin.com/in/chaitanyapeddi/",
    email: "chaitanya@darwinbox.com",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://darwinbox.com/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["Node.js", "React", "JavaScript", "PHP", "MongoDB", "MySQL", "REST APIs", "AWS"],
    companyProblems: ["Configuring dynamic enterprise approval workflows", "Building employee self-service web portals", "Automating payroll and attendance calculations", "Scaling multi-tenant HR analytics"],
    companyInterests: ["Enterprise HR Tech", "Workflow automation", "Full-stack SaaS", "Cloud architecture"],
    targetProfiles: ["Full Stack Developer", "Backend Developer", "Frontend Developer", "Node.js Developer"],
    openRoles: [
      {
        title: "Full Stack Developer Intern",
        type: "Internship",
        location: "Hyderabad",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["Node.js", "React", "JavaScript", "MongoDB"],
        preferredSkills: ["MySQL", "REST APIs", "Git"],
        description: "Develop HR workflow modules and employee portal interfaces.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Full Stack Developer Intern",
        education: "B.Tech / B.E. in Computer Science or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["Node.js", "React", "JavaScript", "MongoDB"],
        preferredSkills: ["MySQL", "REST APIs"],
        responsibilities: ["Develop full-stack HR modules", "Integrate databases", "Build responsive forms", "Test and debug features"]
      }
    ]
  },
  {
    companyName: "Ripplr",
    website: "https://ripplr.in/",
    industry: "Supply Chain Tech / B2B Logistics",
    companyDescription: "A tech-enabled B2B distribution and supply chain platform connecting FMCG brands directly with retailers.",
    companyTags: ["Supply Chain", "Logistics", "B2B", "Analytics"],
    founderName: "Abhishek Nehru",
    founderRole: "Co-founder",
    linkedinUrl: "https://www.linkedin.com/in/abhishek-nehru-6774746/",
    email: "abhishek@ripplr.in",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://ripplr.in/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["React", "Node.js", "Python", "JavaScript", "PostgreSQL", "MongoDB", "REST APIs", "AWS"],
    companyProblems: ["Optimizing last-mile delivery route planning", "Tracking real-time warehouse inventory", "Building retailer order management portals", "Forecasting FMCG demand across pin codes"],
    companyInterests: ["Supply chain optimization", "B2B commerce", "Logistics tech", "Data analytics"],
    targetProfiles: ["Full Stack Developer", "Backend Developer", "Frontend Developer", "Software Engineer"],
    openRoles: [
      {
        title: "Full Stack Developer Intern",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["React", "Node.js", "JavaScript", "SQL"],
        preferredSkills: ["MongoDB", "REST APIs", "Tailwind CSS"],
        description: "Build warehouse operations dashboards and order tracking APIs.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Full Stack Developer Intern",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "Node.js", "JavaScript", "SQL"],
        preferredSkills: ["MongoDB", "REST APIs"],
        responsibilities: ["Build logistics tracking UIs", "Develop REST APIs", "Work with SQL/NoSQL databases", "Debug operational workflows"]
      }
    ]
  },
  {
    companyName: "FirstClub",
    website: "https://firstclub.site/",
    industry: "Quick Retail / Consumer Tech",
    companyDescription: "A curated members-only quick-commerce platform delivering high-trust fresh and gourmet essentials.",
    companyTags: ["Quick Commerce", "RetailTech", "Consumer Tech", "Mobile"],
    founderName: "Ayyappan Rajagopal",
    founderRole: "Founder & CEO",
    linkedinUrl: "https://www.linkedin.com/in/ayyappanrajagopal/",
    email: "ayyappan@firstclub.site",
    emailType: "pattern_inferred",
    emailStatus: "mx_verified",
    emailSourceUrl: "https://firstclub.site/",
    sourceType: "official_website",
    lastVerifiedAt: new Date().toISOString(),
    companyTechnologies: ["React", "Node.js", "TypeScript", "JavaScript", "PostgreSQL", "Redis", "REST APIs", "AWS"],
    companyProblems: ["Managing dark-store inventory freshness in real time", "Building fast catalog browsing and checkout flows", "Optimizing hyperlocal rider dispatch", "Personalizing member product discovery"],
    companyInterests: ["Quick commerce", "Consumer experience", "Supply chain tech", "Full-stack engineering"],
    targetProfiles: ["Full Stack Developer", "Backend Developer", "Frontend Developer", "Software Engineer"],
    openRoles: [
      {
        title: "Software Engineer Intern (Full Stack)",
        type: "Internship",
        location: "Bengaluru",
        workMode: "On-site",
        experience: "Fresher",
        requiredSkills: ["React", "Node.js", "JavaScript", "SQL"],
        preferredSkills: ["TypeScript", "Redis", "REST APIs"],
        description: "Build catalog management tools and dark-store operations dashboards.",
        status: "sample"
      }
    ],
    roleRequirements: [
      {
        roleTitle: "Software Engineer Intern (Full Stack)",
        education: "B.Tech / B.E. or equivalent",
        minimumExperience: "Fresher",
        requiredSkills: ["React", "Node.js", "JavaScript", "SQL"],
        preferredSkills: ["TypeScript", "Redis"],
        responsibilities: ["Develop internal store tools", "Build REST APIs", "Optimize database queries", "Ship user-facing web features"]
      }
    ]
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('Connected to MongoDB');

    // Clear existing data (only startups and founders)
    await Startup.deleteMany({});
    await Founder.deleteMany({});
    console.log('Cleared existing startups and founders');

    // Insert startups
    const startupDocs = sampleSeedRecords.map(record => ({
      name: record.companyName,
      website: record.website,
      industry: record.industry,
      description: record.companyDescription,
      location: record.openRoles?.[0]?.location || 'India',
      products: record.companyTags,
      careersPage: record.website + '/careers',
      foundedYear: new Date(record.lastVerifiedAt).getFullYear(),
      teamSize: '100-1000',
      fundingStage: 'Growth',
      tags: record.companyTags,
      companyTechnologies: record.companyTechnologies,
      companyProblems: record.companyProblems,
      companyInterests: record.companyInterests,
      targetProfiles: record.targetProfiles,
      openRoles: record.openRoles,
      roleRequirements: record.roleRequirements,
      sourceUrls: [
        { field: 'website', url: record.website, accessedAt: new Date(record.lastVerifiedAt) },
        { field: 'careers', url: record.website + '/careers', accessedAt: new Date(record.lastVerifiedAt) }
      ],
      emailDiscoveryStatus: 'not_attempted',
      emailVerificationStatus: 'unverified',
      dataQualityScore: 90
    }));

    const createdStartups = await Startup.insertMany(startupDocs);
    console.log(`Inserted ${createdStartups.length} startups`);

    // Create startup map for founder linking
    const startupMap = new Map();
    createdStartups.forEach(s => startupMap.set(s.name, s._id));

    // Map sourceType to valid emailSource enum values
    const sourceTypeToEmailSource = {
      official_website: 'company_website',
      publicly_listed: 'publicly_listed',
      pattern_inferred: 'pattern_inferred',
      verified: 'verified',
      unknown: 'unknown'
    };

    const founderDocs = sampleSeedRecords.map(record => {
      const startupId = startupMap.get(record.companyName);
      if (!startupId) return null;

      const emailSource = sourceTypeToEmailSource[record.sourceType] || 'unknown';

      return {
        startup: startupId,
        name: record.founderName,
        role: record.founderRole,
        bio: `${record.founderRole} at ${record.companyName}. ${record.companyDescription}`,
        professionalLinks: {
          linkedin: record.linkedinUrl || undefined,
          twitter: undefined,
          github: undefined,
          personalWebsite: undefined
        },
        contactEmail: record.email || undefined,
        emailType: record.emailType,
        emailSource,
        emailDiscoveryStatus: record.emailStatus === 'mx_verified' ? 'mx_verified' : 'publicly_listed',
        emailVerificationStatus: 'syntax_valid',
        sourceUrls: [
          { field: 'website', url: record.website, accessedAt: new Date(record.lastVerifiedAt) },
          { field: 'linkedin', url: record.linkedinUrl, accessedAt: new Date(record.lastVerifiedAt) }
        ],
        dataQualityScore: 85
      };
    }).filter(f => f !== null);

    const createdFounders = await Founder.insertMany(founderDocs);
    console.log(`Inserted ${createdFounders.length} founders`);

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seedDatabase();