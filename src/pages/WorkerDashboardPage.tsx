import React, { useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  Briefcase,
  CheckCircle2,
  User as UserIcon,
  IndianRupee,
  Trash2,
} from 'lucide-react';
import {
  Application,
  AvailabilityStatus,
  Job,
  NotificationItem,
  SavedJob,
  WorkerProfile,
} from '../types';
import { calculateJobMatch } from '../utils/matchingEngine';
import { MatchScoreBar } from '../components/MatchScoreBar';
import { ApplicationStatusBadge } from '../components/StatusBadge';
import { DailyWageCalculator } from '../components/DailyWageCalculator';
import {
  markNotificationsRead,
  toggleSaveJob,
  updateWorkerProfile,
  withdrawApplication,
} from '../services/dataService';

interface WorkerDashboardPageProps {
  worker: WorkerProfile;
  jobs: Job[];
  applications: Application[];
  savedJobs: SavedJob[];
  notifications: NotificationItem[];
  onOpenJob: (jobId: string) => void;
  onEditProfile: () => void;
  onRefresh: () => void;
}

export const WorkerDashboardPage: React.FC<WorkerDashboardPageProps> = ({
  worker,
  jobs,
  applications,
  savedJobs,
  notifications,
  onOpenJob,
  onEditProfile,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'recommended' | 'applications' | 'saved' | 'notifications'>('recommended');

  const openJobs = useMemo(() => jobs.filter((j) => j.status === 'Open'), [jobs]);

  const recommended = useMemo(() => {
    return openJobs
      .map((job) => ({ job, match: calculateJobMatch(worker, job) }))
      .sort((a, b) => b.match.totalScore - a.match.totalScore);
  }, [openJobs, worker]);

  const myApps = useMemo(
    () => applications.filter((a) => a.workerId === worker.id),
    [applications, worker.id]
  );

  const mySavedJobs = useMemo(() => {
    const ids = new Set(savedJobs.filter((s) => s.workerId === worker.id).map((s) => s.jobId));
    return jobs.filter((j) => ids.has(j.id));
  }, [savedJobs, jobs, worker.id]);

  const myNotifs = useMemo(
    () => notifications.filter((n) => n.userId === worker.userId),
    [notifications, worker.userId]
  );

  const unreadCount = myNotifs.filter((n) => !n.isRead).length;
  const shortlistedCount = myApps.filter((a) => a.status === 'Shortlisted').length;
  const acceptedCount = myApps.filter(
    (a) => a.status === 'Accepted' || a.status === 'Completed'
  ).length;
  const highMatchCount = recommended.filter((r) => r.match.totalScore >= 60).length;

  const handleAvailabilityChange = (newAvail: AvailabilityStatus) => {
    updateWorkerProfile({ ...worker, availabilityStatus: newAvail });
    onRefresh();
  };

  return (
    <div className="bg-slate-50/70 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Welcome Header */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-[#0F294A]">
              Welcome, {worker.fullName}
            </h1>
            <p className="text-sm text-slate-600">
              {worker.primarySkill} · {worker.workLocation} · Expected ₹{worker.expectedDailyWage}/day
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="sr-only">Update Availability</label>
              <select
                value={worker.availabilityStatus}
                onChange={(e) => handleAvailabilityChange(e.target.value as AvailabilityStatus)}
                className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-slate-50 text-[#0F294A]"
              >
                <option value="Available Immediately">Available Immediately</option>
                <option value="Available This Week">Available This Week</option>
                <option value="Part-Time Only">Part-Time Only</option>
                <option value="Busy / Engaged">Busy / Engaged</option>
              </select>
            </div>

            <button
              type="button"
              onClick={onEditProfile}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] hover:bg-[#173a66] rounded-lg cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5" />
              View / Edit Profile
            </button>
          </div>
        </div>

        {/* 4 Dashboard Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Recommended Jobs', value: highMatchCount, tone: 'text-[#0F294A]' },
            { label: 'Applied Jobs', value: myApps.filter((a) => a.status !== 'Withdrawn').length, tone: 'text-blue-800' },
            { label: 'Shortlisted Jobs', value: shortlistedCount, tone: 'text-amber-700' },
            { label: 'Accepted / Completed', value: acceptedCount, tone: 'text-emerald-700' },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-5">
              <div className={`font-mono-tabular text-3xl font-bold ${kpi.tone}`}>{kpi.value}</div>
              <div className="text-xs text-slate-600 mt-1">{kpi.label}</div>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'recommended', label: `Recommended & Recent Jobs (${recommended.length})` },
            { id: 'applications', label: `Application Status (${myApps.length})` },
            { id: 'saved', label: `Saved Jobs (${mySavedJobs.length})` },
            { id: 'notifications', label: `Notifications (${unreadCount} unread)` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#0F294A] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            {activeTab === 'recommended' && (
              <>
                <h2 className="font-display text-lg font-bold text-[#0F294A]">
                  Best-Matched Jobs (Calculated via Weighted Formula)
                </h2>
                {recommended.map(({ job, match }) => (
                  <div
                    key={job.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenJob(job.id)}
                          className="font-display text-lg font-bold text-[#0F294A] hover:underline text-left cursor-pointer"
                        >
                          {job.title}
                        </button>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {job.employerName} · {job.jobLocation} · Posted {job.postedDate}
                        </div>
                      </div>
                      <div className="inline-flex items-center text-lg font-bold text-emerald-700 font-mono-tabular shrink-0">
                        <IndianRupee className="w-4 h-4" />
                        {job.dailyWage}/day
                      </div>
                    </div>

                    <MatchScoreBar match={match} />

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">
                        {job.vacancies} vacancies · {job.workingHours}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenJob(job.id)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                      >
                        View & Apply
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}

            {activeTab === 'applications' && (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#0F294A]">
                    Application Tracking
                  </h2>
                </div>
                {myApps.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    You have not applied to any jobs yet. Check your recommended matches!
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Job & Employer</th>
                          <th className="py-3 px-4 font-semibold">Wage</th>
                          <th className="py-3 px-4 font-semibold">Match</th>
                          <th className="py-3 px-4 font-semibold">Status</th>
                          <th className="py-3 px-4 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {myApps.map((app) => {
                          const job = jobs.find((j) => j.id === app.jobId);
                          if (!job) return null;
                          const canWithdraw =
                            app.status === 'Applied' || app.status === 'Under Review';
                          return (
                            <tr key={app.id} className="hover:bg-slate-50/60">
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => onOpenJob(job.id)}
                                  className="font-semibold text-[#0F294A] hover:underline text-left cursor-pointer"
                                >
                                  {job.title}
                                </button>
                                <div className="text-xs text-slate-500">
                                  {job.employerName} · {job.cityVillage}
                                </div>
                              </td>
                              <td className="py-3 px-4 font-mono-tabular font-semibold text-emerald-700">
                                ₹{job.dailyWage}
                              </td>
                              <td className="py-3 px-4 font-mono-tabular font-semibold">
                                {app.matchScore}%
                              </td>
                              <td className="py-3 px-4">
                                <ApplicationStatusBadge status={app.status} />
                              </td>
                              <td className="py-3 px-4 text-right space-x-2">
                                {app.status === 'Completed' && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenJob(job.id)}
                                    className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                                  >
                                    Rate Employer
                                  </button>
                                )}
                                {canWithdraw && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      withdrawApplication(worker.id, app.id);
                                      onRefresh();
                                    }}
                                    className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                                  >
                                    Withdraw
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'saved' && (
              <div className="space-y-4">
                <h2 className="font-display text-lg font-bold text-[#0F294A]">Saved Jobs</h2>
                {mySavedJobs.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                    No saved jobs yet. Click “Save Job” on any listing in Find Jobs.
                  </div>
                ) : (
                  mySavedJobs.map((job) => (
                    <div
                      key={job.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenJob(job.id)}
                          className="font-display text-base font-bold text-[#0F294A] hover:underline cursor-pointer"
                        >
                          {job.title}
                        </button>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {job.employerName} · {job.jobLocation} · ₹{job.dailyWage}/day
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenJob(job.id)}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
                        >
                          Apply Now
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toggleSaveJob(worker.id, job.id);
                            onRefresh();
                          }}
                          className="p-2 text-slate-500 hover:text-red-700 border border-slate-200 rounded-lg cursor-pointer"
                          title="Remove from saved"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2 font-display text-lg font-bold text-[#0F294A]">
                    <Bell className="w-5 h-5" />
                    <span>Notifications</span>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        markNotificationsRead(worker.userId);
                        onRefresh();
                      }}
                      className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                {myNotifs.length === 0 ? (
                  <p className="text-sm text-slate-500">No notifications yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {myNotifs.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3.5 rounded-lg border text-sm ${
                          n.isRead
                            ? 'bg-white border-slate-200 text-slate-600'
                            : 'bg-blue-50/70 border-blue-200 text-slate-900'
                        }`}
                      >
                        <div className="font-semibold text-[#0F294A]">{n.title}</div>
                        <p className="text-xs mt-1">{n.message}</p>
                        <div className="text-[11px] text-slate-400 mt-1">
                          {new Date(n.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Side Column: Recently Posted & Wage Calculator */}
          <div className="lg:col-span-4 space-y-5">
            <DailyWageCalculator defaultWage={worker.expectedDailyWage} />

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#0F294A]">
                <Briefcase className="w-4 h-4" />
                <h3 className="font-display text-base font-bold">Recently Posted Jobs</h3>
              </div>
              <div className="space-y-3">
                {openJobs.slice(0, 4).map((j) => (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => onOpenJob(j.id)}
                    className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-[#0F294A] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0F294A]">{j.title}</span>
                      <span className="text-xs font-mono-tabular font-bold text-emerald-700">
                        ₹{j.dailyWage}/d
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {j.cityVillage} · {j.postedDate}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
