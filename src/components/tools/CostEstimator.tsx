import React, { useState } from 'react';
import { 
  Calculator, 
  Check, 
  AlertTriangle, 
  ShieldCheck, 
  DollarSign, 
  Copy, 
  RotateCcw, 
  HelpCircle, 
  Wrench, 
  Droplets, 
  Disc, 
  Zap, 
  ExternalLink, 
  ChevronRight, 
  Info,
  Edit3,
  Plus,
  X
} from 'lucide-react';

export interface ServiceItem {
  id: string;
  name: string;
  category: 'fluids' | 'cvt' | 'brakes' | 'engine';
  partsMin: number;
  partsMax: number;
  laborMin: number;
  laborMax: number;
  description: string;
  tagaAlert?: string;
  diyDifficulty: 'Easy (DIY)' | 'Intermediate' | 'Shop Advised';
}

export const DEFAULT_COST_CATALOG: ServiceItem[] = [
  // 1. FLUIDS & FILTERS
  {
    id: 'engine_oil_synth',
    name: 'Fully Synthetic Engine Oil (10W-30 / 10W-40 JASO MB)',
    category: 'fluids',
    partsMin: 320,
    partsMax: 480,
    laborMin: 50,
    laborMax: 100,
    description: 'High-performance synthetic oil designed specifically for dry-clutch automatic scooters (0.8L capacity).',
    tagaAlert: 'Never let a shop pour passenger car oil without JASO MB certification (causes engine sludge). Labor should not exceed ₱100.',
    diyDifficulty: 'Easy (DIY)',
  },
  {
    id: 'engine_oil_mineral',
    name: 'Mineral / Semi-Synthetic Engine Oil (10W-30 / 10W-40)',
    category: 'fluids',
    partsMin: 180,
    partsMax: 260,
    laborMin: 50,
    laborMax: 80,
    description: 'Standard commuter oil for budget oil changes every 1,500km–2,000km.',
    tagaAlert: 'Fair price for standard 800ml Honda/Yamaha mineral oil is ₱190–₱240. Beware shops charging ₱350+ for basic mineral oil.',
    diyDifficulty: 'Easy (DIY)',
  },
  {
    id: 'gear_oil',
    name: 'Final Drive Gear Oil (120ml Tube)',
    category: 'fluids',
    partsMin: 65,
    partsMax: 110,
    laborMin: 30,
    laborMax: 50,
    description: 'Lubricates final reduction gears. Replace every two engine oil changes.',
    tagaAlert: 'Often bundled free with engine oil change labor. Max labor should be ₱50.',
    diyDifficulty: 'Easy (DIY)',
  },
  {
    id: 'air_filter',
    name: 'Viscous OEM Air Cleaner Element',
    category: 'fluids',
    partsMin: 190,
    partsMax: 320,
    laborMin: 30,
    laborMax: 50,
    description: 'Oil-permeated pleated paper filter. Traps fine road dust before entering throttle body.',
    tagaAlert: 'Viscous paper filters cannot be cleaned with compressed air (destroys oil film). Must be replaced every 8,000km–12,000km.',
    diyDifficulty: 'Easy (DIY)',
  },
  {
    id: 'spark_plug',
    name: 'Standard Copper Spark Plug (NGK CPR7EA-9 / MR7C-9N)',
    category: 'fluids',
    partsMin: 120,
    partsMax: 160,
    laborMin: 30,
    laborMax: 50,
    description: 'Standard OEM copper core spark plug. Service life 8,000km–10,000km.',
    tagaAlert: 'Standard copper spark plug is only ₱130–₱150 at auto-supply shops. Only Iridium plugs should cost ₱450–₱650.',
    diyDifficulty: 'Easy (DIY)',
  },
  {
    id: 'coolant_flush',
    name: 'Radiator Coolant Flush & Pre-Mixed Fluid (500ml–1L)',
    category: 'fluids',
    partsMin: 180,
    partsMax: 280,
    laborMin: 100,
    laborMax: 180,
    description: 'Drain old coolant, flush with distilled water, bleed trapped air from cylinder head bleeder bolt.',
    tagaAlert: 'Never allow tap water to be used in radiator (causes mineral scaling and corrodes aluminum water pump impeller).',
    diyDifficulty: 'Intermediate',
  },

  // 2. CVT TRANSMISSION & TUNING
  {
    id: 'cvt_cleaning',
    name: 'Full CVT Cleaning & High-Temp Regrease',
    category: 'cvt',
    partsMin: 40,
    partsMax: 70, // consumable grease
    laborMin: 150,
    laborMax: 250,
    description: 'Remove CVT casing, blow belt dust, deglaze clutch bell, inspect rollers, apply urea grease to torque cam grooves.',
    tagaAlert: 'Overcharge Warning: If a shop asks more than ₱250 for basic CVT cleaning, it is overpriced (taga). Standard labor is ₱150–₱200.',
    diyDifficulty: 'Intermediate',
  },
  {
    id: 'v_belt',
    name: 'OEM Drive V-Belt (Kevlar Reinforced)',
    category: 'cvt',
    partsMin: 480,
    partsMax: 780,
    laborMin: 150,
    laborMax: 200,
    description: 'Genuine Honda Bando / Yamaha Mitsuboshi drive belt. Replace every 20,000km or when width drops below 18.5mm.',
    tagaAlert: 'Never purchase fake ₱200 V-belts on unverified stalls—they snap within 2,000km and ruin the crankshaft oil seal. Buy genuine.',
    diyDifficulty: 'Intermediate',
  },
  {
    id: 'flyballs',
    name: 'Flyball Weight Rollers Set (6 pcs)',
    category: 'cvt',
    partsMin: 180,
    partsMax: 380,
    laborMin: 100,
    laborMax: 150,
    description: 'Stock weights (Click 125i: 15g, Mio: 11g, NMAX: 13g) or straight tuning weights.',
    tagaAlert: 'Usually installed during CVT cleaning with NO extra labor charge. If bundled, labor should be free or maximum +₱50.',
    diyDifficulty: 'Intermediate',
  },
  {
    id: 'slider_clips',
    name: 'Variator Slide Pieces / U-Clips (3 pcs)',
    category: 'cvt',
    partsMin: 80,
    partsMax: 140,
    laborMin: 50,
    laborMax: 80,
    description: 'Plastic dampers on the variator ramp plate. Fixes annoying coin-rattle sound (*lagutok/kaluskos*) at idle.',
    tagaAlert: 'A set of 3 plastic clips costs under ₱100. Do not let a mechanic charge ₱300+ for clips.',
    diyDifficulty: 'Intermediate',
  },
  {
    id: 'clutch_bell',
    name: 'Clutch Bell / Outer Drum Housing',
    category: 'cvt',
    partsMin: 450,
    partsMax: 850,
    laborMin: 80,
    laborMax: 120,
    description: 'Replaces discolored (rainbow purple) or grooved clutch bells that cause take-off shudder (*palyado sa arangkada*).',
    tagaAlert: 'Often a glazed bell can just be sanded with 180-grit sandpaper for free instead of replacing. Inspect before buying new.',
    diyDifficulty: 'Intermediate',
  },
  {
    id: 'torque_spring',
    name: 'Clutch Center Torque Spring (1000 / 1500 RPM)',
    category: 'cvt',
    partsMin: 280,
    partsMax: 480,
    laborMin: 120,
    laborMax: 180,
    description: 'Controls downshift speed and belt clamping force under load/uphill riding.',
    tagaAlert: 'Requires large 39mm/41mm thin clutch nut wrench and spring compressor. Labor is ₱120–₱180.',
    diyDifficulty: 'Intermediate',
  },

  // 3. BRAKES & WHEELS
  {
    id: 'brake_pads_front',
    name: 'Front Hydraulic Disc Brake Pads (Ceramic/Organic)',
    category: 'brakes',
    partsMin: 180,
    partsMax: 360,
    laborMin: 80,
    laborMax: 120,
    description: 'Caliper slide pin lubrication and dual-piston brake pad replacement.',
    tagaAlert: 'Do not pay more than ₱120 for front brake pad installation. Takes only 8 minutes with an 8mm/12mm wrench.',
    diyDifficulty: 'Easy (DIY)',
  },
  {
    id: 'brake_shoes_rear',
    name: 'Rear Drum Brake Shoe Assembly',
    category: 'brakes',
    partsMin: 220,
    partsMax: 380,
    laborMin: 120,
    laborMax: 180,
    description: 'Requires removing exhaust muffler and 24mm rear wheel axle nut to access brake hub.',
    tagaAlert: 'Because the rear wheel and exhaust must come off, rear labor (₱120–₱180) is naturally higher than front pads.',
    diyDifficulty: 'Shop Advised',
  },
  {
    id: 'brake_fluid_flush',
    name: 'Brake Fluid DOT 4 Bleed & Flush',
    category: 'brakes',
    partsMin: 120,
    partsMax: 180,
    laborMin: 100,
    laborMax: 180,
    description: 'Evacuate moisture-contaminated brown brake fluid, purge air bubbles, restore firm lever feel.',
    tagaAlert: 'Make sure the mechanic wraps rags around the reservoir—DOT 4 fluid instantly strips painted body plastics if spilled.',
    diyDifficulty: 'Intermediate',
  },
  {
    id: 'tire_tubeless',
    name: 'Tubeless Scooter Tire (80/90-14 or 90/90-14)',
    category: 'brakes',
    partsMin: 1050,
    partsMax: 1850,
    laborMin: 100,
    laborMax: 150,
    description: 'Quality tubeless street tire (Maxxis, Michelin, IRC, FDR, Pirelli). Includes tire valve stem.',
    tagaAlert: 'Installation with manual tire irons is ₱100–₱150 per wheel. Tire-changer machine shops charge ₱150–₱200.',
    diyDifficulty: 'Shop Advised',
  },

  // 4. ENGINE & ELECTRICAL
  {
    id: 'valve_clearance',
    name: 'Tappet Valve Clearance Adjustment (Intake/Exhaust)',
    category: 'engine',
    partsMin: 0,
    partsMax: 0,
    laborMin: 200,
    laborMax: 350,
    description: 'Adjust SOHC valve tappet screws using feeler gauges to OEM clearance specs (Cold: 0.16mm in / 0.25mm ex).',
    tagaAlert: 'CRITICAL RULE: The engine MUST be stone-cold (parked >4 hours). Never let a shop adjust valves on a hot engine.',
    diyDifficulty: 'Shop Advised',
  },
  {
    id: 'fi_cleaning',
    name: 'Throttle Body & Fuel Injector Ultrasonic Cleaning',
    category: 'engine',
    partsMin: 50,
    partsMax: 80, // carb/injector cleaner spray
    laborMin: 250,
    laborMax: 450,
    description: 'Remove throttle body, dissolve black carbon gum on throttle butterfly and ultrasonic pulse cleaner on injector.',
    tagaAlert: 'Do not pay more than ₱400 for standard 125cc throttle body cleaning. Always request TPS sensor recalibration after cleaning.',
    diyDifficulty: 'Shop Advised',
  },
  {
    id: 'battery_replacement',
    name: 'Maintenance-Free 12V 5Ah Battery (YTZ5S / GTZ5S)',
    category: 'engine',
    partsMin: 950,
    partsMax: 1650,
    laborMin: 30,
    laborMax: 50,
    description: 'Factory-activated sealed AGM battery (Yuasa, GS, Motolite).',
    tagaAlert: 'Battery shops install for FREE if you purchase the battery from them. Do not pay an extra ₱150 for 2-minute installation.',
    diyDifficulty: 'Easy (DIY)',
  }
];

