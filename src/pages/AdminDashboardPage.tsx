import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldX,
  RotateCcw,
  Trash2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  Application,
  Complaint,
  ContactSubmission,
  EmployerProfile,
  Job,
  User,
  WorkerProfile,
} from '../types';
import { VerifiedBadge, JobStatusText } from '../components/StatusBadge';
import {
  adminModerateJob,
  adminToggleUserActive,
  adminUpdateComplaint,
  adminVerifyEmployer,
  resetDemoDb,
} from '../services/dataService';

interface AdminDashboardPageProps {
  adminUser: User;
  users: User[];
  workers: WorkerProfile[];
  employers: EmployerProfile[];
  jobs: Job[];
  applications: Application[];
  complaints: Complaint[];
  contactSubmissions: ContactSubmission[];
  onRefresh: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  adminUser,
  users,
  workers,
  employers,
  jobs,
  applications,
  complaints,
  contactSubmissions,
  onRefresh,
}) => {
  const [tab, setTab] = useState<'employers' | 'workers' | 'jobs' | 'complaints' | 'activity'>('employers');
  const [adminNoteMap, setAdminNoteMap] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');

  if (adminUser.role !== 'admin') {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center">
        <h1 className="font-display text-2xl font-bold text-red-700">Access Denied</h1>
        <p className="text-sm text-slate-600 mt-2">
          Administrator role authorization is required to view this dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/70 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0F294A]">
              KaamConnect Administrator Console
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Verify employers, manage user accounts, moderate job posts, and resolve complaints.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              resetDemoDb();
              setNotice('Sample demonstration dataset restored to initial Mysuru seed state.');
              onRefresh();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Dataset
          </button>
        </div>

        {notice && (
          <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-800 flex items-center justify-between">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')} className="text-xs font-bold cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* 4 Core Admin Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Workers', value: workers.length },
            { label: 'Total Employers', value: employers.length },
            { label: 'Total Jobs Posted', value: jobs.length },
            { label: 'Total Applications', value: applications.length },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="font-mono-tabular text-3xl font-bold text-[#0F294A]">{stat.value}</div>
              <div className="text-xs text-slate-600 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'employers', label: `Verify Employers (${employers.length})` },
            { id: 'workers', label: `Manage Workers (${workers.length})` },
            { id: 'jobs', label: `Moderate Jobs (${jobs.length})` },
            {
              id: 'complaints',
              label: `Complaints (${complaints.filter((c) => c.status === 'Open').length} open)`,
            },
            { id: 'activity', label: 'Reports & Support Messages' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                tab === t.id
                  ? 'bg-[#0F294A] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Employers Verification Table */}
        {tab === 'employers' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Employer / Company</th>
                    <th className="py-3 px-4 font-semibold">Category & Location</th>
                    <th className="py-3 px-4 font-semibold">Account Status</th>
                    <th className="py-3 px-4 font-semibold">Verification</th>
                    <th className="py-3 px-4 font-semibold text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {employers.map((emp) => {
                    const user = users.find((u) => u.id === emp.userId);
                    return (
                      <tr key={emp.id}>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#0F294A]">{emp.companyName}</div>
                          <div className="text-xs text-slate-500">
                            {emp.contactPerson} · {emp.mobileNumber}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600">
                          <div>{emp.businessCategory}</div>
                          <div>{emp.businessLocation}</div>
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold">
                          <span className={user?.isActive ? 'text-emerald-700' : 'text-red-700'}>
                            {user?.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <VerifiedBadge status={emp.verificationStatus} />
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              adminVerifyEmployer(adminUser, emp.id, 'Verified');
                              setNotice(`${emp.companyName} is now Verified.`);
                              onRefresh();
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-emerald-700 rounded cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" /> Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              adminVerifyEmployer(adminUser, emp.id, 'Rejected');
                              onRefresh();
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded cursor-pointer"
                          >
                            <ShieldX className="w-3.5 h-3.5" /> Reject
                          </button>
                          {user && (
                            <button
                              type="button"
                              onClick={() => {
                                adminToggleUserActive(adminUser, user.id);
                                onRefresh();
                              }}
                              className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-300 rounded cursor-pointer"
                            >
                              {user.isActive ? 'Suspend' : 'Activate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Workers Management Table */}
        {tab === 'workers' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Worker</th>
                    <th className="py-3 px-4 font-semibold">Skill & Wage</th>
                    <th className="py-3 px-4 font-semibold">Location</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {workers.map((w) => {
                    const user = users.find((u) => u.id === w.userId);
                    return (
                      <tr key={w.id}>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#0F294A]">{w.fullName}</div>
                          <div className="text-xs text-slate-500 font-mono-tabular">{w.mobileNumber}</div>
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <div className="font-semibold text-slate-800">{w.primarySkill}</div>
                          <div className="font-mono-tabular text-emerald-700">₹{w.expectedDailyWage}/day · {w.yearsExperience} yrs</div>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600">{w.workLocation}</td>
                        <td className="py-3 px-4 text-xs font-semibold">
                          <span className={user?.isActive ? 'text-emerald-700' : 'text-red-700'}>
                            {user?.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {user && (
                            <button
                              type="button"
                              onClick={() => {
                                adminToggleUserActive(adminUser, user.id);
                                onRefresh();
                              }}
                              className="px-3 py-1 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                            >
                              {user.isActive ? 'Suspend Account' : 'Reactivate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Job Postings Moderation */}
        {tab === 'jobs' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Job Title</th>
                    <th className="py-3 px-4 font-semibold">Employer</th>
                    <th className="py-3 px-4 font-semibold">Wage</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {jobs.map((j) => (
                    <tr key={j.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#0F294A]">{j.title}</div>
                        <div className="text-xs text-slate-500">{j.jobLocation}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">{j.employerName}</td>
                      <td className="py-3 px-4 font-mono-tabular font-semibold text-emerald-700">
                        ₹{j.dailyWage}
                      </td>
                      <td className="py-3 px-4">
                        <JobStatusText status={j.status} />
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {j.status !== 'Removed' ? (
                          <button
                            type="button"
                            onClick={() => {
                              adminModerateJob(adminUser, j.id, 'Removed');
                              setNotice(`Job "${j.title}" removed from public listings.`);
                              onRefresh();
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Remove Post
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              adminModerateJob(adminUser, j.id, 'Open');
                              onRefresh();
                            }}
                            className="px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200 rounded cursor-pointer"
                          >
                            Restore Open
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Complaints Moderation */}
        {tab === 'complaints' && (
          <div className="space-y-4">
            {complaints.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                No complaints reported.
              </div>
            ) : (
              complaints.map((c) => (
                <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <h3 className="font-display text-base font-bold text-[#0F294A]">
                          {c.subject}
                        </h3>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Reported by {c.reporterName} · Category: {c.category} · Status:{' '}
                        <span className="font-semibold text-slate-800">{c.status}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700">{c.description}</p>

                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                    <input
                      type="text"
                      value={adminNoteMap[c.id] ?? c.adminNotes ?? ''}
                      onChange={(e) => setAdminNoteMap({ ...adminNoteMap, [c.id]: e.target.value })}
                      placeholder="Add administrator resolution note..."
                      className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        adminUpdateComplaint(
                          adminUser,
                          c.id,
                          'Resolved',
                          adminNoteMap[c.id] || 'Reviewed and resolved by admin.'
                        );
                        onRefresh();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark Resolved
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        adminUpdateComplaint(
                          adminUser,
                          c.id,
                          'Dismissed',
                          adminNoteMap[c.id] || 'Dismissed after verification.'
                        );
                        onRefresh();
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Reports & Contact Submissions */}
        {tab === 'activity' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#0F294A]">
                Platform Activity Summary
              </h2>
              <ul className="space-y-2 text-sm text-slate-700">
                <li>Verified Employers: {employers.filter((e) => e.verificationStatus === 'Verified').length} / {employers.length}</li>
                <li>Open Job Vacancies: {jobs.filter((j) => j.status === 'Open').length}</li>
                <li>Completed Jobs: {jobs.filter((j) => j.status === 'Completed').length}</li>
                <li>Accepted / Completed Applications: {applications.filter((a) => a.status === 'Accepted' || a.status === 'Completed').length}</li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#0F294A]">
                Contact Form Submissions ({contactSubmissions.length})
              </h2>
              {contactSubmissions.length === 0 ? (
                <p className="text-sm text-slate-500">No contact inquiries submitted in this session yet.</p>
              ) : (
                contactSubmissions.map((cs) => (
                  <div key={cs.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                    <div className="font-bold text-[#0F294A]">{cs.subject}</div>
                    <div className="text-slate-500">{cs.name} ({cs.email})</div>
                    <p className="text-slate-700">{cs.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
