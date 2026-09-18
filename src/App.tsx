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
  Box
} from 'lucide-react';
import { Motorcycle3DLab } from './components/Motorcycle3DLab';

interface FixCardData {
  id: number;
  title: string;
  description: string;
  system_tag: 'CVT' | 'engine' | 'electrical' | 'brakes' | 'bodywork';
  skill_level: 'beginner' | 'intermediate' | 'advanced';
  tools_needed: string;
  parts_needed: string;
  video_url: string;
  video_duration: string;
  video_channel: string;
  photo_steps: Array<{ step: number; title: string; caption: string; timestamp?: string }>;
}

const SAMPLE_FIX_CARDS: FixCardData[] = [
  {
    id: 1,
    title: 'CVT Belt & Flyball Roller Inspection and Cleaning',
    description: 'Addresses shuddering during take-off (CVT dragging/palyado) and loss of top-end speed on automatic scooters like Honda Click 125/150, Beat, and Yamaha Mio i125.',
    system_tag: 'CVT',
    skill_level: 'intermediate',
    tools_needed: '8mm, 10mm, 17mm, 19mm T-wrenches, Flywheel/Clutch holder tool, Brake cleaner, Clean lint-free rags',
    parts_needed: 'Replacement V-Belt, Roller weights (Flyball set), Slider pieces, High-temp CVT grease',
    video_url: 'https://www.youtube.com/embed/c5QHteMINFA',
    video_duration: '14:20',
    video_channel: 'Scooter Garage & Teardown Lab PH',
    photo_steps: [
      { step: 1, title: 'Casing Disassembly', caption: 'Remove air filter housing bolts, then extract all 8mm bolts holding the external CVT aluminum cover.', timestamp: '01:15' },
      { step: 2, title: 'Drive Face & Clutch Bell Removal', caption: 'Secure front pulley with holder tool to loosen 17mm nut. Repeat for rear clutch bell with 19mm.', timestamp: '04:30' },
      { step: 3, title: 'Inspect V-Belt & Roller Weights', caption: 'Bend belt backwards to check for cracks. Check flyball weights for flat spots (kanto).', timestamp: '08:12' },
      { step: 4, title: 'Reassembly & Torque', caption: 'Apply pea-sized high-temp grease to collar. Reinstall belt pinch-free and torque to OEM spec.', timestamp: '11:45' }
    ]
  },
  {
    id: 2,
    title: 'Engine Oil and Final Gear Oil Change Service',
    description: 'Essential periodic maintenance every 1,500km to 2,000km for scooters. Prevents engine overheating, valve train wear, and rear gear box bearing failure in tropical Manila commuting conditions.',
    system_tag: 'engine',
    skill_level: 'beginner',
    tools_needed: '12mm socket/ring wrench, Catch pan, Funnel, Clean rag',
    parts_needed: '0.8L 10W-40 4-Stroke Scooter Engine Oil (JASO MB certified), 120ml Scooter Gear Oil (GL-5), New crush washers',
    video_url: 'https://www.youtube.com/embed/9pXw_d7bE3A',
    video_duration: '08:45',
    video_channel: 'MotoClinica Scooter Lube Channel',
    photo_steps: [
      { step: 1, title: 'Engine Warm Up', caption: 'Idle scooter on center stand for 2-3 minutes to warm lubricant and suspend sediments.', timestamp: '00:45' },
      { step: 2, title: 'Drain Old Engine Oil', caption: 'Loosen 12mm drain bolt at bottom left crankcase. Clean spring and mesh screen filter.', timestamp: '02:10' },
      { step: 3, title: 'Drain & Refill Gear Oil', caption: 'Unscrew lower drain bolt on final drive, drain fully, then inject 120ml fresh gear oil into top fill port.', timestamp: '04:55' },
      { step: 4, title: 'Refill Engine Oil & Gauge Check', caption: 'Pour in 0.8L JASO MB oil. Verify level with dipstick without threading in.', timestamp: '07:15' }
    ]
  },
  {
    id: 3,
    title: 'Spark Plug Cleaning and Gap Adjustment',
    description: 'Corrects hard starting (mahirap mag-start), misfires under load, and rough idling caused by carbon fouling or improper spark plug electrode gap.',
    system_tag: 'electrical',
    skill_level: 'beginner',
    tools_needed: '16mm spark plug wrench, Wire/brass cleaning brush, Feeler gap gauge',
    parts_needed: 'New spark plug (NGK CPR7EA-9 or Denso equivalent if worn)',
    video_url: 'https://www.youtube.com/embed/kYwL1_zR4yA',
    video_duration: '06:15',
    video_channel: 'MotoClinica Quick Electrical Tech',
    photo_steps: [
      { step: 1, title: 'Access Spark Plug', caption: 'Locate inspection panel under footboard/seat bucket. Gently pull off rubber spark plug boot.', timestamp: '00:50' },
      { step: 2, title: 'Loosen & Extract Plug', caption: 'Slide 16mm socket onto hex, rotate counter-clockwise, and unscrew carefully by hand.', timestamp: '02:00' },
      { step: 3, title: 'Clean Carbon & Measure Gap', caption: 'Brush away carbon soot. Verify gap is 0.8mm - 0.9mm with feeler gauge.', timestamp: '03:40' },
      { step: 4, title: 'Thread In Hand-Tight First', caption: 'Hand-thread clockwise until finger tight. Tighten 1/4 turn with wrench to crush gasket.', timestamp: '05:05' }
    ]
  },
  {
    id: 4,
    title: 'Front Disc Brake Pad Replacement & Caliper Cleaning',
    description: 'Eliminates grinding metal noises (kumakayod na preno) and spongy brake lever feel on hydraulic front disc systems. Critical safety inspection for wet Philippine road riding.',
    system_tag: 'brakes',
    skill_level: 'intermediate',
    tools_needed: '8mm, 10mm, 12mm socket wrenches, Caliper piston press / C-clamp, Brake cleaner, Toothbrush',
    parts_needed: '1 Pair Front Disc Brake Pads (OEM or ceramic compound), Slide pin silicone grease',
    video_url: 'https://www.youtube.com/embed/mK9z_v7c8xQ',
    video_duration: '11:10',
    video_channel: 'SafeRider PH Workshop Masterclass',
    photo_steps: [
      { step: 1, title: 'Loosen Pad Retainer Pins', caption: 'Loosen pad guide pin bolts slightly while caliper is rigidly mounted to fork leg.', timestamp: '01:20' },
      { step: 2, title: 'Remove Caliper from Fork', caption: 'Extract 12mm mounting bolts and slide caliper off disc without stressing brake hose.', timestamp: '03:05' },
      { step: 3, title: 'Clean Exposed Pistons', caption: 'Spray brake cleaner and brush road grime off pistons. Press pistons back into caliper bores.', timestamp: '06:15' },
      { step: 4, title: 'Fit New Pads & Pump Lever', caption: 'Insert anti-rattle spring, fit new pads, torque bolts, and pump lever 5 times before riding.', timestamp: '09:30' }
    ]
  },
  {
    id: 5,
    title: 'Battery Voltage Testing & Terminal Corrosion Fix',
    description: 'Resolves slow starter cranking and digital instrument cluster reset problems. Common issue in humid tropical climates where sulfate oxidation builds up on lead terminals.',
    system_tag: 'electrical',
    skill_level: 'beginner',
    tools_needed: 'Digital multimeter / Voltmeter, Phillips screwdriver (#2), Small wire brush, 10mm combination wrench',
    parts_needed: 'Baking soda & warm water solution, Terminal protector spray or dielectric grease, Clean dry cloth',
    video_url: 'https://www.youtube.com/embed/t4bX8_kM2dQ',
    video_duration: '07:35',
    video_channel: 'Scooter Electrical & Diagnostics PH',
    photo_steps: [
      { step: 1, title: 'Access Battery Compartment', caption: 'Open the footboard access panel or under-seat utility box depending on your scooter model.', timestamp: '00:40' },
      { step: 2, title: 'Disconnect Terminals Safely', caption: 'ALWAYS disconnect the NEGATIVE (-) black terminal first to prevent short circuits, followed by POSITIVE (+).', timestamp: '02:15' },
      { step: 3, title: 'Neutralize Sulfate Scale', caption: 'Brush the corroded terminals with baking soda solution until foaming stops. Dry thoroughly with a rag.', timestamp: '04:10' },
      { step: 4, title: 'Test Resting & Cranking Volts', caption: 'Reconnect POSITIVE first, then NEGATIVE. Check multimeter: resting should be 12.4V-12.8V.', timestamp: '06:00' }
    ]
  }
];

