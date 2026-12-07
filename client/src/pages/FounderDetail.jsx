import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Mail, Link2, ExternalLink, Building2, MapPin, Briefcase, User, ArrowLeft, Send, Loader2, RotateCcw, Save, Heart, Globe, CheckCircle, Target, Star, BarChart2, AlertTriangle } from 'lucide-react';
import { startupApi, emailApi, outreachApi } from '../lib/api';
import { cn, formatDate, getMatchColor, getMatchLabel } from '../lib/utils';
import { useNotifications, createNotification } from '../context/NotificationContext';

export function FounderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [founder, setFounder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generatingEmail, setGeneratingEmail] = useState(false);
  const [showEmailGenerator, setShowEmailGenerator] = useState(false);
  const [emailForm, setEmailForm] = useState({ subject: '', body: '' });
  const [emailResult, setEmailResult] = useState(null);
  const [savingDraft, setSavingDraft] = useState(false);
  const [toast, setToast] = useState(null);
  const { addNotification } = useNotifications();

  useEffect(() => {
    fetchFounder();
  }, [id]);

  const fetchFounder = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await startupApi.getFounder(id);
      setFounder(response.data.data || response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load founder details');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateEmail = async (e) => {
    e.preventDefault();
    if (!founder) return;

    setGeneratingEmail(true);
    try {
      const response = await emailApi.generate({
        founderId: founder._id,
        startupId: founder.startup?._id
      });
      setEmailForm({
        subject: response.data.data.subject,
        body: response.data.data.body
      });
      setEmailResult(response.data.data);
      setShowEmailGenerator(true);
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.error || 'Failed to generate email' });
    } finally {
      setGeneratingEmail(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!emailForm.subject || !emailForm.body) return;

    setSavingDraft(true);
    try {
      const response = await emailApi.saveDraft({
        ...emailForm,
        founderId: founder._id,
        startupId: founder.startup?._id,
        matchScore: emailResult?.matchScore || emailResult?.overallMatchScore,
        matchReasons: emailResult?.matchReasons || emailResult?.matchingReasons
      });
      const savedDraft = response.data.data || response.data.draft;

      // Create outreach record when saving draft
      if (savedDraft) {
        await outreachApi.create({
          startupId: founder.startup?._id,
          founderId: founder._id,
          emailDraftId: savedDraft._id,
          subject: emailForm.subject,
          body: emailForm.body,
          startupName: founder.startup?.name,
          founderName: founder.name,
          status: 'draft'
        });

        // Add notifications
        addNotification(createNotification('email_generated', {
          startupName: founder.startup?.name
        }));
        addNotification(createNotification('outreach_created', {
          founderName: founder.name,
          startupName: founder.startup?.name
        }));
      }

      setToast({ type: 'success', message: 'Draft saved successfully!' });
      setShowEmailGenerator(false);
      setEmailForm({ subject: '', body: '' });
      setEmailResult(null);
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.error || 'Failed to save draft' });
    } finally {
      setSavingDraft(false);
    }
  };

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="btn-ghost">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>
        <div className="card p-8 animate-pulse">
          <div className="h-8 bg-navy-200 rounded w-1/4 mb-4" />
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-navy-100 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="btn-ghost">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>
        <div className="card p-12 text-center">
          <p className="text-red-600">{error}</p>
          <button onClick={() => navigate(-1)} className="btn-primary mt-4">Back to Discover</button>
        </div>
      </div>
    );
  }

  if (!founder) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="btn-ghost">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>
        <div className="card p-12 text-center">
          <p className="text-navy-600">Founder not found</p>
          <button onClick={() => navigate(-1)} className="btn-primary mt-4">Back to Discover</button>
        </div>
      </div>
    );
  }

  const startup = founder.startup || {};
  const match = founder.match || {};
  const professionalLinks = founder.professionalLinks || {};

  // Support both old and new API structure
  const overallMatchScore = match.overallMatchScore ?? match.matchScore ?? 0;
  const companyFitScore = match.companyFitScore ?? 0;
  const roleFitScore = match.roleFitScore ?? 0;
  const matchedSkills = match.matchedSkills || [];
  const missingSkills = match.missingSkills || [];
  const matchingReasons = match.matchingReasons || match.matchReasons || [];
  const recommendedRole = match.recommendedRole;
  const matchBreakdown = match.matchBreakdown || match.breakdown;
  const matchLabel = match.matchLabel || getMatchLabel(overallMatchScore);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="btn-ghost">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Founder Details</h1>
          <p className="text-navy-600">{startup.name} • {founder.role}</p>
        </div>
      </div>

      {toast && (
        <div className={cn('p-4 rounded-lg flex items-center gap-3 animate-slide-down',
          toast.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
        )}>
          {toast.type === 'success' ? <Heart className="w-5 h-5 flex-shrink-0" /> : <span className="w-5 h-5 flex-shrink-0">!</span>}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-navy-900">{founder.name}</h2>
                <p className="text-primary-600 font-medium mt-1">{founder.role}</p>
              </div>
              <div className={cn('text-3xl font-bold flex-shrink-0 px-3 py-1.5 rounded-lg bg-primary-50 text-primary-700', getMatchColor(overallMatchScore))}>
                {overallMatchScore}%
              </div>
            </div>

            <p className="text-navy-700 leading-relaxed mb-6">{founder.bio || 'No bio available.'}</p>

            {/* Enhanced Match Transparency */}
            <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
              <h3 className="font-semibold text-primary-900 mb-3 flex items-center gap-2">
                <Star className="w-5 h-5" /> Match Transparency
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="p-3 bg-white rounded-lg border border-primary-100">
                  <p className="text-xs font-medium text-navy-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Target className="w-3.5 h-3.5 text-primary-500" />
                    Company Fit
                  </p>
                  <p className="text-2xl font-bold text-primary-700">{companyFitScore}%</p>
                </div>
                <div className="p-3 bg-white rounded-lg border border-primary-100">
                  <p className="text-xs font-medium text-navy-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-primary-500" />
                    Role Fit
                  </p>
                  <p className="text-2xl font-bold text-primary-700">{roleFitScore}%</p>
                </div>
              </div>

              {matchedSkills.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Matched Skills ({matchedSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {matchedSkills.slice(0, 8).map((skill, i) => (
                      <span key={i} className="badge-xs bg-green-100 text-green-800">{skill}</span>
                    ))}
                    {matchedSkills.length > 8 && (
                      <span className="badge-xs bg-navy-100 text-navy-600">+{matchedSkills.length - 8} more</span>
                    )}
                  </div>
                </div>
              )}

              {missingSkills.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Missing Skills ({missingSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {missingSkills.slice(0, 6).map((skill, i) => (
                      <span key={i} className="badge-xs bg-amber-100 text-amber-800">{skill}</span>
                    ))}
                    {missingSkills.length > 6 && (
                      <span className="badge-xs bg-navy-100 text-navy-600">+{missingSkills.length - 6} more</span>
                    )}
                  </div>
                </div>
              )}

              {matchingReasons.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-primary-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Matching Reasons
                  </p>
                  <ul className="space-y-1 text-sm text-primary-800">
                    {matchingReasons.slice(0, 5).map((reason, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-1.5 flex-shrink-0" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Recommended Role */}
            {recommendedRole && (
              <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
                <h3 className="font-semibold text-primary-900 mb-3 flex items-center gap-2">
                  <Briefcase className="w-5 h-5" /> Recommended Role
                </h3>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-primary-900">{recommendedRole.title}</p>
                    <p className="text-sm text-primary-700 flex items-center gap-4">
                      <span>{recommendedRole.type}</span>
                      <span>{recommendedRole.location}</span>
                      <span>{recommendedRole.workMode}</span>
                    </p>
                  </div>
                  <div className="text-right sm:text-left">
                    <p className="text-sm font-bold text-primary-700">
                      {recommendedRole.matchScore || overallMatchScore}% Match
                    </p>
                    <span className="badge-xs bg-primary-100 text-primary-800 capitalize">{recommendedRole.status || 'sample'}</span>
                  </div>
                </div>
                {recommendedRole.matchedSkills && recommendedRole.matchedSkills.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-primary-700 mb-1">Required skills matched:</p>
                    <div className="flex flex-wrap gap-1">
                      {recommendedRole.matchedSkills.slice(0, 5).map((skill, i) => (
                        <span key={i} className="badge-xs bg-primary-100 text-primary-800">{skill}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Match Breakdown Bars */}
            {matchBreakdown && (
              <div className="mb-6">
                <h3 className="font-semibold text-navy-900 mb-3 flex items-center gap-2">
                  <BarChart2 className="w-5 h-5" /> Detailed Match Breakdown
                </h3>
                <div className="space-y-3">
                  {Object.entries(matchBreakdown).map(([key, value]) => {
                    const labelMap = {
                      skills: 'Skills',
                      projects: 'Projects',
                      role: 'Role Fit',
                      industry: 'Industry',
                      location: 'Location',
                      experience: 'Experience'
                    };
                    return (
                      <div key={key} className="flex items-center gap-4">
                        <span className="text-sm font-medium text-navy-700 w-24 capitalize">{labelMap[key] || key}</span>
                        <div className="flex-1 h-2.5 bg-navy-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-600 rounded-full transition-all duration-500"
                            style={{ width: `${value.score || 0}%` }}
                          />
                        </div>
                        <span className="text-sm font-semibold text-navy-900 w-12 text-right">
                          {value.score || 0}%
                        </span>
                        <span className="text-xs text-navy-500 w-16 text-right">
                          (wt: {Math.round((value.weight || 0) * 100)}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {startup.products && startup.products.length > 0 && (
              <div className="mb-6 p-4 bg-navy-50 rounded-lg">
                <h3 className="font-semibold text-navy-900 mb-3 flex items-center gap-2">
                  <Briefcase className="w-5 h-5" /> Products
                </h3>
                <div className="flex flex-wrap gap-2">
                  {startup.products.map((product, i) => (
                    <span key={i} className="badge-primary">{product}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold text-navy-900 mb-4">Startup Information</h2>
            <div className="space-y-3">
              {startup.website && (
                <a href={startup.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-navy-700 hover:text-primary-600 transition-colors">
                  <ExternalLink className="w-5 h-5 text-navy-400" />
                  <span>{startup.website}</span>
                </a>
              )}
              {startup.industry && (
                <div className="flex items-center gap-3 text-navy-700">
                  <Building2 className="w-5 h-5 text-navy-400" />
                  <span>Industry: {startup.industry}</span>
                </div>
              )}
              {startup.location && (
                <div className="flex items-center gap-3 text-navy-700">
                  <MapPin className="w-5 h-5 text-navy-400" />
                  <span>Location: {startup.location}</span>
                </div>
              )}
              {startup.foundedYear && (
                <div className="flex items-center gap-3 text-navy-700">
                  <span className="w-5 h-5 text-navy-400">📅</span>
                  <span>Founded: {startup.foundedYear}</span>
                </div>
              )}
              {startup.teamSize && (
                <div className="flex items-center gap-3 text-navy-700">
                  <User className="w-5 h-5 text-navy-400" />
                  <span>Team Size: {startup.teamSize}</span>
                </div>
              )}
              {startup.fundingStage && (
                <div className="flex items-center gap-3 text-navy-700">
                  <span className="w-5 h-5 text-navy-400">💰</span>
                  <span>Funding Stage: {startup.fundingStage}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-navy-900 mb-4">Professional Links</h2>
            <div className="space-y-3">
              {professionalLinks.linkedin && (
                <a href={professionalLinks.linkedin} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full justify-start gap-3">
                  <svg className="w-5 h-5 text-navy-400" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.317 4.079c-.631-1.334-1.587-1.334-2.218 0L4.388 17.77c-.117.37.027.662.296.602l3.267-2.257a1.61 1.61 0 0 1 1.787 0zM7.34 4.019C5.678 5.663 5.09 7.749 6.357 10.007l1.858-1.858c.74-.74 1.826-.756 2.589-.01l2.518 2.518c.339.339.108.834-.178.977l-2.257 3.266a9.82 9.82 0 0 0-1.397 2.097l-2.862.375c-.117.032-.332.018-.427-.06l-1.833-2.665c-.07-.168-.052-.312.095-.447l2.177-1.335a11.83 11.83 0 0 0 1.297-1.838l-.757-2.888c-.084-.35-.244-.568-.538-.635l-3.032 1.06c-.503.254-.772.782-.688 1.397l2.665 2.176a9.78 9.78 0 0 1-2.161 1.527l2.258-3.265c.057-.08.06-.19.012-.308l-3.265 2.256a9.78 9.78 0 0 0 1.527 2.161l-2.889.756c-.36.084-.568.244-.635.538l1.06-3.032c-.254-.503-.782-.772-1.397-.688l-2.176-2.665a11.75 11.75 0 0 0-1.838-1.297l-2.664.757c-.08.117-.032.332-.06.427l2.664-1.833c.032-.117.018-.332-.06.427l-2.257 3.265a9.83 9.83 0 0 0 2.097 1.397l.375-2.862c-.032-.117.018-.332.06.427l1.833 2.665c.168.07.312.052.447-.095l1.335 2.177a11.84 11.84 0 0 1 1.838 1.297l.757 2.888c.084.35.244.568.538.635l-1.06 3.032c-.254.503-.772-.772-1.397-.688l-2.176-2.665a11.76 11.76 0 0 1-1.297-1.838l-2.888.756c-.36.084-.568.244-.635.538l-3.032 1.06c-.503.254-.782-.772-1.397.688l-2.176-2.665a11.76 11.76 0 0 1-1.297 1.838l2.888-.756c.36-.084.568-.244.635-.538l1.06-3.032c-.254-.503-.772-.772-1.397-.688l-2.176-2.665a11.76 11.76 0 0 1-1.297-1.838l2.888.756c.36.084.244-.568.538-.635l-1.06 3.032c.254-.503-.772-.772-1.397-.688l-2.176-2.665a11.75 11.75 0 0 1-1.838-1.297l.757-2.888c-.084.35-.568.244-.635.538l3.032-1.06c.503-.254.772-.772 1.397-.688l-2.665-2.176a9.78 9.78 0 0 0-3.266 1.527l2.258-3.265c.057-.08.06-.19.012-.308l-3.265 2.256a9.81 9.81 0 0 0-1.527 2.161l-2.888-.756c-.36-.084-.568.244-.635.538l-3.032 1.06c-.503.254-.772.772-1.397.688l-2.176 2.665a11.76 11.76 0 0 1-1.297 1.838l2.888.756c.36.084.568.244.635.538l1.06-3.032c-.254-.503-.772-.772-1.397-.688l-2.176-2.665a11.76 11.76 0 0 1-1.297-1.838l-2.888.756c-.36.084-.568.244-.635.538l-3.032 1.06c-.503.254-.782-.772-1.397.688l-2.176 2.665a11.76 11.76 0 0 1-1.297 1.838l.757-2.888z"/>
                  </svg>
                  LinkedIn
                </a>
              )}
              {professionalLinks.twitter && (
                <a href={professionalLinks.twitter} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full justify-start gap-3">
                  <Globe className="w-5 h-5" />
                  Twitter
                </a>
              )}
              {!professionalLinks.linkedin && !professionalLinks.twitter && (
                <p className="text-navy-500 text-center py-4">No professional links available</p>
              )}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold text-navy-900 mb-4">Contact Information</h2>
            <div className="space-y-3">
              {founder.contactEmail && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm font-medium text-green-900">Verified Contact Email</p>
                  <p className="text-sm text-green-700 font-mono">{founder.contactEmail}</p>
                </div>
              )}
              {founder.emailDiscoveryStatus && (
                <div className="p-3 bg-navy-50 border border-navy-200 rounded-lg">
                  <p className="text-sm font-medium text-navy-900">Email Discovery Status</p>
                  <p className="text-sm text-navy-700 capitalize">{founder.emailDiscoveryStatus.replace(/_/g, ' ')}</p>
                </div>
              )}
              {founder.emailVerificationStatus && (
                <div className="p-3 bg-navy-50 border border-navy-200 rounded-lg">
                  <p className="text-sm font-medium text-navy-900">Email Verification</p>
                  <p className="text-sm text-navy-700 capitalize">{founder.emailVerificationStatus.replace(/_/g, ' ')}</p>
                </div>
              )}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold text-navy-900 mb-4">Actions</h2>
            <div className="space-y-3">
              <button
                onClick={handleGenerateEmail}
                disabled={generatingEmail}
                className="btn-primary w-full justify-center gap-2"
              >
                {generatingEmail ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Send className="w-4 h-4" />
                    Generate Cold Email with AI
                  </span>
                )}
              </button>
              <a
                href={`/emails?founderId=${founder._id}&founderName=${encodeURIComponent(founder.name)}&startupName=${encodeURIComponent(startup.name)}&startupId=${startup._id}`}
                className="btn-secondary w-full justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Go to Email Studio
              </a>
              <a href="/emails" className="btn-outline w-full justify-center gap-2">
                <Mail className="w-4 h-4" />
                Manage Drafts
              </a>
            </div>
          </div>
        </div>
      </div>

      {showEmailGenerator && emailResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
             onClick={() => { setShowEmailGenerator(false); setEmailForm({ subject: '', body: '' }); setEmailResult(null); }}>
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-navy-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-navy-900">Generated Email</h2>
              <button onClick={() => { setShowEmailGenerator(false); setEmailForm({ subject: '', body: '' }); setEmailResult(null); }} className="btn-ghost">
                ×
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">Subject</label>
                <input
                  type="text"
                  value={emailForm.subject}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, subject: e.target.value }))}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Body</label>
                <textarea
                  value={emailForm.body}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, body: e.target.value }))}
                  className="input min-h-[300px] resize-y font-mono text-sm"
                  rows={12}
                />
              </div>
              {(emailResult.matchBreakdown || emailResult.breakdown) && (
                <div className="p-4 bg-primary-50 border border-primary-200 rounded-lg">
                  <p className="text-sm font-medium text-primary-900 mb-2">
                    Match Score: {emailResult.matchScore || emailResult.overallMatchScore || 0}% - {getMatchLabel(emailResult.matchScore || emailResult.overallMatchScore || 0)}
                  </p>
                  <ul className="space-y-1 text-xs text-primary-800">
                    {(emailResult.matchReasons || emailResult.matchingReasons || []).map((reason, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="w-1 h-1 bg-primary-500 rounded-full mt-1.5 flex-shrink-0" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="flex gap-3 pt-4 border-t border-navy-200">
                <button onClick={handleSaveDraft} disabled={savingDraft} className="btn-primary flex-1 justify-center gap-2">
                  {savingDraft ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Saving...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Save className="w-4 h-4" />
                      Save Draft
                    </span>
                  )}
                </button>
                <button onClick={() => { setShowEmailGenerator(false); setEmailForm({ subject: '', body: '' }); setEmailResult(null); }} className="btn-ghost flex-1">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}