import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Clock,
  Flag,
  IndianRupee,
  MapPin,
  MessageSquare,
  Star,
  Users,
  CheckCircle2,
} from 'lucide-react';
import {
  Application,
  EmployerProfile,
  Job,
  PortalMessage,
  Review,
  SavedJob,
  User,
  WorkerProfile,
} from '../types';
import { calculateJobMatch } from '../utils/matchingEngine';
import { MatchScoreBar } from '../components/MatchScoreBar';
import { DailyWageCalculator } from '../components/DailyWageCalculator';
import { ApplicationStatusBadge, JobStatusText, VerifiedBadge } from '../components/StatusBadge';
import { SafeMessageModal } from '../components/SafeMessageModal';
import { applyToJob, submitComplaint, submitReview } from '../services/dataService';

interface JobDetailsPageProps {
  job: Job;
  employer: EmployerProfile | undefined;
  currentUser: User | null;
  currentWorker: WorkerProfile | null;
  applications: Application[];
  savedJobs: SavedJob[];
  reviews: Review[];
  messages: PortalMessage[];
  onBack: () => void;
  onToggleSave: (jobId: string) => void;
  onRequireLogin: () => void;
  onRefresh: () => void;
}

export const JobDetailsPage: React.FC<JobDetailsPageProps> = ({
  job,
  employer,
  currentUser,
  currentWorker,
  applications,
  savedJobs,
  reviews,
  messages,
  onBack,
  onToggleSave,
  onRequireLogin,
  onRefresh,
}) => {
  const [coverNote, setCoverNote] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [compSubject, setCompSubject] = useState('');
  const [compDesc, setCompDesc] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const match = currentWorker ? calculateJobMatch(currentWorker, job) : null;
  const existingApp = currentWorker
    ? applications.find(
        (a) => a.jobId === job.id && a.workerId === currentWorker.id && a.status !== 'Withdrawn'
      )
    : undefined;

  const isSaved = currentWorker
    ? savedJobs.some((s) => s.workerId === currentWorker.id && s.jobId === job.id)
    : false;

  const canWorkerReview =
    currentUser?.role === 'worker' &&
    currentWorker &&
    job.status === 'Completed' &&
    existingApp?.status === 'Completed' &&
    employer &&
    !reviews.some(
      (r) =>
        r.jobId === job.id &&
        r.reviewerUserId === currentUser.id &&
        r.revieweeUserId === employer.userId
    );

  const employerReviews = employer
    ? reviews.filter((r) => r.revieweeUserId === employer.userId)
    : [];

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || currentUser.role !== 'worker' || !currentWorker) {
      onRequireLogin();
      return;
    }
    const res = applyToJob(currentWorker, job, coverNote);
    if (res.ok) {
      setFeedbackMsg({ type: 'ok', text: 'Application submitted! Track status in your dashboard.' });
      setCoverNote('');
      onRefresh();
    } else {
      setFeedbackMsg({ type: 'err', text: res.error });
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !employer || !reviewText.trim()) return;
    const res = submitReview({
      jobId: job.id,
      reviewerUserId: currentUser.id,
      reviewerName: currentUser.fullName,
      reviewerRole: currentUser.role,
      revieweeUserId: employer.userId,
      rating,
      feedback: reviewText,
    });
    if (res.ok) {
      setFeedbackMsg({ type: 'ok', text: 'Thank you! Your rating and review have been recorded.' });
      setReviewText('');
      onRefresh();
    } else {
      setFeedbackMsg({ type: 'err', text: res.error });
    }
  };

  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireLogin();
      return;
    }
    if (!compSubject.trim() || !compDesc.trim()) return;
    submitComplaint(currentUser.id, currentUser.fullName, compSubject, 'Job Listing Issue', compDesc, job.id);
    setCompSubject('');
    setCompDesc('');
    setShowComplaintForm(false);
    setFeedbackMsg({ type: 'ok', text: 'Report submitted to KaamConnect Admin for review.' });
    onRefresh();
  };

  return (
    <div className="bg-slate-50/70 min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F294A] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Find Jobs
        </button>

        {feedbackMsg && (
          <div
            className={`px-4 py-3 rounded-xl border text-sm font-medium ${
              feedbackMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {feedbackMsg.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Job Details */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
                      {job.title}
                    </h1>
                    <JobStatusText status={job.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700 font-medium">
                    <span>{job.employerName}</span>
                    <span aria-hidden="true">·</span>
                    <VerifiedBadge verified={job.employerVerified} />
                  </div>
                  <div className="text-xs text-slate-500">
                    {job.category} · {job.jobType} · Posted {job.postedDate}
                  </div>
                </div>

                <div className="sm:text-right shrink-0">
                  <div className="inline-flex items-center text-2xl font-bold text-emerald-700 font-mono-tabular">
                    <IndianRupee className="w-5 h-5" />
                    {job.dailyWage}
                    <span className="text-sm font-normal text-slate-500 ml-1">/day</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Duration: {job.jobDuration}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#0F294A] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Work Location</div>
                    <div className="font-medium text-slate-900">
                      {job.jobLocation} ({job.district}, {job.state})
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#0F294A] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Working Schedule</div>
                    <div className="font-medium text-slate-900">
                      {job.workingHours} · {job.requiredAvailability}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-[#0F294A] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Vacancies & Experience</div>
                    <div className="font-medium text-slate-900 font-mono-tabular">
                      {job.vacancies} Vacancies · {job.experienceRequired} yrs required
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-[#0F294A] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Start Date & Deadline</div>
                    <div className="font-medium text-slate-900 font-mono-tabular">
                      Starts {job.startDate} · Apply by {job.applicationDeadline}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <h2 className="font-display text-base font-bold text-[#0F294A]">
                  Complete Job Description
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">{job.description}</p>
              </div>

              <div className="pt-2 space-y-2">
                <h2 className="font-display text-base font-bold text-[#0F294A]">Required Skills</h2>
                <p className="text-sm font-medium text-slate-800">
                  {job.requiredSkills.join(' · ')}
                </p>
              </div>

              {/* Match Score Section for Worker */}
              {match && (
                <div className="pt-4 border-t border-slate-200 space-y-2">
                  <h2 className="font-display text-base font-bold text-[#0F294A]">
                    Your Weighted Match Analysis
                  </h2>
                  <MatchScoreBar match={match} />
                </div>
              )}
            </div>

            {/* Completed Job Review Submission */}
            {canWorkerReview && (
              <form
                onSubmit={handleReviewSubmit}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#0F294A]">
                  Rate Your Employer ({job.employerName})
                </h2>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className={`p-1.5 rounded cursor-pointer ${
                        num <= rating ? 'text-amber-500' : 'text-slate-300'
                      }`}
                    >
                      <Star className="w-6 h-6 fill-current" />
                    </button>
                  ))}
                  <span className="text-sm font-mono-tabular font-semibold text-slate-700 ml-2">
                    {rating}/5
                  </span>
                </div>
                <textarea
                  rows={3}
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share honest feedback about wage payment and site safety..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                >
                  Submit Employer Review
                </button>
              </form>
            )}

            {/* Employer Profile & Reviews */}
            {employer && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0F294A]">
                      About Employer: {employer.companyName}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {employer.businessCategory} · {employer.businessLocation}
                    </p>
                  </div>
                  <div className="text-sm font-mono-tabular font-bold text-slate-800 flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    {employer.averageRating > 0 ? employer.averageRating : 'New'} ({employer.totalReviews} reviews)
                  </div>
                </div>
                <p className="text-sm text-slate-600">{employer.description}</p>
                <div className="text-xs text-slate-500">
                  Contact Person: {employer.contactPerson} ·{' '}
                  {existingApp?.status === 'Accepted' || existingApp?.status === 'Shortlisted'
                    ? `Phone: ${job.contactPhone}`
                    : 'Phone number unlocked after application is shortlisted or via safe messaging'}
                </div>

                {employerReviews.length > 0 && (
                  <div className="pt-3 border-t border-slate-200 space-y-2.5">
                    <h3 className="text-xs font-semibold text-slate-700">Recent Worker Feedback</h3>
                    {employerReviews.map((r) => (
                      <div key={r.id} className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg">
                        <div className="font-semibold text-slate-800">
                          {r.reviewerName} · {r.rating}/5 Stars
                        </div>
                        <p className="mt-1">{r.feedback}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              {existingApp ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Application Submitted</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Current Status:</span>
                    <ApplicationStatusBadge status={existingApp.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Duplicate applications are prevented. You can message the employer or manage your application from your dashboard.
                  </p>
                </div>
              ) : currentUser?.role === 'employer' || currentUser?.role === 'admin' ? (
                <div className="text-sm text-slate-600">
                  Logged in as <span className="font-semibold capitalize">{currentUser.role}</span>. Worker accounts can apply for vacancies directly.
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-3">
                  <h2 className="font-display text-lg font-bold text-[#0F294A]">
                    Apply for This Job
                  </h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Short Note to Employer (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Mention your tools, nearby locality, or when you can start..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={job.status !== 'Open'}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 rounded-lg transition-colors cursor-pointer"
                  >
                    {job.status === 'Open' ? 'Apply Now' : `Job ${job.status}`}
                  </button>
                </form>
              )}

              <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!currentUser || currentUser.role !== 'worker') onRequireLogin();
                    else onToggleSave(job.id);
                  }}
                  className="w-full py-2 px-3 text-xs font-semibold border border-slate-300 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  {isSaved ? 'Saved in Favourites' : 'Save Job for Later'}
                </button>

                {employer && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) onRequireLogin();
                      else setShowMessageModal(true);
                    }}
                    className="w-full py-2 px-3 text-xs font-semibold text-[#0F294A] border border-slate-300 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Safe Message Employer
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowComplaintForm(!showComplaintForm)}
                  className="w-full py-2 px-3 text-xs font-medium text-slate-600 hover:text-red-700 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Report Misleading Post
                </button>
              </div>

              {showComplaintForm && (
                <form onSubmit={handleComplaintSubmit} className="pt-3 border-t border-slate-200 space-y-2.5">
                  <input
                    type="text"
                    required
                    value={compSubject}
                    onChange={(e) => setCompSubject(e.target.value)}
                    placeholder="Issue summary..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                  <textarea
                    rows={2}
                    required
                    value={compDesc}
                    onChange={(e) => setCompDesc(e.target.value)}
                    placeholder="Describe the concern for Admin review..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 text-xs font-semibold text-white bg-red-700 rounded-lg cursor-pointer"
                  >
                    Submit Report to Admin
                  </button>
                </form>
              )}
            </div>

            <DailyWageCalculator defaultWage={job.dailyWage} />
          </div>
        </div>
      </div>

      {showMessageModal && currentUser && employer && (
        <SafeMessageModal
          currentUser={currentUser}
          receiverUserId={employer.userId}
          receiverName={employer.companyName}
          jobId={job.id}
          jobTitle={job.title}
          messages={messages}
          onClose={() => setShowMessageModal(false)}
          onRefresh={onRefresh}
        />
      )}
    </div>
  );
};
