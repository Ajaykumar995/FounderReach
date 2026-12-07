const WEIGHTS = {
  skills: 0.25,
  projects: 0.20,
  role: 0.25,
  industry: 0.15,
  location: 0.10,
  experience: 0.05
};

function normalizeString(str) {
  if (!str) return '';
  if (typeof str !== 'string') return String(str).toLowerCase().trim();
  return str.toLowerCase().trim();
}

function normalizeArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map(normalizeString).filter(Boolean);
}

// ---- COMPANY MATCHING ----

function calculateSkillsMatch(userSkills, startupData) {
  if (!userSkills || userSkills.length === 0) return { score: 0, matched: [], missing: [], details: 'No user skills provided' };

  const startupSkills = [
    ...(startupData.companyTechnologies || []),
    ...(startupData.industry ? [startupData.industry] : []),
  ].map(normalizeString).filter(Boolean);

  const userSkillsNorm = normalizeArray(userSkills);
  const matched = userSkillsNorm.filter(skill => startupSkills.some(s => s.includes(skill) || skill.includes(s)));
  const missing = userSkillsNorm.filter(skill => !startupSkills.some(s => s.includes(skill) || skill.includes(s)));

  const score = userSkillsNorm.length > 0 ? (matched.length / userSkillsNorm.length) * 100 : 0;

  return {
    score: Math.round(score),
    matched,
    missing,
    details: matched.length > 0
      ? `Matched ${matched.length} of ${userSkillsNorm.length} skills: ${matched.join(', ')}${missing.length > 0 ? `, missing: ${missing.join(', ')}` : ''}`
      : `No skill matches found${missing.length > 0 ?`, all ${userSkillsNorm.length} skills are missing` : ''}`
  };
}

function calculateProjectsMatch(userProjects, startupData) {
  if (!userProjects || userProjects.length === 0) return { score: 0, matched: [], missing: [], details: 'No user projects provided' };

  const problemKeywords = normalizeArray(startupData.companyProblems);
  let matched = [];
  let missing = [];

  userProjects.forEach(project => {
    const projText = `${project.name} ${project.description} ${(project.technologies || [])}`.toLowerCase();
    const projMatched = problemKeywords.filter(kw => projText.includes(kw));
    if (projMatched.length > 0) {
      matched.push(...projMatched);
    }
  });

  // All user project keywords not found in problems are "missing" as problem-addressing capability
  const allProjectKeywords = normalizeArray(
    userProjects.map(p => `${p.name} ${p.description} ${(p.technologies || [])}`.split(/\s+/).filter(w => w.length > 2).join(' '))
  );
  missing = allProjectKeywords.filter(kw => !problemKeywords.includes(kw));

  const score = userProjects.length > 0 ? (matched.length / userProjects.length) * 100 : 0;

  return {
    score: Math.round(score),
    matched: [...new Set(matched)],
    missing: missing.slice(0, 5),
    details: matched.length > 0
      ? `Projects match ${matched.length} of ${userProjects} project(s) to company problems${missing.length > 0 ?`, ${missing.length} project capabilities not directly addressed` : ''}`
      : `No project-to-problem matches found${userProjects.length > 0 ?`, ${userProjects.length} project(s) submitted` : ''}`
  };
}

