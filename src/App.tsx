import React, { useState } from 'react';
import { 
  Wrench, 
  Search, 
  Bookmark, 
  SlidersHorizontal,
  ChevronRight,
  AlertTriangle,
  Play,
  Clock,
  Video,
  ExternalLink,
  ListOrdered,
  Box,
  ClipboardList,
  FlaskConical,
  LogIn,
  UserPlus,
  LogOut,
  User as UserIcon,
  Calculator
} from 'lucide-react';
import { LaboratorySimulation, LabBenchMode } from './components/laboratory/LaboratorySimulation';
import { AiChatbot } from './components/AiChatbot';
import { ServiceHistoryTracker } from './components/ServiceHistoryTracker';
import { AuthPage, UserAccount } from './components/auth/AuthPage';
import { FIX_CARDS_LIBRARY, FixCardData } from './data/fixCards';
import { EmergencyRoadsideModal } from './components/emergency/EmergencyRoadsideModal';
import { CostEstimator } from './components/tools/CostEstimator';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'home' | 'browse' | 'detail' | 'triage' | 'lab' | 'sim' | 'history' | 'estimator' | 'login' | 'register'>('sim');
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState<boolean>(false);
  const [simBench, setSimBench] = useState<LabBenchMode>('3d-moto');
  const [selectedCardId, setSelectedCardId] = useState<number>(1);
  const [mediaFormat, setMediaFormat] = useState<'photo' | 'video'>('photo');

  // User authentication state
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const stored = localStorage.getItem('motoclinica_current_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    localStorage.setItem('motoclinica_current_user', JSON.stringify(user));
    setCurrentTab('browse');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('motoclinica_current_user');
  };

  const handleNavigateToCard = (cardId: number, format: 'video' | 'photo' = 'video') => {
    setSelectedCardId(cardId);
    setMediaFormat(format);
    setCurrentTab('detail');
  };
  
  // Filters
  const [systemFilter, setSystemFilter] = useState<string>('all');
  const [skillFilter, setSkillFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Triage state
  const [triageStep, setTriageStep] = useState<number>(1);
  const [selectedSystem, setSelectedSystem] = useState<string>('CVT');
  const [selectedSymptom, setSelectedSymptom] = useState<string>('shudder');

  // User feedback simulation
  const [feedbackGiven, setFeedbackGiven] = useState<{ [id: number]: boolean }>({});
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>([1]);

  const activeCard = FIX_CARDS_LIBRARY.find(c => c.id === selectedCardId) || FIX_CARDS_LIBRARY[0];

  const filteredCards = FIX_CARDS_LIBRARY.filter(card => {
    const matchesSystem = systemFilter === 'all' || card.system_tag === systemFilter;
    const matchesSkill = skillFilter === 'all' || card.skill_level === skillFilter;
    const matchesSearch = searchQuery === '' || 
      card.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      card.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSystem && matchesSkill && matchesSearch;
  });

  const toggleBookmark = (id: number) => {
    setBookmarkedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Editorial Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setCurrentTab('home')}
              className="flex items-baseline gap-2 cursor-pointer focus:outline-none"
              id="header-brand-logo"
            >
              <span className="text-xl font-extrabold tracking-tight text-slate-900">MotoClinica</span>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                PH Capstone
              </span>
            </button>

            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => setCurrentTab('home')}
                className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                  currentTab === 'home' ? 'text-slate-900 bg-slate-100' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setCurrentTab('browse')}
                className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                  currentTab === 'browse' || currentTab === 'detail' ? 'text-slate-900 bg-slate-100' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Fix Card Library
              </button>
              <button
                onClick={() => setCurrentTab('triage')}
                className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                  currentTab === 'triage' ? 'text-slate-900 bg-slate-100' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Symptom Triage
              </button>
              <button
                onClick={() => setCurrentTab('estimator')}
                className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  currentTab === 'estimator' ? 'text-emerald-900 bg-emerald-100/80 border border-emerald-200' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Calculator className="w-3.5 h-3.5 text-emerald-600" />
                Fair-Price Guide
              </button>
              <button
                onClick={() => setCurrentTab('history')}
                className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  currentTab === 'history' ? 'text-amber-900 bg-amber-100/80 border border-amber-200' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5 text-amber-600" />
                Service Tracker
              </button>
              <button
                onClick={() => setCurrentTab('sim')}
                className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  currentTab === 'sim' || currentTab === 'lab' ? 'text-rose-900 bg-rose-100/70 border border-rose-200' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5 text-rose-600" />
                Workshop Simulator
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* 🚨 Emergency Roadside SOS Button */}
            <button 
              onClick={() => setIsEmergencyModalOpen(true)}
              className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs px-2.5 sm:px-3 py-2 rounded-md shadow-xs transition-colors cursor-pointer"
              title="Open 30-Second Roadside Breakdown Triage"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-white animate-pulse" />
              <span className="hidden sm:inline">🚨 Roadside SOS</span>
              <span className="sm:hidden">🚨 SOS</span>
            </button>

            <button 
              onClick={() => setCurrentTab('history')}
              className="hidden sm:flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold px-3 py-2 rounded-md transition-colors shadow-xs"
              title="Open Local Service History Tracker"
            >
              <ClipboardList className="w-3.5 h-3.5 text-amber-600" />
              <span>Service Tracker</span>
            </button>

            {/* Auth Actions in Header */}
            {currentUser ? (
              <div className="flex items-center gap-2 border-l border-slate-200 pl-2 sm:pl-3">
                <div 
                  className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-default"
                  title={`Logged in as ${currentUser.name} (${currentUser.role})`}
                >
                  <div className={`w-6 h-6 rounded-md ${currentUser.authProvider === 'google' ? 'bg-blue-600' : 'bg-rose-600'} text-white flex items-center justify-center font-bold text-[11px] shadow-2xs`}>
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden lg:block text-left">
                    <div className="font-bold text-slate-800 text-[11px] leading-tight truncate max-w-[120px] flex items-center gap-1">
                      <span>{currentUser.name}</span>
                      {currentUser.authProvider === 'google' && (
                        <span title="Google Verified Account" className="text-blue-600 font-extrabold text-[10px]">
                          ✓
                        </span>
                      )}
                    </div>
                    <div className="text-[9px] text-slate-500 flex items-center gap-1 font-semibold">
                      <span className={currentUser.role === 'admin' ? 'text-rose-600' : 'text-slate-600'}>
                        {currentUser.role.toUpperCase()}
                      </span>
                      <span>•</span>
                      {currentUser.authProvider === 'google' ? (
                        <span className="text-blue-600 font-bold">Google Verified</span>
                      ) : (
                        <span className="capitalize">{currentUser.skillTier}</span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 border-l border-slate-200 pl-2 sm:pl-3">
                <button
                  onClick={() => setCurrentTab('login')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors flex items-center gap-1.5 cursor-pointer ${
                    currentTab === 'login' 
                      ? 'bg-slate-900 text-white shadow-xs' 
                      : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                  title="Log In"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Log In</span>
                </button>
                <button
                  onClick={() => setCurrentTab('register')}
                  className={`hidden sm:flex px-3 py-1.5 text-xs font-bold rounded-md transition-colors items-center gap-1.5 cursor-pointer ${
                    currentTab === 'register' 
                      ? 'bg-rose-700 text-white shadow-xs' 
                      : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                  }`}
                  title="Register Account"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Sub-bar */}
        <div className="md:hidden flex items-center gap-1 overflow-x-auto px-4 py-2 bg-slate-50 border-t border-slate-100 text-xs font-semibold no-scrollbar">
          <button
            onClick={() => setIsEmergencyModalOpen(true)}
            className="px-2.5 py-1 rounded-md whitespace-nowrap flex items-center gap-1 bg-rose-600 text-white font-bold"
            title="Roadside Breakdown Quick Triage"
          >
            <AlertTriangle className="w-3 h-3 text-white" />
            <span>🚨 SOS</span>
          </button>
          <button
            onClick={() => setCurrentTab('home')}
            className={`px-2.5 py-1 rounded-md whitespace-nowrap ${currentTab === 'home' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
          >
            Overview
          </button>
          <button
            onClick={() => setCurrentTab('browse')}
            className={`px-2.5 py-1 rounded-md whitespace-nowrap ${currentTab === 'browse' || currentTab === 'detail' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
          >
            Fix Cards
          </button>
          <button
            onClick={() => setCurrentTab('estimator')}
            className={`px-2.5 py-1 rounded-md whitespace-nowrap flex items-center gap-1 ${currentTab === 'estimator' ? 'bg-emerald-600 text-white' : 'text-emerald-800 bg-emerald-50'}`}
          >
            <Calculator className="w-3 h-3" />
            Fair-Price
          </button>
          <button
            onClick={() => setCurrentTab('sim')}
            className={`px-2.5 py-1 rounded-md whitespace-nowrap flex items-center gap-1 ${currentTab === 'sim' || currentTab === 'lab' ? 'bg-rose-600 text-white' : 'text-rose-700 bg-rose-50'}`}
          >
            <FlaskConical className="w-3 h-3" />
            Simulator & Lab
          </button>
          <button
            onClick={() => setCurrentTab('triage')}
            className={`px-2.5 py-1 rounded-md whitespace-nowrap ${currentTab === 'triage' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
          >
            Triage
          </button>
          <button
            onClick={() => setCurrentTab('history')}
            className={`px-2.5 py-1 rounded-md whitespace-nowrap flex items-center gap-1 ${currentTab === 'history' ? 'bg-amber-600 text-white' : 'text-amber-800 bg-amber-50'}`}
          >
            <ClipboardList className="w-3 h-3" />
            Tracker
          </button>
          {currentUser ? (
            <button
              onClick={handleLogout}
              className="px-2.5 py-1 rounded-md whitespace-nowrap flex items-center gap-1 text-slate-600 hover:text-rose-600"
              title="Sign Out"
            >
              <LogOut className="w-3 h-3 text-rose-500" />
              <span>Sign Out ({currentUser.name.split(' ')[0]})</span>
            </button>
          ) : (
            <button
              onClick={() => setCurrentTab('login')}
              className={`px-2.5 py-1 rounded-md whitespace-nowrap flex items-center gap-1 ${currentTab === 'login' || currentTab === 'register' ? 'bg-slate-900 text-white' : 'text-slate-700 bg-slate-100'}`}
            >
              <LogIn className="w-3 h-3" />
              <span>Log In</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">

        {/* TAB: HOME / LANDING VIEW */}
        {currentTab === 'home' && (
          <div>
            {/* Hero */}
            <section className="pb-12 mb-12 border-b border-slate-200">
              <div className="max-w-3xl">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <span className="inline-block text-xs font-semibold uppercase tracking-wider text-slate-600 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                    Automatic Scooter Maintenance Platform
                  </span>
                  <button 
                    onClick={() => setIsEmergencyModalOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1 rounded-full border border-rose-200 transition-colors cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                    <span>🚨 Stuck on the road right now? 30-Sec Triage &rarr;</span>
                  </button>
                </div>

                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-4 leading-tight">
                  Precision Workshop Guides for Philippine Scooter Riders
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6">
                  MotoClinica provides verified, step-by-step DIY repair teardowns calibrated for the most popular Philippine commuter scooters (Honda Click 125/150, Beat, Yamaha Mio i125, NMAX, Aerox). Engineered with a clean editorial automotive manual approach.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setCurrentTab('browse')}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors shadow-xs"
                  >
                    Browse Fix Cards
                  </button>
                  <button
                    onClick={() => setCurrentTab('estimator')}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <Calculator className="w-4 h-4 text-emerald-200" />
                    Anti-Taga Fair-Price Guide
                  </button>
                  <button
                    onClick={() => setIsEmergencyModalOpen(true)}
                    className="bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold px-5 py-2.5 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <AlertTriangle className="w-4 h-4 text-white animate-pulse" />
                    🚨 Roadside SOS
                  </button>
                  <button
                    onClick={() => setCurrentTab('history')}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <ClipboardList className="w-4 h-4 text-amber-400" />
                    Service History Tracker
                  </button>
                  <button
                    onClick={() => { setSimBench('3d-moto'); setCurrentTab('sim'); }}
                    className="bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <FlaskConical className="w-4 h-4 text-rose-400" />
                    Workshop Simulator
                  </button>
                  <button
                    onClick={() => setCurrentTab('triage')}
                    className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-sm font-semibold px-5 py-2.5 rounded-md transition-colors shadow-xs"
                  >
                    Symptom Triage
                  </button>
                </div>
              </div>
            </section>

            {/* Beginner Rider Protection Suite */}
            <section className="mb-12">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-700">Beginner Rider Protection</span>
                  <h2 className="text-2xl font-bold text-slate-900 mt-1">Never Get Stranded. Never Get Overcharged.</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Card 1: Roadside Breakdown Triage */}
                <div 
                  onClick={() => setIsEmergencyModalOpen(true)}
                  className="bg-gradient-to-br from-rose-50 to-white border-2 border-rose-200 hover:border-rose-400 rounded-xl p-6 shadow-sm cursor-pointer transition-all hover:shadow-md group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold text-xl shadow-sm">
                      🚨
                    </div>
                    <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                      Emergency SOS
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-rose-700 transition-colors flex items-center gap-2">
                    "Stuck on the Road" Quick Triage
                    <ChevronRight className="w-4 h-4 text-rose-600 group-hover:translate-x-1 transition-transform" />
                  </h3>
                  <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                    Motorcycle died on the road or won't start in traffic? Rapid 30-second checklist covers kill switches, spark plug boots, vacuum locks, and starter relay issues before paying for towing.
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs font-semibold text-rose-800">
                    <span className="bg-white/80 px-2 py-1 rounded border border-rose-100">📞 MMDA 136 & 911 Hotlines</span>
                    <span className="bg-white/80 px-2 py-1 rounded border border-rose-100">🛑 When to STOP & Tow</span>
                    <span className="bg-white/80 px-2 py-1 rounded border border-rose-100">⚡ 30-Sec Fixes</span>
                  </div>
                </div>

                {/* Card 2: Anti-Taga Price Estimator */}
                <div 
                  onClick={() => setCurrentTab('estimator')}
                  className="bg-gradient-to-br from-emerald-50 to-white border-2 border-emerald-200 hover:border-emerald-400 rounded-xl p-6 shadow-sm cursor-pointer transition-all hover:shadow-md group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xl shadow-sm">
                      ₱
                    </div>
                    <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      Fair-Price Shield
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-emerald-700 transition-colors flex items-center gap-2">
                    "Anti-Taga" Labor & Parts Price Guide
                    <ChevronRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
                  </h3>
                  <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                    Calibrated Philippine market pricing for oils, CVT tuning, brake pads, and labor rates. Generate estimated totals before entering a motorcycle repair shop.
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs font-semibold text-emerald-800">
                    <span className="bg-white/80 px-2 py-1 rounded border border-emerald-100">💰 19 Service Items</span>
                    <span className="bg-white/80 px-2 py-1 rounded border border-emerald-100">⚠️ Overcharge Warnings</span>
                    <span className="bg-white/80 px-2 py-1 rounded border border-emerald-100">📋 Copy Quote for Mechanic</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Architecture Highlights */}
            <section className="mb-12">
              <div className="mb-6">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Standards & Methodology</span>
                <h2 className="text-2xl font-bold text-slate-900 mt-1">Structured Fix Card Anatomy</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
                  <div className="w-10 h-10 rounded-md bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-bold mb-4">
                    1
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">Tools & Consumables First</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Exact socket sizes (8mm, 10mm, 17mm, 19mm), clutch holder tools, torque specifications, and oil grades (JASO MB) are explicitly verified before starting disassembly.
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
                  <div className="w-10 h-10 rounded-md bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-bold mb-4">
                    2
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">Dual Format Workshop View</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Toggle instantly between a video demonstration and photo step-by-step procedures. Format choice is remembered locally for convenient garage greasy-hand reference.
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
                  <div className="w-10 h-10 rounded-md bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-bold mb-4">
                    3
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">Data-Driven Symptom Triage</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Diagnose common symptoms such as take-off shuddering (palyado) or cold-start hesitation through 2 quick questions backed by database mapping tables.
                  </p>
                </div>

                <div 
                  className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm cursor-pointer hover:border-amber-400 transition-colors" 
                  onClick={() => { setSimBench('3d-moto'); setCurrentTab('sim'); }}
                >
                  <div className="w-10 h-10 rounded-md bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-bold mb-4">
                    4
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center justify-between">
                    Workshop Simulator & 3D Lab
                    <Box className="w-4 h-4 text-amber-600" />
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Interactive 3D motorcycle chassis, CVT pulley assembly, 4-stroke combustion cycle with remote controls, and multimeter electrical tester.
                  </p>
                </div>
              </div>
            </section>

            {/* Non-Gating Skill Tiers Banner */}
            <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Platform Policy</span>
              <h2 className="text-2xl font-bold text-slate-900 mt-1 mb-3">Advisory Skill Tiers, Zero Gating</h2>
              <p className="text-slate-600 max-w-3xl leading-relaxed mb-6">
                Skill tier badges (<span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">Beginner</span>, <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">Intermediate</span>, <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">Advanced</span>) provide safety advice and workshop preparedness notices. They never restrict, lock, or paywall any rider from accessing full repair content.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="p-4 rounded-md border border-slate-200 bg-slate-50">
                  <strong className="block text-slate-900 font-bold mb-1">Beginner Tier</strong>
                  <span className="text-slate-600">Engine oil, gear oil changes, spark plug cleaning, battery terminal descaling.</span>
                </div>
                <div className="p-4 rounded-md border border-slate-200 bg-slate-50">
                  <strong className="block text-slate-900 font-bold mb-1">Intermediate Tier</strong>
                  <span className="text-slate-600">CVT pulley and roller cleaning, hydraulic disc brake pad replacement, slider clip swaps.</span>
                </div>
                <div className="p-4 rounded-md border border-slate-200 bg-slate-50">
                  <strong className="block text-slate-900 font-bold mb-1">Advanced Tier</strong>
                  <span className="text-slate-600">Tappet valve clearances, fuel injector cleaning, stator output checks, electrical diagnostics.</span>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB: BROWSE FIX CARDS */}
        {currentTab === 'browse' && (
          <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Fix Card Library</h1>
                <p className="text-sm text-slate-600">Browse and filter verified automatic scooter repair manifests.</p>
              </div>

              {/* Search Bar */}
              <div className="w-full md:w-72 relative">
                <input
                  type="text"
                  placeholder="Search symptom, tool, or system..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:border-amber-600 focus:outline-none"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white border border-slate-200 rounded-md p-4 mb-6 flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700">Subsystem:</span>
                <select
                  value={systemFilter}
                  onChange={(e) => setSystemFilter(e.target.value)}
                  className="border border-slate-300 rounded px-2.5 py-1.5 bg-white text-slate-800 text-sm focus:border-amber-600 focus:outline-none"
                >
                  <option value="all">All Systems</option>
                  <option value="CVT">CVT Transmission</option>
                  <option value="engine">Engine & Lubrication</option>
                  <option value="electrical">Electrical & Ignition</option>
                  <option value="brakes">Brakes & Hydraulic</option>
                  <option value="bodywork">Bodywork & Fairings</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700">Advisory Skill Level:</span>
                <select
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  className="border border-slate-300 rounded px-2.5 py-1.5 bg-white text-slate-800 text-sm focus:border-amber-600 focus:outline-none"
                >
                  <option value="all">All Levels (Unrestricted)</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              {(systemFilter !== 'all' || skillFilter !== 'all' || searchQuery !== '') && (
                <button
                  onClick={() => {
                    setSystemFilter('all');
                    setSkillFilter('all');
                    setSearchQuery('');
                  }}
                  className="text-xs font-semibold text-amber-700 hover:text-amber-800 underline ml-auto"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCards.map(card => {
                const isSaved = bookmarkedIds.includes(card.id);
                return (
                  <div 
                    key={card.id}
                    className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {card.system_tag}
                        </span>

                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                            card.skill_level === 'beginner' 
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                              : card.skill_level === 'intermediate'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}>
                            {card.skill_level}
                          </span>

                          <button
                            onClick={() => toggleBookmark(card.id)}
                            className={`p-1.5 rounded transition-colors ${
                              isSaved ? 'text-amber-600 bg-amber-50' : 'text-slate-400 hover:text-slate-600'
                            }`}
                            title={isSaved ? 'Remove bookmark' : 'Save bookmark'}
                          >
                            <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900 mb-2 leading-snug">
                        {card.title}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-2">
                        {card.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{card.photo_steps.length} Steps</span>
                        <span>&bull;</span>
                        <span className="flex items-center gap-1 text-amber-700 font-medium bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60">
                          <Video className="w-3 h-3 text-amber-700" /> Video Guide
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedCardId(card.id);
                            setMediaFormat('video');
                            setCurrentTab('detail');
                          }}
                          className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1 transition-colors"
                          title="Watch video guide"
                        >
                          <Video className="w-3.5 h-3.5 text-amber-600" /> Watch Video
                        </button>
                        <button
                          onClick={() => {
                            setSelectedCardId(card.id);
                            setMediaFormat('photo');
                            setCurrentTab('detail');
                          }}
                          className="text-sm font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1"
                        >
                          Open Guide <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredCards.length === 0 && (
              <div className="text-center py-12 bg-white border border-slate-200 rounded-lg">
                <p className="text-slate-600 text-sm">No Fix Cards found matching your active filters.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB: FIX CARD DETAIL VIEW */}
        {currentTab === 'detail' && (
          <div>
            <div className="mb-4">
              <button
                onClick={() => setCurrentTab('browse')}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
              >
                &larr; Back to Library
              </button>
            </div>

            {/* Advisory Alert Banner for Intermediate/Advanced */}
            {activeCard.skill_level !== 'beginner' && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-md p-4 mb-6 text-sm flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold mb-0.5">Advisory Notice: {activeCard.skill_level.toUpperCase()} Maintenance</strong>
                  <span>
                    This procedure requires specialized workshop tools (e.g. clutch holder or caliper press) and adherence to OEM torque limits. This guide remains completely open for reference; take safety precautions before riding.
                  </span>
                </div>
              </div>
            )}

            {/* Header */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {activeCard.system_tag}
                  </span>
                  <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                    activeCard.skill_level === 'beginner' 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                      : activeCard.skill_level === 'intermediate'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}>
                    {activeCard.skill_level}
                  </span>
                </div>

                <button
                  onClick={() => toggleBookmark(activeCard.id)}
                  className={`text-sm font-semibold px-3 py-1.5 rounded-md border flex items-center gap-1.5 transition-colors ${
                    bookmarkedIds.includes(activeCard.id)
                      ? 'bg-amber-50 border-amber-300 text-amber-800'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={bookmarkedIds.includes(activeCard.id) ? 'currentColor' : 'none'} />
                  {bookmarkedIds.includes(activeCard.id) ? 'Bookmarked' : 'Bookmark Guide'}
                </button>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">
                {activeCard.title}
              </h1>

              <p className="text-base text-slate-700 leading-relaxed max-w-4xl">
                {activeCard.description}
              </p>
            </div>

            {/* Required Tools & Parts Manifest */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-amber-600" /> Tools Needed
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeCard.tools_needed}
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-amber-600" /> Replacement Parts & Consumables
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeCard.parts_needed}
                </p>
              </div>
            </div>

            {/* Dual Format Toggle & Teardown Guide Content */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 mb-6 gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    Teardown Instructions & Video Guide
                  </h3>
                  <p className="text-xs text-slate-500">
                    Switch between full video demonstration or step-by-step illustrated manual
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    onClick={() => setMediaFormat('video')}
                    className={`text-xs font-semibold px-3 py-1.5 rounded flex items-center gap-1.5 transition-colors ${
                      mediaFormat === 'video' 
                        ? 'bg-amber-600 text-white shadow-sm' 
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" /> Video Teardown
                  </button>
                  <button
                    onClick={() => setMediaFormat('photo')}
                    className={`text-xs font-semibold px-3 py-1.5 rounded flex items-center gap-1.5 transition-colors ${
                      mediaFormat === 'photo' 
                        ? 'bg-amber-600 text-white shadow-sm' 
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <ListOrdered className="w-3.5 h-3.5" /> Step-by-Step Photos
                  </button>
                </div>
              </div>

              {mediaFormat === 'video' ? (
                <div className="space-y-6">
                  {/* Embedded Video Teardown Player */}
                  <div className="bg-slate-950 rounded-xl overflow-hidden shadow-md border border-slate-800">
                    <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                      <iframe
                        className="absolute top-0 left-0 w-full h-full"
                        src={`${activeCard.video_url}?rel=0&modestbranding=1`}
                        title={activeCard.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    </div>

                    {/* Video Player Meta Bar */}
                    <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                          <Play className="w-3.5 h-3.5 fill-amber-400" /> Video Teardown
                        </span>
                        <span className="text-slate-500">&bull;</span>
                        <span className="text-slate-300 font-medium">{activeCard.video_channel}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <a 
                          href={activeCard.video_url.replace('/embed/', '/watch?v=')} 
                          target="_blank" 
                          rel="noreferrer"
                          className="text-slate-300 hover:text-white flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded transition-colors"
                        >
                          Watch on YouTube <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Video Procedure Key Steps & Milestones */}
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                      <ListOrdered className="w-3.5 h-3.5 text-amber-600" /> Video Procedure Key Milestones
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeCard.photo_steps.map((step) => (
                        <div 
                          key={step.step}
                          className="p-2.5 bg-white border border-slate-200 rounded-md flex items-start gap-2.5 text-xs text-slate-700 hover:border-amber-300 transition-colors"
                        >
                          <span className="font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 shrink-0">
                            Step {step.step}
                          </span>
                          <div>
                            <strong className="block text-slate-900 font-semibold mb-0.5">
                              {step.title}
                            </strong>
                            <span className="text-slate-500 line-clamp-1">{step.caption}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {activeCard.photo_steps.map((step) => (
                    <div key={step.step} className="border border-slate-200 rounded-md p-5 bg-slate-50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                            {step.step}
                          </span>
                          <h4 className="text-base font-bold text-slate-900">{step.title}</h4>
                        </div>
                        <button
                          onClick={() => setMediaFormat('video')}
                          className="text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-0.5 rounded flex items-center gap-1 transition-colors"
                        >
                          <Video className="w-3 h-3 text-amber-700" /> Watch Video
                        </button>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {step.caption}
                      </p>
                    </div>
                  ))}

                  {/* Callout to Watch Full Video */}
                  <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-amber-600 text-white flex items-center justify-center shrink-0">
                        <Video className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-xs font-bold text-amber-900 block">Prefer watching hands-on action?</strong>
                        <span className="text-xs text-amber-800">Watch the complete continuous teardown and torque sequence.</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setMediaFormat('video')}
                      className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-3 py-1.5 rounded transition-colors self-start sm:self-auto shrink-0 flex items-center gap-1"
                    >
                      <Play className="w-3 h-3 fill-white" /> Watch Video Teardown
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Log Service in Tracker Banner */}
            <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <ClipboardList className="w-4 h-4" />
                </div>
                <div>
                  <strong className="text-amber-900 block font-bold">Finished this maintenance procedure?</strong>
                  <span className="text-amber-800">Record your current mileage and date in your local Service History Tracker.</span>
                </div>
              </div>
              <button
                onClick={() => setCurrentTab('history')}
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-3.5 py-2 rounded-md transition-colors shrink-0 shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
              >
                <span>Log to Tracker</span> &rarr;
              </button>
            </div>

            {/* Self-Check Resolution Feedback (Logged for Analytics Only) */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-1">Post-Service Self Check</h3>
              <p className="text-xs text-slate-500 mb-4">
                Did this procedure resolve your mechanical issue? (Responses are logged for platform thesis analytics only and never restrict access.)
              </p>

              {feedbackGiven[activeCard.id] !== undefined ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded">
                  Thank you! Your resolution feedback was logged to the database.
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setFeedbackGiven(prev => ({ ...prev, [activeCard.id]: true }))}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded transition-colors"
                  >
                    Yes, Issue Resolved
                  </button>
                  <button
                    onClick={() => setFeedbackGiven(prev => ({ ...prev, [activeCard.id]: false }))}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded transition-colors"
                  >
                    No, Symptom Persists
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: SYMPTOM TRIAGE WIZARD */}
        {currentTab === 'triage' && (
          <div className="max-w-3xl mx-auto">
            <div className="mb-6">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Interactive Diagnostic</span>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">Symptom Triage Wizard</h1>
              <p className="text-sm text-slate-600">
                Answer 2 quick questions to identify potential root causes and surface relevant Fix Cards without guessing.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm mb-6">
              <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-3 mb-6">
                <span>Step {triageStep} of 2</span>
                <span>Data-driven mapping table</span>
              </div>

              {triageStep === 1 ? (
                <div>
                  <h3 className="text-base font-bold text-slate-900 mb-4">
                    1. Which subsystem or area of the scooter is exhibiting the issue?
                  </h3>

                  <div className="space-y-3">
                    {[
                      { tag: 'CVT', title: 'Transmission / Drivetrain (CVT)', desc: 'Take-off vibrations, loss of top speed, abnormal revving' },
                      { tag: 'engine', title: 'Engine & Lubrication', desc: 'Starting difficulties, oil drain intervals, sluggish acceleration' },
                      { tag: 'electrical', title: 'Electrical & Ignition', desc: 'Battery charge, starter motor clicking, misfiring spark plug' },
                      { tag: 'brakes', title: 'Brakes & Hydraulic System', desc: 'Grinding noises, spongy brake lever, pad wear' },
                      { tag: 'chassis', title: 'Chassis & Tires', desc: 'Tire pressure, sidewall condition, steering feel' }
                    ].map(item => (
                      <button
                        key={item.tag}
                        onClick={() => {
                          setSelectedSystem(item.tag);
                          setTriageStep(2);
                        }}
                        className="w-full text-left p-4 rounded-md border border-slate-200 hover:border-amber-500 hover:bg-amber-50/40 transition-colors flex items-center justify-between"
                      >
                        <div>
                          <strong className="block text-sm text-slate-900 font-bold">{item.title}</strong>
                          <span className="text-xs text-slate-500">{item.desc}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">
                      2. What specific symptom are you experiencing?
                    </h3>
                    <button
                      onClick={() => setTriageStep(1)}
                      className="text-xs text-slate-500 hover:text-slate-800 underline"
                    >
                      Change Subsystem
                    </button>
                  </div>

                  <div className="space-y-3 mb-6">
                    {selectedSystem === 'CVT' && (
                      <>
                        <button
                          onClick={() => setSelectedSymptom('shudder')}
                          className={`w-full text-left p-4 rounded-md border transition-colors ${
                            selectedSymptom === 'shudder' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <strong className="block text-sm text-slate-900 font-bold">
                            Shuddering / Vibrating during take-off (Palyado / Nanginginig)
                          </strong>
                          <span className="text-xs text-slate-600">Scooter shakes violently when opening throttle from stop due to clutch dust or flat rollers</span>
                        </button>
                        <button
                          onClick={() => setSelectedSymptom('belt')}
                          className={`w-full text-left p-4 rounded-md border transition-colors ${
                            selectedSymptom === 'belt' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <strong className="block text-sm text-slate-900 font-bold">
                            Loss of top-end speed or whining noise from transmission
                          </strong>
                          <span className="text-xs text-slate-600">Drive belt width wear, cracking teeth, or variator guide wear</span>
                        </button>
                      </>
                    )}

                    {selectedSystem === 'engine' && (
                      <>
                        <button
                          onClick={() => setSelectedSymptom('oil_change')}
                          className={`w-full text-left p-4 rounded-md border transition-colors ${
                            selectedSymptom === 'oil_change' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <strong className="block text-sm text-slate-900 font-bold">
                            Scheduled 4-stroke engine oil replacement (1,500km–2,000km)
                          </strong>
                          <span className="text-xs text-slate-600">Crankcase oil drain, strainer inspection, and fresh JASO MB lubricant replenishment</span>
                        </button>
                        <button
                          onClick={() => setSelectedSymptom('oil_level')}
                          className={`w-full text-left p-4 rounded-md border transition-colors ${
                            selectedSymptom === 'oil_level' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <strong className="block text-sm text-slate-900 font-bold">
                            Checking dipstick oil volume and clarity before daily commute
                          </strong>
                          <span className="text-xs text-slate-600">Verify crosshatch level and inspect oil dark soot contamination</span>
                        </button>
                        <button
                          onClick={() => setSelectedSymptom('air_filter')}
                          className={`w-full text-left p-4 rounded-md border transition-colors ${
                            selectedSymptom === 'air_filter' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <strong className="block text-sm text-slate-900 font-bold">
                            Sluggish throttle response or heavy fuel consumption
                          </strong>
                          <span className="text-xs text-slate-600">Clogged viscous paper air filter cartridge restricting airflow</span>
                        </button>
                        <button
                          onClick={() => setSelectedSymptom('leaks')}
                          className={`w-full text-left p-4 rounded-md border transition-colors ${
                            selectedSymptom === 'leaks' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <strong className="block text-sm text-slate-900 font-bold">
                            Puddle drops or oily residue beneath the engine crankcase
                          </strong>
                          <span className="text-xs text-slate-600">Checking for engine oil, gear oil, coolant weep hole, or fuel line seepage</span>
                        </button>
                      </>
                    )}

                    {selectedSystem === 'electrical' && (
                      <>
                        <button
                          onClick={() => setSelectedSymptom('spark')}
                          className={`w-full text-left p-4 rounded-md border transition-colors ${
                            selectedSymptom === 'spark' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <strong className="block text-sm text-slate-900 font-bold">
                            Hard starting, cold-start hesitation, or ignition misfires
                          </strong>
                          <span className="text-xs text-slate-600">Fouled electrode tip or out-of-spec spark plug gap (0.8–0.9mm)</span>
                        </button>
                        <button
                          onClick={() => setSelectedSymptom('battery')}
                          className={`w-full text-left p-4 rounded-md border transition-colors ${
                            selectedSymptom === 'battery' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <strong className="block text-sm text-slate-900 font-bold">
                            Starter motor clicking or instrument cluster resetting
                          </strong>
                          <span className="text-xs text-slate-600">Corroded battery terminal posts, loose clamp screws, or white sulfate scale</span>
                        </button>
                        <button
                          onClick={() => setSelectedSymptom('fuse')}
                          className={`w-full text-left p-4 rounded-md border transition-colors ${
                            selectedSymptom === 'fuse' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <strong className="block text-sm text-slate-900 font-bold">
                            Complete loss of electrical power, dead horn, or dead lights
                          </strong>
                          <span className="text-xs text-slate-600">Blown automotive mini-blade fuse in main or sub-fuse box</span>
                        </button>
                      </>
                    )}

                    {selectedSystem === 'brakes' && (
                      <>
                        <button
                          onClick={() => setSelectedSymptom('brake_noise')}
                          className={`w-full text-left p-4 rounded-md border transition-colors ${
                            selectedSymptom === 'brake_noise' || selectedSymptom === 'brake' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <strong className="block text-sm text-slate-900 font-bold">
                            Squealing / Grinding sound or excessive lever travel
                          </strong>
                          <span className="text-xs text-slate-600">Testing front hydraulic and rear drum lever free play and brake pad wear</span>
                        </button>
                        <button
                          onClick={() => setSelectedSymptom('brake_fluid')}
                          className={`w-full text-left p-4 rounded-md border transition-colors ${
                            selectedSymptom === 'brake_fluid' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <strong className="block text-sm text-slate-900 font-bold">
                            Spongy front brake lever or dark fluid in sight glass
                          </strong>
                          <span className="text-xs text-slate-600">Inspecting master cylinder sight glass level and DOT 4 clarity</span>
                        </button>
                      </>
                    )}

                    {selectedSystem === 'chassis' && (
                      <button
                        onClick={() => setSelectedSymptom('tire')}
                        className={`w-full text-left p-4 rounded-md border transition-colors ${
                          selectedSymptom === 'tire' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <strong className="block text-sm text-slate-900 font-bold">
                          Wandering steering, heavy cornering feel, or poor fuel economy
                        </strong>
                        <span className="text-xs text-slate-600">Under-inflated pneumatic tires, low PSI, or center tread wear</span>
                      </button>
                    )}
                  </div>

                  {/* Recommendations */}
                  <div className="border-t border-slate-200 pt-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-3">
                      Surfaced Fix Card Recommendation:
                    </span>

                    {(() => {
                      // Determine recommended Fix Card based on system and symptom
                      let recId = 10; // default clean CVT
                      if (selectedSystem === 'CVT') {
                        recId = selectedSymptom === 'belt' ? 11 : 10;
                      } else if (selectedSystem === 'engine') {
                        if (selectedSymptom === 'oil_level') recId = 2;
                        else if (selectedSymptom === 'air_filter') recId = 4;
                        else if (selectedSymptom === 'leaks') recId = 15;
                        else recId = 3;
                      } else if (selectedSystem === 'electrical') {
                        if (selectedSymptom === 'battery') recId = 8;
                        else if (selectedSymptom === 'fuse') recId = 9;
                        else recId = 5;
                      } else if (selectedSystem === 'brakes') {
                        recId = selectedSymptom === 'brake_fluid' ? 7 : 6;
                      } else if (selectedSystem === 'chassis') {
                        recId = 1;
                      }

                      const recCard = FIX_CARDS_LIBRARY.find(c => c.id === recId) || FIX_CARDS_LIBRARY[0];

                      return (
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-slate-200 text-slate-800 mr-2">
                              {recCard.system_tag}
                            </span>
                            <strong className="text-sm text-slate-900">
                              {recCard.title}
                            </strong>
                            <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                              {recCard.description}
                            </p>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedCardId(recCard.id);
                              setCurrentTab('detail');
                            }}
                            className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-3 py-1.5 rounded transition-colors shrink-0 ml-4"
                          >
                            View Guide
                          </button>
                        </div>
                      );
                    })()}

                    <div className="mt-4 text-center">
                      <button
                        onClick={() => {
                          setSystemFilter(selectedSystem);
                          setCurrentTab('browse');
                        }}
                        className="text-xs text-slate-600 hover:text-slate-900 underline"
                      >
                        Browse all guides in this category instead &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: UNIFIED WORKSHOP SIMULATION & 3D LABORATORY */}
        {(currentTab === 'sim' || currentTab === 'lab') && (
          <LaboratorySimulation
            initialBench={simBench}
            onOpenFixCard={(cardId) => {
              setSelectedCardId(cardId);
              setCurrentTab('detail');
            }}
          />
        )}

        {/* TAB: ANTI-TAGA FAIR-PRICE & LABOR ESTIMATOR */}
        {currentTab === 'estimator' && (
          <CostEstimator 
            onOpenFixCard={(cardId) => {
              setSelectedCardId(cardId);
              setCurrentTab('detail');
            }}
          />
        )}

        {/* TAB: SERVICE HISTORY TRACKER */}
        {currentTab === 'history' && (
          <div>
            <ServiceHistoryTracker 
              onOpenFixCard={(cardId) => {
                setSelectedCardId(cardId);
                setCurrentTab('detail');
              }}
            />
          </div>
        )}

        {/* TAB: LOGIN & REGISTER AUTH PAGES */}
        {(currentTab === 'login' || currentTab === 'register') && (
          <AuthPage
            initialMode={currentTab === 'register' ? 'register' : 'login'}
            onLoginSuccess={handleLoginSuccess}
            onCancel={() => setCurrentTab('home')}
          />
        )}
      </main>

      {/* Shared Editorial Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            <strong>MotoClinica</strong> &mdash; Capstone Thesis Project for Automatic Scooter Maintenance Hobbyists in the Philippines.
          </div>
          <div>
            Safety Notice: Fix Cards provide advisory workshop guidance.
          </div>
        </div>
      </footer>

      {/* Emergency Roadside Quick Triage Modal */}
      <EmergencyRoadsideModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        onOpenFixCard={(cardId) => {
          setIsEmergencyModalOpen(false);
          setSelectedCardId(cardId);
          setCurrentTab('detail');
        }}
      />

      {/* Small box AI button at bottom-right & motoclinicaAI Chatbot with video recommendation navigation */}
      <AiChatbot 
        onNavigateToCard={handleNavigateToCard}
      />
    </div>
  );
}
