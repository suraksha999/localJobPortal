import { Job, MatchResult, WorkerProfile } from '../types';

/**
 * KaamConnect Weighted Rule-Based Skill & Job Matching Algorithm
 *
 * Formula:
 * Total Match Score =
 *   (Skill Match × 0.50) +
 *   (Location Match × 0.25) +
 *   (Experience Match × 0.15) +
 *   (Availability Match × 0.10)
 *
 * All sub-scores are strictly bounded between 0 and 100.
 */

function computeSkillScore(worker: WorkerProfile, job: Job): { score: number; reason: string } {
  const primary = worker.primarySkill.trim().toLowerCase();
  const workerTokens = new Set(
    [worker.primarySkill, ...worker.additionalSkills]
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
  const jobCat = job.category.trim().toLowerCase();
  const jobTokens = new Set(
    [job.category, ...job.requiredSkills]
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );

  if (jobTokens.size === 0) {
    return { score: 60, reason: 'General labor requirement aligns with worker profile.' };
  }

  const exactMatches = [...workerTokens].filter((token) => jobTokens.has(token));

  // Direct primary skill match
  if (primary === jobCat || jobTokens.has(primary)) {
    const overlapRatio = exactMatches.length / Math.max(1, jobTokens.size);
    const score = Math.min(100, Math.round(85 + overlapRatio * 15));
    return {
      score,
      reason: `Primary skill "${worker.primarySkill}" directly matches "${job.title}".`,
    };
  }

  // Secondary / additional skill match
  if (exactMatches.length > 0) {
    const overlapRatio = exactMatches.length / Math.max(1, jobTokens.size);
    const score = Math.min(95, Math.round(62 + overlapRatio * 33));
    return {
      score,
      reason: `Additional skills match job requirements (${exactMatches.join(', ')}).`,
    };
  }

  // Partial keyword similarity (e.g. Masonry vs Construction Worker)
  const relatedPairs: Record<string, string[]> = {
    'construction worker': ['masonry', 'concrete', 'carpenter', 'painter'],
    carpenter: ['construction worker', 'woodwork', 'furniture'],
    painter: ['construction worker', 'wall putty'],
    electrician: ['wiring', 'motor repair', 'plumber'],
    plumber: ['pipe fitting', 'construction worker'],
    'agricultural worker': ['gardener', 'harvesting', 'nursery'],
    gardener: ['agricultural worker', 'landscaping'],
    driver: ['delivery worker'],
    'delivery worker': ['driver'],
  };

  const relatedList = relatedPairs[primary] || [];
  const hasRelated = relatedList.some((rel) => jobTokens.has(rel) || jobCat.includes(rel));
  if (hasRelated) {
    return {
      score: 48,
      reason: `Related trade experience (${worker.primarySkill}) transfers partially to ${job.category}.`,
    };
  }

  return {
    score: 15,
    reason: `Primary skill (${worker.primarySkill}) differs from required trade (${job.category}).`,
  };
}

function computeLocationScore(worker: WorkerProfile, job: Job): { score: number; reason: string } {
  const wCity = worker.cityVillage.trim().toLowerCase();
  const jCity = job.cityVillage.trim().toLowerCase();
  const wDist = worker.district.trim().toLowerCase();
  const jDist = job.district.trim().toLowerCase();
  const wState = worker.state.trim().toLowerCase();
  const jState = job.state.trim().toLowerCase();
  const wFull = worker.workLocation.trim().toLowerCase();
  const jFull = job.jobLocation.trim().toLowerCase();

  if (wCity && jCity && (wCity === jCity || wFull.includes(jCity) || jFull.includes(wCity))) {
    return {
      score: 100,
      reason: `Exact locality match in ${job.cityVillage}, ${job.district}.`,
    };
  }

  if (wDist && jDist && wDist === jDist) {
    return {
      score: 78,
      reason: `Both worker and job are in ${job.district} district (${worker.cityVillage} → ${job.cityVillage}).`,
    };
  }

  if (wState && jState && wState === jState) {
    return {
      score: 45,
      reason: `Same state (${job.state}), different district.`,
    };
  }

  return {
    score: 15,
    reason: `Outside local area (${worker.district} vs ${job.district}).`,
  };
}

function computeExperienceScore(worker: WorkerProfile, job: Job): { score: number; reason: string } {
  if (job.experienceRequired <= 0) {
    return {
      score: 100,
      reason: `No minimum experience required; worker brings ${worker.yearsExperience} years.`,
    };
  }

  if (worker.yearsExperience >= job.experienceRequired) {
    return {
      score: 100,
      reason: `${worker.yearsExperience} years experience meets/exceeds ${job.experienceRequired} years required.`,
    };
  }

  const ratio = Math.max(0, worker.yearsExperience / job.experienceRequired);
  const score = Math.round(ratio * 80);
  return {
    score,
    reason: `${worker.yearsExperience} years experience vs ${job.experienceRequired} years preferred.`,
  };
}

function computeAvailabilityScore(worker: WorkerProfile, job: Job): { score: number; reason: string } {
  const wAvail = worker.availabilityStatus;
  const jAvail = job.requiredAvailability;

  if (wAvail === 'Busy / Engaged') {
    return {
      score: 25,
      reason: 'Worker is currently engaged on another assignment.',
    };
  }

  if (wAvail === 'Available Immediately' && jAvail === 'Immediate') {
    return {
      score: 100,
      reason: 'Available immediately for immediate job start.',
    };
  }

  if (jAvail === 'Flexible' || (wAvail === 'Available Immediately' && jAvail === 'This Week')) {
    return {
      score: 95,
      reason: 'Worker availability fits the required start window.',
    };
  }

  if (wAvail === 'Available This Week' && jAvail === 'This Week') {
    return {
      score: 90,
      reason: 'Available this week matching employer timeline.',
    };
  }

  if (wAvail === 'Part-Time Only') {
    return {
      score: 60,
      reason: 'Part-time availability may require schedule confirmation.',
    };
  }

  return {
    score: 75,
    reason: 'Available within the upcoming work window.',
  };
}

export function calculateJobMatch(worker: WorkerProfile, job: Job): MatchResult {
  const skill = computeSkillScore(worker, job);
  const location = computeLocationScore(worker, job);
  const experience = computeExperienceScore(worker, job);
  const availability = computeAvailabilityScore(worker, job);

  const weighted =
    skill.score * 0.5 +
    location.score * 0.25 +
    experience.score * 0.15 +
    availability.score * 0.1;

  const totalScore = Math.round(weighted * 10) / 10;

  let tier: MatchResult['tier'] = 'Partial Match';
  if (totalScore >= 80) {
    tier = 'Excellent Match';
  } else if (totalScore >= 60) {
    tier = 'Good Match';
  }

  const wageNote =
    job.dailyWage >= worker.expectedDailyWage
      ? `Offered wage ₹${job.dailyWage}/day meets expected ₹${worker.expectedDailyWage}/day.`
      : `Offered wage ₹${job.dailyWage}/day is below expected ₹${worker.expectedDailyWage}/day.`;

  return {
    totalScore,
    tier,
    breakdown: {
      skillScore: skill.score,
      locationScore: location.score,
      experienceScore: experience.score,
      availabilityScore: availability.score,
    },
    reasons: [skill.reason, location.reason, experience.reason, availability.reason, wageNote],
  };
}

export function calculateWorkerCompleteness(worker: WorkerProfile): {
  percentage: number;
  missingFields: string[];
} {
  const checks: { label: string; filled: boolean }[] = [
    { label: 'Full Name', filled: Boolean(worker.fullName?.trim()) },
    { label: 'Mobile Number', filled: Boolean(worker.mobileNumber?.trim()) },
    { label: 'Work Location', filled: Boolean(worker.workLocation?.trim()) },
    { label: 'Primary Skill', filled: Boolean(worker.primarySkill?.trim()) },
    { label: 'Additional Skills', filled: worker.additionalSkills.length > 0 },
    { label: 'Work History / Bio', filled: Boolean(worker.workHistory?.trim()) },
    { label: 'Profile Photo', filled: Boolean(worker.profilePhoto) },
    { label: 'Skill Certificate', filled: worker.certificates.length > 0 },
  ];

  const completed = checks.filter((c) => c.filled).length;
  const percentage = Math.round((completed / checks.length) * 100);
  const missingFields = checks.filter((c) => !c.filled).map((c) => c.label);

  return { percentage, missingFields };
}