function calculateInterestsMatch(userInterests, startupData) {
  if (!userInterests || userInterests.length === 0) return { score: 0, matched: [], missing: [], details: 'No user interests provided' };

  const userInterestsNorm = normalizeArray(userInterests) || [];
  const startupInterestsNorm = normalizeArray(startupData?.companyInterests) || [];

  const matched = userInterestsNorm.filter(interest =>
    typeof interest === 'string' &&
    startupInterestsNorm.some(kw => typeof kw === 'string' && (kw.includes(interest) || interest.includes(kw)))
  );

  // Also check against industry
  const industryNorm = normalizeString(startupData?.industry);
  const industryMatched = userInterestsNorm.filter(interest =>
    typeof interest === 'string' &&
    typeof industryNorm === 'string' &&
    (industryNorm.includes(interest) || interest.includes(industryNorm))
  );

  const allMatched = [...new Set([...matched, ...industryMatched])];
  const missing = userInterestsNorm.filter(interest =>
    typeof interest === 'string' &&
    (!startupInterestsNorm.includes(interest) && !(industryNorm && (industryNorm.includes(interest) || interest.includes(industryNorm))))
  );

  const score = userInterestsNorm.length > 0 ? (allMatched.length / userInterestsNorm.length) * 100 : 0;

  return {
    score: Math.round(score),
    matched: allMatched,
    missing: missing.slice(0, 5),
    details: matched.length > 0
      ? `Interests match: ${matched.join(', ')}${industryMatched.length > 0 ? ` and industry: ${industryMatched.join(', ')}` : ''}${missing.length > 0 ?`, ${missing.length} interests not aligned` : ''}`
      : `No interest matches found${industryMatched.length > 0 ?`, industry alignment: ${industryMatched.join(', ')}` : ``}`
  };
}

function calculateTargetProfilesMatch(userProfile, startupData) {
  if (!startupData.targetProfiles || startupData.targetProfiles.length === 0) return { score: 50, matched: [], missing: [], details: 'No target profiles defined for this startup' };

  const userRole = userProfile.preferredRoles?.[0] || '';
  const userSkills = normalizeArray(userProfile.skills);
  const targetNorm = startupData.targetProfiles.map(normalizeString);

  const matched = targetNorm.filter(target =>
    userRole && (target.includes(userRole) || userRole.includes(target))
  );

  // Also check skills against targets
  const skillsMatched = userSkills.filter(skill =>
    targetNorm.some(target => target.includes(skill) || skill.includes(target))
  );

  const allMatched = [...new Set([...matched, ...skillsMatched.map(s => s.toLowerCase())])];
  const missing = targetNorm.filter(target =>
    !matched.some(m => m.includes(target) || target.includes(m)) &&
    !skillsMatched.some(s => s.toLowerCase().includes(target) || target.includes(s.toLowerCase()))
  );

  const score = targetNorm.length > 0 ? (allMatched.length / targetNorm.length) * 100 : 100;

  return {
    score: Math.round(score),
    matched: allMatched.length > 0 ? allMatched.slice(0, 4) : [],
    missing: missing.slice(0, 4),
    details: matched.length > 0
      ? `Target profile match: ${matched.join(', ')}${skillsMatched.length > 0 ? `, skills: ${skillsMatched.join(', ')}` : ''}`
      : `No target profile match${skillsMatched.length > 0 ?`, but ${skillsMatched.length} skills align with targets` : ``}`
  };
}

// ---- ROLE MATCHING ----

