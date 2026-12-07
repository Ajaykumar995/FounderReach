import { useState, useEffect } from 'react';
import { Search, Filter, ChevronDown, Building2, MapPin, Briefcase, TrendingUp, ExternalLink, User, X, Star, Target, AlertTriangle, CheckCircle, BarChart2, Mail } from 'lucide-react';
import { startupApi, matchingApi } from '../lib/api';
import { cn, formatDate, getMatchColor, getMatchLabel } from '../lib/utils';

const industries = ['FinTech', 'EdTech', 'HealthTech', 'SaaS', 'E-commerce', 'AI/ML', 'DevTools', 'Finance', 'Logistics', 'FoodTech', 'AgriTech', 'PropTech'];
const locations = ['Bangalore', 'Mumbai', 'Delhi NCR', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad', 'Remote'];
const roles = ['Software Engineer', 'Backend Developer', 'Frontend Developer', 'Full Stack Developer', 'DevOps Engineer', 'Data Engineer', 'ML Engineer', 'Mobile Developer', 'QA Engineer', 'Engineering Manager'];

export function Discover() {
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedIndustries, setSelectedIndustries] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [sortBy, setSortBy] = useState('matchScore');
  const [minScore, setMinScore] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [avgMatchScore, setAvgMatchScore] = useState(0);
  const [profileComplete, setProfileComplete] = useState(null);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 12,
        search,
        industries: selectedIndustries.join(','),
        locations: selectedLocations.join(','),
        roles: selectedRoles.join(','),
        sortBy,
        minScore
      };
      const response = await matchingApi.getRecommendations(params);
      setStartups(response.data.data || []);
      setTotalPages(response.data.totalPages || 1);
      setTotalCount(response.data.total || 0);
      setAvgMatchScore(response.data.avgMatchScore || 0);
      setProfileComplete(response.data.profileCompletion);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load recommendations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [page, search, selectedIndustries, selectedLocations, selectedRoles, sortBy, minScore]);

  const toggleFilter = (array, setter, value) => {
    setter(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
  };

  const clearFilters = () => {
    setSelectedIndustries([]);
    setSelectedLocations([]);
    setSelectedRoles([]);
    setSearch('');
    setMinScore(0);
    setPage(1);
  };

  const hasActiveFilters = selectedIndustries.length > 0 || selectedLocations.length > 0 || selectedRoles.length > 0 || search || minScore > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Discover Founders</h1>
          <p className="text-navy-600">Find Indian startup founders matching your profile</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary flex items-center gap-2">
            <Filter className="w-4 h-4" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="badge-primary">{selectedIndustries.length + selectedLocations.length + selectedRoles.length + (minScore > 0 ? 1 : 0)}</span>
            )}
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-navy-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              onKeyDown={(e) => e.key === 'Enter' && fetchRecommendations()}
              placeholder="Search companies, founders, skills..."
              className="input pl-10 w-64 sm:w-80"
            />
          </div>
        </div>
      </div>

      {/* Profile completion and stats */}
      {profileComplete !== null && (
        <div className="card p-4 bg-gradient-to-r from-primary-50 to-blue-50 border-primary-200">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {profileComplete ? (
                <>
                  <Star className="w-5 h-5 text-primary-600" />
                  <span className="text-sm font-medium text-navy-900">
                    Recommended for You <span className="text-primary-600">({totalCount} matches)</span>
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <span className="text-sm font-medium text-navy-900">
                    Complete your profile for personalized recommendations
                  </span>
                </>
              )}
            </div>
            {profileComplete && totalCount > 0 && (
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-primary-600" />
                  <span className="text-navy-700">Avg Match: <span className="font-bold text-primary-700">{avgMatchScore}%</span></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-primary-600" />
                  <span className="text-navy-700">Top Score: <span className="font-bold text-primary-700">{startups[0]?.overallMatchScore || 0}%</span></span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showFilters && (
        <div className="card p-6 animate-slide-down">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-navy-900">Filters & Search</h2>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-sm text-primary-600 hover:underline">Clear all</button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            <div>
              <label className="label">Min Match Score</label>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={minScore}
                onChange={(e) => setMinScore(parseInt(e.target.value))}
                className="w-full h-2 bg-primary-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
              />
              <p className="text-xs text-navy-500 mt-1 text-right">{minScore}%+</p>
            </div>
            <div>
              <label className="label">Industry</label>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                {industries.map((industry) => (
                  <button
                    key={industry}
                    onClick={() => toggleFilter(selectedIndustries, setSelectedIndustries, industry)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-sm border transition-colors',
                      selectedIndustries.includes(industry)
                        ? 'bg-primary-100 border-primary-300 text-primary-800'
                        : 'bg-white border-navy-200 text-navy-700 hover:bg-navy-50'
                    )}
                  >
                    {industry}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Location</label>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                {locations.map((location) => (
                  <button
                    key={location}
                    onClick={() => toggleFilter(selectedLocations, setSelectedLocations, location)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-sm border transition-colors',
                      selectedLocations.includes(location)
                        ? 'bg-blue-100 border-blue-300 text-blue-800'
                        : 'bg-white border-navy-200 text-navy-700 hover:bg-navy-50'
                    )}
                  >
                    {location}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Required Skills</label>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                {roles.map((role) => (
                  <button
                    key={role}
                    onClick={() => toggleFilter(selectedRoles, setSelectedRoles, role)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-sm border transition-colors',
                      selectedRoles.includes(role)
                        ? 'bg-green-100 border-green-300 text-green-800'
                        : 'bg-white border-navy-200 text-navy-700 hover:bg-navy-50'
                    )}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div>
              <label className="label">Sort By</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input w-auto">
                <option value="matchScore">Match Score (High to Low)</option>
                <option value="lowest">Match Score (Low to High)</option>
                <option value="name">Startup Name (A-Z)</option>
                <option value="location">Location</option>
                <option value="industry">Industry</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4 text-sm text-navy-600">
          <span>Showing <span className="font-medium">{startups.length}</span> of <span className="font-medium">{totalCount}</span> companies</span>
          {profileComplete && totalCount > 0 && (
            <span className="flex items-center gap-1.5 text-primary-700">
              <Star className="w-4 h-4" />
              Avg Match: <span className="font-bold">{avgMatchScore}%</span>
            </span>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-4 bg-navy-200 rounded w-3/4 mb-2" />
              <div className="h-4 bg-navy-200 rounded w-1/2 mb-4" />
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div key={j} className="h-3 bg-navy-100 rounded w-full" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : startups.length === 0 ? (
        <div className="card p-12 text-center">
          <Search className="w-12 h-12 text-navy-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-navy-900 mb-2">No companies found</h3>
          <p className="text-navy-600 mb-4">Try adjusting your filters or search terms</p>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="btn-secondary">Clear all filters</button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {startups.map((startup) => (
              <StartupCard key={startup._id} startup={startup} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary"
              >
                <ChevronDown className="w-5 h-5 rotate-180" />
              </button>
              <span className="text-navy-700 font-medium">Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-secondary"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StartupCard({ startup }) {
  const matchScore = startup.overallMatchScore || startup.matchScore || 0;
  const companyFitScore = startup.companyFitScore || 0;
  const roleFitScore = startup.roleFitScore || 0;
  const matchedSkills = startup.matchedSkills || [];
  const missingSkills = startup.missingSkills || [];
  const matchReasons = startup.matchingReasons || startup.matchReasons || [];
  const recommendedRole = startup.recommendedRole;
  const matchLabel = startup.matchLabel || getMatchLabel(matchScore);

  return (
    <div className="card p-6 hover:shadow-lg transition-shadow flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-navy-900 text-lg truncate">{startup.name}</h3>
            <p className="text-sm text-navy-600 mt-1 line-clamp-2">{startup.description}</p>
          </div>
          <div className={cn('text-xl font-bold flex-shrink-0 px-3 py-1.5 rounded-lg bg-primary-50 text-primary-700', getMatchColor(matchScore))}>
            {matchScore}%
          </div>
        </div>

        <div className="space-y-2 mb-3">
          {startup.industry && (
            <div className="flex items-center gap-2 text-sm text-navy-600">
              <Building2 className="w-4 h-4 text-navy-400" />
              <span>{startup.industry}</span>
            </div>
          )}
          {startup.location && (
            <div className="flex items-center gap-2 text-sm text-navy-600">
              <MapPin className="w-4 h-4 text-navy-400" />
              <span>{startup.location}</span>
            </div>
          )}
          {startup.founderName && (
            <div className="flex items-center gap-2 text-sm text-navy-600">
              <User className="w-4 h-4 text-navy-400" />
              <span>{startup.founderName} {startup.founderRole && `• ${startup.founderRole}`}</span>
            </div>
          )}
        </div>

        {/* Match Breakdown */}
        <div className="mb-3 p-3 bg-navy-50 rounded-lg border border-navy-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-navy-600 uppercase tracking-wider">Match Breakdown</span>
            <span className={cn('badge-xs', getMatchColor(matchScore))}>{matchLabel}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-green-500" />
              <span className="text-navy-700">Company: <span className="font-medium">{companyFitScore}%</span></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-primary-500" />
              <span className="text-navy-700">Role: <span className="font-medium">{roleFitScore}%</span></span>
            </div>
          </div>
        </div>

        {/* Matched Skills */}
        {matchedSkills.length > 0 && (
          <div className="mb-3 p-3 bg-green-50 rounded-lg border border-green-100">
            <p className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              Matched Skills ({matchedSkills.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {matchedSkills.slice(0, 6).map((skill, i) => (
                <span key={i} className="badge-xs bg-green-100 text-green-800">{skill}</span>
              ))}
              {matchedSkills.length > 6 && (
                <span className="badge-xs bg-navy-100 text-navy-600">+{matchedSkills.length - 6} more</span>
              )}
            </div>
          </div>
        )}

        {/* Missing Skills */}
        {missingSkills.length > 0 && (
          <div className="mb-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              Missing Skills ({missingSkills.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {missingSkills.slice(0, 4).map((skill, i) => (
                <span key={i} className="badge-xs bg-amber-100 text-amber-800">{skill}</span>
              ))}
              {missingSkills.length > 4 && (
                <span className="badge-xs bg-navy-100 text-navy-600">+{missingSkills.length - 4} more</span>
              )}
            </div>
          </div>
        )}

        {/* Recommended Role */}
        {recommendedRole && (
          <div className="mb-3 p-3 bg-primary-50 rounded-lg border border-primary-100">
            <p className="text-xs font-semibold text-primary-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Briefcase className="w-3 h-3" />
              Recommended Role
            </p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-primary-900">{recommendedRole.title}</p>
                <p className="text-xs text-primary-700">
                  {recommendedRole.type} • {recommendedRole.location} • {recommendedRole.workMode}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-primary-700">{recommendedRole.matchScore || matchScore}% Match</p>
                <span className="badge-xs bg-primary-100 text-primary-800 capitalize">{recommendedRole.status || 'sample'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Match Reasons */}
        {matchReasons.length > 0 && (
          <div className="mb-3 p-3 bg-navy-50/50 rounded-lg border border-navy-100">
            <p className="text-xs font-semibold text-navy-600 uppercase tracking-wider mb-1.5">Why this matches</p>
            <ul className="space-y-1">
              {matchReasons.slice(0, 3).map((reason, i) => (
                <li key={i} className="text-xs text-navy-700 flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-1 flex-shrink-0" />
                  <span className="line-clamp-1">{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-navy-100">
        <span className={cn('badge', getMatchColor(matchScore))}>
          {matchLabel}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              window.location.href = `/emails?founderId=${startup._id}&founderName=${encodeURIComponent(startup.founderName || '')}&startupName=${encodeURIComponent(startup.name)}&startupId=${startup._id}`;
            }}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
          >
            <Mail className="w-3.5 h-3.5" />
            Email Founder
          </button>
          <a href={`/discover/${startup._id}`} className="btn-primary text-xs py-1.5 px-3">
            View Profile
          </a>
        </div>
      </div>
    </div>
  );
}