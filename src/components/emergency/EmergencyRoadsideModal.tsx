import React, { useState } from 'react';
import { 
  AlertTriangle, 
  X, 
  PhoneCall, 
  ShieldAlert, 
  CheckCircle2, 
  ChevronRight, 
  ArrowLeft, 
  Flame, 
  Zap, 
  Droplets, 
  Activity, 
  Wrench, 
  ExternalLink,
  HelpCircle,
  Clock,
  Sparkles
} from 'lucide-react';

export interface EmergencyRoadsideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenFixCard?: (cardId: number) => void;
}

type EmergencyScenarioId = 
  | 'cutout'
  | 'click_starter'
  | 'crank_nostart'
  | 'rev_nomove'
  | 'overheating'
  | 'flooded';

interface EmergencyScenario {
  id: EmergencyScenarioId;
  title: string;
  tagline: string;
  icon: React.ReactNode;
  severity: 'critical' | 'high' | 'moderate';
  firstSafetyAction: string;
  diagnosticSteps: {
    title: string;
    description: string;
    quickFix: string;
    isPassOrFail?: boolean;
  }[];
  whenToStopAndTow: string;
  relatedCardId?: number;
}

const EMERGENCY_SCENARIOS: EmergencyScenario[] = [
  {
    id: 'cutout',
    title: 'Biglang Namatay Habang Tumatakbo',
    tagline: 'Engine suddenly died while cruising on the highway or in traffic',
    icon: <ShieldAlert className="w-5 h-5 text-rose-500" />,
    severity: 'critical',
    firstSafetyAction: 'Turn on hazard lights or hand signal immediately. Roll smoothly off to the shoulder away from fast vehicles. Park on CENTER STAND on solid ground.',
    diagnosticSteps: [
      {
        title: 'Step 1: Check Kill Switch & Side Stand Spring',
        description: 'Vibration and bumps (lubak) often cause the side stand to bounce down or loosen the return spring. The safety switch cuts spark immediately.',
        quickFix: 'Lift the side stand firmly and jiggle it with your toe. Confirm the red engine kill switch (if equipped) did not get bumped into OFF.',
      },
      {
        title: 'Step 2: Inspect Spark Plug Cap Under Floorboard',
        description: 'Deep road potholes often jar the rubber high-tension spark plug cap loose off the spark plug tip, cutting ignition.',
        quickFix: 'Reach under the right-side engine shroud. Push the rubber spark plug boot firmly onto the plug until you feel a firm tactile "CLICK".',
      },
      {
        title: 'Step 3: Check Fuel Tank Vacuum Lock',
        description: 'A clogged gas cap breather vent creates a vacuum seal inside the gas tank that starves the fuel injector pump.',
        quickFix: 'Open your fuel filler cap under the seat. If you hear a loud hissing suction sound ("psssht"), close the cap and try restarting.',
      }
    ],
    whenToStopAndTow: 'If the engine locked up with a loud screeching metal clatter or the kickstarter cannot be moved (engine seized due to running dry of oil), DO NOT push-start. Call for towing.',
    relatedCardId: 5,
  },
  {
    id: 'click_starter',
    title: 'Ayaw Mag-Start / Tumutunog lang na "Tik-Tik"',
    tagline: 'Starter motor relay clicks, but the engine does not turn over',
    icon: <Zap className="w-5 h-5 text-amber-500" />,
    severity: 'high',
    firstSafetyAction: 'Ensure key ignition is in ON position. Observe instrument gauge screen—does it flicker or reset when you press the starter button?',
    diagnosticSteps: [
      {
        title: 'Step 1: Squeeze Both Brake Levers Hard',
        description: 'Automatic scooters have micro-switches in both brake perches. Dirt or oxidation prevents the switch from sending 12V to starter relay.',
        quickFix: 'Pull the REAR (left) brake lever with maximum force while pressing starter. Try the FRONT (right) brake lever as well.',
      },
      {
        title: 'Step 2: Voltage Drop Under Starter Motor Load',
        description: 'If the starter solenoid goes "tik-tik-tik" rapidly and dash lights dim, the battery has resting voltage but collapses under 65A starter motor load.',
        quickFix: 'Turn off headlights/hazards. Put scooter on CENTER STAND. Use manual kickstarter with ignition ON. If no kickstarter, wait 3 minutes for battery recovery and try once.',
      },
      {
        title: 'Step 3: Check Main 15A / 25A Fuse & Battery Terminal',
        description: 'Pothole road vibration loosens the 10mm battery terminal screws, causing intermittent high-resistance contact.',
        quickFix: 'Lift footboard battery cover (usually 2 screws). Tighten Phillips/10mm battery terminal screws firmly by hand.',
      }
    ],
    whenToStopAndTow: 'If starter motor smells like burning electrical plastic and the starter relay is extremely hot to the touch, starter brushes have shorted. Avoid repeated button presses.',
    relatedCardId: 13,
  },
  {
    id: 'crank_nostart',
    title: 'Malakas Mag-Crank Pero Ayaw Mag-Andar',
    tagline: 'Starter turns engine briskly, but no combustion or ignition',
    icon: <Activity className="w-5 h-5 text-sky-500" />,
    severity: 'high',
    firstSafetyAction: 'Do not continuously hold the starter button for more than 5 seconds at a time (this overheats the starter windings and drains the battery).',
    diagnosticSteps: [
      {
        title: 'Step 1: Unflood Combustion Chamber (Excess Fuel)',
        description: 'Repeatedly cranking with small throttle twitches floods the spark plug with liquid gasoline, preventing spark gap jump.',
        quickFix: 'Hold the throttle WIDE OPEN (100% full throttle) and crank for 4 seconds. This triggers the ECU "clear flood" mode to purge fuel vapors.',
      },
      {
        title: 'Step 2: Listen for Fuel Pump Prime Hum',
        description: 'When switching key from OFF to ON, you should hear a 2-second high-pitched whine ("zzzzzt") from the fuel pump inside the gas tank.',
        quickFix: 'If silent, check the 10A Sub-Fuse labeled "FI / PUMP". Check fuel pump electrical coupler under seat bucket.',
      },
      {
        title: 'Step 3: Loose Spark Plug Cap Cable',
        description: 'Road water or vibration causes spark to ground against the engine block instead of firing at the plug electrode.',
        quickFix: 'Inspect high-tension wire for cracked insulation. Re-seat spark plug boot firmly onto cylinder head.',
      }
    ],
    whenToStopAndTow: 'If there is zero compression when using the kickstarter (kick arm drops with zero resistance like wet sponge), an intake valve is stuck open or timing chain jumped.',
    relatedCardId: 5,
  },
  {
    id: 'rev_nomove',
    title: 'Umaandar ang Makina Pero Ayaw Tumakbo',
    tagline: 'Engine revs up loud when twisting throttle, but rear wheel does not move',
    icon: <Wrench className="w-5 h-5 text-amber-500" />,
    severity: 'critical',
    firstSafetyAction: 'SHUT OFF ENGINE IMMEDIATELY. Do not keep revving the throttle!',
    diagnosticSteps: [
      {
        title: 'Step 1: Snapped Drive V-Belt (Putol na Belt)',
        description: 'If you heard a loud "thwack" followed by free-revving engine, the kevlar V-belt inside the CVT crankcase has snapped.',
        quickFix: 'Do not start the engine. Whirling belt cords will wrap tightly around the crankshaft and tear out the expensive crankshaft oil seal.',
      },
      {
        title: 'Step 2: Broken Torque Spring or Glazed Clutch Bell',
        description: 'Severe grease contamination or worn clutch shoes can cause 100% slip between clutch lining and drum.',
        quickFix: 'Allow transmission to cool down 15 minutes. Try very gentle, gradual throttle roll-on. If it catches slightly, creep to nearest shop.',
      }
    ],
    whenToStopAndTow: 'A snapped V-Belt cannot be fixed without opening the CVT crankcase cover using an 8mm T-wrench, 17mm variator socket, and 19mm clutch socket. Must be towed or repaired roadside.',
    relatedCardId: 6,
  },
  {
    id: 'overheating',
    title: 'Umiilaw ang Pulang Temp Light / Umausok',
    tagline: 'High temperature red warning indicator light ON or coolant steam boiling',
    icon: <Flame className="w-5 h-5 text-rose-600" />,
    severity: 'critical',
    firstSafetyAction: 'PULL OVER IMMEDIATELY AND SHUT OFF ENGINE. Continuing to ride will warp the aluminum cylinder head and blow the head gasket within 2 minutes!',
    diagnosticSteps: [
      {
        title: 'CRITICAL SAFETY WARNING: DO NOT OPEN RADIATOR CAP',
        description: 'Pressurized boiling coolant (110°C+) will explosively spray into your face and cause severe 3rd-degree burns. Wait MINIMUM 25 minutes for engine to cool.',
        quickFix: 'Inspect the clear plastic reserve coolant reservoir under the floorboard or wheel well (no tools needed) without touching radiator.',
      },
      {
        title: 'Step 2: Check Radiator Shroud For Debris',
        description: 'Plastic bags, fallen leaves, or caked mud on the radiator fins completely block airflow through cooling core.',
        quickFix: 'Use a stick or bottle of clean water to gently wash away mud and plastic bags blocking the radiator fan grill.',
      },
      {
        title: 'Step 3: Emergency Coolant Top-Up (After Cooling Down)',
        description: 'If the siphon reservoir tank is completely dry after 20 minutes cooling, the system ran dry.',
        quickFix: 'Top up the white reservoir tank with clean drinking or distilled water up to the FULL line to allow you to limp to safety.',
      }
    ],
    whenToStopAndTow: 'If oil dipstick shows milky white emulsion (looks like coffee with milk), coolant has breached the cylinder head gasket into the engine oil. DO NOT run engine.',
    relatedCardId: 14,
  },
  {
    id: 'flooded',
    title: 'Nilusong sa Baha / Naulanan Nang Malakas',
    tagline: 'Engine stalled after passing through deep flooded street or heavy tropical monsoon rain',
    icon: <Droplets className="w-5 h-5 text-blue-500" />,
    severity: 'critical',
    firstSafetyAction: 'DO NOT ATTEMPT TO CRANK OR START THE ENGINE! Water cannot be compressed; cranking with water in the cylinder causes catastrophic hydro-lock (bent connecting rod).',
    diagnosticSteps: [
      {
        title: 'Step 1: Check Airbox Clear Drain Tube',
        description: 'Inspect the small clear vinyl plug tube at the bottom rear of your air cleaner box.',
        quickFix: 'If tube is filled with brown water/mud, water reached the throttle body. Squeeze clip to drain water out of airbox immediately.',
      },
      {
        title: 'Step 2: Inspect Engine Oil Color on Dipstick',
        description: 'Floodwater enters the crankcase through the transmission or engine breather hoses.',
        quickFix: 'Unscrew the engine oil dipstick. If oil is normal honey/black, engine crankcase is dry. If oil is milky tan/gray, DO NOT START THE ENGINE.',
      },
      {
        title: 'Step 3: Dry Out Spark Plug Boot & Ignition Coil',
        description: 'Water splashing onto the spark plug cap shorts electrical spark to ground instead of jumping the plug gap.',
        quickFix: 'Wipe rubber spark boot and ceramic plug neck completely dry using a cloth or napkin. Apply WD-40 water displacement spray if available.',
      }
    ],
    whenToStopAndTow: 'If water entered the cylinder chamber or engine oil is milky, engine must be drained, spark plug removed to blow out water, and oil flushed 2 times before running.',
    relatedCardId: 1,
  }
];