function calculateRoleFit(userProfile, openRoles, roleRequirements) {
  if (!openRoles || openRoles.length === 0) return { score: 0, matched: [], missing: [], details: 'No open roles defined', recommendedRole: null };

  // Find the most relevant role (highest match score)
  let bestRole = null;
  let bestScore = -1;

  openRoles.forEach(role => {
    let roleScore = 0;
    let roleMatched = [];
    let roleMissing = [];
    let roleDetails = [];

    // 1. Skills match: requiredSkills + preferredSkills
    const roleRequiredNorm = normalizeArray(role.requiredSkills);
    const rolePreferredNorm = normalizeArray(role.preferredSkills);
    const userSkillsNorm = normalizeArray(userProfile.skills || []);

    const requiredMatched = userSkillsNorm.filter(skill => roleRequiredNorm.some(r => r.includes(skill) || skill.includes(r)));
    const preferredMatched = userSkillsNorm.filter(skill => rolePreferredNorm.some(r => r.includes(skill) || skill.includes(r)));
    const allSkillsMatched = [...new Set([...requiredMatched, ...preferredMatched])];

    const requiredMissing = userSkillsNorm.filter(skill => !roleRequiredNorm.includes(skill) && !rolePreferredNorm.includes(skill));
    const preferredMissing = []; // preferred skills are optional

    roleMatched = [...new Set([...requiredMatched, ...preferredMatched])];
    roleMissing = requiredMissing.slice(0, 5);

    const skillsScore = userSkillsNorm.length > 0 ? (roleMatched.length / userSkillsNorm.length) * 100 : 0;
    roleScore += skillsScore * 0.40;

    // 2. Experience match
    const userExperience = userProfile.experience || [];
    const roleExperience = role.experience || '';
    if (userExperience.length > 0 && roleExperience) {
      const userExpNorm = normalizeArray(userExperience).map(e => e.toLowerCase());
      const expMatched = userExpNorm.filter(exp => roleExperience.toLowerCase().includes(exp));
      const expMissing = userExpNorm.filter(exp => !roleExperience.toLowerCase().includes(exp));

      const expScore = expMatched.length / userExperience.length * 100;
      roleScore += expScore * 0.25;

      roleDetails.push(`Experience: ${expMatched.length} of ${userExperience.length} experience matches`);
      if (expMissing.length > 0) {
        roleMissing.push(...expMissing.slice(0, 3));
      }
    } else if (userExperience.length > 0 && !roleExperience) {
      roleScore += 50 * 0.25; // No explicit requirement, experience considered relevant
      roleDetails.push('Experience match: no specific experience requirement (fresher-friendly)');
    }

    // 3. Education match (from roleRequirements)
    let educationMatchScore = 0;
    if (roleRequirements && roleRequirements.education) {
      const eduReq = normalizeArray(roleRequirements.education);
      const userEducation = userProfile.education || [];
      const eduMatched = userEducation.filter(edu => eduReq.some(r => r.includes(edu) || edu.includes(r)));
      educationMatchScore = userEducation.length > 0 ? (eduMatched.length / userEducation.length) * 100 : 0;
      roleScore += educationMatchScore * 0.15;

      if (eduMatched.length > 0) {
        roleMatched.push(...eduMatched);
      }
    } else {
      // No education requirement - bonus for flexibility
      roleScore += 40 * 0.15;
      roleDetails.push('No specific education requirement');
    }

    // 4. Role type alignment with preferred roles
    const userPreferredNorm = normalizeArray(userProfile.preferredRoles || []);
    const roleTitleNorm = normalizeString(role.title);
    const roleTypeMatch = userPreferredNorm.some(pref => roleTitleNorm.includes(pref) || pref.includes(roleTitleNorm));
    if (roleTypeMatch) {
      roleScore += 30 * 0.10;
    }

    // 5. Location match
    const userLocations = normalizeArray(userProfile.preferredLocations || []);
    const roleLocation = normalizeString(role.location || '');
    const locationMatched = userLocations.some(loc => roleLocation.includes(loc) || loc.includes(roleLocation));
    if (locationMatched) {
      roleScore += 30 * 0.05;
    }

    // 6. Experience level match
    const userExpLevel = userProfile.experience && userProfile.experience.length > 0 ? userProfile.experience[0]?.experience || '': '';
    const expLevelMatch = role.experience && role.experience.toLowerCase().includes(userExpLevel.toLowerCase()) || userExpLevel.toLowerCase().includes(role.experience?.toLowerCase() || '');
    if (expLevelMatch) {
      roleScore += 20 * 0.05;
    }

    // Only consider this role if it has a higher score than current best
    if (roleScore > bestScore) {
      bestScore = roleScore;
      bestRole = {
        ...role,
        matchScore: Math.round(roleScore),
        matchedSkills: roleMatched,
        missingSkills: roleMissing,
        details: roleDetails.join('. ')
      };
    }
  });

  const finalScore = bestScore >= 0 ? Math.round(bestScore) : 0;
  const recommendedRole = bestRole || {
    ...openRoles[0],
    matchScore: 0,
    matchedSkills: [],
    missingSkills: [],
    details: 'No suitable role found',
    status: openRoles[0]?.status || 'sample'
  };

  return {
    score: finalScore,
    matched: bestRole ? bestRole.matchedSkills : [],
    missing: bestRole ? bestRole.missingSkills : [],
    details: bestRole ? bestRole.details : 'No open roles available',
    recommendedRole: {
      ...bestRole,
      status: bestRole?.status || 'sample'
    }
  };
}

