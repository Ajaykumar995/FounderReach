import { config } from '../config/env.js';

const OLLAMA_URL = config.ollama.baseUrl;
const MODEL = config.ollama.model;

async function checkOllamaHealth() {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/tags`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    if (!response.ok) return false;
    const data = await response.json();
    return data.models?.some(m => m.name.includes(MODEL.split(':')[0])) || false;
  } catch {
    return false;
  }
}

function buildEmailPrompt(userProfile, founder, startup, commonalities) {
  const userName = userProfile.fullName || 'A candidate';
  const userRole = userProfile.preferredRoles?.[0] || 'a relevant role';
  const userSkills = userProfile.skills?.slice(0, 8).join(', ') || 'various skills';
  const userProjects = userProfile.projects?.slice(0, 3).map(p => p.name).join(', ') || 'relevant projects';
  const userIntro = userProfile.personalIntro || '';

  const founderName = founder.name || 'Founder';
  const founderRole = founder.role || 'Founder';
  const startupName = startup.name;
  const startupDesc = startup.description;
  const startupIndustry = startup.industry;

  const commonalityText = commonalities.length > 0
    ? `\nGenuine connections I noticed:\n${commonalities.map(c => `- ${c}`).join('\n')}`
    : '';

  return `You are helping ${userName} write a personalized cold email to ${founderName}, ${founderRole} at ${startupName}.

CONTEXT:
- Sender: ${userName}, aspiring ${userRole}
- Key skills: ${userSkills}
- Notable projects: ${userProjects}
- Personal intro: ${userIntro}
- Target: ${founderName} (${founderRole}) at ${startupName}
- Startup: ${startupDesc}
- Industry: ${startupIndustry}${commonalityText}

REQUIREMENTS:
1. Professional but natural tone - not overly formal or salesy
2. Short and readable (under 200 words)
3. Specific, relevant subject line
4. Genuine opening - mention something specific about the founder/startup
5. Clear connection between sender's background and startup's work
6. Polite call to action (coffee chat, brief call, or advice)
7. Appropriate signature with name
8. NO invented achievements, shared experiences, or company details
9. NO exaggerated flattery
10. If insufficient context, note what's missing

Generate ONLY the email with subject line and body. Format:
Subject: [subject line]

[email body]`;
}

export async function generatePersonalizedEmail(userProfile, founder, startup, commonalities = []) {
  const isHealthy = await checkOllamaHealth();

  if (!isHealthy) {
    return {
      success: false,
      source: 'fallback',
      error: 'Ollama not available. Using template fallback.',
      subject: `Inquiry from ${userProfile.fullName || 'a candidate'} - ${userProfile.preferredRoles?.[0] || 'Software Engineer'} role`,
      body: `Hi ${founder.name || 'Founder'},\n\nI came across ${startup.name} and was impressed by your work in ${startup.industry || 'the industry'}.\n\nI'm ${userProfile.fullName || 'a candidate'}, currently looking for ${userProfile.preferredRoles?.[0] || 'Software Engineer'} opportunities. My background includes ${userProfile.skills?.slice(0, 5).join(', ') || 'relevant skills'}.\n\nI'd love to connect briefly to learn more about ${startup.name}'s mission and explore if there might be a fit. Would you be open to a 15-minute coffee chat or call?\n\nBest regards,\n${userProfile.fullName || 'Candidate'}\n${userProfile.email || ''}`
    };
  }

  const prompt = buildEmailPrompt(userProfile, founder, startup, commonalities);

  try {
    const response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        prompt,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          num_predict: 500
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();
    const fullResponse = data.response?.trim() || '';

    const subjectMatch = fullResponse.match(/Subject:\s*(.+)/i);
    const subject = subjectMatch ? subjectMatch[1].trim() : `Inquiry from ${userProfile.fullName || 'a candidate'}`;

    const bodyStart = fullResponse.indexOf('\n\n') > 0 ? fullResponse.indexOf('\n\n') + 2 : fullResponse.length;
    let body = fullResponse.substring(bodyStart).trim();

    if (!body || body.toLowerCase().includes('subject:')) {
      body = fullResponse.replace(/Subject:.*\n?/i, '').trim();
    }

    return {
      success: true,
      source: 'ollama',
      subject,
      body,
      usedFacts: {
        userName: userProfile.fullName,
        userRole: userProfile.preferredRoles?.[0],
        userSkills: userProfile.skills?.slice(0, 5),
        founderName: founder.name,
        founderRole: founder.role,
        startupName: startup.name,
        startupIndustry: startup.industry,
        commonalities
      }
    };
  } catch (error) {
    console.error('Ollama generation error:', error);
    return {
      success: false,
      source: 'fallback',
      error: error.message,
      subject: `Inquiry from ${userProfile.fullName || 'a candidate'} - ${userProfile.preferredRoles?.[0] || 'Software Engineer'} role`,
      body: `Hi ${founder.name || 'Founder'},\n\nI came across ${startup.name} and was impressed by your work in ${startup.industry || 'the industry'}.\n\nI'm ${userProfile.fullName || 'a candidate'}, currently looking for ${userProfile.preferredRoles?.[0] || 'Software Engineer'} opportunities. My background includes ${userProfile.skills?.slice(0, 5).join(', ') || 'relevant skills'}.\n\nI'd love to connect briefly to learn more about ${startup.name}'s mission and explore if there might be a fit. Would you be open to a 15-minute coffee chat or call?\n\nBest regards,\n${userProfile.fullName || 'Candidate'}\n${userProfile.email || ''}`
    };
  }
}

export async function checkOllamaStatus() {
  const healthy = await checkOllamaHealth();
  return {
    available: healthy,
    model: MODEL,
    url: OLLAMA_URL
  };
}