const SCOOTER_MODELS = [
  'Honda Click 125i / 150i / 160',
  'Yamaha Mio i125 / Soul i125',
  'Yamaha NMAX 155',
  'Yamaha Aerox 155',
  'Honda Beat 110 Fi',
  'Honda PCX 160 / ADV 160',
  'Suzuki Burgman Street 125',
];

export interface CostEstimatorProps {
  onOpenFixCard?: (cardId: number) => void;
  currentUser?: { role?: string; name?: string } | null;
  catalog?: ServiceItem[];
  onUpdateCatalog?: (catalog: ServiceItem[]) => void;
  onOpenAdminStudio?: () => void;
}

export const CostEstimator: React.FC<CostEstimatorProps> = ({ 
  onOpenFixCard,
  currentUser,
  catalog,
  onUpdateCatalog,
  onOpenAdminStudio
}) => {
  const activeCatalog = catalog && catalog.length > 0 ? catalog : DEFAULT_COST_CATALOG;
  const isAdmin = currentUser?.role === 'admin';

  // Admin Quick Edit Modal state
  const [editingItem, setEditingItem] = useState<ServiceItem | null>(null);
  const [formPartsMin, setFormPartsMin] = useState<number>(0);
  const [formPartsMax, setFormPartsMax] = useState<number>(0);
  const [formLaborMin, setFormLaborMin] = useState<number>(0);
  const [formLaborMax, setFormLaborMax] = useState<number>(0);
  const [formTagaAlert, setFormTagaAlert] = useState<string>('');

  const handleOpenEditItem = (e: React.MouseEvent, item: ServiceItem) => {
    e.stopPropagation();
    setEditingItem(item);
    setFormPartsMin(item.partsMin);
    setFormPartsMax(item.partsMax);
    setFormLaborMin(item.laborMin);
    setFormLaborMax(item.laborMax);
    setFormTagaAlert(item.tagaAlert || '');
  };

  const handleSavePriceEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !onUpdateCatalog) return;

    const updated = activeCatalog.map(i => {
      if (i.id === editingItem.id) {
        return {
          ...i,
          partsMin: Number(formPartsMin),
          partsMax: Number(formPartsMax),
          laborMin: Number(formLaborMin),
          laborMax: Number(formLaborMax),
          tagaAlert: formTagaAlert.trim(),
        };
      }
      return i;
    });

    onUpdateCatalog(updated);
    setEditingItem(null);
  };

  const [selectedModel, setSelectedModel] = useState<string>(SCOOTER_MODELS[0]);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'fluids' | 'cvt' | 'brakes' | 'engine'>('all');
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([
    'engine_oil_synth',
    'gear_oil',
    'cvt_cleaning'
  ]);
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);

  const toggleItem = (id: string) => {
    setSelectedItemIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const selectedItems = activeCatalog.filter(item => selectedItemIds.includes(item.id));

  // Compute Totals
  const totalPartsMin = selectedItems.reduce((acc, curr) => acc + curr.partsMin, 0);
  const totalPartsMax = selectedItems.reduce((acc, curr) => acc + curr.partsMax, 0);
  const totalLaborMin = selectedItems.reduce((acc, curr) => acc + curr.laborMin, 0);
  const totalLaborMax = selectedItems.reduce((acc, curr) => acc + curr.laborMax, 0);

  const totalFairMin = totalPartsMin + totalLaborMin;
  const totalFairMax = totalPartsMax + totalLaborMax;
  const recommendedBudget = Math.round((totalFairMin + totalFairMax) / 2);

  // Copy Quotation Checklist
  const handleCopyQuotation = () => {
    const textLines = [
      `🛵 MotoClinica Fair-Price Maintenance Estimate`,
      `Scooter: ${selectedModel}`,
      `Date: ${new Date().toLocaleDateString()}`,
      `───────────────────────────────`,
      ...selectedItems.map((item, idx) => 
        `${idx + 1}. ${item.name}\n   • Parts: ₱${item.partsMin} - ₱${item.partsMax}\n   • Labor: ₱${item.laborMin} - ₱${item.laborMax}`
      ),
      `───────────────────────────────`,
      `Estimated Parts: ₱${totalPartsMin.toLocaleString()} - ₱${totalPartsMax.toLocaleString()}`,
      `Estimated Labor: ₱${totalLaborMin.toLocaleString()} - ₱${totalLaborMax.toLocaleString()}`,
      `TOTAL FAIR BUDGET: ₱${totalFairMin.toLocaleString()} - ₱${totalFairMax.toLocaleString()}`,
      `Recommended Cash on Hand: ~₱${recommendedBudget.toLocaleString()}`,
      `\n⚠️ Anti-Taga Safety Tip: Check parts before mechanic unboxes them. Request old parts back upon completion.`
    ];

    navigator.clipboard.writeText(textLines.join('\n')).then(() => {
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 2500);
    });
  };

  const filteredItems = selectedCategory === 'all' 
    ? activeCatalog 
    : activeCatalog.filter(item => item.category === selectedCategory);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-rose-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
                Anti-Taga Workshop Guide
              </span>
              <span className="text-xs font-medium text-slate-400">
                Philippine Fair-Price Standards (PHP ₱)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Scooter Maintenance Cost & Labor Estimator
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Know fair market prices for parts and labor before stepping into any local repair shop (*talyer*). Select your maintenance items below to calculate fair budgets and avoid overpriced markups.
            </p>
          </div>

          {/* Model Selector Pill */}
          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-700/80 shrink-0 min-w-[220px]">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Select Your Scooter:
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-rose-500 cursor-pointer"
            >
              {SCOOTER_MODELS.map((m, idx) => (
                <option key={idx} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Administrator Price Tuning Banner */}
      {isAdmin && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            <span className="font-bold text-amber-900">
              👑 Administrator Price Controls Active:
            </span>
            <span className="text-amber-800">
              You can edit parts &amp; labor benchmarks or customize overcharge alerts in real-time.
            </span>
          </div>
          {onOpenAdminStudio && (
            <button
              onClick={onOpenAdminStudio}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shrink-0 transition-colors shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Open Admin Pricing Studio</span>
            </button>
          )}
        </div>
      )}

      {/* Main Grid: Item Selector vs Real-Time Quote Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Service Catalog Items (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
            <div className="flex flex-wrap items-center gap-1">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Services ({activeCatalog.length})
              </button>
              <button
                onClick={() => setSelectedCategory('fluids')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  selectedCategory === 'fluids' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Droplets className="w-3 h-3 text-blue-500" />
                <span>Fluids & Filters</span>
              </button>
              <button
                onClick={() => setSelectedCategory('cvt')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  selectedCategory === 'cvt' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Disc className="w-3 h-3 text-rose-500" />
                <span>CVT Transmission</span>
              </button>
              <button
                onClick={() => setSelectedCategory('brakes')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  selectedCategory === 'brakes' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Wrench className="w-3 h-3 text-amber-500" />
                <span>Brakes & Tires</span>
              </button>
              <button
                onClick={() => setSelectedCategory('engine')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  selectedCategory === 'engine' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Zap className="w-3 h-3 text-purple-500" />
                <span>Engine & Electric</span>
              </button>
            </div>

            <div className="flex items-center gap-2 px-2">
              <span className="text-[11px] text-slate-500 font-semibold">
                {selectedItems.length} selected
              </span>
              <button
                onClick={() => setSelectedItemIds([])}
                className="text-[11px] text-rose-600 hover:underline font-bold"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Service Items Cards */}
          <div className="space-y-3">
            {filteredItems.map((item) => {
              const isSelected = selectedItemIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
                    isSelected 
                      ? 'bg-rose-50/40 border-rose-400 shadow-sm ring-1 ring-rose-400/50' 
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className={`w-5 h-5 rounded-md mt-0.5 flex items-center justify-center transition-colors ${
                        isSelected ? 'bg-rose-600 text-white' : 'border-2 border-slate-300'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h4 className="font-bold text-sm text-slate-900">
                            {item.name}
                          </h4>
                          <span className={`text-[10px] font-bold uppercase px-1.5 py-0.2 rounded border ${
                            item.diyDifficulty === 'Easy (DIY)' 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                              : item.diyDifficulty === 'Intermediate' 
                              ? 'bg-amber-50 text-amber-700 border-amber-200' 
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}>
                            {item.diyDifficulty}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed mb-2">
                          {item.description}
                        </p>

                        {/* Taga Alert Warning */}
                        {item.tagaAlert && (
                          <div className="p-2 rounded-lg bg-amber-50/70 border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <span className="leading-snug">
                              <strong>Watch Out:</strong> {item.tagaAlert}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Price Range Badges */}
                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono font-bold text-slate-900">
                        {item.partsMin === 0 ? 'Parts: Free / Labor Only' : `₱${item.partsMin} - ₱${item.partsMax}`}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                        Labor: ₱{item.laborMin} - ₱{item.laborMax}
                      </div>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={(e) => handleOpenEditItem(e, item)}
                          className="mt-1.5 px-2 py-0.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                          title="Admin: Edit price ranges for this item"
                        >
                          <Edit3 className="w-3 h-3 text-amber-600" />
                          <span>Edit Price</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Real-Time Fair Quotation Summary (4 Cols) */}
        <div className="lg:col-span-4 sticky top-6 space-y-4">
          
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
            {/* Quote Header */}
            <div className="bg-slate-900 text-white p-5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <Calculator className="w-4 h-4" />
                  <span>Fair Budget Quotation</span>
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded">
                  {selectedItems.length} items
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                {selectedModel}
              </h3>
            </div>

            {/* Calculations Breakdown */}
            <div className="p-5 space-y-4">
              
              <div className="space-y-2 pb-4 border-b border-slate-100 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Estimated Fair Parts Cost:</span>
                  <span className="font-mono font-bold text-slate-900">
                    ₱{totalPartsMin.toLocaleString()} &ndash; ₱{totalPartsMax.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Estimated Fair Labor:</span>
                  <span className="font-mono font-bold text-slate-900">
                    ₱{totalLaborMin.toLocaleString()} &ndash; ₱{totalLaborMax.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Total Fair Budget Window */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-bold uppercase text-slate-500 block mb-1">
                  Total Fair Price Window (Parts + Labor)
                </span>
                <div className="text-2xl font-black text-slate-900 font-mono tracking-tight">
                  ₱{totalFairMin.toLocaleString()} &ndash; ₱{totalFairMax.toLocaleString()}
                </div>
                <div className="text-xs text-rose-700 font-bold mt-1">
                  Recommended Cash on Hand: ~₱{recommendedBudget.toLocaleString()}
                </div>
              </div>

              {/* Selected List Summary */}
              {selectedItems.length > 0 && (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Selected Services:
                  </span>
                  {selectedItems.map((item, i) => (
                    <div key={item.id} className="text-xs flex items-center justify-between text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      <span className="truncate max-w-[180px] font-medium">{i + 1}. {item.name}</span>
                      <span className="font-mono text-[11px] text-slate-500">~₱{item.partsMin + item.laborMin}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={handleCopyQuotation}
                  disabled={selectedItems.length === 0}
                  className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copiedSuccess ? (
                    <>
                      <Check className="w-4 h-4 text-white" />
                      <span>Quotation Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Estimate to Show Mechanic</span>
                    </>
                  )}
                </button>

                <p className="text-[11px] text-slate-400 text-center leading-snug">
                  Copy this breakdown onto your phone before entering the shop so you can negotiate with confidence.
                </p>
              </div>

            </div>
          </div>

          {/* Quick Rules of Thumb Card */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-blue-600" />
              <span>3 Golden Rules for Beginners</span>
            </h4>
            <ul className="text-xs space-y-2 text-slate-600">
              <li className="flex items-start gap-1.5">
                <span className="text-rose-600 font-bold">&bull;</span>
                <span><strong>Ask for the old parts back:</strong> Always request your old flyballs, belt, and spark plug back to verify they were genuinely replaced.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-rose-600 font-bold">&bull;</span>
                <span><strong>Inspect unboxed bottles:</strong> Watch the mechanic unseal the engine oil bottle in front of you to prevent recycled oil.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-rose-600 font-bold">&bull;</span>
                <span><strong>Agree on labor before loosening bolts:</strong> Always confirm the labor fee upfront before the mechanic starts disassembling.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Admin Quick Price Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-600" />
                <span>Admin: Quick Edit Price Benchmark</span>
              </h3>
              <button 
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePriceEdit} className="space-y-3.5">
              <div>
                <span className="font-bold text-slate-900 block text-xs">{editingItem.name}</span>
                <span className="text-[11px] text-slate-500 line-clamp-2">{editingItem.description}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Parts Min (₱)</label>
                  <input
                    type="number"
                    min={0}
                    value={formPartsMin}
                    onChange={(e) => setFormPartsMin(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Parts Max (₱)</label>
                  <input
                    type="number"
                    min={0}
                    value={formPartsMax}
                    onChange={(e) => setFormPartsMax(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Labor Min (₱)</label>
                  <input
                    type="number"
                    min={0}
                    value={formLaborMin}
                    onChange={(e) => setFormLaborMin(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Labor Max (₱)</label>
                  <input
                    type="number"
                    min={0}
                    value={formLaborMax}
                    onChange={(e) => setFormLaborMax(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-amber-800 block mb-1">Red-Flag "Taga Alert" Note</label>
                <textarea
                  rows={2}
                  value={formTagaAlert}
                  onChange={(e) => setFormTagaAlert(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-amber-300 bg-amber-50/50 rounded-lg text-amber-950 font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Update Prices</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