export default function App() {
  const [currentTab, setCurrentTab] = useState<'home' | 'browse' | 'detail' | 'triage' | 'lab'>('lab');
  const [selectedCardId, setSelectedCardId] = useState<number>(1);
  const [mediaFormat, setMediaFormat] = useState<'photo' | 'video'>('photo');
  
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

  const activeCard = SAMPLE_FIX_CARDS.find(c => c.id === selectedCardId) || SAMPLE_FIX_CARDS[0];

  const filteredCards = SAMPLE_FIX_CARDS.filter(card => {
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
                onClick={() => setCurrentTab('lab')}
                className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  currentTab === 'lab' ? 'text-rose-900 bg-rose-100/70 border border-rose-200' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Box className="w-3.5 h-3.5 text-rose-600" />
                3D Scooter Showroom
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 hidden sm:inline-block">
              Role: <strong className="text-slate-700">user (hobbyist)</strong>
            </span>
            <button 
              onClick={() => setCurrentTab('lab')}
              className="bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-4 py-2 rounded-md transition-colors shadow-sm flex items-center gap-1.5"
            >
              <Box className="w-4 h-4" />
              Honda Click 3D
            </button>
          </div>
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
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-slate-600 bg-slate-100 px-2.5 py-1 rounded border border-slate-200 mb-4">
                  Automatic Scooter Maintenance Platform
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-4 leading-tight">
                  Precision Workshop Guides for Philippine Scooter Riders
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6">
                  MotoClinica provides verified, step-by-step DIY repair teardowns calibrated for the most popular Philippine commuter scooters (Honda Click 125/150, Beat, Yamaha Mio i125, NMAX, Aerox). Engineered with a clean editorial automotive manual approach.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setCurrentTab('browse')}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors"
                  >
                    Browse Fix Cards
                  </button>
                  <button
                    onClick={() => setCurrentTab('lab')}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <Box className="w-4 h-4 text-amber-400" />
                    3D Scooter Lab
                  </button>
                  <button
                    onClick={() => setCurrentTab('triage')}
                    className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-sm font-semibold px-5 py-2.5 rounded-md transition-colors"
                  >
                    Launch Symptom Triage
                  </button>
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

                <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm cursor-pointer hover:border-amber-400 transition-colors" onClick={() => setCurrentTab('lab')}>
                  <div className="w-10 h-10 rounded-md bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-bold mb-4">
                    4
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center justify-between">
                    3D Motorcycle Lab
                    <Box className="w-4 h-4 text-amber-600" />
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Interactive 3D motorcycle chassis, CVT pulley assembly, and caliper exploded views with live mechanical stress simulations and torque specs.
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
                        <span className="flex items-center gap-1 text-amber-700 font-medium bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60">
                          <Play className="w-3 h-3 fill-amber-700 text-amber-700" /> {card.video_duration}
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
                    <Video className="w-3.5 h-3.5" /> Video Teardown ({activeCard.video_duration})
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
                          <Play className="w-3.5 h-3.5 fill-amber-400" /> {activeCard.video_duration} Teardown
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

                  {/* Video Timestamps / Chapter Index */}
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600" /> Video Procedure Chapters & Milestones
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeCard.photo_steps.map((step) => (
                        <div 
                          key={step.step}
                          className="p-2.5 bg-white border border-slate-200 rounded-md flex items-start gap-2.5 text-xs text-slate-700 hover:border-amber-300 transition-colors"
                        >
                          <span className="font-mono font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 shrink-0">
                            {step.timestamp || `0${step.step}:00`}
                          </span>
                          <div>
                            <strong className="block text-slate-900 font-semibold mb-0.5">
                              Step {step.step}: {step.title}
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
                        {step.timestamp && (
                          <button
                            onClick={() => setMediaFormat('video')}
                            className="text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-0.5 rounded flex items-center gap-1 transition-colors"
                          >
                            <Play className="w-2.5 h-2.5 fill-amber-700" /> See at {step.timestamp}
                          </button>
                        )}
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
                        <span className="text-xs text-amber-800">Watch the complete {activeCard.video_duration} continuous teardown and torque sequence.</span>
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
                      { tag: 'bodywork', title: 'Bodywork & Plastics', desc: 'Buzzing fairing panels, broken clip rattles' }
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
                      <button
                        onClick={() => setSelectedSymptom('shudder')}
                        className={`w-full text-left p-4 rounded-md border transition-colors ${
                          selectedSymptom === 'shudder' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <strong className="block text-sm text-slate-900 font-bold">
                          Shuddering / Vibrating during take-off (Palyado / Nanginginig)
                        </strong>
                        <span className="text-xs text-slate-600">Scooter shakes violently when opening throttle from stop</span>
                      </button>
                    )}

                    {selectedSystem === 'engine' && (
                      <button
                        onClick={() => setSelectedSymptom('oil')}
                        className={`w-full text-left p-4 rounded-md border transition-colors ${
                          selectedSymptom === 'oil' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <strong className="block text-sm text-slate-900 font-bold">
                          Scheduled engine and final drive gear oil replacement
                        </strong>
                        <span className="text-xs text-slate-600">Periodic drain and replenish every 1,500km-2,000km</span>
                      </button>
                    )}

                    {selectedSystem === 'electrical' && (
                      <button
                        onClick={() => setSelectedSymptom('spark')}
                        className={`w-full text-left p-4 rounded-md border transition-colors ${
                          selectedSymptom === 'spark' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <strong className="block text-sm text-slate-900 font-bold">
                          Hard starting or ignition hesitation under load
                        </strong>
                        <span className="text-xs text-slate-600">Fouled electrode or out-of-spec spark plug gap</span>
                      </button>
                    )}

                    {selectedSystem === 'brakes' && (
                      <button
                        onClick={() => setSelectedSymptom('brake')}
                        className={`w-full text-left p-4 rounded-md border transition-colors ${
                          selectedSymptom === 'brake' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <strong className="block text-sm text-slate-900 font-bold">
                          Grinding or screeching sound during front braking
                        </strong>
                        <span className="text-xs text-slate-600">Worn down friction material or sticking caliper guide pins</span>
                      </button>
                    )}
                  </div>

                  {/* Recommendations */}
                  <div className="border-t border-slate-200 pt-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-3">
                      Surfaced Fix Card Recommendation:
                    </span>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-slate-200 text-slate-800 mr-2">
                          {selectedSystem}
                        </span>
                        <strong className="text-sm text-slate-900">
                          {selectedSystem === 'CVT' ? 'CVT Belt & Flyball Roller Inspection and Cleaning' :
                           selectedSystem === 'engine' ? 'Engine Oil and Final Gear Oil Change Service' :
                           selectedSystem === 'electrical' ? 'Spark Plug Cleaning and Gap Adjustment' :
                           'Front Disc Brake Pad Replacement & Caliper Cleaning'}
                        </strong>
                      </div>

                      <button
                        onClick={() => {
                          const targetId = selectedSystem === 'CVT' ? 1 : selectedSystem === 'engine' ? 2 : selectedSystem === 'electrical' ? 3 : 4;
                          setSelectedCardId(targetId);
                          setCurrentTab('detail');
                        }}
                        className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-3 py-1.5 rounded transition-colors"
                      >
                        View Guide
                      </button>
                    </div>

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

        {/* 3D Motorcycle Showroom View */}
        {currentTab === 'lab' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    Showroom Visualizer
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    Interactive Three.js 3D Model
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Honda Click 125i Showroom Exterior
                </h1>
                <p className="text-sm text-slate-600 mt-1 max-w-3xl">
                  Inspect the complete Honda Click 125i automatic commuter scooter in realistic side profile and 360° showroom view. Featuring finished matte red continuous panels with dark gray trim, step-through flat floorboard, round LED headlight, front telescopic fork with disc brake, rear single shock absorber, single seat with rear hump, and right-side exhaust muffler.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setCurrentTab('browse')}
                  className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold px-3 py-2 rounded-md transition-colors shadow-sm"
                >
                  &larr; Fix Card Library
                </button>
                <button
                  onClick={() => setCurrentTab('triage')}
                  className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold px-3 py-2 rounded-md transition-colors shadow-sm"
                >
                  Diagnose Symptoms
                </button>
              </div>
            </div>

            <Motorcycle3DLab
              onOpenFixCard={(cardId) => {
                setSelectedCardId(cardId);
                setCurrentTab('detail');
              }}
            />
          </div>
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
    </div>
  );
}
