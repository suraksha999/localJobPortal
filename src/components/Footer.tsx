import React from 'react';
import { Logo } from './Logo';
import { RouteKey } from './Navbar';
import { DATA_MODE } from '../services/dataService';

interface FooterProps {
  onNavigate: (route: RouteKey) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#0F294A] text-slate-200 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-4">
            <Logo inverted />
            <p className="text-sm text-slate-300 leading-relaxed">
              Connecting Skills to Opportunities, One Job at a Time. An accessible employment portal for daily wage workers and local employers.
            </p>
            <p className="text-xs text-slate-400">
              Runtime: {DATA_MODE}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-white cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('find-jobs')} className="hover:text-white cursor-pointer">
                  Find Jobs
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('find-workers')} className="hover:text-white cursor-pointer">
                  Find Workers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('how-it-works')} className="hover:text-white cursor-pointer">
                  How It Works
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-white cursor-pointer">
                  About Us
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Portals & Legal</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <button type="button" onClick={() => onNavigate('register')} className="hover:text-white cursor-pointer">
                  Worker & Employer Registration
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('login')} className="hover:text-white cursor-pointer">
                  Account Login
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-white cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('terms')} className="hover:text-white cursor-pointer">
                  Terms & Conditions
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Contact & Region</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>Sample Region: Mysuru, Karnataka</li>
              <li>Support: support@kaamconnect.demo</li>
              <li>Helpline: +91 821-000-0100 (Demo)</li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="text-emerald-300 hover:text-emerald-200 font-medium cursor-pointer">
                  Send a Support Message →
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-700/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} KaamConnect College Community Project. Sample demonstration data shown for Mysuru, Karnataka.</p>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white cursor-pointer">
              Contact Team
            </button>
            <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-white cursor-pointer">
              Privacy
            </button>
            <button type="button" onClick={() => onNavigate('terms')} className="hover:text-white cursor-pointer">
              Terms
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