function calculateIndustryMatch(userInterests, industry, description) {
  if (!userInterests || userInterests.length === 0) return { score: 0, matched: [], details: 'No user interests provided' };

  const userInterestsNorm = normalizeArray(userInterests);
  const industryNorm = normalizeString(industry);

  const matched = userInterestsNorm.filter(interest =>
    industryNorm && (industryNorm.includes(interest) || interest.includes(industryNorm))
  );

  const score = userInterestsNorm.length > 0 ? (matched.length / userInterestsNorm.length) * 100 : 0;

  return {
    score: Math.round(score),
    matched,
    details: matched.length > 0
      ? `Industry interest: ${matched.join(', ')}`
      : `No industry interest match`
  };
}

function calculateLocationMatch(userPreferredLocations, location, remotePreference) {
  if (!userPreferredLocations || userPreferredLocations.length === 0) return { score: 0, matched: [], details: 'No preferred locations provided' };

  const userLocations = normalizeArray(userPreferredLocations);
  const locationNorm = normalizeString(location);

  const matched = userLocations.filter(loc => locationNorm.includes(loc) || loc.includes(locationNorm));

  const score = userLocations.length > 0 ? (matched.length / userLocations.length) * 100 : 0;

  return {
    score: Math.round(score),
    matched,
    details: matched.length > 0
      ? `Location: ${matched.join(', ')}`
      : `No location match${remotePreference && remotePreference !== 'any' ? ` (remote preference: ${remotePreference})` : ''}`
  };
}

function calculateExperienceMatch(experience, projects, background, description) {
  if (!experience || experience.length === 0) return { score: 0, matched: [], details: 'No experience provided' };

  const userExpNorm = normalizeArray(experience).map(e => e.toLowerCase());
  let matched = [];
  let missing = [];

  // Match experience roles against each other
  userExpNorm.forEach(exp => {
    if (exp && exp.length > 0) {
      // Simple match: if experience keywords overlap
      matched.push(exp);
    }
  });

  const score = userExpNorm.length > 0 ? (matched.length / userExpNorm.length) * 100 : 0;

  return {
    score: Math.round(score),
    matched: [...new Set(matched)],
    details: matched.length > 0
      ? `Experience: ${matched.length} of ${userExpNorm.length} experience matches`
      : `No experience match`
  };
}

// ---- MAIN MATCHING FUNCTION ----

