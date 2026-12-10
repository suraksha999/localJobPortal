import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Star,
  IndianRupee,
  MessageSquare,
  Award,
  CheckCircle2,
} from 'lucide-react';
import {
  EmployerProfile,
  JOB_CATEGORIES,
  Job,
  PortalMessage,
  User,
  WorkerProfile,
} from '../types';
import { calculateJobMatch } from '../utils/matchingEngine';
import { MatchScoreBar } from '../components/MatchScoreBar';
import { SafeMessageModal } from '../components/SafeMessageModal';

interface FindWorkersPageProps {
  workers: WorkerProfile[];
  jobs: Job[];
  currentUser: User | null;
  currentEmployer: EmployerProfile | null;
  messages: PortalMessage[];
  onRequireLogin: () => void;
  onRefresh: () => void;
}

export const FindWorkersPage: React.FC<FindWorkersPageProps> = ({
  workers,
  jobs,
  currentUser,
  currentEmployer,
  messages,
  onRequireLogin,
  onRefresh,
}) => {
  const [skillFilter, setSkillFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [msgTarget, setMsgTarget] = useState<WorkerProfile | null>(null);

  const employerJobs = useMemo(
    () =>
      currentEmployer
        ? jobs.filter((j) => j.employerId === currentEmployer.id && j.status === 'Open')
        : jobs.filter((j) => j.status === 'Open'),
    [jobs, currentEmployer]
  );

  const activeBenchmarkJob = useMemo(
    () => employerJobs.find((j) => j.id === selectedJobId) || null,
    [employerJobs, selectedJobId]
  );

  const rankedWorkers = useMemo(() => {
    const loc = locationFilter.trim().toLowerCase();
    const list = workers
      .filter((w) => {
        if (
          skillFilter !== 'All' &&
          w.primarySkill !== skillFilter &&
          !w.additionalSkills.some((s) => s.toLowerCase() === skillFilter.toLowerCase())
        ) {
          return false;
        }
        if (availabilityFilter !== 'All' && w.availabilityStatus !== availabilityFilter) {
          return false;
        }
        if (loc) {
          const hay = `${w.cityVillage} ${w.district} ${w.workLocation}`.toLowerCase();
          if (!hay.includes(loc)) return false;
        }
        return true;
      })
      .map((worker) => ({
        worker,
        match: activeBenchmarkJob ? calculateJobMatch(worker, activeBenchmarkJob) : null,
      }));

    if (activeBenchmarkJob) {
      list.sort((a, b) => (b.match?.totalScore || 0) - (a.match?.totalScore || 0));
    } else {
      list.sort((a, b) => b.worker.averageRating - a.worker.averageRating);
    }

    return list;
  }, [workers, skillFilter, locationFilter, availabilityFilter, activeBenchmarkJob]);

  return (
    <div className="bg-slate-50/70 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
              Find Skilled Local Workers
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Browse daily wage workers by trade, availability, and locality. Select a job vacancy to rank workers by weighted match score.
            </p>
          </div>
        </div>

        {/* Filters & Job Match Ranker */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Skill Category
            </label>
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3" />
              <select
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="All">All Skills</option>
                {JOB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Location / Locality
            </label>
            <div className="relative flex items-center">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3" />
              <input
                type="text"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="e.g. Kuvempunagar, Mysuru"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Availability
            </label>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="All">Any Availability</option>
              <option value="Available Immediately">Available Immediately</option>
              <option value="Available This Week">Available This Week</option>
              <option value="Part-Time Only">Part-Time Only</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Rank Workers For Job (Matching)
            </label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-medium text-[#0F294A]"
            >
              <option value="">-- Select Job to Rank --</option>
              {employerJobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} ({j.cityVillage})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Worker Cards */}
        {rankedWorkers.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
            No worker profiles match these filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rankedWorkers.map(({ worker, match }) => (
              <div
                key={worker.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-start gap-4">
                  {worker.profilePhoto ? (
                    <img
                      src={worker.profilePhoto}
                      alt={worker.fullName}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-[#0F294A] text-white font-display font-bold text-xl flex items-center justify-center shrink-0">
                      {worker.fullName.charAt(0)}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-display text-lg font-bold text-[#0F294A]">
                          {worker.fullName}
                        </h2>
                        <div className="text-sm font-semibold text-slate-700">
                          {worker.primarySkill} · {worker.yearsExperience} yrs experience
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="inline-flex items-center text-base font-bold text-emerald-700 font-mono-tabular">
                          <IndianRupee className="w-4 h-4" />
                          {worker.expectedDailyWage}
                          <span className="text-xs font-normal text-slate-500">/day</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span>{worker.workLocation}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-medium">{worker.availabilityStatus}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5 text-slate-700 font-mono-tabular">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {worker.averageRating > 0 ? worker.averageRating : 'New'} ({worker.totalReviews})
                      </span>
                    </div>
                  </div>
                </div>

                {worker.additionalSkills.length > 0 && (
                  <div className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Additional Skills:</span>{' '}
                    {worker.additionalSkills.join(' · ')}
                  </div>
                )}

                {worker.workHistory && (
                  <p className="text-sm text-slate-600 line-clamp-2">{worker.workHistory}</p>
                )}

                {worker.certificates.length > 0 && (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                    <Award className="w-4 h-4" />
                    <span>{worker.certificates.length} Skill Certificate(s) Uploaded</span>
                  </div>
                )}

                {match && (
                  <div className="pt-3 border-t border-slate-100">
                    <MatchScoreBar match={match} />
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Contact protected via portal
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) onRequireLogin();
                      else setMsgTarget(worker);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] hover:bg-[#173a66] rounded-lg cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Contact Worker
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {msgTarget && currentUser && (
        <SafeMessageModal
          currentUser={currentUser}
          receiverUserId={msgTarget.userId}
          receiverName={msgTarget.fullName}
          jobId={activeBenchmarkJob?.id}
          jobTitle={activeBenchmarkJob?.title}
          messages={messages}
          onClose={() => setMsgTarget(null)}
          onRefresh={onRefresh}
        />
      )}
    </div>
  );
};
