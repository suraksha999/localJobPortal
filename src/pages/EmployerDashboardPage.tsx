import React, { useMemo, useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Star,
  User as UserIcon,
  Bell,
} from 'lucide-react';
import {
  Application,
  EmployerProfile,
  Job,
  NotificationItem,
  PortalMessage,
  Review,
  User,
  WorkerProfile,
} from '../types';
import { ApplicationStatusBadge, JobStatusText, VerifiedBadge } from '../components/StatusBadge';
import { MatchScoreBar } from '../components/MatchScoreBar';
import { SafeMessageModal } from '../components/SafeMessageModal';
import { calculateJobMatch } from '../utils/matchingEngine';
import {
  deleteJob,
  markNotificationsRead,
  setJobStatus,
  submitReview,
  updateApplicationStatus,
} from '../services/dataService';

interface EmployerDashboardPageProps {
  currentUser: User;
  employer: EmployerProfile;
  jobs: Job[];
  applications: Application[];
  workers: WorkerProfile[];
  reviews: Review[];
  notifications: NotificationItem[];
  messages: PortalMessage[];
  onPostNewJob: () => void;
  onEditJob: (job: Job) => void;
  onRefresh: () => void;
}

export const EmployerDashboardPage: React.FC<EmployerDashboardPageProps> = ({
  currentUser,
  employer,
  jobs,
  applications,
  workers,
  reviews,
  notifications,
  messages,
  onPostNewJob,
  onEditJob,
  onRefresh,
}) => {
  const [tab, setTab] = useState<'jobs' | 'applicants' | 'matches' | 'notifications'>('jobs');
  const [selectedJobFilter, setSelectedJobFilter] = useState<string>('All');
  const [matchBenchmarkJobId, setMatchBenchmarkJobId] = useState<string>('');
  const [viewingWorker, setViewingWorker] = useState<WorkerProfile | null>(null);
  const [msgWorker, setMsgWorker] = useState<{ worker: WorkerProfile; job?: Job } | null>(null);
  const [reviewModal, setReviewModal] = useState<{ worker: WorkerProfile; job: Job } | null>(null);
  const [ratingVal, setRatingVal] = useState(5);
  const [ratingText, setRatingText] = useState('');
  const [toast, setToast] = useState('');

  const myJobs = useMemo(
    () => jobs.filter((j) => j.employerId === employer.id),
    [jobs, employer.id]
  );

  const myJobIds = useMemo(() => new Set(myJobs.map((j) => j.id)), [myJobs]);

  const myApplications = useMemo(
    () => applications.filter((a) => myJobIds.has(a.jobId) && a.status !== 'Withdrawn'),
    [applications, myJobIds]
  );

  const myNotifs = useMemo(
    () => notifications.filter((n) => n.userId === employer.userId),
    [notifications, employer.userId]
  );

  const activeVacancies = myJobs
    .filter((j) => j.status === 'Open')
    .reduce((sum, j) => sum + j.vacancies, 0);
  const shortlistedCount = myApplications.filter((a) => a.status === 'Shortlisted').length;
  const selectedCount = myApplications.filter(
    (a) => a.status === 'Accepted' || a.status === 'Completed'
  ).length;

  const benchmarkJob =
    myJobs.find((j) => j.id === matchBenchmarkJobId) || myJobs.find((j) => j.status === 'Open') || myJobs[0];

  const rankedCandidates = useMemo(() => {
    if (!benchmarkJob) return [];
    return workers
      .map((w) => ({ worker: w, match: calculateJobMatch(w, benchmarkJob) }))
      .sort((a, b) => b.match.totalScore - a.match.totalScore);
  }, [workers, benchmarkJob]);

  const filteredApps = myApplications.filter(
    (a) => selectedJobFilter === 'All' || a.jobId === selectedJobFilter
  );

  const handleReviewWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewModal || !ratingText.trim()) return;
    const res = submitReview({
      jobId: reviewModal.job.id,
      reviewerUserId: currentUser.id,
      reviewerName: employer.companyName,
      reviewerRole: 'employer',
      revieweeUserId: reviewModal.worker.userId,
      rating: ratingVal,
      feedback: ratingText,
    });
    if (res.ok) {
      setToast(`Review submitted for ${reviewModal.worker.fullName}.`);
      setReviewModal(null);
      setRatingText('');
      onRefresh();
    } else {
      setToast(res.error);
    }
  };

  return (
    <div className="bg-slate-50/70 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Employer Header */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold text-[#0F294A]">
                {employer.companyName}
              </h1>
              <VerifiedBadge status={employer.verificationStatus} />
            </div>
            <p className="text-sm text-slate-600">
              Contact: {employer.contactPerson} · {employer.businessCategory} · {employer.businessLocation}
            </p>
          </div>

          <button
            type="button"
            onClick={onPostNewJob}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Post New Job
          </button>
        </div>

        {toast && (
          <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-800 flex items-center justify-between">
            <span>{toast}</span>
            <button type="button" onClick={() => setToast('')} className="text-xs font-bold cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* 5 Employer Statistics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'Total Jobs Posted', value: myJobs.length },
            { label: 'Active Vacancies', value: activeVacancies },
            { label: 'Applications Received', value: myApplications.length },
            { label: 'Shortlisted Workers', value: shortlistedCount },
            { label: 'Selected / Hired', value: selectedCount },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="font-mono-tabular text-2xl font-bold text-[#0F294A]">{stat.value}</div>
              <div className="text-xs text-slate-600 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'jobs', label: `Posted Jobs (${myJobs.length})` },
            { id: 'applicants', label: `Applications (${myApplications.length})` },
            { id: 'matches', label: 'Ranked Worker Matches' },
            {
              id: 'notifications',
              label: `Notifications (${myNotifs.filter((n) => !n.isRead).length})`,
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                tab === item.id
                  ? 'bg-[#0F294A] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Tab 1: My Posted Jobs */}
        {tab === 'jobs' && (
          <div className="space-y-4">
            {myJobs.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
                <p className="text-sm text-slate-600">You have not posted any jobs yet.</p>
                <button
                  type="button"
                  onClick={onPostNewJob}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
                >
                  Post Your First Job
                </button>
              </div>
            ) : (
              myJobs.map((job) => {
                const appCount = applications.filter(
                  (a) => a.jobId === job.id && a.status !== 'Withdrawn'
                ).length;
                return (
                  <div
                    key={job.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-display text-lg font-bold text-[#0F294A]">
                          {job.title}
                        </h2>
                        <JobStatusText status={job.status} />
                      </div>
                      <div className="text-xs text-slate-600">
                        {job.category} · {job.jobLocation} · ₹{job.dailyWage}/day ·{' '}
                        <span className="font-mono-tabular font-semibold">{job.vacancies} vacancies</span> ·{' '}
                        <span className="font-mono-tabular font-semibold">{appCount} applicants</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedJobFilter(job.id);
                          setTab('applicants');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-[#0F294A] border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        View Applicants ({appCount})
                      </button>

                      <button
                        type="button"
                        onClick={() => onEditJob(job)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" /> Edit
                      </button>

                      {job.status === 'Open' && (
                        <button
                          type="button"
                          onClick={() => {
                            setJobStatus(employer.id, job.id, 'Filled');
                            onRefresh();
                          }}
                          className="px-3 py-1.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg cursor-pointer"
                        >
                          Mark Filled
                        </button>
                      )}

                      {(job.status === 'Open' || job.status === 'Filled') && (
                        <button
                          type="button"
                          onClick={() => {
                            setJobStatus(employer.id, job.id, 'Completed');
                            setToast(`Marked "${job.title}" Completed. You can now rate selected workers.`);
                            onRefresh();
                          }}
                          className="px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg cursor-pointer"
                        >
                          Mark Completed
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          deleteJob(employer.id, job.id);
                          setToast('Job deleted.');
                          onRefresh();
                        }}
                        className="p-1.5 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                        title="Delete Job"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: Applications Review */}
        {tab === 'applicants' && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-semibold text-[#0F294A]">
                Filter Applicants by Job
              </div>
              <select
                value={selectedJobFilter}
                onChange={(e) => setSelectedJobFilter(e.target.value)}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="All">All My Posted Jobs</option>
                {myJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </select>
            </div>

            {filteredApps.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                No applications received for the selected job yet.
              </div>
            ) : (
              filteredApps.map((app) => {
                const job = myJobs.find((j) => j.id === app.jobId);
                const worker = workers.find((w) => w.id === app.workerId);
                if (!job || !worker) return null;

                const alreadyReviewed = reviews.some(
                  (r) =>
                    r.jobId === job.id &&
                    r.reviewerUserId === currentUser.id &&
                    r.revieweeUserId === worker.userId
                );

                return (
                  <div key={app.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-display text-lg font-bold text-[#0F294A]">
                            {worker.fullName}
                          </h3>
                          <ApplicationStatusBadge status={app.status} />
                          <span className="text-xs font-mono-tabular font-bold text-emerald-700">
                            {app.matchScore}% Match
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 mt-1">
                          Applied for <span className="font-semibold">{job.title}</span> ·{' '}
                          {worker.primarySkill} · {worker.yearsExperience} yrs · {worker.workLocation}
                        </div>
                        {app.coverNote && (
                          <p className="text-sm text-slate-700 mt-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                            “{app.coverNote}”
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setViewingWorker(worker)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                        >
                          <UserIcon className="w-3.5 h-3.5" /> View Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => setMsgWorker({ worker, job })}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0F294A] border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Contact
                        </button>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        {app.status !== 'Shortlisted' && app.status !== 'Accepted' && app.status !== 'Completed' && (
                          <button
                            type="button"
                            onClick={() => {
                              updateApplicationStatus(employer.id, app.id, 'Shortlisted');
                              onRefresh();
                            }}
                            className="px-3 py-1.5 text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 rounded-lg cursor-pointer"
                          >
                            Shortlist
                          </button>
                        )}
                        {app.status !== 'Accepted' && app.status !== 'Completed' && (
                          <button
                            type="button"
                            onClick={() => {
                              updateApplicationStatus(employer.id, app.id, 'Accepted');
                              onRefresh();
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-lg cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Accept
                          </button>
                        )}
                        {app.status !== 'Rejected' && app.status !== 'Completed' && (
                          <button
                            type="button"
                            onClick={() => {
                              updateApplicationStatus(employer.id, app.id, 'Rejected');
                              onRefresh();
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-red-50 text-red-700 border border-red-200 rounded-lg cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        )}
                      </div>

                      {job.status === 'Completed' &&
                        (app.status === 'Accepted' || app.status === 'Completed') &&
                        !alreadyReviewed && (
                          <button
                            type="button"
                            onClick={() => setReviewModal({ worker, job })}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
                          >
                            <Star className="w-3.5 h-3.5" /> Rate Worker
                          </button>
                        )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 3: Ranked Worker Matches */}
        {tab === 'matches' && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F294A]">
                  Workers Ranked by Matching Score
                </h2>
                <p className="text-xs text-slate-600">
                  Evaluates Skill (50%), Location (25%), Experience (15%), and Availability (10%).
                </p>
              </div>
              {myJobs.length > 0 && (
                <select
                  value={benchmarkJob?.id || ''}
                  onChange={(e) => setMatchBenchmarkJobId(e.target.value)}
                  className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
                >
                  {myJobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      Job: {j.title} ({j.cityVillage})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {rankedCandidates.map(({ worker, match }) => (
              <div key={worker.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0F294A]">
                      {worker.fullName}
                    </h3>
                    <div className="text-xs text-slate-600">
                      {worker.primarySkill} · {worker.yearsExperience} yrs · {worker.workLocation} · ₹{worker.expectedDailyWage}/day
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMsgWorker({ worker, job: benchmarkJob })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Invite / Message
                  </button>
                </div>
                <MatchScoreBar match={match} />
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Notifications */}
        {tab === 'notifications' && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 font-display text-lg font-bold text-[#0F294A]">
                <Bell className="w-5 h-5" />
                <span>Employer Notifications</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  markNotificationsRead(employer.userId);
                  onRefresh();
                }}
                className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            </div>
            {myNotifs.length === 0 ? (
              <p className="text-sm text-slate-500">No notifications yet.</p>
            ) : (
              myNotifs.map((n) => (
                <div key={n.id} className="p-3.5 rounded-lg border border-slate-200 text-sm">
                  <div className="font-semibold text-[#0F294A]">{n.title}</div>
                  <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* View Worker Profile Modal */}
      {viewingWorker && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F294A]">
                  {viewingWorker.fullName}
                </h2>
                <p className="text-xs text-slate-600">
                  {viewingWorker.primarySkill} · {viewingWorker.yearsExperience} yrs experience
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingWorker(null)}
                className="text-xs font-bold text-slate-500 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-2 text-sm text-slate-700">
              <div><span className="font-semibold">Location:</span> {viewingWorker.workLocation}</div>
              <div><span className="font-semibold">Expected Wage:</span> ₹{viewingWorker.expectedDailyWage}/day</div>
              <div><span className="font-semibold">Availability:</span> {viewingWorker.availabilityStatus}</div>
              <div><span className="font-semibold">Additional Skills:</span> {viewingWorker.additionalSkills.join(', ') || 'None'}</div>
              <div><span className="font-semibold">Work History:</span> {viewingWorker.workHistory || 'Not provided'}</div>
              <div>
                <span className="font-semibold">Rating:</span>{' '}
                {viewingWorker.averageRating > 0 ? `${viewingWorker.averageRating}/5 (${viewingWorker.totalReviews} reviews)` : 'New Worker'}
              </div>
            </div>

            {viewingWorker.certificates.length > 0 && (
              <div className="pt-2 border-t border-slate-200">
                <div className="text-xs font-bold text-[#0F294A] mb-1">Uploaded Certificates</div>
                {viewingWorker.certificates.map((c) => (
                  <div key={c.id} className="text-xs text-slate-600">
                    • {c.title} ({c.issuingAuthority}, {c.issueYear})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Review Worker Modal */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleReviewWorker}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#0F294A]">
              Rate Worker: {reviewModal.worker.fullName}
            </h2>
            <p className="text-xs text-slate-600">Job: {reviewModal.job.title}</p>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRatingVal(n)}
                  className={`p-1 cursor-pointer ${n <= ratingVal ? 'text-amber-500' : 'text-slate-300'}`}
                >
                  <Star className="w-6 h-6 fill-current" />
                </button>
              ))}
              <span className="text-sm font-mono-tabular font-bold">{ratingVal}/5</span>
            </div>
            <textarea
              rows={3}
              required
              value={ratingText}
              onChange={(e) => setRatingText(e.target.value)}
              placeholder="Write feedback on punctuality, skill quality, and reliability..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewModal(null)}
                className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}

      {msgWorker && (
        <SafeMessageModal
          currentUser={currentUser}
          receiverUserId={msgWorker.worker.userId}
          receiverName={msgWorker.worker.fullName}
          jobId={msgWorker.job?.id}
          jobTitle={msgWorker.job?.title}
          messages={messages}
          onClose={() => setMsgWorker(null)}
          onRefresh={onRefresh}
        />
      )}
    </div>
  );
};