export const EmergencyRoadsideModal: React.FC<EmergencyRoadsideModalProps> = ({
  isOpen,
  onClose,
  onOpenFixCard,
}) => {
  const [selectedScenario, setSelectedScenario] = useState<EmergencyScenario | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-rose-500/40 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[92vh] text-white">
        
        {/* Emergency Beacon Header */}
        <div className="bg-rose-950/80 border-b border-rose-800/60 p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-900/50 animate-pulse">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-wide text-white uppercase">
                  Roadside Emergency Triage
                </h2>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-600 text-white animate-pulse">
                  Panic Assist
                </span>
              </div>
              <p className="text-xs text-rose-300">
                Fast, zero-jargon diagnosis for sudden breakdown on Philippine roads
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-rose-300 hover:text-white hover:bg-rose-900/60 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Emergency Hotlines Strip */}
        <div className="bg-slate-950/80 border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-400 flex items-center gap-1.5">
            <PhoneCall className="w-3.5 h-3.5 text-rose-400" />
            <strong className="text-white">Emergency Hotlines:</strong>
          </span>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <a href="tel:136" className="text-amber-400 hover:underline font-bold">MMDA: 136</a>
            <span className="text-slate-600">&bull;</span>
            <a href="tel:911" className="text-rose-400 hover:underline font-bold">PNP/Med: 911</a>
            <span className="text-slate-600">&bull;</span>
            <a href="tel:143" className="text-rose-400 hover:underline font-bold">Red Cross: 143</a>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          
          {/* Main View: Choose Scenario */}
          {!selectedScenario ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Ano ang nangyari sa scooter mo? (Select Symptom)
                </span>
                <span className="text-[11px] text-slate-500">6 Common Breakdown Scenarios</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {EMERGENCY_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    onClick={() => setSelectedScenario(sc)}
                    className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/70 hover:bg-slate-800/80 hover:border-rose-500/60 transition-all text-left flex flex-col justify-between group cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 group-hover:border-rose-500/40 transition-colors">
                          {sc.icon}
                        </div>
                        <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                          sc.severity === 'critical' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}>
                          {sc.severity}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-white group-hover:text-rose-300 transition-colors">
                        {sc.title}
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-1 leading-snug line-clamp-2">
                        {sc.tagline}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-rose-400 font-semibold">
                      <span>View 30-Sec Action &rarr;</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Detailed Roadmap View for Selected Scenario */
            <div className="space-y-4 animate-in fade-in duration-200">
              
              <button
                onClick={() => setSelectedScenario(null)}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white py-1 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to All Breakdown Scenarios</span>
              </button>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                <div className="p-2 rounded-xl bg-rose-950/60 border border-rose-800/50 shrink-0">
                  {selectedScenario.icon}
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    {selectedScenario.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedScenario.tagline}
                  </p>
                </div>
              </div>

              {/* Immediate Safety First Action Card */}
              <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/50 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Immediate Roadside Safety Rule</span>
                </div>
                <p className="text-xs text-amber-200/90 leading-relaxed font-medium">
                  {selectedScenario.firstSafetyAction}
                </p>
              </div>

              {/* Step-by-Step Diagnostic & Roadside Fixes */}
              <div className="space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  30-Second Diagnostic Checklist
                </span>

                {selectedScenario.diagnosticSteps.map((step, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
                    <div className="font-bold text-xs text-white flex items-center justify-between">
                      <span>{step.title}</span>
                      <span className="text-[10px] font-mono text-slate-500">Check #{idx + 1}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {step.description}
                    </p>
                    <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-600/30 text-xs text-emerald-200">
                      <strong className="text-emerald-400 block mb-0.5">Roadside Quick Action:</strong>
                      <span>{step.quickFix}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Hard Stop / When to Call Towing Warning */}
              <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-800/60 text-xs text-rose-200 space-y-1">
                <strong className="text-rose-400 uppercase tracking-wider font-bold block flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>When to STOP and Call Towing:</span>
                </strong>
                <p className="leading-relaxed">
                  {selectedScenario.whenToStopAndTow}
                </p>
              </div>

              {/* Direct Link to Teardown Video Card */}
              {selectedScenario.relatedCardId && (
                <div className="pt-2">
                  <button
                    onClick={() => {
                      if (onOpenFixCard && selectedScenario.relatedCardId) {
                        onClose();
                        onOpenFixCard(selectedScenario.relatedCardId);
                      }
                    }}
                    className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold border border-slate-700 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Wrench className="w-3.5 h-3.5 text-rose-400" />
                    <span>Open Full Teardown Guide & Video (#Card {selectedScenario.relatedCardId})</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-950 border-t border-slate-800 p-4 flex items-center justify-between text-xs text-slate-400">
          <span className="text-[11px]">
            MotoClinica Safety Protocol &bull; Keep hazards flashing on dark shoulders
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Close Triage
          </button>
        </div>

      </div>
    </div>
  );
};
