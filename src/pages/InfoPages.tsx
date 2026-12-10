import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Send, ArrowRight } from 'lucide-react';
import { submitContactForm } from '../services/dataService';
import { RouteKey } from '../components/Navbar';

export const HowItWorksPage: React.FC<{ onNavigate: (r: RouteKey) => void }> = ({ onNavigate }) => {
  return (
    <div className="bg-white py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-3">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F294A]">
            How KaamConnect Works
          </h1>
          <p className="text-base text-slate-600 max-w-3xl">
            From registration to skill matching and verified job completion, KaamConnect simplifies local daily wage hiring in five clear steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="border border-slate-200 rounded-xl p-6 space-y-4 bg-slate-50/70">
            <h2 className="font-display text-xl font-bold text-[#0F294A]">For Workers</h2>
            <div className="space-y-3 text-sm text-slate-700">
              <p><span className="font-bold text-[#0F294A]">1. Register:</span> Create an account with your mobile number and password.</p>
              <p><span className="font-bold text-[#0F294A]">2. Create Profile:</span> Add your primary trade, experience, expected daily wage, and locality.</p>
              <p><span className="font-bold text-[#0F294A]">3. Find Jobs:</span> Browse OpenStreetMap pins or view your top percentage-matched jobs.</p>
              <p><span className="font-bold text-[#0F294A]">4. Apply:</span> Submit one-click applications and track status updates in real time.</p>
              <p><span className="font-bold text-[#0F294A]">5. Get Hired:</span> Connect safely, complete the job, and earn verified ratings.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
            >
              Register as Worker <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="border border-slate-200 rounded-xl p-6 space-y-4 bg-slate-50/70">
            <h2 className="font-display text-xl font-bold text-[#0F294A]">For Employers</h2>
            <div className="space-y-3 text-sm text-slate-700">
              <p><span className="font-bold text-[#0F294A]">1. Register:</span> Set up your contractor or business profile.</p>
              <p><span className="font-bold text-[#0F294A]">2. Post Job:</span> Publish transparent daily wage, schedule, location, and skill needs.</p>
              <p><span className="font-bold text-[#0F294A]">3. Find Workers:</span> Rank local workers automatically using our weighted matching formula.</p>
              <p><span className="font-bold text-[#0F294A]">4. Review Applications:</span> Shortlist, accept, or reject applicants with instant notifications.</p>
              <p><span className="font-bold text-[#0F294A]">5. Hire & Rate:</span> Mark completed work and rate worker reliability.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
            >
              Register as Employer <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Weighted Matching Explanation */}
        <div className="border border-slate-200 rounded-xl p-6 sm:p-8 bg-white space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#0F294A]">
            Transparent Skill Matching Algorithm
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every match percentage on KaamConnect is calculated deterministically—never randomly—using four weighted factors:
          </p>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular text-xs sm:text-sm text-[#0F294A] font-semibold">
            Total Match Score = (Skill Match × 0.50) + (Location Match × 0.25) + (Experience Match × 0.15) + (Availability Match × 0.10)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm pt-2">
            <div className="p-4 border border-emerald-200 bg-emerald-50/60 rounded-lg">
              <div className="font-bold text-emerald-800">80% – 100%: Excellent Match</div>
              <p className="text-xs text-slate-600 mt-1">Direct trade alignment in the same city/locality with matching experience.</p>
            </div>
            <div className="p-4 border border-blue-200 bg-blue-50/60 rounded-lg">
              <div className="font-bold text-blue-900">60% – 79%: Good Match</div>
              <p className="text-xs text-slate-600 mt-1">Strong skill or district overlap with compatible availability.</p>
            </div>
            <div className="p-4 border border-amber-200 bg-amber-50/60 rounded-lg">
              <div className="font-bold text-amber-800">Below 60%: Partial Match</div>
              <p className="text-xs text-slate-600 mt-1">Related trade or wider district distance requiring employer review.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AboutPage: React.FC<{ onNavigate: (r: RouteKey) => void }> = ({ onNavigate }) => {
  return (
    <div className="bg-white py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F294A]">
              About KaamConnect
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Millions of daily wage workers in India—electricians, plumbers, carpenters, masons, painters, and farm workers—rely on word-of-mouth or physical labour junctions to find work each morning.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Without digital profiles or formal resumes, skilled workers often face days without income, middlemen deductions, and uncertainty about daily wages. Meanwhile, local homeowners and contractors struggle to locate reliable nearby workers on short notice.
            </p>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/src/assets/images/about_community_impact_1796722553493.jpg"
              alt="Skilled carpenter measuring timber in a sunlit Mysuru workshop"
              referrerPolicy="no-referrer"
              className="w-full h-64 object-cover rounded-xl border border-slate-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-slate-200 rounded-xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0F294A]">The Daily Wage Challenge</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Lack of accessible digital job portals, zero resume infrastructure, and long travel distances prevent workers from finding consistent local work.
            </p>
          </div>
          <div className="border border-slate-200 rounded-xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0F294A]">Skill-Based Matching</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              KaamConnect replaces guesswork with a transparent rule-based scoring system based on trade skills, locality, years of experience, and immediate availability.
            </p>
          </div>
          <div className="border border-slate-200 rounded-xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0F294A]">Social Impact</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Built with bilingual English and Kannada support, clear INR wage visibility, and admin-verified employers to promote dignified local livelihoods.
            </p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F294A]">
              Explore Local Opportunities in Mysuru
            </h3>
            <p className="text-sm text-slate-600">
              Browse live demonstration listings or test the matching engine with a worker account.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('find-jobs')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F294A] rounded-lg whitespace-nowrap cursor-pointer"
          >
            Browse Jobs
          </button>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setError('Please enter a valid email address.');
    }
    if (!subject.trim() || message.trim().length < 10) {
      return setError('Please enter a subject and a message of at least 10 characters.');
    }
    submitContactForm({ name, email, subject, message });
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="bg-slate-50/70 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0F294A]">Contact & Support</h1>
          <p className="text-sm text-slate-600 mt-1">
            Reach out for platform assistance, employer verification queries, or college community project feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h2 className="font-display text-xl font-bold text-[#0F294A]">Send a Message</h2>

            {submitted && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Thank you! Your message has been recorded in the portal support queue.</span>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F294A] hover:bg-[#173a66] rounded-lg cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Submit Message
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#0F294A]">
                <HelpCircle className="w-5 h-5" />
                <h2 className="font-display text-lg font-bold">Frequently Asked Questions</h2>
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <div className="font-semibold text-slate-900">Is KaamConnect free for workers?</div>
                  <p className="text-slate-600 text-xs mt-0.5">
                    Yes. Workers can register, build skill profiles, and apply for local jobs with zero fees.
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-slate-900">How are employers verified?</div>
                  <p className="text-slate-600 text-xs mt-0.5">
                    The Verified Employer badge is granted strictly after administrator review in the Admin Dashboard.
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-slate-900">How is the match score calculated?</div>
                  <p className="text-slate-600 text-xs mt-0.5">
                    50% Skill Match, 25% Location Match, 15% Experience Match, and 10% Availability Match.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <h2 className="font-display text-lg font-bold text-[#0F294A]">
                Project Team Details
              </h2>
              <p className="text-sm text-slate-600">
                Developed as a College Community Project dedicated to bridging local skill gaps in Mysuru, Karnataka.
              </p>
              <div className="text-xs text-slate-500 pt-2 space-y-1">
                <div>Region Focus: Mysuru District, Karnataka</div>
                <div>Support Email: support@kaamconnect.demo</div>
                <div>Project Scope: Full-Stack Web Portal (React + Flask + MySQL Architecture)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LegalPage: React.FC<{ mode: 'privacy' | 'terms' }> = ({ mode }) => (
  <div className="bg-white py-12">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#0F294A]">
        {mode === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
      </h1>
      <p className="text-sm text-slate-600 leading-relaxed">
        {mode === 'privacy'
          ? 'KaamConnect protects worker and employer mobile numbers by masking direct phone numbers until an application is shortlisted or accepted, and provides safe in-portal messaging. Location coordinates are never accessed without explicit user permission.'
          : 'KaamConnect connects daily wage workers and local employers transparently. Employers must list accurate daily wages, working hours, and safety expectations. Misleading listings or abusive behaviour may be reported to platform administrators for removal.'}
      </p>
      <p className="text-xs text-slate-500">
        Demonstration Notice: In this local preview environment, data is stored strictly in your browser localStorage and can be reset at any time.
      </p>
    </div>
  </div>
);
