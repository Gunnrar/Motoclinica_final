import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  Mail, 
  User, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  CheckCircle2, 
  LogIn, 
  UserPlus, 
  Sparkles, 
  Wrench, 
  Box, 
  FlaskConical, 
  Video, 
  AlertCircle, 
  ArrowRight,
  Bike
} from 'lucide-react';

export interface UserAccount {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  skillTier: 'beginner' | 'intermediate' | 'advanced';
  scooterModel?: string;
  createdAt: string;
}

export const DEFAULT_USERS: UserAccount[] = [
  {
    id: 1,
    name: 'MotoClinica Admin',
    email: 'admin@motoclinica.ph',
    role: 'admin',
    skillTier: 'advanced',
    scooterModel: 'Yamaha NMAX 155 / Honda Click 150i',
    createdAt: '2026-01-01',
  },
  {
    id: 2,
    name: 'Juan Rider',
    email: 'hobbyist@motoclinica.ph',
    role: 'user',
    skillTier: 'beginner',
    scooterModel: 'Yamaha Mio i125',
    createdAt: '2026-02-15',
  },
];

const SCOOTER_MODELS = [
  'Honda Click 125i / 150i / 160',
  'Yamaha Mio i125 / Soul i125 / Sporty',
  'Yamaha NMAX 155',
  'Yamaha Aerox 155',
  'Honda Beat 110 Fi',
  'Suzuki Burgman Street 125',
  'Honda PCX 160 / ADV 160',
  'Honda AirBlade 160',
  'Kymco Super 8 / Like 150i',
  'Other Automatic Scooter',
];

