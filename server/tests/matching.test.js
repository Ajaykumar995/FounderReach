import { calculateMatchScore, rankRecommendations } from '../services/matchingService.js';

const mockUserProfile = {
  skills: ['Payment Gateway', 'Payment Links', 'JavaScript', 'React', 'Node.js', 'MongoDB', 'TypeScript'],
  preferredRoles: ['Software Engineer', 'Full Stack Developer', 'Backend Developer', 'Co-founder', 'CEO'],
  interests: ['FinTech', 'SaaS', 'DevTools', 'Payments'],
  preferredLocations: ['Bangalore', 'Remote'],
  remotePreference: 'any',
  experience: [
    { role: 'Software Engineer Intern', company: 'Tech Corp', description: 'Built React applications with Node.js backend' },
    { role: 'Frontend Developer', company: 'StartupXYZ', description: 'Developed user interfaces using React and TypeScript' }
  ],
  projects: [
    { name: 'E-commerce Platform', description: 'Full stack e-commerce app with React, Node.js, MongoDB', technologies: ['React', 'Node.js', 'MongoDB'] },
    { name: 'Payment Integration', description: 'Integrated Razorpay payment gateway', technologies: ['JavaScript', 'Razorpay', 'Node.js', 'Payment Gateway', 'Payment Links'] }
  ]
};

const mockStartup = {
  _id: { toString: () => 'startup1' },
  name: 'Razorpay',
  industry: 'FinTech',
  description: 'India\'s leading payments platform providing payment gateway, payment links, and banking solutions for businesses.',
  location: 'Bangalore, Karnataka',
  products: ['Payment Gateway', 'Payment Links', 'RazorpayX', 'Razorpay Capital'],
  companyTechnologies: ['Payment Gateway', 'Payment Links', 'JavaScript', 'React'],
  openRoles: [
    {
      title: 'Software Engineer Intern',
      type: 'Internship',
      location: 'Bangalore',
      workMode: 'Hybrid',
      experience: '0-1 years',
      requiredSkills: ['JavaScript', 'React'],
      preferredSkills: ['Node.js'],
      description: 'Build React applications with Node.js backend',
      status: 'sample'
    }
  ],
  roleRequirements: {
    education: ['B.Tech', 'B.E']
  },
  sourceUrls: [],
  emailDiscoveryStatus: 'not_attempted',
  emailVerificationStatus: 'unverified',
  dataQualityScore: 0,
  toObject: () => ({
    _id: 'startup1',
    name: 'Razorpay',
    industry: 'FinTech',
    description: 'India\'s leading payments platform providing payment gateway, payment links, and banking solutions for businesses.',
    location: 'Bangalore, Karnataka',
    products: ['Payment Gateway', 'Payment Links', 'RazorpayX', 'Razorpay Capital'],
    companyTechnologies: ['Payment Gateway', 'Payment Links', 'JavaScript', 'React']
  })
};

const mockFounder = {
  startup: 'startup1',
  name: 'Harshil Mathur',
  role: 'Co-founder & CEO',
  background: {
    education: [{ degree: 'B.Tech', institution: 'IIT Roorkee', year: 2014 }],
    experience: [{ role: 'Software Engineer', company: 'Microsoft', description: 'Built scalable systems' }]
  },
  professionalLinks: { linkedin: 'https://linkedin.com/in/harshilmathur' }
};

const mockStartup2 = {
  _id: { toString: () => 'startup2' },
  name: 'Freshworks',
  industry: 'SaaS',
  description: 'Customer engagement software company providing CRM, ITSM, and customer support solutions.',
  location: 'Chennai, Tamil Nadu',
  products: ['Freshdesk', 'Freshsales', 'Freshservice'],
  openRoles: [
    {
      title: 'Software Engineer',
      type: 'Full-time',
      location: 'Chennai',
      workMode: 'Remote',
      experience: '2-4 years',
      requiredSkills: ['JavaScript', 'React', 'SQL'],
      preferredSkills: ['TypeScript'],
      description: 'Build scalable SaaS products',
      status: 'active'
    }
  ],
  roleRequirements: {
    education: ['B.Tech', 'B.E']
  },
  sourceUrls: [],
  emailDiscoveryStatus: 'not_attempted',
  emailVerificationStatus: 'unverified',
  dataQualityScore: 0,
  toObject: () => ({
    _id: 'startup2',
    name: 'Freshworks',
    industry: 'SaaS',
    description: 'Customer engagement software company providing CRM, ITSM, and customer support solutions.',
    location: 'Chennai, Tamil Nadu',
    products: ['Freshdesk', 'Freshsales', 'Freshservice']
  })
};

