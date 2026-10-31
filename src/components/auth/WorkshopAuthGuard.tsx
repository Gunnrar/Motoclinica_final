import React from 'react';
import { 
  Lock, 
  FlaskConical, 
  Calculator, 
  ClipboardList, 
  LogIn, 
  UserPlus, 
  ShieldCheck, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface WorkshopAuthGuardProps {
  toolName?: string;
  onLoginClick: () => void;
  onRegisterClick: () => void;
}

export const WorkshopAuthGuard: React.FC<WorkshopAuthGuardProps> = ({
  toolName = 'Workshop Tools',
  onLoginClick,
  onRegisterClick,
}) => {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden">
        
        {/* Hero Banner with Dark Editorial Aesthetic */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950 text-white p-8 sm:p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold uppercase tracking-wider mb-4">
              <Lock className="w-3.5 h-3.5 text-rose-400" />
              <span>Registered Rider Exclusive</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-3">
              Unlock the MotoClinica Workshop Suite
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
              You are trying to access <strong className="text-amber-400">{toolName}</strong>. 
              Our interactive 3D simulations, Anti-Taga fair price calculators, and private PMS logbooks are reserved for registered riders to preserve your personalized diagnostic data.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onLoginClick}
                className="px-6 py-2.5 bg-white text-slate-950 hover:bg-slate-100 font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-slate-900" />
                <span>Log In to Your Account</span>
              </button>

              <button
                type="button"
                onClick={onRegisterClick}
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md shadow-rose-900/40 transition-all flex items-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-white" />
                <span>Create Free Rider Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Feature Grid of Protected Workshop Tools */}
        <div className="p-6 sm:p-8 bg-slate-50 border-t border-slate-200">
          <div className="text-center mb-6">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Exclusive Member Features Included Free
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Tool 1 */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-rose-300 transition-all">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
                <FlaskConical className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 mb-1">
                Workshop Simulator
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Step-by-step interactive 3D lab for 4-stroke scooter engine cycles, CVT variator teardowns, and multimeter ignition diagnostics.
              </p>
            </div>

            {/* Tool 2 */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-300 transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 mb-1">
                Anti-Taga Fair Price Guide
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Real-time Philippine labor & genuine parts cost estimator with red-flag alerts against mechanic overcharging.
              </p>
            </div>

            {/* Tool 3 */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-amber-300 transition-all">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                <ClipboardList className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 mb-1">
                Private PMS Service Tracker
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Odometer tracking, oil change countdowns, and maintenance records kept strictly private to your own account.
              </p>
            </div>

          </div>

          {/* Guest Access Notice */}
          <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Fix Card Library, Teardown Videos, and 🚨 Roadside SOS Triage are always 100% free for guests.</span>
            </div>
            <span className="font-semibold text-rose-700">No subscription fees &bull; Free forever</span>
          </div>
        </div>

      </div>
    </div>
  );
};
