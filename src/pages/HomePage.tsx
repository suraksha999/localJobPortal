import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Mic,
  ArrowRight,
  CheckCircle2,
  Hammer,
  Zap,
  Wrench,
  Paintbrush,
  Sprout,
  Home,
  Car,
  Package,
  Trees,
  Shield,
  HardHat,
  IndianRupee,
} from 'lucide-react';
import { JOB_CATEGORIES, Job, Language, User, WorkerProfile } from '../types';
import { t } from '../data/translations';
import { RouteKey } from '../components/Navbar';
import { VerifiedBadge } from '../components/StatusBadge';
import { calculateJobMatch } from '../utils/matchingEngine';

interface HomePageProps {
  lang: Language;
  jobs: Job[];
  workersCount: number;
  employersCount: number;
  applicationsCount: number;
  currentUser: User | null;
  currentWorker: WorkerProfile | null;
  onNavigate: (route: RouteKey) => void;
  onSearchJobs: (query: string, location: string, category?: string) => void;
  onOpenJob: (jobId: string) => void;
}

const categoryIcons: Record<string, React.ReactNode> = {
  'Construction Worker': <HardHat className="w-5 h-5" />,
  Electrician: <Zap className="w-5 h-5" />,
  Plumber: <Wrench className="w-5 h-5" />,
  Carpenter: <Hammer className="w-5 h-5" />,
  Painter: <Paintbrush className="w-5 h-5" />,
  'Agricultural Worker': <Sprout className="w-5 h-5" />,
  Housekeeping: <Home className="w-5 h-5" />,
  Driver: <Car className="w-5 h-5" />,
  'Delivery Worker': <Package className="w-5 h-5" />,
  Gardener: <Trees className="w-5 h-5" />,
  'Security Guard': <Shield className="w-5 h-5" />,
};

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  jobs,
  workersCount,
  employersCount,
  applicationsCount,
  currentUser,
  currentWorker,
  onNavigate,
  onSearchJobs,
  onOpenJob,
}) => {
  const [skillQuery, setSkillQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [voiceNote, setVoiceNote] = useState('');
  const [listening, setListening] = useState(false);

  const openJobs = jobs.filter((j) => j.status === 'Open');
  const featuredJobs = openJobs.slice(0, 6);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchJobs(skillQuery, locationQuery);
  };

  const handleVoiceSearch = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (ev: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (ev: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
      };
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNote('Voice search is not supported in this browser. Please type your skill above.');
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
    setListening(true);
    setVoiceNote('Listening... speak a skill like Electrician or Plumber');

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      setSkillQuery(transcript);
      setVoiceNote(`Heard: "${transcript}"`);
      setListening(false);
    };
    recognition.onerror = () => {
      setVoiceNote('Could not capture audio. Please type your job search.');
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
    };
    recognition.start();
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="text-xs font-semibold tracking-wide text-[#0F294A]">
                {t(lang, 'tagline')}
              </div>

              <h1
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F294A] leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {t(lang, 'heroTitle')}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                {t(lang, 'heroSubtitle')}
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-5 relative flex items-center">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3" />
                    <input
                      type="text"
                      value={skillQuery}
                      onChange={(e) => setSkillQuery(e.target.value)}
                      placeholder={t(lang, 'searchSkillPlaceholder')}
                      className="w-full pl-9 pr-9 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleVoiceSearch}
                      title={t(lang, 'voiceSearch')}
                      className={`absolute right-2.5 p-1 rounded cursor-pointer ${
                        listening ? 'text-emerald-700 bg-emerald-50' : 'text-slate-500 hover:text-[#0F294A]'
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="sm:col-span-4 relative flex items-center">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3" />
                    <input
                      type="text"
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      placeholder={t(lang, 'searchLocationPlaceholder')}
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F294A] hover:bg-[#173a66] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {t(lang, 'searchJobsBtn')}
                    </button>
                  </div>
                </div>
                {voiceNote && <p className="text-xs text-slate-600 px-1">{voiceNote}</p>}
              </form>

              {/* Primary Dual Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('find-jobs')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t(lang, 'findJobsBtn')}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    currentUser?.role === 'employer'
                      ? onNavigate('post-job')
                      : onNavigate('find-workers')
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F294A] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t(lang, 'hireWorkersBtn')}
                </button>
              </div>
            </div>

            {/* Hero Editorial Photo */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-200 h-72 sm:h-80 lg:h-full min-h-[320px]">
                <img
                  src="/src/assets/images/hero_skilled_workers_1796722553659.jpg"
                  alt="Skilled Indian electrician and construction supervisor reviewing residential wiring in Mysuru"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-5 text-white">
                  <div className="text-xs text-emerald-300 font-semibold">
                    Sample Region · Mysuru, Karnataka
                  </div>
                  <div className="text-sm font-medium mt-0.5">
                    Transparent daily wages and skill-matched local hiring.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Job Categories (11 Categories) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
              {t(lang, 'popularCategories')}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select a trade category to view local daily wage openings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('find-jobs')}
            className="text-sm font-semibold text-[#0F294A] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            View all jobs <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {JOB_CATEGORIES.map((category) => {
            const count = openJobs.filter((j) => j.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSearchJobs('', '', category)}
                className="group flex items-center gap-3.5 p-4 text-left bg-white border border-slate-200 hover:border-[#0F294A] rounded-xl transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-100 group-hover:bg-[#0F294A] text-[#0F294A] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  {categoryIcons[category]}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 truncate">{category}</div>
                  <div className="text-xs text-slate-500 font-mono-tabular">
                    {count} open {count === 1 ? 'job' : 'jobs'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Local Jobs */}
      <section className="bg-slate-50/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
                {t(lang, 'featuredJobs')}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Sample local openings across Mysuru, Vijayanagar, Hebbal, and Hootagalli.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('find-jobs')}
              className="text-sm font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Explore map & filters <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredJobs.map((job) => {
              const match = currentWorker ? calculateJobMatch(currentWorker, job) : null;
              return (
                <div
                  key={job.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#0F294A]">
                          {job.title}
                        </h3>
                        <p className="text-sm text-slate-700 font-medium mt-0.5">
                          {job.employerName}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="inline-flex items-center text-base font-bold text-emerald-700 font-mono-tabular">
                          <IndianRupee className="w-4 h-4" />
                          {job.dailyWage}
                          <span className="text-xs font-normal text-slate-500 ml-0.5">
                            {t(lang, 'perDay')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span>{job.jobLocation}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.vacancies} {t(lang, 'vacancies')}</span>
                      <span aria-hidden="true">·</span>
                      <VerifiedBadge verified={job.employerVerified} />
                    </div>

                    <p className="text-sm text-slate-600 line-clamp-2">{job.description}</p>

                    <div className="text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">Skills:</span>{' '}
                      {job.requiredSkills.join(' · ')}
                    </div>

                    {match && (
                      <div className="pt-2 border-t border-slate-100 text-xs font-semibold text-emerald-700 font-mono-tabular">
                        Your Match: {match.totalScore}% ({match.tier})
                      </div>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">{job.workingHours}</span>
                    <button
                      type="button"
                      onClick={() => onOpenJob(job.id)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {t(lang, 'applyNow')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works & Why Choose KaamConnect */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-b border-slate-200">
        <div className="mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A]">
            {t(lang, 'howItWorksTitle')}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Simple step-by-step journeys designed for first-time smartphone users and local contractors.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0F294A]">For Daily Wage Workers</h3>
            <ol className="space-y-3 text-sm text-slate-700">
              {[
                '01. Register with your mobile number and basic details.',
                '02. Create your skill profile with daily wage expectation and location.',
                '03. Find nearby jobs matched automatically by skill and distance.',
                '04. Apply in one tap and track your application status clearly.',
                '05. Get hired directly and build verified work ratings.',
              ].map((step) => (
                <li key={step} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0F294A]">For Local Employers</h3>
            <ol className="space-y-3 text-sm text-slate-700">
              {[
                '01. Register your company or local contractor profile.',
                '02. Post a job vacancy with required skills, daily wage, and schedule.',
                '03. Find workers ranked automatically by weighted skill match score.',
                '04. Review applicants, certificates, and past employer feedback.',
                '05. Shortlist, accept, and mark completed jobs transparently.',
              ].map((step) => (
                <li key={step} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0F294A] shrink-0 mt-0.5" />
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Why Choose KaamConnect */}
        <div className="mt-12">
          <h3 className="font-display text-xl font-bold text-[#0F294A] mb-5">
            {t(lang, 'whyChooseTitle')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: 'Easy Registration',
                desc: 'Mobile-friendly registration without complex resumes or lengthy paperwork.',
              },
              {
                title: 'Local Employment Opportunities',
                desc: 'Focused on neighbourhood, district, and rural area jobs to save travel costs.',
              },
              {
                title: 'Skill-Based Recommendations',
                desc: 'Rule-based 50/25/15/10 matching algorithm highlights the best-fitting roles.',
              },
              {
                title: 'Direct Employer Connections',
                desc: 'Zero middlemen commissions with safe in-portal messaging.',
              },
              {
                title: 'Transparent Daily Wages',
                desc: 'Every listing clearly states INR daily wage, hours, and vacancies upfront.',
              },
              {
                title: 'Simple Application Tracking',
                desc: 'Clear status updates from Applied to Shortlisted, Accepted, and Completed.',
              },
            ].map((item) => (
              <div key={item.title} className="border border-slate-200 rounded-xl p-5 bg-white">
                <h4 className="font-display text-base font-bold text-[#0F294A]">{item.title}</h4>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demonstration Statistics & Testimonials */}
      <section className="bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
          {/* Demo Statistics */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <h2 className="font-display text-2xl font-bold text-[#0F294A]">
                Platform Snapshot
              </h2>
              <span className="text-xs font-medium text-slate-500">
                Sample Demonstration Data (Mysuru Project Environment)
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Registered Workers (Demo)', value: workersCount },
                { label: 'Registered Employers (Demo)', value: employersCount },
                { label: 'Available Open Jobs (Demo)', value: openJobs.length },
                { label: 'Applications Tracked (Demo)', value: applicationsCount },
              ].map((stat) => (
                <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="font-mono-tabular text-3xl font-bold text-[#0F294A]">
                    {stat.value}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Demo Testimonials */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <h2 className="font-display text-2xl font-bold text-[#0F294A]">
                Community Voices
              </h2>
              <span className="text-xs font-medium text-slate-500">
                Sample Demonstration Content for Evaluation
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-start gap-4">
                <img
                  src="/src/assets/images/avatar_worker_ravi_1796722553443.jpg"
                  alt="Sample worker profile portrait"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover shrink-0 border border-slate-200"
                />
                <div className="space-y-2">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    “Sample Testimonial: Before using a digital portal, I waited at labour addas hoping for wiring work. With KaamConnect, I can see exact daily wages in Kuvempunagar and Saraswathipuram and apply directly.”
                  </p>
                  <div className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">Ravi Kumar (Sample Worker)</span> · Electrician, Mysuru
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-start gap-4">
                <img
                  src="/src/assets/images/avatar_worker_lakshmi_1796722553863.jpg"
                  alt="Sample worker profile portrait"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover shrink-0 border border-slate-200"
                />
                <div className="space-y-2">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    “Sample Testimonial: Having both English and Kannada labels makes it easy to check nearby agricultural and gardening work without needing help from someone else.”
                  </p>
                  <div className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">Lakshmi Devi (Sample Worker)</span> · Agricultural Specialist, Hinkal
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
