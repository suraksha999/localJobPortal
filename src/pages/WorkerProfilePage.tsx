import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Edit3,
  MapPin,
  Phone,
  Mail,
  Star,
  Upload,
  Save,
  IndianRupee,
} from 'lucide-react';
import {
  AvailabilityStatus,
  JOB_CATEGORIES,
  Review,
  WorkerProfile,
} from '../types';
import { calculateWorkerCompleteness } from '../utils/matchingEngine';
import { addWorkerCertificate, updateWorkerProfile } from '../services/dataService';

interface WorkerProfilePageProps {
  worker: WorkerProfile;
  reviews: Review[];
  onRefresh: () => void;
  onBackToDashboard: () => void;
}

export const WorkerProfilePage: React.FC<WorkerProfilePageProps> = ({
  worker,
  reviews,
  onRefresh,
  onBackToDashboard,
}) => {
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(worker.fullName);
  const [email, setEmail] = useState(worker.email || '');
  const [stateVal, setStateVal] = useState(worker.state);
  const [district, setDistrict] = useState(worker.district);
  const [cityVillage, setCityVillage] = useState(worker.cityVillage);
  const [workLocation, setWorkLocation] = useState(worker.workLocation);
  const [primarySkill, setPrimarySkill] = useState(worker.primarySkill);
  const [additionalSkills, setAdditionalSkills] = useState(worker.additionalSkills.join(', '));
  const [yearsExp, setYearsExp] = useState(String(worker.yearsExperience));
  const [expectedWage, setExpectedWage] = useState(String(worker.expectedDailyWage));
  const [availability, setAvailability] = useState<AvailabilityStatus>(worker.availabilityStatus);
  const [workHistory, setWorkHistory] = useState(worker.workHistory);
  const [bio, setBio] = useState(worker.bio);
  const [profilePhoto, setProfilePhoto] = useState(worker.profilePhoto);

  // Certificate Upload State
  const [certTitle, setCertTitle] = useState('');
  const [certAuth, setCertAuth] = useState('');
  const [certYear, setCertYear] = useState('2024');
  const [certFile, setCertFile] = useState<File | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const completeness = calculateWorkerCompleteness(worker);
  const workerReviews = reviews.filter((r) => r.revieweeUserId === worker.userId);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setStatusMsg({ type: 'err', text: 'Photo must be JPG, PNG, or WebP.' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setStatusMsg({ type: 'err', text: 'Photo must be smaller than 2 MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setProfilePhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !workLocation.trim()) {
      setStatusMsg({ type: 'err', text: 'Full name and work location are required.' });
      return;
    }
    updateWorkerProfile({
      ...worker,
      fullName: fullName.trim(),
      email: email.trim() || undefined,
      state: stateVal.trim(),
      district: district.trim(),
      cityVillage: cityVillage.trim(),
      workLocation: workLocation.trim(),
      primarySkill,
      additionalSkills: additionalSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      yearsExperience: Number(yearsExp) || 0,
      expectedDailyWage: Number(expectedWage) || 500,
      availabilityStatus: availability,
      workHistory: workHistory.trim(),
      bio: bio.trim(),
      profilePhoto,
    });
    setEditing(false);
    setStatusMsg({ type: 'ok', text: 'Worker profile updated successfully.' });
    onRefresh();
  };

  const handleUploadCert = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (!certTitle.trim() || !certAuth.trim() || !certFile) {
      setStatusMsg({ type: 'err', text: 'Please enter certificate details and choose a PDF/image file.' });
      return;
    }
    const allowed = ['application/pdf', 'image/png', 'image/jpeg'];
    if (!allowed.includes(certFile.type)) {
      setStatusMsg({ type: 'err', text: 'Only PDF, PNG, or JPG certificate files are allowed.' });
      return;
    }
    if (certFile.size > 2 * 1024 * 1024) {
      setStatusMsg({ type: 'err', text: 'Certificate file size must not exceed 2 MB.' });
      return;
    }
    addWorkerCertificate(worker.id, {
      title: certTitle.trim(),
      issuingAuthority: certAuth.trim(),
      issueYear: Number(certYear) || 2024,
      fileName: certFile.name,
      fileType: certFile.type,
      fileSizeKb: Math.max(1, Math.round(certFile.size / 1024)),
    });
    setCertTitle('');
    setCertAuth('');
    setCertFile(null);
    setStatusMsg({ type: 'ok', text: 'Skill certificate uploaded and attached to your profile.' });
    onRefresh();
  };

  return (
    <div className="bg-slate-50/70 min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="text-sm font-semibold text-[#0F294A] hover:underline cursor-pointer"
          >
            ← Back to Worker Dashboard
          </button>
          <button
            type="button"
            onClick={() => setEditing(!editing)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            {editing ? 'Cancel Editing' : 'Edit Profile'}
          </button>
        </div>

        {statusMsg && (
          <div
            className={`px-4 py-3 rounded-xl border text-sm ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {/* Profile Completeness Indicator */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-display font-bold text-[#0F294A]">Profile Completeness</span>
            <span className="font-mono-tabular font-bold text-emerald-700">
              {completeness.percentage}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-300"
              style={{ width: `${completeness.percentage}%` }}
            />
          </div>
          {completeness.missingFields.length > 0 ? (
            <p className="text-xs text-slate-600">
              Recommended additions: {completeness.missingFields.join(', ')}
            </p>
          ) : (
            <p className="text-xs text-emerald-700 font-medium">
              Your worker profile is 100% complete and ready for top employer recommendations.
            </p>
          )}
        </div>

        {editing ? (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-[#0F294A]">Edit Worker Profile</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
                <input
                  type="text"
                  required
                  value={stateVal}
                  onChange={(e) => setStateVal(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City / Village</label>
                <input
                  type="text"
                  required
                  value={cityVillage}
                  onChange={(e) => setCityVillage(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Complete Work Location</label>
                <input
                  type="text"
                  required
                  value={workLocation}
                  onChange={(e) => setWorkLocation(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Skill</label>
                <select
                  value={primarySkill}
                  onChange={(e) => setPrimarySkill(e.target.value)}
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
                  value={additionalSkills}
                  onChange={(e) => setAdditionalSkills(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Experience (Years)</label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={yearsExp}
                  onChange={(e) => setYearsExp(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Expected Daily Wage (₹)</label>
                <input
                  type="number"
                  min={100}
                  value={expectedWage}
                  onChange={(e) => setExpectedWage(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Availability</label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Available Immediately">Available Immediately</option>
                  <option value="Available This Week">Available This Week</option>
                  <option value="Part-Time Only">Part-Time Only</option>
                  <option value="Busy / Engaged">Busy / Engaged</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Update Photo</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="w-full text-xs text-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Short Bio</label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Work History</label>
              <textarea
                rows={3}
                value={workHistory}
                onChange={(e) => setWorkHistory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </form>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 border-b border-slate-200 pb-6">
              {worker.profilePhoto ? (
                <img
                  src={worker.profilePhoto}
                  alt={worker.fullName}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-full object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-[#0F294A] text-white font-display font-bold text-3xl flex items-center justify-center shrink-0">
                  {worker.fullName.charAt(0)}
                </div>
              )}

              <div className="flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className="font-display text-2xl font-bold text-[#0F294A]">
                    {worker.fullName}
                  </h1>
                  <div className="inline-flex items-center gap-1 text-sm font-mono-tabular font-bold text-slate-800">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    {worker.averageRating > 0 ? worker.averageRating : 'New'} ({worker.totalReviews} reviews)
                  </div>
                </div>
                <div className="text-sm font-semibold text-slate-700">
                  {worker.primarySkill} · {worker.yearsExperience} Years Experience
                </div>
                <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> {worker.mobileNumber}
                  </span>
                  {worker.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" /> {worker.email}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {worker.workLocation} ({worker.district}, {worker.state})
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div className="text-xs text-slate-500">Expected Daily Wage</div>
                <div className="font-mono-tabular text-lg font-bold text-emerald-700 inline-flex items-center mt-0.5">
                  <IndianRupee className="w-4 h-4" />
                  {worker.expectedDailyWage}/day
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div className="text-xs text-slate-500">Availability</div>
                <div className="font-semibold text-[#0F294A] mt-0.5">{worker.availabilityStatus}</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div className="text-xs text-slate-500">Additional Skills</div>
                <div className="font-medium text-slate-800 mt-0.5">
                  {worker.additionalSkills.length > 0 ? worker.additionalSkills.join(' · ') : 'None added'}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-base font-bold text-[#0F294A]">About & Work History</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {worker.workHistory || worker.bio || 'No work history added yet.'}
              </p>
            </div>
          </div>
        )}

        {/* Certificates & Skill Proof */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#0F294A]">
              <Award className="w-5 h-5" />
              <h2 className="font-display text-lg font-bold">Certificates & Skill Proof</h2>
            </div>

            {worker.certificates.length === 0 ? (
              <p className="text-sm text-slate-500">No skill certificates uploaded yet.</p>
            ) : (
              <div className="space-y-3">
                {worker.certificates.map((cert) => (
                  <div key={cert.id} className="border border-slate-200 rounded-lg p-3.5 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{cert.title}</div>
                      <div className="text-xs text-slate-500">
                        {cert.issuingAuthority} · {cert.issueYear} · {cert.fileName} ({cert.fileSizeKb} KB)
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {cert.verifiedStatus}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleUploadCert} className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-sm font-bold text-[#0F294A]">Upload Skill Certificate (PDF/JPG/PNG, max 2MB)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={certTitle}
                  onChange={(e) => setCertTitle(e.target.value)}
                  placeholder="Certificate Title"
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={certAuth}
                  onChange={(e) => setCertAuth(e.target.value)}
                  placeholder="Issuing Institute"
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="number"
                  value={certYear}
                  onChange={(e) => setCertYear(e.target.value)}
                  placeholder="Year"
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono-tabular"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  accept=".pdf,image/png,image/jpeg"
                  onChange={(e) => setCertFile(e.target.files?.[0] || null)}
                  className="text-xs text-slate-600"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Document
                </button>
              </div>
            </form>
          </div>

          {/* Employer Feedback */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0F294A]">Employer Feedback</h2>
            {workerReviews.length === 0 ? (
              <p className="text-sm text-slate-500">
                Employer ratings will appear here once you complete jobs on KaamConnect.
              </p>
            ) : (
              <div className="space-y-3">
                {workerReviews.map((rev) => (
                  <div key={rev.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">{rev.reviewerName}</span>
                      <span className="font-mono-tabular font-bold text-amber-600">{rev.rating}/5 ★</span>
                    </div>
                    <p className="text-xs text-slate-600">{rev.feedback}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