export function calculateMatchScore(userProfile, startup, founder) {
  // 1. Calculate individual dimension scores
  const skillsResult = calculateSkillsMatch(userProfile.skills, startup); // 25%
  const projectsResult = calculateProjectsMatch(userProfile.projects, startup); // 20%
  const roleResult = calculateRoleFit(userProfile, startup.openRoles, startup.roleRequirements); // 25%

  // Combined industry and interests
  const industryInterestsResult = calculateInterestsMatch(userProfile.interests, startup); // 15%

  const locationResult = calculateLocationMatch(userProfile.preferredLocations, startup.location, userProfile.remotePreference); // 10%
  const experienceResult = calculateExperienceMatch(userProfile.experience, userProfile.projects, founder?.background, startup.description); // 5%

  // 2. Overall weighted score
  const overallMatchScore = Math.round(
    skillsResult.score * WEIGHTS.skills +
    projectsResult.score * WEIGHTS.projects +
    roleResult.score * WEIGHTS.role +
    industryInterestsResult.score * WEIGHTS.industry +
    locationResult.score * WEIGHTS.location +
    experienceResult.score * WEIGHTS.experience
  );

  // Maintain sub-scores for UI breakdown
  const companyFitScore = Math.round((skillsResult.score * WEIGHTS.skills + projectsResult.score * WEIGHTS.projects) / (WEIGHTS.skills + WEIGHTS.projects) * 100);
  const roleFitScore = roleResult.score;

  // 3. Compile all matching reasons
  const allReasons = [];
  if (skillsResult.matched.length > 0) allReasons.push(`Skills match: ${skillsResult.matched.join(', ')}`);
  if (projectsResult.matched.length > 0) allReasons.push(`Projects address company problems: ${projectsResult.matched.join(', ')}`);
  if (roleResult.matched.length > 0) allReasons.push(`Role alignment: ${roleResult.matched.join(', ')}`);
  if (industryInterestsResult.matched.length > 0) allReasons.push(`Industry/Interest match: ${industryInterestsResult.matched.join(', ')}`);
  if (locationResult.matched.length > 0) allReasons.push(`Location: ${locationResult.matched.join(', ')}`);
  if (experienceResult.matched.length > 0) allReasons.push(`Experience: ${experienceResult.details}`);

  if (allReasons.length === 0) allReasons.push('Basic profile match - complete your profile for better recommendations');

  return {
    overallMatchScore: Math.max(0, Math.min(100, overallMatchScore)),
    companyFitScore: Math.max(0, Math.min(100, companyFitScore)),
    roleFitScore: Math.max(0, Math.min(100, roleFitScore)),
    matchedSkills: [...new Set([...skillsResult.matched, ...projectsResult.matched, ...industryInterestsResult.matched, ...roleResult.matched])],
    missingSkills: [...new Set([...skillsResult.missing, ...projectsResult.missing, ...roleResult.missing])].slice(0, 10),
    matchingReasons: allReasons,
    recommendedRole: roleResult.recommendedRole,
    matchBreakdown: {
      skills: { score: skillsResult.score, weight: WEIGHTS.skills },
      projects: { score: projectsResult.score, weight: WEIGHTS.projects },
      role: { score: roleResult.score, weight: WEIGHTS.role, recommendedRole: roleResult.recommendedRole },
      industry: { score: industryInterestsResult.score, weight: WEIGHTS.industry },
      location: { score: locationResult.score, weight: WEIGHTS.location },
      experience: { score: experienceResult.score, weight: WEIGHTS.experience }
    }
  };
}

export function rankRecommendations(userProfile, startups, founders) {
  const founderMap = new Map();
  founders.forEach(f => founderMap.set(f.startup.toString(), f));

  return startups
    .map(startup => {
      const founderData = founderMap.get(startup._id.toString());
      const match = calculateMatchScore(userProfile, startup, founderData);

      return {
        ...startup.toObject ? startup.toObject() : startup,
        founderName: founderData?.name,
        founderRole: founderData?.role,
        founderProfileUrl: founderData?.professionalLinks?.linkedin,
        overallMatchScore: match.overallMatchScore,
        companyFitScore: match.companyFitScore,
        roleFitScore: match.roleFitScore,
        matchedSkills: match.matchedSkills,
        missingSkills: match.missingSkills,
        matchingReasons: match.matchReasons,
        recommendedRole: match.recommendedRole,
        matchBreakdown: match.matchBreakdown
      };
    })
    .sort((a, b) => {
      // Primary sort: overall match score
      if (b.overallMatchScore !== a.overallMatchScore) {
        return b.overallMatchScore - a.overallMatchScore;
      }
      // Secondary sort: company fit score (companies with better company fit rank higher)
      if (b.companyFitScore !== a.companyFitScore) {
        return b.companyFitScore - a.companyFitScore;
      }
      // Tertiary sort: role fit score
      if (b.roleFitScore !== a.roleFitScore) {
        return b.roleFitScore - a.roleFitScore;
      }
      // Quaternary: alphabetical by name for stability
      return (a.name || '').localeCompare(b.name || '');
    });
}