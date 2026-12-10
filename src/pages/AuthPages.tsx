import React, { useState } from 'react';
import { Lock, UserCheck, Building2, ShieldAlert, CheckCircle2 } from 'lucide-react';
import {
  AvailabilityStatus,
  JOB_CATEGORIES,
  User,
  UserRole,
} from '../types';
import {
  authenticateUser,
  registerEmployer,
  registerWorker,
} from '../services/dataService';

interface LoginPageProps {
  onLoginSuccess: (user: User) => void;
  onGoRegister: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onGoRegister }) => {
  const [roleTab, setRoleTab] = useState<UserRole>('worker');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your mobile number/email and password.');
      return;
    }
    const res = authenticateUser(identifier, password, roleTab);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onLoginSuccess(res.user);
  };

  const fillDemo = (role: UserRole, id: string, pw: string) => {
    setRoleTab(role);
    setIdentifier(id);
    setPassword(pw);
    setError('');
  };

  return (
    <div className="bg-slate-50/70 min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0F294A]">
              Login to KaamConnect
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Select your portal role to sign in securely.
            </p>
          </div>

          {/* Separate Role Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'worker', label: 'Worker' },
                { id: 'employer', label: 'Employer' },
                { id: 'admin', label: 'Admin' },
              ] as { id: UserRole; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setRoleTab(tab.id);
                  setError('');
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  roleTab === tab.id
                    ? 'bg-white text-[#0F294A] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label} Login
              </button>
            ))}
          </div>

          {roleTab === 'admin' && (
            <div className="flex items-start gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
              <ShieldAlert className="w-4 h-4 text-[#0F294A] shrink-0 mt-0.5" />
              <span>
                Administrator access is restricted and cannot be created through public registration.
              </span>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {roleTab === 'admin' ? 'Admin Email' : 'Registered Mobile Number or Email'}
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  roleTab === 'admin' ? 'admin@kaamconnect.demo' : 'e.g. 9845011101'
                }
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F294A] hover:bg-[#173a66] rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              Login as {roleTab.charAt(0).toUpperCase() + roleTab.slice(1)}
            </button>
          </form>

          {roleTab !== 'admin' && (
            <p className="text-sm text-slate-600 text-center pt-2 border-t border-slate-100">
              New to KaamConnect?{' '}
              <button
                type="button"
                onClick={onGoRegister}
                className="font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                Create a {roleTab} account
              </button>
            </p>
          )}
        </div>

        {/* Sample Environment Demo Credentials */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#0F294A]">
            Sample Environment Demo Accounts
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Use these pre-seeded Mysuru demonstration accounts for project evaluation and workflow testing.
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => fillDemo('worker', '9845011101', 'worker123')}
              className="w-full text-left p-3 border border-slate-200 hover:border-[#0F294A] rounded-lg transition-colors cursor-pointer"
            >
              <div className="text-xs font-bold text-[#0F294A]">
                Worker: Ravi Kumar (Electrician · 3 yrs)
              </div>
              <div className="text-xs text-slate-600 font-mono-tabular mt-0.5">
                Mobile: 9845011101 · Pass: worker123
              </div>
            </button>

            <button
              type="button"
              onClick={() => fillDemo('worker', '9845011102', 'worker123')}
              className="w-full text-left p-3 border border-slate-200 hover:border-[#0F294A] rounded-lg transition-colors cursor-pointer"
            >
              <div className="text-xs font-bold text-[#0F294A]">
                Worker: Lakshmi Devi (Agricultural · 5 yrs)
              </div>
              <div className="text-xs text-slate-600 font-mono-tabular mt-0.5">
                Mobile: 9845011102 · Pass: worker123
              </div>
            </button>

            <button
              type="button"
              onClick={() => fillDemo('employer', '9880022201', 'employer123')}
              className="w-full text-left p-3 border border-slate-200 hover:border-[#0F294A] rounded-lg transition-colors cursor-pointer"
            >
              <div className="text-xs font-bold text-emerald-800">
                Employer: Chamundi Builders (Verified)
              </div>
              <div className="text-xs text-slate-600 font-mono-tabular mt-0.5">
                Mobile: 9880022201 · Pass: employer123
              </div>
            </button>

            <button
              type="button"
              onClick={() => fillDemo('admin', 'admin@kaamconnect.demo', 'admin@kaam2026')}
              className="w-full text-left p-3 border border-slate-200 hover:border-[#0F294A] rounded-lg transition-colors cursor-pointer"
            >
              <div className="text-xs font-bold text-slate-900">
                Admin: KaamConnect Administrator
              </div>
              <div className="text-xs text-slate-600 font-mono-tabular mt-0.5">
                Email: admin@kaamconnect.demo · Pass: admin@kaam2026
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface RegisterPageProps {
  onRegisterSuccess: (user: User) => void;
  onGoLogin: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onRegisterSuccess, onGoLogin }) => {
  const [accountType, setAccountType] = useState<'worker' | 'employer'>('worker');
  const [error, setError] = useState('');

  // Worker Form State
  const [wName, setWName] = useState('');
  const [wMobile, setWMobile] = useState('');
  const [wEmail, setWEmail] = useState('');
  const [wPassword, setWPassword] = useState('');
  const [wConfirm, setWConfirm] = useState('');
  const [wState, setWState] = useState('Karnataka');
  const [wDistrict, setWDistrict] = useState('Mysuru');
  const [wCity, setWCity] = useState('Mysuru');
  const [wLocation, setWLocation] = useState('');
  const [wSkill, setWSkill] = useState<string>(JOB_CATEGORIES[1]);
  const [wExtraSkills, setWExtraSkills] = useState('');
  const [wExp, setWExp] = useState('2');
  const [wWage, setWWage] = useState('650');
  const [wAvail, setWAvail] = useState<AvailabilityStatus>('Available Immediately');
  const [wPhoto, setWPhoto] = useState<string | undefined>(undefined);

  // Employer Form State
  const [eCompany, setECompany] = useState('');
  const [eContact, setEContact] = useState('');
  const [eMobile, setEMobile] = useState('');
  const [eEmail, setEEmail] = useState('');
  const [ePassword, setEPassword] = useState('');
  const [eConfirm, setEConfirm] = useState('');
  const [eCategory, setECategory] = useState('Construction & Civil Works');
  const [eLocation, setELocation] = useState('');
  const [eDistrict, setEDistrict] = useState('Mysuru');
  const [eDesc, setEDesc] = useState('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Profile photo must be a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 1024 * 1024 * 2) {
      setError('Profile photo must be under 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setWPhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const submitWorker = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (wName.trim().length < 2) return setError('Please enter your full name.');
    if (!/^[6-9]\d{9}$/.test(wMobile.trim())) {
      return setError('Please enter a valid 10-digit Indian mobile number.');
    }
    if (wEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(wEmail.trim())) {
      return setError('Please enter a valid email address or leave it blank.');
    }
    if (wPassword.length < 6) return setError('Password must be at least 6 characters.');
    if (wPassword !== wConfirm) return setError('Passwords do not match.');
    if (!wLocation.trim()) return setError('Please enter your complete work location.');
    if (Number(wWage) < 100) return setError('Expected daily wage must be at least ₹100.');

    const res = registerWorker({
      fullName: wName,
      mobileNumber: wMobile,
      email: wEmail || undefined,
      password: wPassword,
      state: wState,
      district: wDistrict,
      cityVillage: wCity,
      workLocation: wLocation,
      primarySkill: wSkill,
      additionalSkills: wExtraSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      yearsExperience: Number(wExp) || 0,
      expectedDailyWage: Number(wWage) || 500,
      availabilityStatus: wAvail,
      profilePhoto: wPhoto,
    });

    if (!res.ok) return setError(res.error);
    onRegisterSuccess(res.user);
  };

  const submitEmployer = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (eCompany.trim().length < 2) return setError('Please enter employer or company name.');
    if (eContact.trim().length < 2) return setError('Please enter contact person name.');
    if (!/^[6-9]\d{9}$/.test(eMobile.trim())) {
      return setError('Please enter a valid 10-digit mobile number.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eEmail.trim())) {
      return setError('Please enter a valid email address.');
    }
    if (ePassword.length < 6) return setError('Password must be at least 6 characters.');
    if (ePassword !== eConfirm) return setError('Passwords do not match.');
    if (!eLocation.trim()) return setError('Please enter your business location.');

    const res = registerEmployer({
      companyName: eCompany,
      contactPerson: eContact,
      mobileNumber: eMobile,
      email: eEmail,
      password: ePassword,
      businessCategory: eCategory,
      businessLocation: eLocation,
      state: 'Karnataka',
      district: eDistrict,
      cityVillage: eDistrict,
      description: eDesc,
    });

    if (!res.ok) return setError(res.error);
    onRegisterSuccess(res.user);
  };

  return (
    <div className="bg-slate-50/70 min-h-screen py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0F294A]">
                Create Your KaamConnect Account
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Separate registration flows for Daily Wage Workers and Local Employers.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoLogin}
              className="text-xs font-semibold text-[#0F294A] hover:underline whitespace-nowrap cursor-pointer"
            >
              Already registered? Login
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setAccountType('worker');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                accountType === 'worker'
                  ? 'bg-white text-[#0F294A] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              Worker Registration
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountType('employer');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                accountType === 'employer'
                  ? 'bg-white text-[#0F294A] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4" />
              Employer Registration
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
              {error}
            </div>
          )}

          {accountType === 'worker' ? (
            <form onSubmit={submitWorker} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={wName}
                    onChange={(e) => setWName(e.target.value)}
                    placeholder="e.g. Kiran Kumar"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={wMobile}
                    onChange={(e) => setWMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address (Optional)</label>
                  <input
                    type="email"
                    value={wEmail}
                    onChange={(e) => setWEmail(e.target.value)}
                    placeholder="optional@example.com"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Profile Photo (Optional)</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoUpload}
                    className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-slate-100 file:text-slate-700 file:font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    value={wPassword}
                    onChange={(e) => setWPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    value={wConfirm}
                    onChange={(e) => setWConfirm(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={wState}
                    onChange={(e) => setWState(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">District *</label>
                  <input
                    type="text"
                    required
                    value={wDistrict}
                    onChange={(e) => setWDistrict(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City or Village *</label>
                  <input
                    type="text"
                    required
                    value={wCity}
                    onChange={(e) => setWCity(e.target.value)}
                    placeholder="e.g. Mysuru, Vijayanagar"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Complete Work Location *</label>
                <input
                  type="text"
                  required
                  value={wLocation}
                  onChange={(e) => setWLocation(e.target.value)}
                  placeholder="e.g. Kuvempunagar 2nd Stage, Mysuru"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Skill *</label>
                  <select
                    value={wSkill}
                    onChange={(e) => setWSkill(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {JOB_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Additional Skills (comma separated)
                  </label>
                  <input
                    type="text"
                    value={wExtraSkills}
                    onChange={(e) => setWExtraSkills(e.target.value)}
                    placeholder="e.g. House Wiring, Motor Repair"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Years of Experience *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    step="0.5"
                    required
                    value={wExp}
                    onChange={(e) => setWExp(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Expected Daily Wage (INR ₹) *
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={10000}
                    required
                    value={wWage}
                    onChange={(e) => setWWage(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Availability Status *
                </label>
                <select
                  value={wAvail}
                  onChange={(e) => setWAvail(e.target.value as AvailabilityStatus)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Available Immediately">Available Immediately</option>
                  <option value="Available This Week">Available This Week</option>
                  <option value="Part-Time Only">Part-Time Only</option>
                  <option value="Busy / Engaged">Busy / Engaged</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Register as Worker
              </button>
            </form>
          ) : (
            <form onSubmit={submitEmployer} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Employer or Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={eCompany}
                    onChange={(e) => setECompany(e.target.value)}
                    placeholder="e.g. Cauvery Civil Contractors"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Contact Person Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={eContact}
                    onChange={(e) => setEContact(e.target.value)}
                    placeholder="e.g. Rajesh Gowda"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={eMobile}
                    onChange={(e) => setEMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={eEmail}
                    onChange={(e) => setEEmail(e.target.value)}
                    placeholder="hiring@company.com"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={ePassword}
                    onChange={(e) => setEPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={eConfirm}
                    onChange={(e) => setEConfirm(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Business Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={eCategory}
                    onChange={(e) => setECategory(e.target.value)}
                    placeholder="Construction, Home Services, Agriculture..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    District *
                  </label>
                  <input
                    type="text"
                    required
                    value={eDistrict}
                    onChange={(e) => setEDistrict(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Business Location *
                </label>
                <input
                  type="text"
                  required
                  value={eLocation}
                  onChange={(e) => setELocation(e.target.value)}
                  placeholder="e.g. Hebbal Industrial Area, Mysuru"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Employer Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={eDesc}
                  onChange={(e) => setEDesc(e.target.value)}
                  placeholder="Briefly describe the types of work and sites you hire for..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0F294A] hover:bg-[#173a66] rounded-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Register as Employer
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
