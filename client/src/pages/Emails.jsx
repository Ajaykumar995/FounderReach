import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Plus, Edit2, Trash2, Send, Loader2, Copy, Check, Eye, RotateCcw, Save, FileText } from 'lucide-react';
import { emailApi } from '../lib/api';
import { outreachApi } from '../lib/api';
import { useNotifications, createNotification } from '../context/NotificationContext';
import { cn } from '../lib/utils';

export function Emails() {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [selectedFounder, setSelectedFounder] = useState(null);
  const [emailForm, setEmailForm] = useState({
    subject: '',
    body: '',
    founderId: '',
    startupId: ''
  });
  const [editingId, setEditingId] = useState(null);
  const { addNotification } = useNotifications();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDrafts();
  }, []);

  // Handle URL params from Discover page
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const founderId = params.get('founderId');
    const founderName = params.get('founderName');
    const startupName = params.get('startupName');
    const startupId = params.get('startupId');

    if (founderId && founderName && startupId) {
      setSelectedFounder({ _id: founderId, name: founderName, startupName, startupId });
      setEmailForm(prev => ({ ...prev, founderId, startupId }));
      setShowGenerator(true);
      // Clean URL without reloading
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const fetchDrafts = async () => {
    setLoading(true);
    try {
      const response = await emailApi.getDrafts();
      setDrafts(response.data.drafts || response.data.data || []);
    } catch (err) {
      console.error('Failed to load drafts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!emailForm.founderId) return;

    setGenerating(true);
    try {
      const response = await emailApi.generate({
        founderId: emailForm.founderId,
        userProfile: {}
      });
      setEmailForm(prev => ({
        ...prev,
        subject: response.data.subject,
        body: response.data.body
      }));
    } catch (err) {
      console.error('Failed to generate email:', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!emailForm.subject || !emailForm.body || !selectedFounder) return;

    try {
      const draftData = {
        subject: emailForm.subject,
        body: emailForm.body,
        founderId: selectedFounder._id,
        startupId: selectedFounder.startupId,
        matchScore: selectedFounder.overallMatchScore,
        matchReasons: selectedFounder.matchBreakdown ? Object.entries(selectedFounder.matchBreakdown)
          .filter(([_, v]) => v > 0)
          .map(([k]) => k)
          : [],
        generatedBy: 'ai'
      };

      const response = await emailApi.saveDraft(draftData);
      const savedDraft = response.data.data || response.data.draft;

      // Create outreach record when saving draft
      if (savedDraft) {
        await outreachApi.create({
          startupId: selectedFounder.startupId,
          founderId: selectedFounder._id,
          emailDraftId: savedDraft._id,
          subject: emailForm.subject,
          body: emailForm.body,
          startupName: selectedFounder.name || selectedFounder.startupName,
          founderName: selectedFounder.founderName || selectedFounder.name,
          status: 'draft'
        });

        // Add notification
        addNotification(createNotification('email_generated', {
          startupName: selectedFounder.name || selectedFounder.startupName
        }));
        addNotification(createNotification('outreach_created', {
          founderName: selectedFounder.founderName || selectedFounder.name,
          startupName: selectedFounder.name || selectedFounder.startupName
        }));
      }

      fetchDrafts();
      setShowGenerator(false);
      resetForm();
    } catch (err) {
      console.error('Failed to save draft:', err);
    }
  };

  const handleUpdateDraft = async (id) => {
    const draft = drafts.find(d => d._id === id);
    if (!draft) return;

    try {
      await emailApi.updateDraft(id, { subject: draft.subject, body: draft.body });
      setEditingId(null);
    } catch (err) {
      console.error('Failed to update draft:', err);
    }
  };

  const handleDeleteDraft = async (id) => {
    if (!confirm('Delete this draft?')) return;
    try {
      await emailApi.deleteDraft(id);
      fetchDrafts();
    } catch (err) {
      console.error('Failed to delete draft:', err);
    }
  };

  const handleSendTest = async (id) => {
    if (!confirm('Send test email to your registered email address?')) return;
    try {
      await emailApi.sendTest(id);

      // Find the draft to get startup name for notification
      const draft = drafts.find(d => d._id === id);
      if (draft) {
        addNotification(createNotification('test_sent', {
          startupName: draft.startupName || 'the startup'
        }));
      }

      fetchDrafts();
    } catch (err) {
      console.error('Failed to send test email:', err);
    }
  };

  const resetForm = () => {
    setEmailForm({ subject: '', body: '', founderId: '', startupId: '' });
    setSelectedFounder(null);
  };

  const startNewEmail = (founder) => {
    setSelectedFounder(founder);
    setEmailForm(prev => ({ ...prev, founderId: founder._id, startupId: founder.startupId }));
    setShowGenerator(true);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">Email Studio</h1>
            <p className="text-navy-600">Generate and manage personalized cold emails</p>
          </div>
        </div>
        <div className="card p-8 animate-pulse">
          <div className="h-4 bg-navy-200 rounded w-1/4 mb-4" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 bg-navy-100 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Email Studio</h1>
          <p className="text-navy-600">Generate and manage personalized cold emails</p>
        </div>
        {!showGenerator && (
          <button onClick={() => { setSelectedFounder(null); setShowGenerator(true); }} className="btn-primary">
            <Plus className="w-4 h-4" />
            New Email
          </button>
        )}
      </div>

      {showGenerator && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-navy-900">
              {selectedFounder ? 'Generate Email' : 'Select Founder'}
            </h2>
            <button onClick={() => { setShowGenerator(false); resetForm(); }} className="btn-ghost">
              <FileText className="w-5 h-5" />
            </button>
          </div>

          {!selectedFounder ? (
            <div className="text-center py-8">
              <Mail className="w-12 h-12 text-navy-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-navy-900 mb-2">Select a founder to email</h3>
              <p className="text-navy-600 mb-4">Go to Discover Founders, find a match, and click "Email Founder" to start</p>
              <a href="/discover" className="btn-primary inline-flex">
                <Mail className="w-4 h-4" />
                Discover Founders
              </a>
            </div>
          ) : (
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="label">Subject</label>
                <input
                  type="text"
                  value={emailForm.subject}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, subject: e.target.value }))}
                  className="input"
                  placeholder="Subject line"
                />
              </div>
              <div>
                <label className="label">Body</label>
                <textarea
                  value={emailForm.body}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, body: e.target.value }))}
                  className="input min-h-[200px] resize-y font-mono text-sm"
                  placeholder="Email body..."
                  rows={10}
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={generating} className="btn-primary">
                  {generating ? (
                    <span className="flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" />Generating...</span>
                  ) : (
                    <span className="flex items-center gap-2"><RotateCcw className="w-4 h-4" />Generate with AI</span>
                  )}
                </button>
                <button type="button" onClick={handleSaveDraft} className="btn-secondary">
                  <Save className="w-4 h-4" />
                  Save Draft
                </button>
                <button type="button" onClick={() => { setShowGenerator(false); resetForm(); }} className="btn-ghost">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="card">
        <div className="p-6 border-b border-navy-200">
          <h2 className="text-lg font-semibold text-navy-900">Your Drafts ({drafts.length})</h2>
        </div>
        {drafts.length === 0 ? (
          <div className="p-12 text-center">
            <Mail className="w-12 h-12 text-navy-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-navy-900 mb-2">No drafts yet</h3>
            <p className="text-navy-600 mb-4">Generate your first personalized cold email</p>
            <button onClick={() => { setSelectedFounder(null); setShowGenerator(true); }} className="btn-primary">
              <Plus className="w-4 h-4" />
              Create Draft
            </button>
          </div>
        ) : (
          <div className="divide-y divide-navy-100">
            {drafts.map((draft) => (
              <div key={draft._id} className="p-6">
                {editingId === draft._id ? (
                  <div className="space-y-4">
                    <div>
                      <label className="label">Subject</label>
                      <input
                        type="text"
                        value={draft.subject}
                        onChange={(e) => {
                          const updated = { ...draft, subject: e.target.value };
                          setDrafts(drafts.map(d => d._id === draft._id ? updated : d));
                        }}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="label">Body</label>
                      <textarea
                        value={draft.body}
                        onChange={(e) => {
                          const updated = { ...draft, body: e.target.value };
                          setDrafts(drafts.map(d => d._id === draft._id ? updated : d));
                        }}
                        className="input min-h-[150px] resize-y font-mono text-sm"
                        rows={6}
                      />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => handleUpdateDraft(draft._id)} className="btn-primary">
                        <Save className="w-4 h-4" /> Save
                      </button>
                      <button onClick={() => setEditingId(null)} className="btn-ghost">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-navy-900 truncate">{draft.subject}</h3>
                        <span className={cn('badge', draft.status === 'sent' ? 'badge-success' : 'badge-gray')}>
                          {draft.status || 'draft'}
                        </span>
                      </div>
                      <p className="text-navy-600 text-sm truncate font-mono">{draft.body.substring(0, 150)}...</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-navy-500">
                        <span>Founder: {draft.founderName || 'Unknown'}</span>
                        <span>Startup: {draft.startupName || 'Unknown'}</span>
                        <span>Updated: {new Date(draft.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button onClick={() => setEditingId(draft._id)} className="btn-ghost text-sm">
                        <Edit2 className="w-4 h-4" /> Edit
                      </button>
                      <button onClick={() => handleSendTest(draft._id)} className="btn-secondary text-sm">
                        <Send className="w-4 h-4" /> Test Send
                      </button>
                      <button onClick={() => handleDeleteDraft(draft._id)} className="btn-ghost text-sm text-red-600 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}