import { Users, User, Building2, Mail, Send, TrendingUp, FileText, Clock, CheckCircle, Search, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardApi } from '../lib/api';
import { useState, useEffect } from 'react';
import { cn, formatDate } from '../lib/utils';
import { Link } from 'react-router-dom';

const stats = [
  { name: 'Startups Available', key: 'totalStartups', icon: Building2, color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
  { name: 'Founders Available', key: 'totalFounders', icon: Users, color: 'text-blue-600 bg-blue-50 border-blue-100' },
  { name: 'Profile Completion', key: 'profileCompletion', icon: FileText, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', suffix: '%' },
  { name: 'Recommendations', key: 'recommendationsGenerated', icon: TrendingUp, color: 'text-purple-600 bg-purple-50 border-purple-100' },
  { name: 'Draft Emails', key: 'draftEmails', icon: Mail, color: 'text-amber-600 bg-amber-50 border-amber-100' },
  { name: 'Test Emails Sent', key: 'testEmailsSent', icon: Send, color: 'text-rose-600 bg-rose-50 border-rose-100' }
];

const statusData = [
  { name: 'Draft', key: 'draft', color: 'bg-navy-50 text-navy-700 border-navy-200', icon: FileText },
  { name: 'Test Sent', key: 'testSent', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: Send },
  { name: 'Planned', key: 'planned', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
  { name: 'Replied', key: 'replied', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle },
  { name: 'Archived', key: 'archived', color: 'bg-gray-50 text-gray-700 border-gray-200', icon: Clock }
];

export function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await dashboardApi.getStats();
        setData(response.data.data);
      } catch (err) {
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="h-8 bg-navy-100 rounded w-48 mb-2 animate-pulse" />
            <div className="h-4 bg-navy-100 rounded w-64 animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white p-5 rounded-xl border border-navy-100 shadow-sm animate-pulse space-y-3">
              <div className="h-4 bg-navy-100 rounded w-3/4" />
              <div className="h-8 bg-navy-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-8 rounded-xl border border-red-200 text-center max-w-md mx-auto my-12 shadow-sm">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
        <p className="text-navy-900 font-medium mb-1">Error Loading Dashboard</p>
        <p className="text-sm text-navy-500">{error}</p>
      </div>
    );
  }

  const completion = data?.profileCompletion ?? 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner / Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-navy-100">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-navy-500 mt-1">
            Welcome back, <span className="font-semibold text-navy-800">{user?.name}</span>. Here's your outreach summary.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-50 border border-navy-100 text-xs text-navy-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          System Ready
        </div>
      </div>

      {/* Completion Alert if < 100% */}
      {completion < 100 && (
        <div className="bg-primary-50/50 border border-primary-100 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-navy-900">Complete your profile to improve founder matching</h4>
              <p className="text-xs text-navy-600 mt-0.5">Your profile is currently at {completion}%. Add more details to get better outreach recommendations.</p>
            </div>
          </div>
          <Link 
            to="/profile" 
            className="inline-flex items-center text-xs font-semibold text-primary-700 hover:text-primary-800 gap-1 whitespace-nowrap bg-white px-3 py-1.5 rounded-lg border border-primary-200 shadow-sm"
          >
            Update Profile <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((stat) => {
          const value = data?.[stat.key] ?? 0;
          return (
            <div key={stat.key} className="bg-white p-5 rounded-xl border border-navy-100 shadow-sm hover:border-navy-200 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-medium text-navy-500">{stat.name}</span>
                <div className={cn('w-8 h-8 rounded-lg border flex items-center justify-center', stat.color)}>
                  <stat.icon className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <div>
                <span className="text-2xl font-bold text-navy-900 tracking-tight">
                  {value}{stat.suffix || ''}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid Layout for Status & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Outreach Status Breakdown */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-navy-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-navy-900">Outreach Activity Status</h2>
              <p className="text-xs text-navy-500">Distribution of your email drafts and test communications</p>
            </div>
            <Link to="/outreach" className="text-xs font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {statusData.map((status) => {
              const count = data?.outreachByStatus?.[status.key] ?? 0;
              return (
                <div key={status.key} className="flex items-center justify-between p-4 rounded-lg bg-navy-50/50 border border-navy-100">
                  <div className="flex items-center gap-3">
                    <div className={cn('w-9 h-9 rounded-lg border flex items-center justify-center', status.color)}>
                      <status.icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-navy-900 block">{status.name}</span>
                      <span className="text-xs text-navy-500">Total recorded</span>
                    </div>
                  </div>
                  <span className="text-xl font-bold text-navy-900">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="bg-white rounded-xl border border-navy-100 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-navy-900 mb-1">Quick Actions</h2>
            <p className="text-xs text-navy-500 mb-6">Frequently used tools and short cuts</p>
            
            <div className="space-y-3">
              <Link to="/discover" className="flex items-center justify-between p-3 rounded-lg border border-navy-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Search className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-navy-800 group-hover:text-primary-700">Discover Founders</span>
                </div>
                <ArrowRight className="w-4 h-4 text-navy-400 group-hover:text-primary-600 group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link to="/emails" className="flex items-center justify-between p-3 rounded-lg border border-navy-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-navy-800 group-hover:text-primary-700">AI Email Studio</span>
                </div>
                <ArrowRight className="w-4 h-4 text-navy-400 group-hover:text-primary-600 group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link to="/profile" className="flex items-center justify-between p-3 rounded-lg border border-navy-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-navy-800 group-hover:text-primary-700">Update Profile</span>
                </div>
                <ArrowRight className="w-4 h-4 text-navy-400 group-hover:text-primary-600 group-hover:translate-x-0.5 transition-all" />
              </Link>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-navy-100">
            <div className="bg-navy-50 rounded-lg p-3 flex items-center gap-3">
              <Clock className="w-4 h-4 text-navy-500" />
              <div className="text-xs text-navy-600">
                <span>Last updated </span>
                <span className="font-semibold text-navy-800">{formatDate(new Date().toISOString())}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
