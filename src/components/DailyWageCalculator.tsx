import React, { useState } from 'react';
import { Calculator } from 'lucide-react';

interface DailyWageCalculatorProps {
  defaultWage?: number;
}

export const DailyWageCalculator: React.FC<DailyWageCalculatorProps> = ({ defaultWage = 700 }) => {
  const [dailyWage, setDailyWage] = useState<number>(defaultWage);
  const [workingDays, setWorkingDays] = useState<number>(15);

  const safeWage = Math.max(0, Number.isFinite(dailyWage) ? dailyWage : 0);
  const safeDays = Math.max(0, Number.isFinite(workingDays) ? workingDays : 0);
  const totalEarnings = safeWage * safeDays;
  const monthlyEstimate = safeWage * 26;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2 text-[#0F294A]">
        <Calculator className="w-5 h-5" />
        <h3 className="font-display text-base font-bold">Daily Wage Earnings Calculator</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Daily Wage (INR ₹)
          </label>
          <input
            type="number"
            min={100}
            max={10000}
            value={dailyWage}
            onChange={(e) => setDailyWage(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono-tabular"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Number of Working Days
          </label>
          <input
            type="number"
            min={1}
            max={365}
            value={workingDays}
            onChange={(e) => setWorkingDays(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono-tabular"
          />
        </div>
      </div>

      <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500">Expected Income ({safeDays} days)</div>
          <div className="text-2xl font-bold text-emerald-700 font-mono-tabular">
            ₹{totalEarnings.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">26-Day Monthly Estimate</div>
          <div className="text-base font-semibold text-[#0F294A] font-mono-tabular">
            ₹{monthlyEstimate.toLocaleString('en-IN')}
          </div>
        </div>
      </div>
    </div>
  );
};
