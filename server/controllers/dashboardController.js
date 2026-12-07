import Startup from '../models/Startup.js';
import Founder from '../models/Founder.js';
import UserProfile from '../models/UserProfile.js';
import EmailDraft from '../models/EmailDraft.js';
import Outreach from '../models/Outreach.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalStartups,
      totalFounders,
      profile,
      draftEmails,
      testEmailsSent,
      outreachByStatus,
      recommendationsGenerated
    ] = await Promise.all([
      Startup.countDocuments(),
      Founder.countDocuments(),
      UserProfile.findOne({ user: userId }).lean(),
      EmailDraft.countDocuments({ user: userId }),
      EmailDraft.countDocuments({ user: userId, status: 'testSent' }),
      Outreach.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      EmailDraft.countDocuments({ user: userId, status: { $ne: 'archived' } })
    ]);

    const profileCompletion = profile ? calculateProfileCompletion(profile) : 0;
    const isComplete = profile ? profile.isComplete : false;

    const outreachStats = {
      draft: 0,
      testSent: 0,
      planned: 0,
      replied: 0,
      archived: 0
    };
    outreachByStatus.forEach(s => {
      outreachStats[s._id] = s.count;
    });

    res.json({
      success: true,
      data: {
        totalStartups,
        totalFounders,
        profileCompletion,
        isComplete,
        recommendationsGenerated,
        draftEmails,
        testEmailsSent,
        outreachByStatus: outreachStats
      }
    });
  } catch (error) {
    next(error);
  }
};

function calculateProfileCompletion(profile) {
  const fields = [
    'fullName',
    'email',
    'education.degree',
    'education.college',
    'skills',
    'experience',
    'projects',
    'interests',
    'preferredRoles',
    'preferredLocations',
    'personalIntro'
  ];

  let completed = 0;
  for (const field of fields) {
    const value = field.split('.').reduce((obj, key) => obj?.[key], profile);
    if (Array.isArray(value) ? value.length > 0 : value) {
      completed++;
    }
  }

  return Math.round((completed / fields.length) * 100);
}