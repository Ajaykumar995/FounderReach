import { useState, useEffect } from 'react';
import { Search, Filter, MoreVertical, Edit2, Trash2, Mail, Send, Clock, CheckCircle, Archive, X, Loader2, ChevronDown, Save, Bell } from 'lucide-react';
import { outreachApi } from '../lib/api';
import { useNotifications, createNotification } from '../context/NotificationContext';
import { cn, formatDate, formatDateTime } from '../lib/utils';

const statuses = [
  { value: 'draft', label: 'Draft', color: 'badge-gray', icon: Mail },
  { value: 'testSent', label: 'Test Sent', color: 'badge-primary', icon: Send },
  { value: 'planned', label: 'Planned', color: 'badge-warning', icon: Clock },
  { value: 'replied', label: 'Replied', color: 'badge-success', icon: CheckCircle },
  { value: 'archived', label: 'Archived', color: 'badge-gray', icon: Archive }
];

export function Outreach() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [expandedId, setExpandedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const { addNotification } = useNotifications();

  useEffect(() => {
    fetchRecords();
  }, [page, search, statusFilter, sortBy, sortOrder]);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        search,
        status: statusFilter,
        sortBy,
        sortOrder
      };
      const response = await outreachApi.getAll(params);
      setRecords(response.data.records || response.data.data || []);
      setTotalPages(response.data.totalPages || 1);
      setTotalCount(response.data.total || 0);
    } catch (err) {
      console.error('Failed to load outreach records:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const record = records.find(r => r._id === id);
      const oldStatus = record?.status;
      await outreachApi.update(id, { status: newStatus });

      // Add notification for status change
      if (oldStatus && newStatus !== oldStatus) {
        addNotification(createNotification('outreach_updated', {
          status: newStatus,
          startupName: record?.startupName || 'the startup'
        }));
      }

      fetchRecords();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this outreach record?')) return;
    try {
      await outreachApi.delete(id);
      fetchRecords();
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  const startEditing = (record) => {
    setEditingId(record._id);
    setEditForm({
      status: record.status,
      notes: record.notes || '',
      followUpDate: record.followUpDate ? record.followUpDate.substring(0, 10) : ''
    });
  };

  const saveEdit = async (id) => {
    try {
      const record = records.find(r => r._id === id);
      const oldStatus = record?.status;
      await outreachApi.update(id, editForm);

      // Add notification for status change
      if (oldStatus && editForm.status !== oldStatus) {
        addNotification(createNotification('outreach_updated', {
          status: editForm.status,
          startupName: record?.startupName || 'the startup'
        }));
      }

      setEditingId(null);
      fetchRecords();
    } catch (err) {
      console.error('Failed to save:', err);
    }
  };

  const getStatusConfig = (status) => {
    return statuses.find(s => s.value === status) || statuses[0];
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">Outreach Tracker</h1>
            <p className="text-navy-600">Manage and track your founder outreach</p>
          </div>
        </div>
        <div className="card animate-pulse">
          <div className="p-4 border-b border-navy-200">
            <div className="h-4 bg-navy-200 rounded w-1/4" />
          </div>
          <div className="divide-y divide-navy-100">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="p-4">
                <div className="h-4 bg-navy-100 rounded w-1/2 mb-2" />
                <div className="h-3 bg-navy-100 rounded w-1/4" />
              </div>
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
          <h1 className="text-2xl font-bold text-navy-900">Outreach Tracker</h1>
          <p className="text-navy-600">Manage and track your founder outreach</p>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-navy-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by startup, founder, or email..."
              className="input pl-10"
            />
          </div>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input w-auto">
            <option value="">All Statuses</option>
            {statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input w-auto">
            <option value="updatedAt">Last Updated</option>
            <option value="createdAt">Created Date</option>
            <option value="startupName">Startup Name</option>
            <option value="founderName">Founder Name</option>
          </select>
          <button onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')} className="btn-secondary">
            {sortOrder === 'asc' ? <ChevronDown className="w-4 h-4 rotate-180" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="card">
        {records.length === 0 ? (
          <div className="p-12 text-center">
            <Mail className="w-12 h-12 text-navy-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-navy-900 mb-2">No outreach records</h3>
            <p className="text-navy-600 mb-4">Start tracking your founder outreach from Email Studio</p>
            <a href="/emails" className="btn-primary">
              <Mail className="w-4 h-4" />
              Go to Email Studio
            </a>
          </div>
        ) : (
          <>
            <div className="divide-y divide-navy-100">
              {records.map((record) => (
                <OutreachRow
                  key={record._id}
                  record={record}
                  expanded={expandedId === record._id}
                  onToggle={() => setExpandedId(expandedId === record._id ? null : record._id)}
                  editing={editingId === record._id}
                  onEdit={() => startEditing(record)}
                  onSave={() => saveEdit(record._id)}
                  onCancel={() => setEditingId(null)}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                  editForm={editForm}
                  setEditForm={setEditForm}
                  getStatusConfig={getStatusConfig}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="p-4 border-t border-navy-200 flex items-center justify-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary">
                  <ChevronDown className="w-5 h-5 rotate-180" />
                </button>
                <span className="text-navy-700 font-medium">Page {page} of {totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary">
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function OutreachRow({ record, expanded, onToggle, editing, onEdit, onSave, onCancel, onStatusChange, onDelete, editForm, setEditForm, getStatusConfig }) {
  const statusConfig = getStatusConfig(record.status);

  const StatusIcon = statusConfig.icon;

  if (editing) {
    return (
      <div className="p-4 bg-navy-50 border-t border-navy-200">
        <div className="space-y-3">
          <div>
            <label className="label">Status</label>
            <select value={editForm.status} onChange={(e) => setEditForm(prev => ({ ...prev, status: e.target.value }))} className="input">
              {statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea value={editForm.notes} onChange={(e) => setEditForm(prev => ({ ...prev, notes: e.target.value }))} className="input min-h-[80px] resize-y" rows={3} />
          </div>
          <div>
            <label className="label">Follow-up Date</label>
            <input type="date" value={editForm.followUpDate} onChange={(e) => setEditForm(prev => ({ ...prev, followUpDate: e.target.value }))} className="input" />
          </div>
          <div className="flex gap-2">
            <button onClick={onSave} className="btn-primary text-sm"><Save className="w-4 h-4" /> Save</button>
            <button onClick={onCancel} className="btn-ghost text-sm">Cancel</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-4 hover:bg-navy-50 transition-colors cursor-pointer" onClick={onToggle}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="font-semibold text-navy-900 truncate">{record.startupName || 'Unknown Startup'}</h3>
              <span className={cn('badge', statusConfig.color)}>{statusConfig.label}</span>
              {record.testSentAt && <span className="badge-success">Test Sent</span>}
            </div>
            <div className="flex items-center gap-4 mt-1 text-sm text-navy-600 flex-wrap">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {record.founderName || 'Unknown Founder'}
              </span>
              <span className="flex items-center gap-1">
                <Send className="w-3.5 h-3.5" />
                {record.subject ? record.subject.substring(0, 50) + '...' : 'No subject'}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Updated {formatDate(record.updatedAt)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="btn-ghost p-2" aria-label="Edit">
              <Edit2 className="w-4 h-4" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(record._id); }} className="btn-ghost p-2 text-red-600 hover:bg-red-50" aria-label="Delete">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="p-4 bg-navy-50 border-t border-navy-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <p className="text-xs text-navy-500 uppercase tracking-wider">Subject</p>
              <p className="font-mono text-sm text-navy-900">{record.subject || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-navy-500 uppercase tracking-wider">Status</p>
              <div className="flex items-center gap-2">
                <StatusIcon className={cn('w-4 h-4', statusConfig.color.replace('badge ', 'text-').replace('bg-', ''))} />
                <span className="font-medium text-navy-900">{statusConfig.label}</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-navy-500 uppercase tracking-wider">Created</p>
              <p className="text-sm text-navy-900">{formatDateTime(record.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs text-navy-500 uppercase tracking-wider">Last Updated</p>
              <p className="text-sm text-navy-900">{formatDateTime(record.updatedAt)}</p>
            </div>
          </div>

          {record.body && (
            <div className="mb-4">
              <p className="text-xs text-navy-500 uppercase tracking-wider mb-2">Email Body</p>
              <div className="bg-white border border-navy-200 rounded-lg p-4 max-h-64 overflow-y-auto font-mono text-sm text-navy-700 whitespace-pre-wrap">
                {record.body}
              </div>
            </div>
          )}

          {record.notes && (
            <div className="mb-4">
              <p className="text-xs text-navy-500 uppercase tracking-wider mb-2">Notes</p>
              <p className="text-sm text-navy-700 bg-white border border-navy-200 rounded-lg p-3">{record.notes}</p>
            </div>
          )}

          {record.followUpDate && (
            <div className="flex items-center gap-2 text-sm text-navy-700">
              <Clock className="w-4 h-4 text-yellow-600" />
              <span>Follow-up: {formatDate(record.followUpDate)}</span>
            </div>
          )}
        </div>
      )}
    </>
  );
}

