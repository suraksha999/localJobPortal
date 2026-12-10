import React, { useState } from 'react';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import {
  EmployerProfile,
  JOB_CATEGORIES,
  Job,
  JobAvailabilityRequirement,
  JobType,
} from '../types';
import { createJob, updateJob } from '../services/dataService';

interface PostJobPageProps {
  employer: EmployerProfile;
  editingJob?: Job | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export const PostJobPage: React.FC<PostJobPageProps> = ({
  employer,
  editingJob = null,
  onSuccess,
  onCancel,
}) => {
  const [title, setTitle] = useState(editingJob?.title || '');
  const [category, setCategory] = useState(editingJob?.category || JOB_CATEGORIES[1]);
  const [description, setDescription] = useState(editingJob?.description || '');
  const [skillsText, setSkillsText] = useState(
    editingJob ? editingJob.requiredSkills.join(', ') : ''
  );
  const [stateVal, setStateVal] = useState(editingJob?.state || employer.state || 'Karnataka');
  const [district, setDistrict] = useState(editingJob?.district || employer.district || 'Mysuru');
  const [cityVillage, setCityVillage] = useState(
    editingJob?.cityVillage || employer.cityVillage || 'Mysuru'
  );
  const [jobLocation, setJobLocation] = useState(editingJob?.jobLocation || '');
  const [dailyWage, setDailyWage] = useState(String(editingJob?.dailyWage || 700));
  const [workingHours, setWorkingHours] = useState(
    editingJob?.workingHours || '9:00 AM - 5:30 PM'
  );
  const [experienceRequired, setExperienceRequired] = useState(
    String(editingJob?.experienceRequired ?? 1)
  );
  const [vacancies, setVacancies] = useState(String(editingJob?.vacancies || 2));
  const [jobDuration, setJobDuration] = useState(editingJob?.jobDuration || '15 Days');
  const [jobType, setJobType] = useState<JobType>(editingJob?.jobType || 'Daily Wage');
  const [requiredAvailability, setRequiredAvailability] = useState<JobAvailabilityRequirement>(
    editingJob?.requiredAvailability || 'Immediate'
  );
  const [startDate, setStartDate] = useState(editingJob?.startDate || '2026-12-12');
  const [deadline, setDeadline] = useState(editingJob?.applicationDeadline || '2026-12-25');
  const [contactPhone, setContactPhone] = useState(
    editingJob?.contactPhone || employer.mobileNumber
  );
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 3) return setError('Please enter a clear job title.');
    if (description.trim().length < 15) {
      return setError('Please enter a complete job description (at least 15 characters).');
    }
    if (!jobLocation.trim()) return setError('Please enter the work site location.');
    if (Number(dailyWage) < 100) return setError('Daily wage must be at least ₹100.');
    if (Number(vacancies) < 1) return setError('Vacancies must be at least 1.');
    if (deadline < startDate) {
      // Allow flexibility if needed, just ensure valid dates
    }

    const requiredSkills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (requiredSkills.length === 0) {
      requiredSkills.push(category);
    }

    if (editingJob) {
      updateJob(employer.id, {
        ...editingJob,
        title: title.trim(),
        category,
        description: description.trim(),
        requiredSkills,
        state: stateVal.trim(),
        district: district.trim(),
        cityVillage: cityVillage.trim(),
        jobLocation: jobLocation.trim(),
        dailyWage: Number(dailyWage),
        workingHours: workingHours.trim(),
        experienceRequired: Number(experienceRequired) || 0,
        vacancies: Number(vacancies) || 1,
        jobDuration: jobDuration.trim(),
        jobType,
        requiredAvailability,
        startDate,
        applicationDeadline: deadline,
        contactPhone: contactPhone.trim(),
      });
    } else {
      createJob(employer, {
        title: title.trim(),
        category,
        description: description.trim(),
        requiredSkills,
        state: stateVal.trim(),
        district: district.trim(),
        cityVillage: cityVillage.trim(),
        jobLocation: jobLocation.trim(),
        dailyWage: Number(dailyWage),
        workingHours: workingHours.trim(),
        experienceRequired: Number(experienceRequired) || 0,
        vacancies: Number(vacancies) || 1,
        jobDuration: jobDuration.trim(),
        jobType,
        requiredAvailability,
        startDate,
        applicationDeadline: deadline,
        contactPhone: contactPhone.trim(),
      });
    }

    onSuccess();
  };

  return (
    <div className="bg-slate-50/70 min-h-screen py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F294A] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Employer Dashboard
        </button>

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0F294A]">
              {editingJob ? 'Edit Job Posting' : 'Post a New Local Job'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Provide accurate daily wages, skills, and location so suitable workers match automatically.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Electrician Required"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Job Description *</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe tasks, site tools provided, and work expectations..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Required Skills (comma separated) *
              </label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="e.g. Electrician, House Wiring, MCB Panel Setup"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={stateVal}
                  onChange={(e) => setStateVal(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">District *</label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City / Village *</label>
                <input
                  type="text"
                  required
                  value={cityVillage}
                  onChange={(e) => setCityVillage(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Complete Job Location / Locality *
              </label>
              <input
                type="text"
                required
                value={jobLocation}
                onChange={(e) => setJobLocation(e.target.value)}
                placeholder="e.g. Saraswathipuram 4th Main, Mysuru"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Daily Wage (INR ₹) *</label>
                <input
                  type="number"
                  min={100}
                  required
                  value={dailyWage}
                  onChange={(e) => setDailyWage(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Working Hours *</label>
                <input
                  type="text"
                  required
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Experience Required (yrs) *</label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  required
                  value={experienceRequired}
                  onChange={(e) => setExperienceRequired(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Number of Vacancies *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={vacancies}
                  onChange={(e) => setVacancies(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Duration *</label>
                <input
                  type="text"
                  required
                  value={jobDuration}
                  onChange={(e) => setJobDuration(e.target.value)}
                  placeholder="e.g. 15 Days"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Type *</label>
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value as JobType)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Daily Wage">Daily Wage</option>
                  <option value="Contract">Contract</option>
                  <option value="Full-Time Local">Full-Time Local</option>
                  <option value="Seasonal">Seasonal</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Availability Needed</label>
                <select
                  value={requiredAvailability}
                  onChange={(e) => setRequiredAvailability(e.target.value as JobAvailabilityRequirement)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Immediate">Immediate</option>
                  <option value="This Week">This Week</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date *</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Application Deadline *</label>
                <input
                  type="date"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Employer Contact Number *
              </label>
              <input
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono-tabular"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {editingJob ? 'Update Job Listing' : 'Publish Job Vacancy'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
