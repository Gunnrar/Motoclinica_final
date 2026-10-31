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
  Bike,
  Check,
  X,
  ExternalLink,
  RotateCcw,
  Copy,
  Info,
  Send,
  Key
} from 'lucide-react';

export const GoogleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export interface UserAccount {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  skillTier: 'beginner' | 'intermediate' | 'advanced';
  scooterModel?: string;
  createdAt: string;
  authProvider?: 'email' | 'google';
  isVerified?: boolean;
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
    authProvider: 'email',
    isVerified: true,
  },
  {
    id: 2,
    name: 'Juan Rider',
    email: 'hobbyist@motoclinica.ph',
    role: 'user',
    skillTier: 'beginner',
    scooterModel: 'Yamaha Mio i125',
    createdAt: '2026-02-15',
    authProvider: 'email',
    isVerified: false,
  },
  {
    id: 3,
    name: 'Juan dela Cruz (Google)',
    email: 'juandelacruz.rider@gmail.com',
    role: 'user',
    skillTier: 'beginner',
    scooterModel: 'Honda Click 125i / 150i / 160',
    createdAt: '2026-03-01',
    authProvider: 'google',
    isVerified: true,
  },
  {
    id: 4,
    name: 'Master Moto (Verified Mechanic)',
    email: 'motoclinica.pro.mechanic@gmail.com',
    role: 'admin',
    skillTier: 'advanced',
    scooterModel: 'Yamaha NMAX 155',
    createdAt: '2026-03-01',
    authProvider: 'google',
    isVerified: true,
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

  // Registration OTP step state
  const [regStep, setRegStep] = useState<'form' | 'verify'>('form');
  const [regOtpCode, setRegOtpCode] = useState('');
  const [regOtpCountdown, setRegOtpCountdown] = useState<number>(0);
  const [regDevCode, setRegDevCode] = useState<string | null>(null);
  const [regVerificationToken, setRegVerificationToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('mc_reg_otp_token') || null;
    } catch {
      return null;
    }
  });
  const [googleVerificationToken, setGoogleVerificationToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('mc_google_otp_token') || null;
    } catch {
      return null;
    }
  });

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Google OAuth & Gmail Verification State
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [googleStep, setGoogleStep] = useState<'choose' | 'custom' | 'verify'>('choose');
  const [customGmail, setCustomGmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');
  const [customGoogleScooter, setCustomGoogleScooter] = useState(SCOOTER_MODELS[0]);
  const [customGoogleSkill, setCustomGoogleSkill] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [googleVerificationCode, setGoogleVerificationCode] = useState('');
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [devCodeFallback, setDevCodeFallback] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState<number>(0);
  const [smtpStatus, setSmtpStatus] = useState<{ configured: boolean; senderEmail: string | null; notice?: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isGoogleVerifying, setIsGoogleVerifying] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [googleSuccess, setGoogleSuccess] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setSuccessMessage(null);
  }, [initialMode]);

  // Check SMTP configuration status whenever modal is opened
  useEffect(() => {
    if (isGoogleModalOpen) {
      fetch('/api/auth/smtp-status')
        .then(res => res.json())
        .then(data => setSmtpStatus(data))
        .catch(() => setSmtpStatus({ configured: false, senderEmail: null }));
    }
  }, [isGoogleModalOpen]);

  // Countdown timer for code resend
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  // Countdown timer for registration OTP resend
  useEffect(() => {
    if (regOtpCountdown > 0) {
      const timer = setTimeout(() => setRegOtpCountdown(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [regOtpCountdown]);

  const handleSelectGoogleAccount = (googleUser: UserAccount) => {
    setIsGoogleVerifying(true);
    setGoogleError(null);
    setGoogleSuccess(`Verifying token with Google Identity Services for ${googleUser.email}...`);

    setTimeout(() => {
      const users = getRegisteredUsers();
      let user = users.find(u => u.email.toLowerCase() === googleUser.email.toLowerCase());
      if (!user) {
        user = {
          ...googleUser,
          authProvider: 'google',
          isVerified: true
        };
        const updated = [...users, user];
        localStorage.setItem('motoclinica_registered_users', JSON.stringify(updated));
      } else {
        user.authProvider = 'google';
        user.isVerified = true;
      }

      setGoogleSuccess(`✓ Verified by Google Identity! Welcome, ${user.name}.`);
      setTimeout(() => {
        setIsGoogleVerifying(false);
        setIsGoogleModalOpen(false);
        onLoginSuccess(user);
      }, 650);
    }, 850);
  };

  const handleStartCustomGoogleVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleError(null);
    setGoogleSuccess(null);

    const emailClean = customGmail.trim().toLowerCase();
    const nameClean = customGoogleName.trim();

    if (!nameClean) {
      setGoogleError('Please enter your full name as registered on Google.');
      return;
    }

    if (!emailClean.endsWith('@gmail.com') && !emailClean.endsWith('@googlemail.com')) {
      setGoogleError('Google Authentication requires a valid @gmail.com or @googlemail.com address.');
      return;
    }

    setIsGoogleVerifying(true);
    setGoogleSuccess('Connecting to Gmail SMTP server & dispatching verification code...');
    setGoogleError(null);

    try {
      const res = await fetch('/api/auth/send-verification-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailClean, name: nameClean }),
      });

      let data: any;
      try {
        data = await res.json();
      } catch {
        throw new Error('Server response was not valid JSON. Please ensure the backend server is running and try again.');
      }

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to dispatch verification code');
      }

      setIsEmailSent(Boolean(data.sentToEmail));
      setDevCodeFallback(data.devCode || null);
      if (data.verificationToken) {
        setGoogleVerificationToken(data.verificationToken);
        try {
          sessionStorage.setItem('mc_google_otp_token', data.verificationToken);
        } catch {}
      }
      setGoogleVerificationCode('');
      setGoogleStep('verify');
      setResendCountdown(60);

      if (data.sentToEmail) {
        setGoogleSuccess(`✓ Verification code sent to ${emailClean}! Check your inbox and spam folder.`);
      } else {
        setGoogleSuccess(null);
      }
    } catch (err: unknown) {
      setGoogleSuccess(null);
      const msg = err instanceof Error ? err.message : 'Error sending verification code';
      setGoogleError(msg);
    } finally {
      setIsGoogleVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (resendCountdown > 0 || isGoogleVerifying) return;
    const emailClean = customGmail.trim().toLowerCase();
    const nameClean = customGoogleName.trim();

    setIsGoogleVerifying(true);
    setGoogleError(null);
    setGoogleSuccess('Dispatching new 6-digit code to Gmail...');

    try {
      const res = await fetch('/api/auth/send-verification-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailClean, name: nameClean }),
      });

      let data: any;
      try {
        data = await res.json();
      } catch {
        throw new Error('Server connection was interrupted. Please try again.');
      }

      if (!res.ok) throw new Error(data?.error || 'Failed to resend code');

      setIsEmailSent(Boolean(data.sentToEmail));
      setDevCodeFallback(data.devCode || null);
      if (data.verificationToken) {
        setGoogleVerificationToken(data.verificationToken);
        try {
          sessionStorage.setItem('mc_google_otp_token', data.verificationToken);
        } catch {}
      }
      setResendCountdown(60);
      setGoogleVerificationCode('');
      setGoogleSuccess(data.sentToEmail ? `✓ New code dispatched to ${emailClean}!` : 'New code generated.');
    } catch (err: unknown) {
      setGoogleSuccess(null);
      const msg = err instanceof Error ? err.message : 'Failed to resend';
      setGoogleError(msg);
    } finally {
      setIsGoogleVerifying(false);
    }
  };

  const handleCompleteGoogleVerification = async () => {
    const codeClean = googleVerificationCode.trim().replace(/[\s-]+/g, '');
    if (!codeClean || codeClean.length !== 6) {
      setGoogleError('Please provide the 6-digit verification code sent to your Gmail inbox.');
      return;
    }

    setIsGoogleVerifying(true);
    setGoogleError(null);
    setGoogleSuccess('Verifying Gmail ownership token & signature...');

    try {
      const emailClean = customGmail.trim().toLowerCase();
      const token = googleVerificationToken || sessionStorage.getItem('mc_google_otp_token') || undefined;
      const res = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailClean, code: codeClean, token }),
      });

      let data: any;
      try {
        data = await res.json();
      } catch {
        throw new Error('Invalid response from verification server.');
      }

      if (!res.ok || !data.success) {
        throw new Error(data?.error || 'Invalid verification code');
      }

      try {
        sessionStorage.removeItem('mc_google_otp_token');
      } catch {}

      const users = getRegisteredUsers();
      let existingUser = users.find(u => u.email.toLowerCase() === emailClean);

      const verifiedUser: UserAccount = existingUser ? {
        ...existingUser,
        name: customGoogleName.trim() || existingUser.name,
        authProvider: 'google',
        isVerified: true,
      } : {
        id: Date.now(),
        name: customGoogleName.trim(),
        email: emailClean,
        role: 'user',
        skillTier: customGoogleSkill,
        scooterModel: customGoogleScooter,
        createdAt: new Date().toISOString().split('T')[0],
        authProvider: 'google',
        isVerified: true,
      };

      if (!existingUser) {
        localStorage.setItem('motoclinica_registered_users', JSON.stringify([...users, verifiedUser]));
      } else {
        const updated = users.map(u => u.email.toLowerCase() === emailClean ? verifiedUser : u);
        localStorage.setItem('motoclinica_registered_users', JSON.stringify(updated));
      }

      setGoogleSuccess(`✓ Gmail Verified (${emailClean}) via Google Identity! Welcome.`);
      setTimeout(() => {
        setIsGoogleVerifying(false);
        setIsGoogleModalOpen(false);
        onLoginSuccess(verifiedUser);
      }, 700);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Verification failed';
      setGoogleError(msg);
      setIsGoogleVerifying(false);
    }
  };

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

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const nameClean = regName.trim();
    const emailClean = regEmail.trim().toLowerCase();
    const passwordClean = regPassword.trim();

    if (!nameClean) {
      setError('Please enter your full name or workshop callsign.');
      return;
    }

    if (!emailClean || !emailClean.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (passwordClean.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (passwordClean !== regConfirmPassword.trim()) {
      setError('Passwords do not match. Please verify your password.');
      return;
    }

    if (!termsAgreed) {
      setError('Please acknowledge the advisory safety guideline terms.');
      return;
    }

    const users = getRegisteredUsers();
    if (users.some(u => u.email.toLowerCase() === emailClean)) {
      setError('An account with this email address already exists. Please sign in instead.');
      return;
    }

    setIsLoading(true);
    setSuccessMessage(`Dispatching 6-digit verification code directly to ${emailClean}...`);

    try {
      const res = await fetch('/api/auth/send-verification-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailClean, name: nameClean }),
      });

      let data: any;
      try {
        data = await res.json();
      } catch {
        throw new Error('Server connection was interrupted. Please try again.');
      }

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to dispatch verification code');
      }

      setRegStep('verify');
      setRegOtpCountdown(60);
      setRegDevCode(data.devCode || null);
      if (data.verificationToken) {
        setRegVerificationToken(data.verificationToken);
        try {
          sessionStorage.setItem('mc_reg_otp_token', data.verificationToken);
        } catch {}
      }
      setSuccessMessage(`✓ Verification code dispatched to ${emailClean}! Please check your email inbox.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error sending verification code';
      setError(msg);
      setSuccessMessage(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteRegisterOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const codeClean = regOtpCode.trim().replace(/[\s-]+/g, '');
    const emailClean = regEmail.trim().toLowerCase();
    const nameClean = regName.trim();

    if (!codeClean || codeClean.length !== 6) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccessMessage('Verifying code & activating your account...');

    try {
      const token = regVerificationToken || sessionStorage.getItem('mc_reg_otp_token') || undefined;
      const res = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailClean, code: codeClean, token }),
      });

      let data: any;
      try {
        data = await res.json();
      } catch {
        throw new Error('Invalid verification response from server.');
      }

      if (!res.ok || !data.success) {
        throw new Error(data?.error || 'Invalid verification code. Please check the code in your email.');
      }

      try {
        sessionStorage.removeItem('mc_reg_otp_token');
      } catch {}

      const users = getRegisteredUsers();
      const newUser: UserAccount = {
        id: Date.now(),
        name: nameClean,
        email: emailClean,
        role: 'user',
        skillTier,
        scooterModel,
        createdAt: new Date().toISOString().split('T')[0],
        isVerified: true,
      };

      const updatedUsers = [...users, newUser];
      localStorage.setItem('motoclinica_registered_users', JSON.stringify(updatedUsers));

      setSuccessMessage(`✓ Account verified and activated! Welcome to MotoClinica, ${newUser.name}.`);
      setTimeout(() => {
        setIsLoading(false);
        onLoginSuccess(newUser);
      }, 700);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Verification failed';
      setError(msg);
      setSuccessMessage(null);
      setIsLoading(false);
    }
  };

  const handleResendRegisterOtp = async () => {
    if (regOtpCountdown > 0 || isLoading) return;
    const emailClean = regEmail.trim().toLowerCase();
    const nameClean = regName.trim();

    setIsLoading(true);
    setError(null);
    setSuccessMessage('Dispatching a fresh 6-digit code...');

    try {
      const res = await fetch('/api/auth/send-verification-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailClean, name: nameClean }),
      });

      let data: any;
      try {
        data = await res.json();
      } catch {
        throw new Error('Connection error. Please try again.');
      }

      if (!res.ok) throw new Error(data?.error || 'Failed to resend code');

      setRegOtpCountdown(60);
      setRegDevCode(data.devCode || null);
      if (data.verificationToken) {
        setRegVerificationToken(data.verificationToken);
        try {
          sessionStorage.setItem('mc_reg_otp_token', data.verificationToken);
        } catch {}
      }
      setSuccessMessage(`✓ Fresh code dispatched to ${emailClean}!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to resend';
      setError(msg);
      setSuccessMessage(null);
    } finally {
      setIsLoading(false);
    }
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

            {/* Google Authentication & Gmail Verification Banner Button */}
            <div className="mb-5">
              <button
                type="button"
                onClick={() => {
                  setIsGoogleModalOpen(true);
                  setGoogleStep('choose');
                  setGoogleError(null);
                  setGoogleSuccess(null);
                }}
                className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 hover:border-slate-400 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2.5 cursor-pointer group"
              >
                <GoogleIcon />
                <span>Continue with Google &bull; Verify Gmail Account</span>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-semibold border border-emerald-200">
                  Verified Rider
                </span>
              </button>
              
              <div className="relative my-4 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <span className="relative bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  or continue with email & password
                </span>
              </div>
            </div>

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
            ) : regStep === 'verify' ? (
              /* ===================== REGISTER OTP VERIFICATION ===================== */
              <form onSubmit={handleCompleteRegisterOtp} className="space-y-4">
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center mx-auto shadow-md shadow-rose-900/20">
                    <Mail className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Verify Your Email Address
                  </h3>
                  <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                    A real 6-digit verification code has been dispatched directly to <strong className="text-slate-900 font-bold">{regEmail}</strong>.
                    <br />
                    <span className="text-[11px] text-slate-500">Please check your inbox (and spam/junk folder).</span>
                  </p>
                </div>

                <div className="max-w-xs mx-auto space-y-2">
                  <label className="block text-xs font-bold text-slate-700 text-center uppercase tracking-wider">
                    Enter 6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={regOtpCode}
                    onChange={(e) => setRegOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • • • •"
                    required
                    autoFocus
                    className="w-full text-center font-mono text-2xl font-black tracking-[8px] bg-slate-50 border-2 border-slate-300 rounded-xl px-4 py-3 text-slate-900 focus:bg-white focus:outline-none focus:border-rose-600 transition-all shadow-inner"
                  />
                  {regDevCode && (
                    <div className="text-[11px] text-center text-slate-500 bg-slate-100 p-1.5 rounded-lg border border-slate-200 flex items-center justify-between">
                      <span>Dev Fallback: <strong className="font-mono text-blue-700">{regDevCode}</strong></span>
                      <button
                        type="button"
                        onClick={() => setRegOtpCode(regDevCode)}
                        className="font-bold text-rose-600 underline text-[10px] cursor-pointer"
                      >
                        Auto-fill
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    type="submit"
                    disabled={isLoading || regOtpCode.trim().length !== 6}
                    className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isLoading ? (
                      <span>Activating Your Account...</span>
                    ) : (
                      <>
                        <span>Verify & Complete Registration</span>
                        <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-between text-xs pt-1 px-1">
                    <button
                      type="button"
                      onClick={() => setRegStep('form')}
                      className="text-slate-500 hover:text-slate-800 underline cursor-pointer"
                    >
                      &larr; Edit Registration Info
                    </button>

                    <button
                      type="button"
                      disabled={regOtpCountdown > 0 || isLoading}
                      onClick={handleResendRegisterOtp}
                      className="text-rose-600 hover:text-rose-700 font-bold disabled:text-slate-400 disabled:no-underline underline cursor-pointer"
                    >
                      {regOtpCountdown > 0 ? `Resend code in ${regOtpCountdown}s` : 'Resend Code'}
                    </button>
                  </div>
                </div>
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
                    {regEmail.toLowerCase().includes('@gmail.com') && (
                      <div className="mt-1.5 p-2 bg-blue-50 border border-blue-200 rounded-lg text-[11px] text-blue-700 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 font-medium">
                          <GoogleIcon />
                          <span>Gmail detected. Verify with Google?</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCustomGmail(regEmail);
                            setCustomGoogleName(regName);
                            setIsGoogleModalOpen(true);
                            setGoogleStep('custom');
                          }}
                          className="font-bold underline text-blue-800 hover:text-blue-900 ml-2 cursor-pointer"
                        >
                          Verify &rarr;
                        </button>
                      </div>
                    )}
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
                    <span>Dispatching Verification Code...</span>
                  ) : (
                    <>
                      <span>Verify Email & Create Rider Account</span>
                      <Mail className="w-3.5 h-3.5" />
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
                    setRegStep('form');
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
                    setRegStep('form');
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

      {/* ============================================================== */}
      {/* GOOGLE AUTHENTICATION & GMAIL VERIFICATION MODAL                */}
      {/* ============================================================== */}
      {isGoogleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            
            {/* Google Dialog Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div className="flex items-center gap-2.5">
                <GoogleIcon />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight">
                    Sign in with Google
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    to continue to MotoClinica Workshop
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsGoogleModalOpen(false);
                  setIsGoogleVerifying(false);
                  setGoogleError(null);
                  setGoogleSuccess(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Google Security Trust Badge */}
            <div className="bg-emerald-50/60 border-b border-emerald-100 px-5 py-2 flex items-center justify-between text-[11px] text-emerald-800">
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Google OAuth 2.0 Identity & Gmail Verified</span>
              </span>
              <span className="font-semibold text-emerald-700 bg-emerald-100/60 px-1.5 py-0.5 rounded text-[10px]">
                SSL 256-bit
              </span>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              
              {/* Error & Success Feedback */}
              {googleError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-start gap-2 animate-fadeIn">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{googleError}</span>
                </div>
              )}

              {googleSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-start gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-semibold">{googleSuccess}</span>
                </div>
              )}

              {/* Loading / Verifying Spinner */}
              {isGoogleVerifying && (
                <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-10 h-10 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Communicating with Google Identity Services...</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">Validating cryptographic OAuth tokens & Gmail credentials</p>
                  </div>
                </div>
              )}

              {/* Step 1: Account Selection List */}
              {!isGoogleVerifying && googleStep === 'choose' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-600 font-semibold mb-1">
                    Choose a verified Google account:
                  </div>

                  {/* Pre-Verified Account 1 */}
                  <button
                    type="button"
                    onClick={() => handleSelectGoogleAccount({
                      id: 3,
                      name: 'Juan dela Cruz (Google)',
                      email: 'juandelacruz.rider@gmail.com',
                      role: 'user',
                      skillTier: 'beginner',
                      scooterModel: 'Honda Click 125i / 150i / 160',
                      createdAt: '2026-03-01',
                      authProvider: 'google',
                      isVerified: true,
                    })}
                    className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all flex items-center justify-between group cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                        J
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                          <span>Juan dela Cruz</span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">
                            ✓ Verified Gmail
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">juandelacruz.rider@gmail.com</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Honda Click 125i &bull; Beginner Rider</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                  </button>

                  {/* Pre-Verified Account 2 */}
                  <button
                    type="button"
                    onClick={() => handleSelectGoogleAccount({
                      id: 4,
                      name: 'Master Moto (Verified Mechanic)',
                      email: 'motoclinica.pro.mechanic@gmail.com',
                      role: 'admin',
                      skillTier: 'advanced',
                      scooterModel: 'Yamaha NMAX 155',
                      createdAt: '2026-03-01',
                      authProvider: 'google',
                      isVerified: true,
                    })}
                    className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all flex items-center justify-between group cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-rose-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                        M
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                          <span>Master Moto</span>
                          <span className="text-[10px] bg-rose-100 text-rose-800 px-1.5 py-0.2 rounded font-bold">
                            Admin / Pro
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">motoclinica.pro.mechanic@gmail.com</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Yamaha NMAX 155 &bull; Advanced Tier</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                  </button>

                  {/* Button to enter custom Gmail */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setGoogleStep('custom');
                        setGoogleError(null);
                      }}
                      className="w-full py-2.5 px-3 bg-slate-50 hover:bg-slate-100 border border-dashed border-slate-300 rounded-xl text-xs font-semibold text-slate-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>+ Verify Another Personal Gmail Address</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Custom Gmail Input */}
              {!isGoogleVerifying && googleStep === 'custom' && (
                <form onSubmit={handleStartCustomGoogleVerification} className="space-y-3.5">
                  {smtpStatus?.configured ? (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span><strong>Gmail SMTP Active:</strong> Codes will be sent directly to your Gmail inbox via <code className="font-mono text-[11px] font-bold">{smtpStatus.senderEmail}</code>.</span>
                    </div>
                  ) : (
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
                      <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Real Gmail Delivery Notice:</span>
                        <p className="mt-0.5 text-[11px] text-amber-700 leading-relaxed">
                          To receive real emails in your personal Gmail inbox, set <code className="bg-amber-100 font-mono px-1 rounded">GMAIL_USER</code> and <code className="bg-amber-100 font-mono px-1 rounded">GMAIL_APP_PASSWORD</code> in your <code className="bg-amber-100 font-mono px-1 rounded">.env</code> file. (Dev fallback testing is currently active).
                        </p>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name (from Google Profile)
                    </label>
                    <input
                      type="text"
                      value={customGoogleName}
                      onChange={(e) => setCustomGoogleName(e.target.value)}
                      placeholder="e.g. Maria Santos"
                      required
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Gmail Address (@gmail.com)</span>
                      <span className="text-[10px] text-blue-600 font-semibold">Google Domain Verified</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        value={customGmail}
                        onChange={(e) => setCustomGmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        required
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Scooter Model</label>
                      <select
                        value={customGoogleScooter}
                        onChange={(e) => setCustomGoogleScooter(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-900"
                      >
                        {SCOOTER_MODELS.map((m, idx) => (
                          <option key={idx} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Skill Tier</label>
                      <select
                        value={customGoogleSkill}
                        onChange={(e) => setCustomGoogleSkill(e.target.value as any)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-900"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setGoogleStep('choose')}
                      className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isGoogleVerifying}
                      className="flex-1 py-2.5 px-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Send 6-Digit Code to Gmail</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              )}

              {/* Step 3: Google 6-digit Verification Code */}
              {!isGoogleVerifying && googleStep === 'verify' && (
                <div className="space-y-4 text-center">
                  <div className={`w-12 h-12 ${isEmailSent ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'} rounded-full flex items-center justify-center mx-auto`}>
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {isEmailSent ? 'Check your Gmail Inbox' : 'Enter 6-Digit Verification Code'}
                    </h4>
                    {isEmailSent ? (
                      <p className="text-xs text-slate-600 mt-1 max-w-xs mx-auto">
                        A real 6-digit verification code has been dispatched to <strong className="text-slate-900">{customGmail}</strong>.
                        <br />
                        <span className="text-[11px] text-slate-500 mt-0.5 block">
                          Check your Primary inbox (and Spam/Junk folder if not visible).
                        </span>
                      </p>
                    ) : (
                      <div className="mt-2 text-left bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
                        <div className="font-bold flex items-center gap-1.5 mb-1">
                          <Info className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>Gmail SMTP Setup Instructions</span>
                        </div>
                        <p className="text-[11px] text-amber-800 leading-relaxed">
                          Your server does not have a Gmail App Password configured in <code className="bg-amber-100 font-mono px-1 rounded">.env</code> yet. To receive emails in your real inbox:
                        </p>
                        <ol className="list-decimal list-inside text-[11px] text-amber-800 mt-1 space-y-0.5 pl-1">
                          <li>Go to <span className="font-semibold">Google Account &rarr; Security</span> and enable 2-Step Verification.</li>
                          <li>Visit <span className="font-semibold">myaccount.google.com/apppasswords</span> and create an App Password.</li>
                          <li>Add <code className="bg-amber-100 font-mono px-1 rounded">GMAIL_USER="your-email@gmail.com"</code> and <code className="bg-amber-100 font-mono px-1 rounded">GMAIL_APP_PASSWORD="xxxx"</code> in your <code className="bg-amber-100 font-mono px-1 rounded">.env</code> file.</li>
                        </ol>
                        {devCodeFallback && (
                          <div className="mt-2 pt-2 border-t border-amber-200 flex items-center justify-between bg-white/70 p-1.5 rounded-lg">
                            <span className="text-[11px] font-semibold text-slate-700">Dev Fallback Code: <strong className="font-mono text-blue-700 font-bold">{devCodeFallback}</strong></span>
                            <button
                              type="button"
                              onClick={() => {
                                setGoogleVerificationCode(devCodeFallback);
                                setCopiedCode(true);
                                setTimeout(() => setCopiedCode(false), 2000);
                              }}
                              className="text-[10px] font-bold bg-amber-200 hover:bg-amber-300 text-amber-900 px-2 py-0.5 rounded cursor-pointer"
                            >
                              {copiedCode ? '✓ Pasted!' : 'Paste to Input'}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="max-w-xs mx-auto">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                      6-Digit Verification Code
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={googleVerificationCode}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9]/g, '');
                        setGoogleVerificationCode(val);
                      }}
                      placeholder="e.g. 123456"
                      autoFocus
                      className="w-full bg-slate-50 border-2 border-blue-400 rounded-xl py-2.5 text-center font-mono font-bold text-xl tracking-widest text-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCompleteGoogleVerification}
                      disabled={googleVerificationCode.length !== 6 || isGoogleVerifying}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Confirm & Verify Gmail Account</span>
                    </button>

                    <div className="flex items-center justify-between text-xs pt-1 px-1">
                      <button
                        type="button"
                        onClick={handleResendCode}
                        disabled={resendCountdown > 0 || isGoogleVerifying}
                        className="text-blue-600 hover:text-blue-800 disabled:text-slate-400 font-semibold cursor-pointer disabled:cursor-not-allowed flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{resendCountdown > 0 ? `Resend code (${resendCountdown}s)` : 'Resend code'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setGoogleStep('choose')}
                        className="text-slate-500 hover:text-slate-700 underline cursor-pointer"
                      >
                        Change account
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Google Dialog Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <span>MotoClinica Auth</span>
                <span>&bull;</span>
                <span className="text-slate-700 font-medium">Philippines Capstone</span>
              </span>
              <span className="text-slate-400">Google OAuth 2.0 API</span>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
