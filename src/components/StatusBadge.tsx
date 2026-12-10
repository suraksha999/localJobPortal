import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ApplicationStatus, JobStatus, VerificationStatus } from '../types';

export const ApplicationStatusBadge: React.FC<{ status: ApplicationStatus }> = ({ status }) => {
  const styles: Record<ApplicationStatus, { bg: string; icon: React.ReactNode }> = {
    Applied: {
      bg: 'bg-slate-100 text-slate-800 border-slate-200',
      icon: <Clock className="w-3.5 h-3.5 text-slate-600" />,
    },
    'Under Review': {
      bg: 'bg-blue-50 text-blue-900 border-blue-200',
      icon: <Clock className="w-3.5 h-3.5 text-blue-700" />,
    },
    Shortlisted: {
      bg: 'bg-amber-50 text-amber-900 border-amber-200',
      icon: <Sparkles className="w-3.5 h-3.5 text-amber-700" />,
    },
    Accepted: {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />,
    },
    Rejected: {
      bg: 'bg-red-50 text-red-800 border-red-200',
      icon: <XCircle className="w-3.5 h-3.5 text-red-600" />,
    },
    Completed: {
      bg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-800" />,
    },
    Withdrawn: {
      bg: 'bg-slate-100 text-slate-500 border-slate-200',
      icon: <AlertCircle className="w-3.5 h-3.5 text-slate-400" />,
    },
  };

  const current = styles[status] || styles.Applied;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border whitespace-nowrap ${current.bg}`}
    >
      {current.icon}
      {status}
    </span>
  );
};

export const VerifiedBadge: React.FC<{ status?: VerificationStatus; verified?: boolean }> = ({
  status,
  verified,
}) => {
  const isVerified = status === 'Verified' || verified === true;
  if (!isVerified) {
    if (status === 'Rejected') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
          <XCircle className="w-3.5 h-3.5" />
          Not Verified
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
        <Clock className="w-3.5 h-3.5" />
        Pending Verification
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
      <ShieldCheck className="w-4 h-4 text-emerald-600" />
      Verified Employer
    </span>
  );
};

export const JobStatusText: React.FC<{ status: JobStatus }> = ({ status }) => {
  const color =
    status === 'Open'
      ? 'text-emerald-700'
      : status === 'Completed'
      ? 'text-blue-800'
      : status === 'Filled'
      ? 'text-amber-700'
      : 'text-red-700';

  return <span className={`text-xs font-semibold ${color}`}>{status}</span>;
};
