import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../lib/api';
import { Upload, FileText, Save, Loader2, AlertCircle, CheckCircle, X, Edit2, Trash2 } from 'lucide-react';
import { cn, truncate } from '../lib/utils';

const initialFormState = {
  fullName: '',
  email: '',
  education: { degree: '', college: '', graduationYear: '', fieldOfStudy: '' },
  skills: '',
  experience: [],
  projects: [],
  interests: '',
  preferredRoles: '',
  preferredLocations: '',
  remotePreference: 'any',
  personalIntro: ''
};

export function Profile() {
  const { user } = useAuth();
  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [resumeUploading, setResumeUploading] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [showExtracted, setShowExtracted] = useState(false);

  const [completion, setCompletion] = useState(0);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await profileApi.getProfile();
      if (response.data.profile) {
        const p = response.data.profile;
        setCompletion(response.data.profileCompletion || 0);
        setFormData({
          fullName: p.fullName || '',
          email: p.email || '',
          education: p.education || { degree: '', college: '', graduationYear: '', fieldOfStudy: '' },
          skills: Array.isArray(p.skills) ? p.skills.join(', ') : '',
          experience: p.experience || [],
          projects: p.projects || [],
          interests: Array.isArray(p.interests) ? p.interests.join(', ') : '',
          preferredRoles: Array.isArray(p.preferredRoles) ? p.preferredRoles.join(', ') : '',
          preferredLocations: Array.isArray(p.preferredLocations) ? p.preferredLocations.join(', ') : '',
          remotePreference: p.remotePreference || 'any',
          personalIntro: p.personalIntro || ''
        });
      }
    } catch (err) {
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('education.')) {
      setFormData(prev => ({
        ...prev,
        education: { ...prev.education, [name.split('.')[1]]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleArrayChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleExperienceChange = (index, field, value) => {
    setFormData(prev => {
      const newExp = [...prev.experience];
      newExp[index] = { ...newExp[index], [field]: value };
      return { ...prev, experience: newExp };
    });
  };

  const addExperience = () => {
    setFormData(prev => ({
      ...prev,
      experience: [...prev.experience, { role: '', company: '', startDate: '', endDate: '', current: false, description: '' }]
    }));
  };

  const removeExperience = (index) => {
    setFormData(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  const handleProjectChange = (index, field, value) => {
    setFormData(prev => {
      const newProj = [...prev.projects];
      newProj[index] = { ...newProj[index], [field]: value };
      return { ...prev, projects: newProj };
    });
  };

  const addProject = () => {
    setFormData(prev => ({
      ...prev,
      projects: [...prev.projects, { name: '', description: '', technologies: [], link: '' }]
    }));
  };

  const removeProject = (index) => {
    setFormData(prev => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index)
    }));
  };

  const handleTechnologyChange = (projectIndex, techIndex, value) => {
    setFormData(prev => {
      const newProj = [...prev.projects];
      newProj[projectIndex] = {
        ...newProj[projectIndex],
        technologies: newProj[projectIndex].technologies.map((t, i) => i === techIndex ? value : t)
      };
      return { ...prev, projects: newProj };
    });
  };

  const addTechnology = (projectIndex) => {
    setFormData(prev => {
      const newProj = [...prev.projects];
      newProj[projectIndex] = {
        ...newProj[projectIndex],
        technologies: [...newProj[projectIndex].technologies, '']
      };
      return { ...prev, projects: newProj };
    });
  };

  const removeTechnology = (projectIndex, techIndex) => {
    setFormData(prev => {
      const newProj = [...prev.projects];
      newProj[projectIndex] = {
        ...newProj[projectIndex],
        technologies: newProj[projectIndex].technologies.filter((_, i) => i !== techIndex)
      };
      return { ...prev, projects: newProj };
    });
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setResumeUploading(true);
    setError('');
    setSuccess('');

    try {
      const response = await profileApi.uploadResume(file);
      setExtractedData(response.data.extracted);
      setShowExtracted(true);
      setSuccess('Resume parsed successfully! Review the extracted information below.');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload resume');
    } finally {
      setResumeUploading(false);
    }
  };

  const applyExtractedData = () => {
    if (!extractedData) return;

    setFormData(prev => ({
      ...prev,
      skills: [...new Set([...prev.skills.split(', ').filter(Boolean), ...extractedData.skills])].join(', '),
      education: {
        ...prev.education,
        college: extractedData.education.college || prev.education.college,
        degree: extractedData.education.degree || prev.education.degree
      },
      experience: [
        ...prev.experience,
        ...extractedData.experience.map(e => ({ ...e, startDate: '', endDate: '', current: false }))
      ],
      projects: [
        ...prev.projects,
        ...extractedData.projects.map(p => ({ ...p, technologies: [], link: '' }))
      ],
      interests: [...new Set([...prev.interests.split(', ').filter(Boolean), ...extractedData.interests])].join(', ')
    }));
    setShowExtracted(false);
    setSuccess('Extracted data applied! Review and save your profile.');
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      fullName: formData.fullName,
      email: formData.email,
      education: formData.education,
      skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
      experience: formData.experience.filter(e => e.role || e.company),
      projects: formData.projects.filter(p => p.name || p.description),
      interests: formData.interests.split(',').map(s => s.trim()).filter(Boolean),
      preferredRoles: formData.preferredRoles.split(',').map(s => s.trim()).filter(Boolean),
      preferredLocations: formData.preferredLocations.split(',').map(s => s.trim()).filter(Boolean),
      remotePreference: formData.remotePreference,
      personalIntro: formData.personalIntro
    };

    try {
      await profileApi.updateProfile(payload);
      setSuccess('Profile saved successfully!');
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">My Profile</h1>
            <p className="text-navy-600">Manage your professional profile</p>
          </div>
        </div>
        <div className="card p-8 animate-pulse">
          <div className="h-4 bg-navy-200 rounded w-1/4 mb-4" />
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-navy-100 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">My Profile</h1>
          <p className="text-navy-600">Manage your professional profile for better matches</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? (
            <span className="flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" />Saving...</span>
          ) : (
            <span className="flex items-center gap-2"><Save className="w-5 h-5" />Save Profile</span>
          )}
        </button>
      </div>

      <div className="card p-6 flex items-center justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-navy-900">Profile Completion</h3>
          <p className="text-sm text-navy-600 mt-1">Your profile is {completion}% complete.</p>
        </div>
        <div className="w-32 h-4 bg-navy-100 rounded-full overflow-hidden">
          <div className="h-full bg-primary-600 transition-all duration-500" style={{ width: `${completion}%` }} />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3 text-green-700">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-navy-900 mb-4">Resume Upload</h2>
        <p className="text-navy-600 mb-4">Upload your PDF resume to auto-fill profile fields. We'll extract skills, education, and experience for you to review.</p>
        <div className="border-2 border-dashed border-navy-200 rounded-lg p-8 text-center">
          <input
            type="file"
            accept=".pdf"
            onChange={handleResumeUpload}
            className="hidden"
            id="resume-upload"
            disabled={resumeUploading}
          />
          <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center gap-3">
            <Upload className="w-10 h-10 text-navy-400" />
            <div>
              <p className="text-navy-700 font-medium">Click or drag to upload PDF</p>
              <p className="text-sm text-navy-500">Max 5MB • PDF only</p>
            </div>
            {resumeUploading && <Loader2 className="w-6 h-6 animate-spin text-primary-600" />}
          </label>
        </div>

        {showExtracted && extractedData && (
          <div className="mt-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
            <h3 className="font-semibold text-primary-900 mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5" /> Extracted Information (Review & Apply)
            </h3>
            <div className="space-y-2 text-sm">
              {extractedData.skills.length > 0 && (
                <div><span className="font-medium text-navy-700">Skills:</span> <span className="text-navy-600">{extractedData.skills.join(', ')}</span></div>
              )}
              {extractedData.education.college && (
                <div><span className="font-medium text-navy-700">College:</span> <span className="text-navy-600">{extractedData.education.college}</span></div>
              )}
              {extractedData.education.degree && (
                <div><span className="font-medium text-navy-700">Degree:</span> <span className="text-navy-600">{extractedData.education.degree}</span></div>
              )}
              {extractedData.experience.length > 0 && (
                <div><span className="font-medium text-navy-700">Experience entries:</span> <span className="text-navy-600">{extractedData.experience.length}</span></div>
              )}
              {extractedData.projects.length > 0 && (
                <div><span className="font-medium text-navy-700">Projects found:</span> <span className="text-navy-600">{extractedData.projects.length}</span></div>
              )}
            </div>
            <div className="mt-4 flex gap-3">
              <button onClick={applyExtractedData} className="btn-primary text-sm">
                Apply to Profile
              </button>
              <button onClick={() => setShowExtracted(false)} className="btn-ghost text-sm">
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>

      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-navy-900 mb-4">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="fullName" className="label">Full Name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="input"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label htmlFor="email" className="label">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input"
                  placeholder="john@example.com"
                />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold text-navy-900 mb-4">Education</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="degree" className="label">Degree</label>
                <input
                  id="degree"
                  name="education.degree"
                  type="text"
                  value={formData.education.degree}
                  onChange={handleChange}
                  className="input"
                  placeholder="B.Tech Computer Science"
                />
              </div>
              <div>
                <label htmlFor="college" className="label">College / University</label>
                <input
                  id="college"
                  name="education.college"
                  type="text"
                  value={formData.education.college}
                  onChange={handleChange}
                  className="input"
                  placeholder="IIT Delhi"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="graduationYear" className="label">Graduation Year</label>
                  <input
                    id="graduationYear"
                    name="education.graduationYear"
                    type="number"
                    value={formData.education.graduationYear}
                    onChange={handleChange}
                    className="input"
                    placeholder="2024"
                    min="1950"
                    max="2030"
                  />
                </div>
                <div>
                  <label htmlFor="fieldOfStudy" className="label">Field of Study</label>
                  <input
                    id="fieldOfStudy"
                    name="education.fieldOfStudy"
                    type="text"
                    value={formData.education.fieldOfStudy}
                    onChange={handleChange}
                    className="input"
                    placeholder="Computer Science"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-navy-900 mb-4">Skills (comma-separated)</h2>
          <textarea
            name="skills"
            value={formData.skills}
            onChange={handleChange}
            className="input min-h-[100px] resize-y"
            placeholder="React, Node.js, TypeScript, MongoDB, Python, AWS, Docker"
            rows={3}
          />
          <p className="text-sm text-navy-500 mt-1">Enter skills separated by commas</p>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-navy-900">Experience</h2>
            <button type="button" onClick={addExperience} className="btn-secondary text-sm">
              <span className="flex items-center gap-1">+ Add Experience</span>
            </button>
          </div>
          <div className="space-y-4">
            {formData.experience.map((exp, index) => (
              <div key={index} className="border border-navy-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-navy-700">Experience #{index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeExperience(index)}
                    className="text-red-500 hover:text-red-700 p-1"
                    aria-label="Remove experience"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Role</label>
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) => handleExperienceChange(index, 'role', e.target.value)}
                      className="input"
                      placeholder="Software Engineer"
                    />
                  </div>
                  <div>
                    <label className="label">Company</label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => handleExperienceChange(index, 'company', e.target.value)}
                      className="input"
                      placeholder="Company Name"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="label">Start Date</label>
                    <input
                      type="month"
                      value={exp.startDate ? exp.startDate.substring(0, 7) : ''}
                      onChange={(e) => handleExperienceChange(index, 'startDate', e.target.value)}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">End Date</label>
                    <input
                      type="month"
                      value={exp.endDate ? exp.endDate.substring(0, 7) : ''}
                      onChange={(e) => handleExperienceChange(index, 'endDate', e.target.value)}
                      className="input"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={exp.current}
                        onChange={(e) => handleExperienceChange(index, 'current', e.target.checked)}
                        className="rounded border-navy-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-navy-700">Currently working here</span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="label">Description</label>
                  <textarea
                    value={exp.description}
                    onChange={(e) => handleExperienceChange(index, 'description', e.target.value)}
                    className="input min-h-[80px] resize-y"
                    placeholder="Key responsibilities and achievements"
                    rows={2}
                  />
                </div>
              </div>
            ))}
            {formData.experience.length === 0 && (
              <p className="text-navy-500 text-center py-4">No experience added yet. Click "Add Experience" to start.</p>
            )}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-navy-900">Projects</h2>
            <button type="button" onClick={addProject} className="btn-secondary text-sm">
              <span className="flex items-center gap-1">+ Add Project</span>
            </button>
          </div>
          <div className="space-y-4">
            {formData.projects.map((proj, index) => (
              <div key={index} className="border border-navy-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-navy-700">Project #{index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeProject(index)}
                    className="text-red-500 hover:text-red-700 p-1"
                    aria-label="Remove project"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Project Name</label>
                    <input
                      type="text"
                      value={proj.name}
                      onChange={(e) => handleProjectChange(index, 'name', e.target.value)}
                      className="input"
                      placeholder="E-commerce Platform"
                    />
                  </div>
                  <div>
                    <label className="label">Link (optional)</label>
                    <input
                      type="url"
                      value={proj.link}
                      onChange={(e) => handleProjectChange(index, 'link', e.target.value)}
                      className="input"
                      placeholder="https://github.com/..."
                    />
                  </div>
                </div>
                <div>
                  <label className="label">Description</label>
                  <textarea
                    value={proj.description}
                    onChange={(e) => handleProjectChange(index, 'description', e.target.value)}
                    className="input min-h-[80px] resize-y"
                    placeholder="Brief description of the project"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="label">Technologies</label>
                  <div className="space-y-2">
                    {proj.technologies.map((tech, techIndex) => (
                      <div key={techIndex} className="flex gap-2">
                        <input
                          type="text"
                          value={tech}
                          onChange={(e) => handleTechnologyChange(index, techIndex, e.target.value)}
                          className="input flex-1"
                          placeholder="React, Node.js"
                        />
                        <button
                          type="button"
                          onClick={() => removeTechnology(index, techIndex)}
                          className="p-2 text-navy-400 hover:text-red-500"
                          aria-label="Remove technology"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addTechnology(index)}
                      className="btn-ghost text-sm"
                    >
                      + Add Technology
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {formData.projects.length === 0 && (
              <p className="text-navy-500 text-center py-4">No projects added yet. Click "Add Project" to start.</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-navy-900 mb-4">Interests (comma-separated)</h2>
            <textarea
              name="interests"
              value={formData.interests}
              onChange={handleChange}
              className="input min-h-[80px] resize-y"
              placeholder="AI/ML, FinTech, EdTech, Open Source, Developer Tools"
              rows={2}
            />
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold text-navy-900 mb-4">Preferred Roles (comma-separated)</h2>
            <textarea
              name="preferredRoles"
              value={formData.preferredRoles}
              onChange={handleChange}
              className="input min-h-[80px] resize-y"
              placeholder="Software Engineer, Backend Developer, Full Stack Developer"
              rows={2}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-navy-900 mb-4">Preferred Locations (comma-separated)</h2>
            <textarea
              name="preferredLocations"
              value={formData.preferredLocations}
              onChange={handleChange}
              className="input min-h-[80px] resize-y"
              placeholder="Bangalore, Mumbai, Delhi, Hyderabad, Remote"
              rows={2}
            />
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold text-navy-900 mb-4">Remote Preference</h2>
            <select
              name="remotePreference"
              value={formData.remotePreference}
              onChange={handleChange}
              className="input"
            >
              <option value="any">Any</option>
              <option value="remote">Remote Only</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site Only</option>
            </select>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-navy-900 mb-4">Personal Introduction</h2>
          <textarea
            name="personalIntro"
            value={formData.personalIntro}
            onChange={handleChange}
            className="input min-h-[120px] resize-y"
            placeholder="Write a short introduction about yourself, your career goals, and what you're looking for..."
            rows={4}
            maxLength={1000}
          />
          <p className="text-sm text-navy-500 mt-1">{formData.personalIntro.length}/1000 characters</p>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-navy-200">
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? (
              <span className="flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" />Saving...</span>
            ) : (
              <span className="flex items-center gap-2"><Save className="w-5 h-5" />Save Profile</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}