const mockFounder2 = {
  startup: 'startup2',
  name: 'Girish Mathrubootham',
  role: 'Founder & CEO',
  background: {
    education: [{ degree: 'MBA', institution: 'IIM', year: 2010 }],
    experience: [{ role: 'Product Manager', company: 'Zoho', description: 'Built SaaS products' }]
  },
  professionalLinks: { linkedin: 'https://linkedin.com/in/girishmathrubootham' }
};

describe('Matching Service', () => {
  test('calculateMatchScore returns valid new API structure', () => {
    const result = calculateMatchScore(mockUserProfile, mockStartup, mockFounder);

    expect(result).toHaveProperty('overallMatchScore');
    expect(result).toHaveProperty('companyFitScore');
    expect(result).toHaveProperty('roleFitScore');
    expect(result).toHaveProperty('matchedSkills');
    expect(result).toHaveProperty('missingSkills');
    expect(result).toHaveProperty('matchingReasons');
    expect(result).toHaveProperty('recommendedRole');
    expect(result).toHaveProperty('matchBreakdown');
    expect(result.overallMatchScore).toBeGreaterThanOrEqual(0);
    expect(result.overallMatchScore).toBeLessThanOrEqual(100);
    expect(Array.isArray(result.matchingReasons)).toBe(true);
    expect(Array.isArray(result.matchedSkills)).toBe(true);
    expect(Array.isArray(result.missingSkills)).toBe(true);
  });

  test('skills match works correctly', () => {
    const result = calculateMatchScore(mockUserProfile, mockStartup, mockFounder);
    expect(result.companyFitScore).toBeGreaterThan(0);
  });

  test('role match works correctly', () => {
    const result = calculateMatchScore(mockUserProfile, mockStartup, mockFounder);
    expect(result.roleFitScore).toBeGreaterThanOrEqual(0);
    expect(result.recommendedRole).toBeDefined();
    expect(result.recommendedRole.matchScore).toBeDefined();
  });

  test('industry match works correctly', () => {
    const result = calculateMatchScore(mockUserProfile, mockStartup, mockFounder);
    expect(result.matchBreakdown.industry.score).toBeDefined();
    expect(result.matchBreakdown.industry.weight).toBeDefined();
  });

  test('location match works correctly', () => {
    const result = calculateMatchScore(mockUserProfile, mockStartup, mockFounder);
    expect(result.matchBreakdown.location.score).toBeDefined();
    expect(result.matchBreakdown.location.weight).toBeDefined();
  });

  test('experience match works correctly', () => {
    const result = calculateMatchScore(mockUserProfile, mockStartup, mockFounder);
    expect(result.matchBreakdown.experience.score).toBeDefined();
    expect(result.matchBreakdown.experience.weight).toBeDefined();
  });

  test('rankRecommendations sorts by match score descending', () => {
    const startups = [mockStartup, mockStartup2];
    const founders = [mockFounder, mockFounder2];

    const ranked = rankRecommendations(mockUserProfile, startups, founders);

    expect(ranked.length).toBe(2);
    expect(ranked[0].overallMatchScore).toBeGreaterThanOrEqual(ranked[1].overallMatchScore);
  });

  test('handles missing user profile data gracefully', () => {
    const emptyProfile = {
      skills: [],
      preferredRoles: [],
      interests: [],
      preferredLocations: [],
      remotePreference: 'any',
      experience: [],
      projects: []
    };

    const result = calculateMatchScore(emptyProfile, mockStartup, mockFounder);
    // With empty profile, overallMatchScore should be low (not 0 since there's still company data to match against)
    expect(result.overallMatchScore).toBeGreaterThanOrEqual(0);
    expect(result.overallMatchScore).toBeLessThanOrEqual(20); // Should be low due to empty profile
    expect(result.matchingReasons).toContain('Basic profile match - complete your profile for better recommendations');
  });

  test('handles missing startup data gracefully', () => {
    const minimalStartup = { name: 'Test', industry: '', description: '', location: '', products: [], openRoles: [], roleRequirements: {} };
    const result = calculateMatchScore(mockUserProfile, minimalStartup, null);
    expect(result.overallMatchScore).toBeGreaterThanOrEqual(0);
    expect(result.overallMatchScore).toBeLessThanOrEqual(100);
  });

  test('weights sum to 1', () => {
    const result = calculateMatchScore(mockUserProfile, mockStartup, mockFounder);
    const totalWeight = Object.values(result.matchBreakdown).reduce((sum, b) => sum + b.weight, 0);
    expect(totalWeight).toBeCloseTo(1, 2);
  });
});