// Muhammad Shaf's photograph has ONE reference (here). To replace it in
// future, overwrite src/assets/team/muhammad-shaf.jpg — every place his
// photo appears updates automatically. Exact supplied image; resize/
// compression only, appearance never altered.
import muhammadShafPhoto from '../assets/team/muhammad-shaf.jpg';
import areebaPhoto from '../assets/team/areeba.jpg';
import maryamZahraPhoto from '../assets/team/maryam-zahra.jpg';
import inshaPhoto from '../assets/team/insha.jpg';
import abeehaFarrukhPhoto from '../assets/team/abeeha-farrukh.jpg';
import nadiaPhoto from '../assets/team/nadia.jpg';

/**
 * Team content — transcribed from the official team reference document.
 * Names are spelled exactly as supplied; where the document gives a first
 * name only, only the first name is shown. Roles are limited to Team Lead,
 * Co-Leader and Team Member. Photographs are the actual supplied photos.
 */
export interface TeamMember {
  name: string;
  role: 'Team Lead' | 'Co-Leader' | 'Team Member';
  photo: string;
  photoAlt: string;
  education: string;
  bio: string;
  skills: string[];
  highlight?: string;
}

export const teamLead: TeamMember = {
  name: 'Muhammad Shaf',
  role: 'Team Lead',
  photo: muhammadShafPhoto,
  photoAlt: 'Portrait of Muhammad Shaf',
  education: 'BS Artificial Intelligence (1st semester), Riphah International University, Faisalabad',
  bio: 'Founder & CEO of ST-SOLUTIONS. Builds AI-powered products and automation, including NEXORA, SCAI, Shaf Nexus AI and SHIELD-X. Completed a cybersecurity internship.',
  skills: ['Python & JavaScript', 'React / Node.js', 'REST APIs', 'Generative & Agentic AI', 'AI Agents', 'Databases', 'Cybersecurity & Networking', 'n8n Automation'],
  highlight: 'Certifications: Generative AI (SMIT) · Cybersecurity (SMIT) · Networking Basics (Cisco). Goal: build innovative, intelligent and scalable solutions.',
};

export const coLeader: TeamMember = {
  name: 'Areeba',
  role: 'Co-Leader',
  photo: areebaPhoto,
  photoAlt: 'Portrait of Areeba',
  education: 'BS Computer Science, IIUI — AI specialization',
  bio: 'Full-stack and AI developer. Final-year project: a health and nutrition application. Co-Leader at the Generative AI & Agentic AI Hackathon.',
  skills: ['Python / Java / JavaScript', 'Flutter', 'Node.js & Backend', 'REST APIs & DB Design', 'Authentication Systems', 'AI / LLM Integration', 'Backup & Recovery'],
};

export const teamMembers: TeamMember[] = [
  {
    name: 'Maryam Zahra',
    role: 'Team Member',
    photo: maryamZahraPhoto,
    photoAlt: 'Portrait of Maryam Zahra',
    education: 'BS Information Technology (3rd semester), MNS University of Agriculture, Multan',
    bio: 'Interested in web development and artificial intelligence, with experience in video editing.',
    skills: ['C++', 'OOP', 'AI Prompt Engineering', 'Generative AI', 'Video Editing'],
  },
  {
    name: 'Insha',
    role: 'Team Member',
    photo: inshaPhoto,
    photoAlt: 'Portrait of Insha',
    education: 'BS Information Technology (3rd semester), MNS University of Agriculture, Multan',
    bio: 'Works across programming, generative AI and graphic design. Holds Cisco Introduction to Cybersecurity; pursuing CS50 Cybersecurity.',
    skills: ['Python', 'C++', 'OOP', 'Prompt Engineering', 'Generative & Agentic AI', 'Graphic Design'],
  },
  {
    name: 'Abeeha Farrukh',
    role: 'Team Member',
    photo: abeehaFarrukhPhoto,
    photoAlt: 'Portrait of Abeeha Farrukh',
    education: 'BS Statistics (3rd semester), Sargodha',
    bio: 'Data-focused developer interested in statistics, data analysis and machine learning. Volunteer mentor at Stanford Code in Place X, and scored 8/9 on Harvard CS50 Puzzle Day. Her goal is to bridge statistical thinking with clean Python logic.',
    skills: ['Python', 'C & JavaScript', 'Data Analysis', 'NumPy / Pandas', 'Matplotlib / Seaborn / Plotly', 'Scikit-Learn'],
    highlight: 'Volunteer mentor, Stanford Code in Place X · Harvard CS50 Puzzle Day: 8/9.',
  },
  {
    name: 'Nadia',
    role: 'Team Member',
    photo: nadiaPhoto,
    photoAlt: 'Portrait of Nadia',
    education: 'BS Mathematics (3rd semester)',
    bio: 'Interested in data and AI. Coursework includes MS Office and Data Analyst training; currently pursuing Generative AI & Agentic AI.',
    skills: ['Python', 'Database Management', 'Data Analysis', 'Generative AI'],
  },
];

/**
 * Featured products & projects shown on Our Team.
 * SHIELD-X is a team collaboration (not a solo product). King Eyewear
 * Fashion details are intentionally minimal until official information,
 * imagery and a link are supplied — nothing here is invented.
 */
export interface FeaturedProject {
  name: string;
  category: string;
  description: string;
  contributors?: string;
  status?: string;
  link?: { label: string; href: string; external?: boolean };
}

export const featuredProjects: FeaturedProject[] = [
  {
    name: 'SHIELD-X',
    category: 'Application Security · DevSecOps',
    description:
      'AI-assisted application security platform. Its scanner, VibeGuard, analyzes authorized Git repositories with evidence-based security scanning, and AI explains findings with practical remediation guidance.',
    contributors:
      'Team collaboration — Muhammad Shaf (Team Lead), Areeba (Co-Leader), with Maryam Zahra, Insha, Abeeha Farrukh and Nadia.',
    status: 'Hackathon prototype in active development.',
    link: { label: 'About SHIELD-X', href: '#/about' },
  },
  {
    name: 'King Eyewear Fashion',
    category: 'Fashion · Eyewear',
    description:
      'Eyewear fashion product/project by Muhammad Shaf (ST-SOLUTIONS).',
    // Link and imagery to be added when supplied.
  },
];
