import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Mic,
  Bookmark,
  Map as MapIcon,
  SlidersHorizontal,
  IndianRupee,
  Navigation,
} from 'lucide-react';
import {
  JOB_CATEGORIES,
  Job,
  JobType,
  Language,
  SavedJob,
  User,
  WorkerProfile,
} from '../types';
import { calculateJobMatch } from '../utils/matchingEngine';
import { VerifiedBadge } from '../components/StatusBadge';
import { MatchScoreBar } from '../components/MatchScoreBar';
import { JobsMap } from '../components/JobsMap';
import { t } from '../data/translations';

interface FindJobsPageProps {
  lang: Language;
  jobs: Job[];
  savedJobs: SavedJob[];
  currentUser: User | null;
  currentWorker: WorkerProfile | null;
  initialQuery?: string;
  initialLocation?: string;
  initialCategory?: string;
  onOpenJob: (jobId: string) => void;
  onToggleSave: (jobId: string) => void;
  onRequireLogin: () => void;
}

export const FindJobsPage: React.FC<FindJobsPageProps> = ({
  lang,
  jobs,
  savedJobs,
  currentUser,
  currentWorker,
  initialQuery = '',
  initialLocation = '',
  initialCategory = 'All',
  onOpenJob,
  onToggleSave,
  onRequireLogin,
}) => {
  const [keyword, setKeyword] = useState(initialQuery);
  const [stateFilter, setStateFilter] = useState('All');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [cityLocation, setCityLocation] = useState(initialLocation);
  const [category, setCategory] = useState(initialCategory || 'All');
  const [minWage, setMinWage] = useState<string>('');
  const [maxWage, setMaxWage] = useState<string>('');
  const [maxExperience, setMaxExperience] = useState<string>('All');
  const [availability, setAvailability] = useState<string>('All');
  const [jobType, setJobType] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'latest' | 'highest-wage' | 'lowest-wage' | 'best-match'>(
    currentWorker ? 'best-match' : 'latest'
  );
  const [showMap, setShowMap] = useState(true);
  const [visibleCount, setVisibleCount] = useState(6);
  const [voiceMessage, setVoiceMessage] = useState('');
  const [geoNote, setGeoNote] = useState('');

  const openJobs = useMemo(() => jobs.filter((j) => j.status === 'Open'), [jobs]);

  const districts = useMemo(
    () => Array.from(new Set(openJobs.map((j) => j.district))).sort(),
    [openJobs]
  );

  const states = useMemo(
    () => Array.from(new Set(openJobs.map((j) => j.state))).sort(),
    [openJobs]
  );

  const filteredJobs = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const loc = cityLocation.trim().toLowerCase();
    const minW = minWage ? Number(minWage) : null;
    const maxW = maxWage ? Number(maxWage) : null;

    const list = openJobs
      .filter((job) => {
        if (q) {
          const hay = `${job.title} ${job.category} ${job.description} ${job.requiredSkills.join(' ')} ${job.employerName}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (category !== 'All' && job.category !== category) return false;
        if (stateFilter !== 'All' && job.state !== stateFilter) return false;
        if (districtFilter !== 'All' && job.district !== districtFilter) return false;
        if (loc) {
          const locHay = `${job.cityVillage} ${job.jobLocation} ${job.district} ${job.state}`.toLowerCase();
          if (!locHay.includes(loc)) return false;
        }
        if (minW !== null && job.dailyWage < minW) return false;
        if (maxW !== null && job.dailyWage > maxW) return false;
        if (maxExperience !== 'All' && job.experienceRequired > Number(maxExperience)) return false;
        if (availability !== 'All' && job.requiredAvailability !== availability) return false;
        if (jobType !== 'All' && job.jobType !== (jobType as JobType)) return false;
        return true;
      })
      .map((job) => ({
        job,
        match: currentWorker ? calculateJobMatch(currentWorker, job) : null,
      }));

    list.sort((a, b) => {
      if (sortBy === 'highest-wage') return b.job.dailyWage - a.job.dailyWage;
      if (sortBy === 'lowest-wage') return a.job.dailyWage - b.job.dailyWage;
      if (sortBy === 'best-match' && a.match && b.match) {
        return b.match.totalScore - a.match.totalScore;
      }
      return b.job.postedDate.localeCompare(a.job.postedDate);
    });

    return list;
  }, [
    openJobs,
    keyword,
    category,
    stateFilter,
    districtFilter,
    cityLocation,
    minWage,
    maxWage,
    maxExperience,
    availability,
    jobType,
    sortBy,
    currentWorker,
  ]);

  const paginatedJobs = filteredJobs.slice(0, visibleCount);

  const handleVoiceSearch = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (ev: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
        onerror: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (ev: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
        onerror: () => void;
      };
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) {
      setVoiceMessage('Voice search is unavailable in this browser. Use text filters instead.');
      return;
    }
    const r = new Rec();
    r.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
    setVoiceMessage('Listening...');
    r.onresult = (ev) => {
      const text = ev.results[0]?.[0]?.transcript || '';
      setKeyword(text);
      setVoiceMessage(`Filtered by voice: "${text}"`);
    };
    r.onerror = () => setVoiceMessage('Voice input stopped. Type a keyword above.');
    r.start();
  };

  const handleOptionalLocationFilter = () => {
    if (!navigator.geolocation) {
      setGeoNote('Geolocation is not supported by your browser.');
      return;
    }
    setGeoNote('Requesting permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setGeoNote(
          `Location shared (${latitude.toFixed(3)}, ${longitude.toFixed(3)}). Showing Mysuru region jobs.`
        );
        setDistrictFilter('Mysuru');
      },
      () => {
        setGeoNote('Location permission denied. Filter manually by District or Locality.');
      }
    );
  };

  const resetFilters = () => {
    setKeyword('');
    setStateFilter('All');
    setDistrictFilter('All');
    setCityLocation('');
    setCategory('All');
    setMinWage('');
    setMaxWage('');
    setMaxExperience('All');
    setAvailability('All');
    setJobType('All');
    setVisibleCount(6);
  };

  return (
    <div className="bg-slate-50/70 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
              Find Local Daily Wage Jobs
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Search by skill, district, village/locality, daily wage, and availability across Mysuru, Karnataka.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleOptionalLocationFilter}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5 text-[#0F294A]" />
              Use My Location
            </button>
            <button
              type="button"
              onClick={() => setShowMap(!showMap)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#0F294A] text-white rounded-lg cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5" />
              {showMap ? 'Hide Map' : 'Show Map'}
            </button>
          </div>
        </div>

        {geoNote && <div className="text-xs text-slate-600 bg-white border border-slate-200 px-3 py-2 rounded-lg">{geoNote}</div>}

        {/* Interactive Leaflet OpenStreetMap */}
        {showMap && (
          <div className="space-y-2">
            <JobsMap
              jobs={filteredJobs.map((item) => item.job)}
              onSelectJob={onOpenJob}
              heightClass="h-72 sm:h-80"
            />
            <p className="text-xs text-slate-500">
              Interactive OpenStreetMap centered on Mysuru, Karnataka demonstration locations. Click any wage pin to preview and open job details.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2 font-display font-bold text-[#0F294A]">
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filter Jobs</span>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-slate-600 hover:text-[#0F294A] cursor-pointer"
              >
                Reset All
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Keyword or Skill
              </label>
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-3" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="e.g. Electrician, Wiring..."
                  className="w-full pl-9 pr-9 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={handleVoiceSearch}
                  title="Voice Search"
                  className="absolute right-2.5 text-slate-500 hover:text-[#0F294A] cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>
              {voiceMessage && <p className="text-xs text-slate-500 mt-1">{voiceMessage}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Job Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="All">All Categories</option>
                {JOB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">State</label>
                <select
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="All">All States</option>
                  {states.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">District</label>
                <select
                  value={districtFilter}
                  onChange={(e) => setDistrictFilter(e.target.value)}
                  className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="All">All Districts</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                City, Village, or Locality
              </label>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3" />
                <input
                  type="text"
                  value={cityLocation}
                  onChange={(e) => setCityLocation(e.target.value)}
                  placeholder="Vijayanagar, Hebbal, Hootagalli..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Min Wage (₹)
                </label>
                <input
                  type="number"
                  value={minWage}
                  onChange={(e) => setMinWage(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Max Wage (₹)
                </label>
                <input
                  type="number"
                  value={maxWage}
                  onChange={(e) => setMaxWage(e.target.value)}
                  placeholder="e.g. 900"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Experience Required
                </label>
                <select
                  value={maxExperience}
                  onChange={(e) => setMaxExperience(e.target.value)}
                  className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="All">Any</option>
                  <option value="0">Fresher (0 yrs)</option>
                  <option value="1">Up to 1 yr</option>
                  <option value="2">Up to 2 yrs</option>
                  <option value="5">Up to 5 yrs</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Availability
                </label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="All">Any</option>
                  <option value="Immediate">Immediate</option>
                  <option value="This Week">This Week</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Job Type</label>
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="All">All Types</option>
                <option value="Daily Wage">Daily Wage</option>
                <option value="Contract">Contract</option>
                <option value="Full-Time Local">Full-Time Local</option>
                <option value="Seasonal">Seasonal</option>
              </select>
            </div>
          </aside>

          {/* Results List */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-slate-700">
                Showing <span className="font-mono-tabular font-bold text-[#0F294A]">{filteredJobs.length}</span> open jobs
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-slate-600">Sort by:</label>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'latest' | 'highest-wage' | 'lowest-wage' | 'best-match')
                  }
                  className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white"
                >
                  <option value="latest">Latest Jobs</option>
                  <option value="highest-wage">Highest Daily Wage</option>
                  <option value="lowest-wage">Lowest Daily Wage</option>
                  {currentWorker && <option value="best-match">Best Skill Match</option>}
                </select>
              </div>
            </div>

            {paginatedJobs.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
                <p className="font-display text-lg font-bold text-slate-900">
                  No jobs match your current filters
                </p>
                <p className="text-sm text-slate-600">
                  Try widening your wage range, clearing the locality filter, or selecting All Categories.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {paginatedJobs.map(({ job, match }) => {
                  const isSaved = currentWorker
                    ? savedJobs.some((s) => s.workerId === currentWorker.id && s.jobId === job.id)
                    : false;

                  return (
                    <div
                      key={job.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 hover:border-slate-300 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenJob(job.id)}
                              className="font-display text-lg font-bold text-[#0F294A] hover:underline text-left cursor-pointer"
                            >
                              {job.title}
                            </button>
                            <VerifiedBadge verified={job.employerVerified} />
                          </div>
                          <div className="text-sm font-medium text-slate-700 mt-0.5">
                            {job.employerName}
                          </div>
                          <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span>{job.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{job.jobLocation}</span>
                            <span aria-hidden="true">·</span>
                            <span>{job.jobType}</span>
                            <span aria-hidden="true">·</span>
                            <span>Posted {job.postedDate}</span>
                          </div>
                        </div>

                        <div className="sm:text-right shrink-0">
                          <div className="inline-flex items-center text-xl font-bold text-emerald-700 font-mono-tabular">
                            <IndianRupee className="w-4 h-4" />
                            {job.dailyWage}
                            <span className="text-xs font-normal text-slate-500 ml-0.5">/day</span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {job.workingHours}
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">{job.description}</p>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-600 pt-1">
                        <div>
                          <span className="text-slate-400">Skills:</span>{' '}
                          <span className="font-medium text-slate-800">{job.requiredSkills.join(', ')}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Experience:</span>{' '}
                          <span className="font-mono-tabular font-medium text-slate-800">
                            {job.experienceRequired} yrs
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400">Vacancies:</span>{' '}
                          <span className="font-mono-tabular font-medium text-slate-800">
                            {job.vacancies}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400">Schedule:</span>{' '}
                          <span className="font-medium text-slate-800">{job.requiredAvailability}</span>
                        </div>
                      </div>

                      {match && (
                        <div className="pt-3 border-t border-slate-100">
                          <MatchScoreBar match={match} compact />
                        </div>
                      )}

                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (!currentUser || currentUser.role !== 'worker') {
                              onRequireLogin();
                            } else {
                              onToggleSave(job.id);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-lg cursor-pointer ${
                            isSaved
                              ? 'bg-amber-50 border-amber-300 text-amber-800'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          {isSaved ? t(lang, 'saved') : t(lang, 'saveJob')}
                        </button>

                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => onOpenJob(job.id)}
                            className="px-4 py-2 text-xs font-semibold text-[#0F294A] border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                          >
                            {t(lang, 'viewDetails')}
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenJob(job.id)}
                            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                          >
                            {t(lang, 'applyNow')}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {visibleCount < filteredJobs.length && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 6)}
                  className="px-5 py-2.5 text-sm font-semibold text-[#0F294A] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  Load More Jobs ({filteredJobs.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