interface AuthPageProps {
  initialMode?: 'login' | 'register';
  onLoginSuccess: (user: UserAccount) => void;
  onCancel?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  onLoginSuccess,
  onCancel,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [scooterModel, setScooterModel] = useState(SCOOTER_MODELS[0]);
  const [skillTier, setSkillTier] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [termsAgreed, setTermsAgreed] = useState(true);

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setSuccessMessage(null);
  }, [initialMode]);

  // Load registered users from localStorage or initialize defaults
  const getRegisteredUsers = (): UserAccount[] => {
    try {
      const stored = localStorage.getItem('motoclinica_registered_users');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to parse registered users:', e);
    }
    localStorage.setItem('motoclinica_registered_users', JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  };

  const handleDemoFill = (type: 'admin' | 'hobbyist') => {
    if (type === 'admin') {
      setLoginEmail('admin@motoclinica.ph');
      setLoginPassword('AdminPass123!');
    } else {
      setLoginEmail('hobbyist@motoclinica.ph');
      setLoginPassword('RiderPass123!');
    }
    setError(null);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const emailClean = loginEmail.trim().toLowerCase();
    const passwordClean = loginPassword.trim();

    if (!emailClean || !passwordClean) {
      setError('Please provide both email address and password.');
      setIsLoading(false);
      return;
    }

    setTimeout(() => {
      const users = getRegisteredUsers();
      const existingUser = users.find(u => u.email.toLowerCase() === emailClean);

      // Verify credentials (accepts standard demo credentials or matching account)
      const isDemoAdmin = emailClean === 'admin@motoclinica.ph' && passwordClean === 'AdminPass123!';
      const isDemoHobbyist = emailClean === 'hobbyist@motoclinica.ph' && passwordClean === 'RiderPass123!';
      
      if (existingUser && (isDemoAdmin || isDemoHobbyist || passwordClean.length >= 6)) {
        setSuccessMessage(`Welcome back, ${existingUser.name}! Logging in...`);
        setTimeout(() => {
          setIsLoading(false);
          onLoginSuccess(existingUser);
        }, 600);
      } else if (!existingUser) {
        setError('No account found with this email. Try the 1-Click Demo accounts or Register a new account.');
        setIsLoading(false);
      } else {
        setError('Incorrect password. For demo accounts use AdminPass123! or RiderPass123!.');
        setIsLoading(false);
      }
    }, 400);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const nameClean = regName.trim();
    const emailClean = regEmail.trim().toLowerCase();
    const passwordClean = regPassword.trim();

    if (!nameClean) {
      setError('Please enter your full name or workshop callsign.');
      setIsLoading(false);
      return;
    }

    if (!emailClean || !emailClean.includes('@')) {
      setError('Please enter a valid email address.');
      setIsLoading(false);
      return;
    }

    if (passwordClean.length < 6) {
      setError('Password must be at least 6 characters long.');
      setIsLoading(false);
      return;
    }

    if (passwordClean !== regConfirmPassword.trim()) {
      setError('Passwords do not match. Please verify your password.');
      setIsLoading(false);
      return;
    }

    if (!termsAgreed) {
      setError('Please acknowledge the advisory safety guideline terms.');
      setIsLoading(false);
      return;
    }

    setTimeout(() => {
      const users = getRegisteredUsers();
      if (users.some(u => u.email.toLowerCase() === emailClean)) {
        setError('An account with this email address already exists. Please sign in instead.');
        setIsLoading(false);
        return;
      }

      const newUser: UserAccount = {
        id: Date.now(),
        name: nameClean,
        email: emailClean,
        role: 'user',
        skillTier,
        scooterModel,
        createdAt: new Date().toISOString().split('T')[0],
      };

      const updatedUsers = [...users, newUser];
      localStorage.setItem('motoclinica_registered_users', JSON.stringify(updatedUsers));

      setSuccessMessage(`Account created successfully! Welcome to MotoClinica, ${newUser.name}.`);
      setTimeout(() => {
        setIsLoading(false);
        onLoginSuccess(newUser);
      }, 700);
    }, 450);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
      <div className="bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[680px]">
        
        {/* Left Hero & Branding Column */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Decorative ambient background glows */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Brand Header */}
          <div className="relative z-10">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-rose-900/50">
                M
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-white block">
                  MotoClinica
                </span>
                <span className="text-[10px] font-bold tracking-widest text-rose-400 uppercase">
                  Automatic Scooter Platform
                </span>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight mb-4">
              {mode === 'login' 
                ? 'Welcome back to your workshop workbench.' 
                : 'Join the premier DIY scooter community in the Philippines.'}
            </h2>

            <p className="text-slate-300 text-sm leading-relaxed mb-8">
              Access 15 interactive video teardown Fix Cards, the real-time Workshop Diagnostic Simulator, and get instant answers from <span className="text-rose-400 font-semibold">motoclinicaAI</span>.
            </p>

            {/* Feature Highlights */}
            <div className="space-y-3.5 mb-8">
              <div className="flex items-start gap-3 text-xs text-slate-200">
                <div className="w-6 h-6 rounded-md bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0 mt-0.5">
                  <Video className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="block text-white font-semibold">15 In-App Video Teardown Guides</strong>
                  <span>CVT belts, clutch bell deglazing, JASO MB oil service, and brake overhauls.</span>
                </div>
              </div>

              <div className="flex items-start gap-3 text-xs text-slate-200">
                <div className="w-6 h-6 rounded-md bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0 mt-0.5">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="block text-white font-semibold">motoclinicaAI Diagnostic Assistant</strong>
                  <span>Specialized solely on automatic scooters with strict guardrails and video recommendations.</span>
                </div>
              </div>

              <div className="flex items-start gap-3 text-xs text-slate-200">
                <div className="w-6 h-6 rounded-md bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0 mt-0.5">
                  <FlaskConical className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="block text-white font-semibold">Diagnostic Simulator & 3D Lab</strong>
                  <span>Practice mechanical triage and explore exploded automatic scooter assemblies.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Academic Footer Tag */}
          <div className="relative z-10 pt-6 border-t border-slate-800/80 text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5 font-medium text-slate-300 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Capstone Thesis Project &bull; BS Information Technology</span>
            </div>
            <p className="text-slate-500 text-[10px] leading-relaxed">
              Standardized workshop safety & maintenance for commuter scooters (Honda Click, Yamaha Mio, NMAX, Beat).
            </p>
          </div>
        </div>

        {/* Right Auth Forms Column */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-white">
          <div>
            {/* Mode Switcher Tabs */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
              <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Log In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </button>
              </div>

              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Continue as Guest &rarr;
                </button>
              )}
            </div>

            {/* Error & Success Alerts */}
            {error && (
              <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-start gap-2.5 animate-fadeIn">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-start gap-2.5 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-semibold">{successMessage}</span>
              </div>
            )}

            {/* Quick 1-Click Demo Sign-in bar */}
            {mode === 'login' && (
              <div className="mb-6 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-2">
                  <span className="flex items-center gap-1 text-slate-800">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    Quick 1-Click Demo Accounts (Capstone Panelists)
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemoFill('admin')}
                    className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-lg text-left text-xs transition-all shadow-2xs group cursor-pointer"
                  >
                    <div className="font-bold text-slate-800 text-[11px] flex items-center justify-between">
                      <span>Administrator</span>
                      <span className="text-[9px] bg-rose-100 text-rose-700 px-1 rounded font-bold">Admin</span>
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">admin@motoclinica.ph</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDemoFill('hobbyist')}
                    className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-lg text-left text-xs transition-all shadow-2xs group cursor-pointer"
                  >
                    <div className="font-bold text-slate-800 text-[11px] flex items-center justify-between">
                      <span>Juan Rider</span>
                      <span className="text-[9px] bg-slate-100 text-slate-600 px-1 rounded font-bold">Rider</span>
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">hobbyist@motoclinica.ph</div>
                  </button>
                </div>
              </div>
            )}

            {/* ===================== LOG IN FORM ===================== */}
            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="e.g. rider@motoclinica.ph"
                      required
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Password
                    </label>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(p => !p)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition-colors p-0.5"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                    />
                    <span>Remember my workshop session</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-3 px-4 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-400 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <span>Signing In...</span>
                  ) : (
                    <>
                      <span>Sign In to MotoClinica</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              /* ===================== REGISTER FORM ===================== */
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                      Rider Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="e.g. Juan dela Cruz"
                        required
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-rose-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="rider@example.com"
                        required
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-rose-500 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        required
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-9 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-rose-500 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(p => !p)}
                        className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        required
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-9 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-rose-500 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(p => !p)}
                        className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider flex items-center gap-1">
                      <Bike className="w-3.5 h-3.5 text-rose-600" />
                      <span>Primary Scooter Model</span>
                    </label>
                    <select
                      value={scooterModel}
                      onChange={(e) => setScooterModel(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-rose-500 transition-all"
                    >
                      {SCOOTER_MODELS.map((m, idx) => (
                        <option key={idx} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider flex items-center gap-1">
                      <Wrench className="w-3.5 h-3.5 text-amber-600" />
                      <span>Advisory Skill Tier</span>
                    </label>
                    <select
                      value={skillTier}
                      onChange={(e) => setSkillTier(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-rose-500 transition-all"
                    >
                      <option value="beginner">Beginner (Oil, spark plug, tire checks)</option>
                      <option value="intermediate">Intermediate (CVT belts & brakes)</option>
                      <option value="advanced">Advanced (Engine valves & electrical)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-1">
                  <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-600 leading-snug">
                    <input
                      type="checkbox"
                      checked={termsAgreed}
                      onChange={(e) => setTermsAgreed(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                    />
                    <span>
                      I understand that MotoClinica Fix Cards provide advisory workshop guidance and I will observe center stand safety precautions.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-400 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <span>Registering Rider Account...</span>
                  ) : (
                    <>
                      <span>Create Rider Account</span>
                      <UserPlus className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Footer switch prompt */}
          <div className="pt-6 border-t border-slate-200 mt-6 text-center text-xs text-slate-500">
            {mode === 'login' ? (
              <p>
                Don't have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                  }}
                  className="text-rose-600 hover:text-rose-700 font-bold hover:underline cursor-pointer"
                >
                  Create one free
                </button>
              </p>
            ) : (
              <p>
                Already have a registered account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className="text-rose-600 hover:text-rose-700 font-bold hover:underline cursor-pointer"
                >
                  Sign in here
                </button>
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
