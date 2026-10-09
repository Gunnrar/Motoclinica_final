import React, { useState, useEffect, useRef } from 'react';
import { 
  FlaskConical, 
  Gauge, 
  Activity, 
  Zap, 
  AlertTriangle, 
  Play, 
  Pause, 
  RotateCcw, 
  Flame, 
  Wrench, 
  Sliders, 
  CheckCircle2, 
  HelpCircle,
  Thermometer,
  Disc,
  Radio,
  ExternalLink
} from 'lucide-react';

export interface LaboratorySimulationProps {
  onOpenFixCard?: (cardId: number) => void;
}

type LabBenchMode = 'cvt' | 'engine' | 'electrical';

export const LaboratorySimulation: React.FC<LaboratorySimulationProps> = ({ onOpenFixCard }) => {
  const [activeBench, setActiveBench] = useState<LabBenchMode>('cvt');

  // ==========================================
  // 1. CVT TRANSMISSION DYNO STATE
  // ==========================================
  const [cvtRpm, setCvtRpm] = useState<number>(1800); // 1500 - 8500
  const [cvtRollerWeight, setCvtRollerWeight] = useState<number>(14); // 11g (light), 14g (stock), 18g (heavy)
  const [cvtSpringStiffness, setCvtSpringStiffness] = useState<number>(1000); // 1000rpm (stock), 1500, 2000
  const [cvtFaultRollers, setCvtFaultRollers] = useState<boolean>(false); // Flatted / square flyballs
  const [cvtFaultClutchGlaze, setCvtFaultClutchGlaze] = useState<boolean>(false); // Greasy/glazed clutch bell
  const [cvtFaultWornBelt, setCvtFaultWornBelt] = useState<boolean>(false); // Stretched thin belt
  const [isCvtRunning, setIsCvtRunning] = useState<boolean>(true);

  // Computed CVT metrics
  const engagementRpm = cvtSpringStiffness === 1000 ? 2500 : cvtSpringStiffness === 1500 ? 3200 : 4000;
  const isClutchEngaged = cvtRpm >= engagementRpm;
  
  // Shift ratio (primary variator diameter / secondary driven diameter)
  // Higher RPM + heavier rollers push variator sooner
  const effectiveCentrifugalForce = (cvtRpm / 1000) * (cvtRollerWeight / 14);
  const variatorTravel = Math.max(0, Math.min(1, (effectiveCentrifugalForce - 2.2) / 5.5));
  
  // Real Speed Calculation (km/h)
  let rawSpeed = 0;
  if (isClutchEngaged) {
    const gearRatio = 2.8 - variatorTravel * 2.0; // from 2.8:1 to 0.8:1
    const wheelRpm = cvtRpm / (gearRatio * 3.5);
    rawSpeed = (wheelRpm * 60 * 1.6) / 1000; // approximate km/h
    if (cvtFaultClutchGlaze) rawSpeed *= 0.45; // 55% slip
    if (cvtFaultWornBelt) rawSpeed *= 0.80; // top speed loss
  }
  const speedKmh = Math.min(118, Math.max(0, Math.round(rawSpeed)));

  // Belt Temperature (°C)
  const baseTemp = 42;
  const slipHeat = cvtFaultClutchGlaze ? 48 : 0;
  const beltWearHeat = cvtFaultWornBelt ? 25 : 0;
  const rpmHeat = (cvtRpm / 8500) * 35;
  const beltTemperature = Math.round(baseTemp + slipHeat + beltWearHeat + rpmHeat);

  // Vibration Index (RMS mm/s)
  let vibrationIndex = 1.2;
  if (cvtFaultRollers) vibrationIndex += 5.8;
  if (cvtFaultClutchGlaze && isClutchEngaged && cvtRpm < 4500) vibrationIndex += 4.5; // Arangkada shudder
  if (cvtFaultWornBelt && cvtRpm > 6000) vibrationIndex += 3.2;

  // ==========================================
  // 2. 4-STROKE ENGINE CYCLE LAB STATE
  // ==========================================
  const [engineRpm, setEngineRpm] = useState<number>(2000);
  const [engineOilLevel, setEngineOilLevel] = useState<'normal' | 'low' | 'empty'>('normal');
  const [sparkPlugHealth, setSparkPlugHealth] = useState<'good' | 'fouled' | 'worn_gap'>('good');
  const [valveClearance, setValveClearance] = useState<'spec' | 'loose' | 'tight'>('spec');
  const [isEngineRunning, setIsEngineRunning] = useState<boolean>(true);
  const [manualCrankAngle, setManualCrankAngle] = useState<number>(0);

  // Crankshaft animation angle
  const engineAnimRef = useRef<number | null>(null);
  const [crankDeg, setCrankDeg] = useState<number>(0);

  useEffect(() => {
    if (!isEngineRunning) return;
    let lastTime = performance.now();
    const loop = (now: number) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      const degPerSec = (engineRpm / 60) * 360;
      setCrankDeg(prev => (prev + degPerSec * delta * 0.15) % 720); // 720° for 4-stroke cycle
      engineAnimRef.current = requestAnimationFrame(loop);
    };
    engineAnimRef.current = requestAnimationFrame(loop);
    return () => {
      if (engineAnimRef.current) cancelAnimationFrame(engineAnimRef.current);
    };
  }, [isEngineRunning, engineRpm]);

  // Determine Stroke Phase in 720° cycle
  // 0 - 180°: Intake (Piston moving down, intake valve open)
  // 180 - 360°: Compression (Piston moving up, both valves closed)
  // 360 - 540°: Power (Spark at 360°, piston moving down, both valves closed)
  // 540 - 720°: Exhaust (Piston moving up, exhaust valve open)
  const currentCycleAngle = isEngineRunning ? crankDeg : manualCrankAngle;
  let strokePhase: 'Intake' | 'Compression' | 'Power' | 'Exhaust' = 'Intake';
  if (currentCycleAngle >= 180 && currentCycleAngle < 360) strokePhase = 'Compression';
  else if (currentCycleAngle >= 360 && currentCycleAngle < 540) strokePhase = 'Power';
  else if (currentCycleAngle >= 540) strokePhase = 'Exhaust';

  const isSparkFiring = Math.abs(currentCycleAngle - 360) < 18 && sparkPlugHealth !== 'fouled';
  const pistonHeightNormalized = Math.cos(((currentCycleAngle % 360) * Math.PI) / 180); // -1 (BDC) to +1 (TDC)

  // ==========================================
  // 3. ELECTRICAL & MULTIMETER BENCH STATE
  // ==========================================
  const [meterMode, setMeterMode] = useState<'dc_volts' | 'resistance' | 'continuity'>('dc_volts');
  const [testPoint, setTestPoint] = useState<'battery_resting' | 'cranking' | 'stator_charging' | 'fuse_check'>('battery_resting');
  const [batteryHealth, setBatteryHealth] = useState<'healthy' | 'weak' | 'dead'>('healthy');

  // Compute multimeter display
  let meterReading = '12.65 V';
  let meterStatusText = 'Normal resting voltage (100% state of charge)';
  if (meterMode === 'dc_volts') {
    if (testPoint === 'battery_resting') {
      if (batteryHealth === 'healthy') {
        meterReading = '12.68 V';
        meterStatusText = 'Battery fully charged (>12.6V). Terminal voltage healthy.';
      } else if (batteryHealth === 'weak') {
        meterReading = '11.85 V';
        meterStatusText = 'Discharged / Sulfated battery (<12.0V). Needs charging or replacement.';
      } else {
        meterReading = '9.42 V';
        meterStatusText = 'Dead battery cell. Insufficient voltage to power ECU or starter.';
      }
    } else if (testPoint === 'cranking') {
      if (batteryHealth === 'healthy') {
        meterReading = '10.45 V';
        meterStatusText = 'Healthy crank voltage (>9.6V under 65A starter motor load).';
      } else {
        meterReading = '7.80 V';
        meterStatusText = 'Severe voltage drop under starter load! Starter solenoid clicks (tik-tik).';
      }
    } else if (testPoint === 'stator_charging') {
      meterReading = '14.35 V';
      meterStatusText = 'Regulator-Rectifier active @ 5,000 RPM. Charging within 14.0V–14.8V OEM spec.';
    } else if (testPoint === 'fuse_check') {
      meterReading = '12.60 V';
      meterStatusText = 'Main 15A fuse circuit intact. Full system battery bus voltage present.';
    }
  } else if (meterMode === 'resistance') {
    if (testPoint === 'fuse_check') {
      meterReading = '0.2 Ω';
      meterStatusText = 'Low resistance: fuse element intact, 0.0–0.4 ohms continuity.';
    } else {
      meterReading = 'O.L MΩ';
      meterStatusText = 'Open loop / high impedance.';
    }
  } else {
    meterReading = testPoint === 'fuse_check' ? 'BEEP (0.1 Ω)' : 'SILENT (O.L)';
    meterStatusText = testPoint === 'fuse_check' ? 'Audible continuity tone active' : 'Circuit open / high resistance';
  }

  return (
    <div className="space-y-6">
      {/* Simulation Lab Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 flex items-center gap-1">
              <FlaskConical className="w-3.5 h-3.5" />
              Workshop Simulator
            </span>
            <span className="text-xs font-medium text-slate-500">
              Interactive Small-Engine Diagnostic Benches
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            MotoClinica Laboratory Simulation
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Test and troubleshoot core scooter subsystems in real-time. Adjust engine RPM, change variator flyball weights, simulate common Philippine mechanic symptoms (<em>palyado sa arangkada</em>, belt slip, fouled spark, charging loss), and observe physical diagnostic readouts.
          </p>
        </div>

        {/* Bench Switcher Pills */}
        <div className="flex items-center gap-1.5 bg-slate-200/80 p-1.5 rounded-xl border border-slate-300 shadow-xs shrink-0">
          <button
            onClick={() => setActiveBench('cvt')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeBench === 'cvt' 
                ? 'bg-rose-600 text-white shadow-sm' 
                : 'text-slate-700 hover:text-slate-900 hover:bg-slate-300/60'
            }`}
          >
            <Disc className="w-3.5 h-3.5" />
            <span>CVT Dyno Bench</span>
          </button>
          <button
            onClick={() => setActiveBench('engine')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeBench === 'engine' 
                ? 'bg-rose-600 text-white shadow-sm' 
                : 'text-slate-700 hover:text-slate-900 hover:bg-slate-300/60'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>4-Stroke Engine</span>
          </button>
          <button
            onClick={() => setActiveBench('electrical')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeBench === 'electrical' 
                ? 'bg-rose-600 text-white shadow-sm' 
                : 'text-slate-700 hover:text-slate-900 hover:bg-slate-300/60'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Multimeter Bench</span>
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* BENCH 1: CVT TRANSMISSION & DYNO TEST BENCH                     */}
      {/* ============================================================== */}
      {activeBench === 'cvt' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Main Visualizer Card */}
          <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl overflow-hidden p-6 relative">
            <div className="flex flex-col lg:flex-row items-stretch justify-between gap-6">
              
              {/* Dynamic 2D Schematic Animation Canvas */}
              <div className="flex-1 bg-slate-900/90 rounded-xl border border-slate-800/80 p-5 flex flex-col justify-between relative overflow-hidden min-h-[340px]">
                {/* Visualizer Header */}
                <div className="flex items-center justify-between mb-4 z-10">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Continuously Variable Transmission Cutaway
                    </span>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-rose-400 border border-slate-700">
                    Ratio: {(2.8 - variatorTravel * 2.0).toFixed(2)}:1
                  </span>
                </div>

                {/* SVG Schematic of CVT Pulley Assembly */}
                <div className="relative w-full h-56 flex items-center justify-center my-auto">
                  <svg viewBox="0 0 600 240" className="w-full h-full max-w-xl">
                    {/* Background crankcase outline */}
                    <rect x="40" y="30" width="520" height="180" rx="30" fill="#090d16" stroke="#1e293b" strokeWidth="2" strokeDasharray="4 4" />
                    <text x="50" y="52" fill="#475569" fontSize="10" fontWeight="bold">CVT CRANKCASE CAVITY (DRY HOUSING)</text>

                    {/* V-BELT */}
                    {/* Path coordinates adjust based on variatorTravel */}
                    {/* Variator (Left): Low RPM radius = 28, High RPM radius = 62 */}
                    {/* Driven Pulley (Right): Low RPM radius = 64, High RPM radius = 32 */}
                    {(() => {
                      const r1 = 28 + variatorTravel * 34; // Variator belt radius
                      const r2 = 64 - variatorTravel * 32; // Driven pulley belt radius
                      const c1x = 160;
                      const c1y = 120;
                      const c2x = 440;
                      const c2y = 120;
                      const beltColor = cvtFaultWornBelt ? '#f59e0b' : '#38bdf8';

                      return (
                        <>
                          {/* Upper Belt Strand */}
                          <line 
                            x1={c1x} 
                            y1={c1y - r1} 
                            x2={c2x} 
                            y2={c2y - r2} 
                            stroke={beltColor} 
                            strokeWidth={cvtFaultWornBelt ? 5 : 8} 
                            strokeDasharray={isCvtRunning ? '8 6' : undefined}
                            className={isCvtRunning ? 'animate-pulse' : ''}
                          />
                          {/* Lower Belt Strand */}
                          <line 
                            x1={c1x} 
                            y1={c1y + r1} 
                            x2={c2x} 
                            y2={c2y + r2} 
                            stroke={beltColor} 
                            strokeWidth={cvtFaultWornBelt ? 5 : 8} 
                            strokeDasharray={isCvtRunning ? '8 6' : undefined}
                          />

                          {/* PRIMARY DRIVE PULLEY (VARIATOR) */}
                          <g transform={`translate(${c1x}, ${c1y})`}>
                            {/* Outer Sheave */}
                            <circle r="72" fill="#1e293b" stroke="#334155" strokeWidth="3" />
                            {/* Belt contact groove circle */}
                            <circle r={r1} fill="none" stroke="#0284c7" strokeWidth="2.5" />
                            {/* Crankshaft Center Nut */}
                            <circle r="18" fill="#475569" stroke="#64748b" strokeWidth="2" />
                            
                            {/* 6 Centrifugal Roller Weights (Flyballs) */}
                            {[0, 60, 120, 180, 240, 300].map((deg, i) => {
                              const rad = (deg * Math.PI) / 180;
                              // Rollers slide outward from r=24 to r=48 based on variatorTravel
                              const rollerDist = 24 + variatorTravel * 24;
                              const rx = Math.cos(rad) * rollerDist;
                              const ry = Math.sin(rad) * rollerDist;
                              const ballColor = cvtFaultRollers ? '#ef4444' : '#fbbf24';

                              return (
                                <g key={i}>
                                  <line x1="0" y1="0" x2={Math.cos(rad) * 52} y2={Math.sin(rad) * 52} stroke="#334155" strokeWidth="1.5" strokeDasharray="2 2" />
                                  <circle 
                                    cx={rx} 
                                    cy={ry} 
                                    r={cvtFaultRollers ? 7 : 8} 
                                    fill={ballColor} 
                                    stroke="#fff" 
                                    strokeWidth="1" 
                                  />
                                </g>
                              );
                            })}
                            <text x="0" y="94" fill="#94a3b8" fontSize="11" textAnchor="middle" fontWeight="bold">
                              VARIATOR PULLEY
                            </text>
                            <text x="0" y="108" fill="#64748b" fontSize="9" textAnchor="middle">
                              {cvtRollerWeight}g Rollers {cvtFaultRollers ? '(SQUARE/FLATTED)' : '(SMOOTH)'}
                            </text>
                          </g>

                          {/* SECONDARY DRIVEN PULLEY & CLUTCH BELL */}
                          <g transform={`translate(${c2x}, ${c2y})`}>
                            {/* Outer Clutch Bell */}
                            <circle 
                              r="76" 
                              fill={cvtFaultClutchGlaze ? '#450a0a' : '#1e293b'} 
                              stroke={cvtFaultClutchGlaze ? '#dc2626' : '#334155'} 
                              strokeWidth="3.5" 
                            />
                            {/* Secondary Sheave Belt Track */}
                            <circle r={r2} fill="none" stroke="#0284c7" strokeWidth="2.5" />
                            
                            {/* 3 Centrifugal Clutch Shoes */}
                            {[0, 120, 240].map((deg, i) => {
                              const rad = (deg * Math.PI) / 180;
                              // Shoes swing outward to touch bell at r=68 when engaged
                              const shoeDist = isClutchEngaged ? 54 : 46;
                              return (
                                <g key={i} transform={`rotate(${deg})`}>
                                  <rect 
                                    x="-14" 
                                    y={shoeDist - 8} 
                                    width="28" 
                                    height="12" 
                                    rx="3" 
                                    fill={isClutchEngaged ? (cvtFaultClutchGlaze ? '#ef4444' : '#10b981') : '#64748b'} 
                                    stroke="#fff" 
                                    strokeWidth="0.8" 
                                  />
                                </g>
                              );
                            })}

                            {/* Center Torque Spring Nut */}
                            <circle r="22" fill="#0f172a" stroke="#475569" strokeWidth="2" />
                            <text x="0" y="4" fill="#94a3b8" fontSize="9" textAnchor="middle" fontWeight="bold">
                              {cvtSpringStiffness} RPM
                            </text>
                            <text x="0" y="94" fill="#94a3b8" fontSize="11" textAnchor="middle" fontWeight="bold">
                              CLUTCH BELL & PULLEY
                            </text>
                            <text x="0" y="108" fill={isClutchEngaged ? '#10b981' : '#f59e0b'} fontSize="9" textAnchor="middle" fontWeight="bold">
                              {isClutchEngaged ? (cvtFaultClutchGlaze ? 'CLUTCH SLIPPING (GLAZED)' : 'CLUTCH LOCKED (DRIVING)') : 'CLUTCH DISENGAGED (IDLE)'}
                            </text>
                          </g>
                        </>
                      );
                    })()}
                  </svg>
                </div>

                {/* Status Bar inside Screen */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 flex flex-wrap items-center justify-between text-xs text-slate-300 gap-2">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-rose-400" />
                    <span>
                      {cvtRpm < engagementRpm 
                        ? 'Idling: Centrifugal clutch disengaged. Wheel is stationary.' 
                        : cvtFaultClutchGlaze 
                        ? 'Palyado / Slipping: Glazed clutch pads cannot bite bell firmly under load!' 
                        : variatorTravel > 0.8 
                        ? 'High-Speed Overdrive: Belt fully climbed variator lip.' 
                        : 'Progressive CVT Upshifting: Rollers overcoming torque spring resistance.'}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    Belt Travel: {Math.round(variatorTravel * 100)}%
                  </span>
                </div>
              </div>

              {/* Digital Dyno Gauges HUD */}
              <div className="w-full lg:w-72 flex flex-col justify-between gap-4">
                {/* Speedometer Gauge */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Simulated Road Speed
                  </div>
                  <div className="text-4xl font-extrabold text-white font-mono mt-1 tracking-tight flex items-baseline justify-center gap-1">
                    <span>{speedKmh}</span>
                    <span className="text-xs text-rose-400 font-sans font-bold">KM/H</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div 
                      className="bg-rose-500 h-full transition-all duration-150" 
                      style={{ width: `${(speedKmh / 120) * 100}%` }} 
                    />
                  </div>
                </div>

                {/* Tachometer RPM Display */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Engine Crankshaft Speed
                  </div>
                  <div className="text-3xl font-extrabold text-amber-400 font-mono mt-1 tracking-tight flex items-baseline justify-center gap-1">
                    <span>{cvtRpm}</span>
                    <span className="text-xs text-slate-400 font-sans font-bold">RPM</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                    <span>1.5k Idle</span>
                    <span className="text-amber-500">{engagementRpm}k Bite</span>
                    <span className="text-rose-500">8.5k Red</span>
                  </div>
                </div>

                {/* Thermal & Vibration Telemetry */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 uppercase font-bold">
                      <Thermometer className="w-3 h-3 text-orange-400" /> Belt Temp
                    </div>
                    <div className={`text-base font-bold font-mono mt-0.5 ${beltTemperature > 85 ? 'text-rose-400' : 'text-slate-200'}`}>
                      {beltTemperature}°C
                    </div>
                    <span className="text-[10px] text-slate-500">{beltTemperature > 85 ? 'Overheat' : 'Optimal'}</span>
                  </div>

                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 uppercase font-bold">
                      <Activity className="w-3 h-3 text-purple-400" /> Shudder Index
                    </div>
                    <div className={`text-base font-bold font-mono mt-0.5 ${vibrationIndex > 4.0 ? 'text-rose-400' : 'text-slate-200'}`}>
                      {vibrationIndex.toFixed(1)} <span className="text-[10px] font-sans">RMS</span>
                    </div>
                    <span className="text-[10px] text-slate-500">{vibrationIndex > 4.0 ? 'Palyado Warning' : 'Smooth'}</span>
                  </div>
                </div>

                {/* Quick DIY Guide Link */}
                <button
                  onClick={() => onOpenFixCard && onOpenFixCard(10)}
                  className="w-full bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition-all shadow-lg shadow-rose-900/30 flex items-center justify-center gap-1.5"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Open CVT Cleaning Fix Card (#10)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Dyno Workbench Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Throttle Control */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  1. Throttle Grip / RPM
                </span>
                <span className="text-xs font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                  {cvtRpm} RPM
                </span>
              </div>
              <input
                type="range"
                min="1500"
                max="8500"
                step="100"
                value={cvtRpm}
                onChange={(e) => setCvtRpm(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-rose-600 my-3"
              />
              <div className="flex justify-between gap-1">
                <button
                  onClick={() => setCvtRpm(1800)}
                  className="text-[11px] font-semibold px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 transition-colors"
                >
                  Idle (1.8k)
                </button>
                <button
                  onClick={() => setCvtRpm(3800)}
                  className="text-[11px] font-semibold px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 transition-colors"
                >
                  Cruising (3.8k)
                </button>
                <button
                  onClick={() => setCvtRpm(7500)}
                  className="text-[11px] font-semibold px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 transition-colors"
                >
                  Full Throttle (7.5k)
                </button>
              </div>
            </div>

            {/* Tuning Components Calibration */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-3">
                2. Tuning Weights & Torque Spring
              </span>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>Flyball Roller Weight:</span>
                    <span className="font-bold text-slate-900">{cvtRollerWeight} grams</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-xs">
                    {[11, 14, 18].map((w) => (
                      <button
                        key={w}
                        onClick={() => setCvtRollerWeight(w)}
                        className={`py-1 rounded border font-semibold ${
                          cvtRollerWeight === w 
                            ? 'bg-slate-900 text-white border-slate-900' 
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {w}g {w === 14 ? '(Stock)' : w < 14 ? '(Light)' : '(Heavy)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>Torque Center Spring:</span>
                    <span className="font-bold text-slate-900">{cvtSpringStiffness} RPM</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-xs">
                    {[1000, 1500, 2000].map((s) => (
                      <button
                        key={s}
                        onClick={() => setCvtSpringStiffness(s)}
                        className={`py-1 rounded border font-semibold ${
                          cvtSpringStiffness === s 
                            ? 'bg-slate-900 text-white border-slate-900' 
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {s} RPM
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Failure Mode Diagnostics */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-3">
                3. Simulate Real Workshop Faults
              </span>
              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cvtFaultRollers}
                    onChange={(e) => setCvtFaultRollers(e.target.checked)}
                    className="rounded text-rose-600 focus:ring-rose-500"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block">Flatted / Square Rollers</span>
                    <span className="text-[11px] text-slate-500">Causes erratic upshift & engine hesitation</span>
                  </div>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cvtFaultClutchGlaze}
                    onChange={(e) => setCvtFaultClutchGlaze(e.target.checked)}
                    className="rounded text-rose-600 focus:ring-rose-500"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block">Glazed / Greasy Clutch Bell</span>
                    <span className="text-[11px] text-slate-500">Severe shudder (palyado) on take-off & slip</span>
                  </div>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cvtFaultWornBelt}
                    onChange={(e) => setCvtFaultWornBelt(e.target.checked)}
                    className="rounded text-rose-600 focus:ring-rose-500"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block">Worn / Stretched V-Belt</span>
                    <span className="text-[11px] text-slate-500">Belt width worn below 18.5mm service limit</span>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* BENCH 2: 4-STROKE ENGINE COMBUSTION CYCLE LAB                  */}
      {/* ============================================================== */}
      {activeBench === 'engine' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl overflow-hidden p-6">
            <div className="flex flex-col lg:flex-row items-stretch justify-between gap-6">
              
              {/* Dynamic 4-Stroke Cylinder Schematic Canvas */}
              <div className="flex-1 bg-slate-900/90 rounded-xl border border-slate-800/80 p-5 flex flex-col justify-between relative min-h-[380px]">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      4-Stroke SOHC Single-Cylinder Cutaway
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                      strokePhase === 'Power' 
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse' 
                        : strokePhase === 'Intake' 
                        ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40' 
                        : strokePhase === 'Compression' 
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' 
                        : 'bg-purple-500/20 text-purple-400 border-purple-500/40'
                    }`}>
                      {strokePhase} STROKE ({Math.round(currentCycleAngle)}°)
                    </span>
                  </div>
                </div>

                {/* SVG Cutaway Diagram */}
                <div className="relative w-full h-64 flex items-center justify-center my-auto">
                  <svg viewBox="0 0 360 300" className="w-full h-full max-w-sm">
                    {/* Cylinder Sleeve Outer */}
                    <rect x="90" y="50" width="180" height="170" fill="#0b1120" stroke="#334155" strokeWidth="4" rx="6" />
                    {/* Cooling Fins on Cylinder Outer */}
                    {[70, 95, 120, 145, 170, 195].map((y, i) => (
                      <g key={i}>
                        <rect x="65" y={y} width="25" height="8" rx="2" fill="#475569" />
                        <rect x="270" y={y} width="25" height="8" rx="2" fill="#475569" />
                      </g>
                    ))}

                    {/* INTAKE VALVE (Left) */}
                    {/* Opens during Intake (0-180°) */}
                    {(() => {
                      const isIntakeOpen = strokePhase === 'Intake';
                      const valveLift = isIntakeOpen ? 12 : 0;
                      return (
                        <g transform={`translate(130, ${45 + valveLift})`}>
                          <line x1="0" y1="-25" x2="0" y2="10" stroke="#94a3b8" strokeWidth="4" />
                          <polygon points="-16,10 16,10 10,4 -10,4" fill={isIntakeOpen ? '#38bdf8' : '#64748b'} />
                          {isIntakeOpen && (
                            /* Incoming air-fuel mist */
                            <circle cx="0" cy="18" r="8" fill="#38bdf8" opacity="0.4" className="animate-ping" />
                          )}
                        </g>
                      );
                    })()}

                    {/* EXHAUST VALVE (Right) */}
                    {/* Opens during Exhaust (540-720°) */}
                    {(() => {
                      const isExhaustOpen = strokePhase === 'Exhaust';
                      const valveLift = isExhaustOpen ? 12 : 0;
                      return (
                        <g transform={`translate(230, ${45 + valveLift})`}>
                          <line x1="0" y1="-25" x2="0" y2="10" stroke="#94a3b8" strokeWidth="4" />
                          <polygon points="-16,10 16,10 10,4 -10,4" fill={isExhaustOpen ? '#f97316' : '#64748b'} />
                        </g>
                      );
                    })()}

                    {/* SPARK PLUG & IGNITION FLASH */}
                    <g transform="translate(180, 48)">
                      <rect x="-8" y="-30" width="16" height="25" fill="#f8fafc" stroke="#cbd5e1" />
                      <line x1="0" y1="-5" x2="0" y2="6" stroke="#94a3b8" strokeWidth="3" />
                      {isSparkFiring && (
                        <g>
                          <circle cx="0" cy="10" r="14" fill="#38bdf8" opacity="0.8" />
                          <circle cx="0" cy="10" r="24" fill="#fbbf24" opacity="0.5" className="animate-ping" />
                        </g>
                      )}
                    </g>

                    {/* COMBUSTION FLAME EFFECT DURING POWER STROKE */}
                    {strokePhase === 'Power' && (
                      <rect x="94" y="55" width="172" height="40" fill="url(#fireGradient)" opacity="0.75" />
                    )}
                    <defs>
                      <linearGradient id="fireGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ef4444" />
                        <stop offset="50%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#0b1120" stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    {/* PISTON */}
                    {/* Moves vertically: TDC = 65, BDC = 125 */}
                    {(() => {
                      const pistonY = 95 - pistonHeightNormalized * 30; // 65 (TDC) to 125 (BDC)
                      const crankPinX = 180 + Math.sin((currentCycleAngle * Math.PI) / 180) * 35;
                      const crankPinY = 230 + Math.cos((currentCycleAngle * Math.PI) / 180) * 35;

                      return (
                        <g>
                          {/* Connecting Rod */}
                          <line 
                            x1="180" 
                            y1={pistonY + 28} 
                            x2={crankPinX} 
                            y2={crankPinY} 
                            stroke="#cbd5e1" 
                            strokeWidth="8" 
                            strokeLinecap="round" 
                          />
                          {/* Piston Body */}
                          <rect x="94" y={pistonY} width="172" height="48" rx="4" fill="#334155" stroke="#475569" strokeWidth="2" />
                          {/* Compression Rings */}
                          <line x1="94" y1={pistonY + 8} x2="266" y2={pistonY + 8} stroke="#0ea5e9" strokeWidth="2" />
                          <line x1="94" y1={pistonY + 16} x2="266" y2={pistonY + 16} stroke="#0ea5e9" strokeWidth="2" />
                          {/* Wrist Pin */}
                          <circle cx="180" cy={pistonY + 28} r="8" fill="#94a3b8" />
                          
                          {/* Crankshaft Counterweight Web */}
                          <circle cx="180" cy="230" r="48" fill="#1e293b" stroke="#334155" strokeWidth="3" />
                          <circle cx={crankPinX} cy={crankPinY} r="9" fill="#f59e0b" />
                        </g>
                      );
                    })()}
                  </svg>
                </div>

                {/* Stroke Explanation Footer */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3 text-xs text-slate-300">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-white uppercase text-[11px]">
                      {strokePhase === 'Intake' && '1. Intake Stroke: Piston moves down, creating vacuum. Intake valve opens to admit atomized fuel/air.'}
                      {strokePhase === 'Compression' && '2. Compression Stroke: Both valves shut tight. Piston rushes upward, compressing mixture to 11.0:1 ratio.'}
                      {strokePhase === 'Power' && '3. Power (Combustion) Stroke: Spark plug ignites compressed fuel at TDC. Rapid gas expansion forces piston down.'}
                      {strokePhase === 'Exhaust' && '4. Exhaust Stroke: Exhaust valve unseats. Ascending piston expels burned gases through exhaust header.'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Engine Speed: {engineRpm} RPM &bull; Valve Timing: SOHC Chain-Driven &bull; Displacement: 124.9cc
                  </div>
                </div>
              </div>

              {/* Engine Telemetry & Controls */}
              <div className="w-full lg:w-80 flex flex-col justify-between gap-4">
                <div className="bg-white/5 border border-slate-800 rounded-xl p-4">
                  <div className="text-xs font-bold uppercase text-slate-400 mb-2">
                    Engine Speed Control
                  </div>
                  <div className="flex items-center justify-between font-mono mb-2">
                    <span className="text-2xl font-bold text-white">{engineRpm}</span>
                    <span className="text-xs text-rose-400">RPM</span>
                  </div>
                  <input
                    type="range"
                    min="800"
                    max="8000"
                    step="100"
                    value={engineRpm}
                    onChange={(e) => setEngineRpm(Number(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-600 mb-2"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsEngineRunning(!isEngineRunning)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
                        isEngineRunning ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {isEngineRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isEngineRunning ? 'Freeze Cycle' : 'Run Cycle'}</span>
                    </button>
                  </div>
                </div>

                {/* Diagnostic Malfunctions Selector */}
                <div className="bg-white/5 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="text-xs font-bold uppercase text-slate-400">
                    Engine Diagnostics & Faults
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-300 block mb-1 font-semibold">Spark Plug Condition:</span>
                    <div className="grid grid-cols-3 gap-1 text-[11px]">
                      {(['good', 'fouled', 'worn_gap'] as const).map((s) => (
                        <button
                          key={s}
                          onClick={() => setSparkPlugHealth(s)}
                          className={`py-1 rounded border font-semibold ${
                            sparkPlugHealth === s 
                              ? 'bg-rose-600 text-white border-rose-500' 
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                          }`}
                        >
                          {s === 'good' ? 'Optimal' : s === 'fouled' ? 'Fouled' : 'Wide Gap'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-300 block mb-1 font-semibold">Engine Lubricant Level:</span>
                    <div className="grid grid-cols-3 gap-1 text-[11px]">
                      {(['normal', 'low', 'empty'] as const).map((l) => (
                        <button
                          key={l}
                          onClick={() => setEngineOilLevel(l)}
                          className={`py-1 rounded border font-semibold ${
                            engineOilLevel === l 
                              ? 'bg-amber-600 text-white border-amber-500' 
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                          }`}
                        >
                          {l === 'normal' ? '0.8L Full' : l === 'low' ? 'Low Level' : 'Critically Low'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Direct Action Guide */}
                <button
                  onClick={() => onOpenFixCard && onOpenFixCard(5)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition-all border border-slate-700 flex items-center justify-center gap-1.5"
                >
                  <Wrench className="w-3.5 h-3.5 text-rose-400" />
                  <span>Inspect Spark Plug Guide (#5)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* BENCH 3: ELECTRICAL & MULTIMETER DIAGNOSTIC BENCH              */}
      {/* ============================================================== */}
      {activeBench === 'electrical' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl overflow-hidden p-6">
            <div className="flex flex-col lg:flex-row items-stretch justify-between gap-6">
              
              {/* Digital Automotive Multimeter Device Display */}
              <div className="flex-1 bg-slate-900/90 rounded-xl border border-slate-800 p-6 flex flex-col justify-between min-h-[340px]">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold uppercase tracking-wider text-white">
                      Digital Workshop Multimeter Test Probe
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    CAT III 600V Auto-Ranging
                  </span>
                </div>

                {/* Large 7-Segment LCD Multimeter Readout */}
                <div className="my-8 bg-emerald-950/40 border-2 border-emerald-900/60 rounded-xl p-6 text-center shadow-inner">
                  <div className="text-5xl sm:text-6xl font-extrabold font-mono text-emerald-400 tracking-wider">
                    {meterReading}
                  </div>
                  <div className="text-xs text-emerald-300 font-medium mt-3">
                    {meterStatusText}
                  </div>
                </div>

                {/* Multimeter Mode Selector Dial */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-slate-800">
                  <button
                    onClick={() => setMeterMode('dc_volts')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      meterMode === 'dc_volts' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    DC Voltage (V⎓)
                  </button>
                  <button
                    onClick={() => setMeterMode('resistance')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      meterMode === 'resistance' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Resistance (Ω)
                  </button>
                  <button
                    onClick={() => setMeterMode('continuity')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      meterMode === 'continuity' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Continuity (Buzzer)
                  </button>
                </div>
              </div>

              {/* Electrical Circuit Test Points */}
              <div className="w-full lg:w-80 flex flex-col justify-between gap-4">
                <div className="bg-white/5 border border-slate-800 rounded-xl p-4">
                  <span className="text-xs font-bold uppercase text-slate-400 block mb-3">
                    Select Test Point
                  </span>
                  <div className="space-y-2 text-xs">
                    {[
                      { id: 'battery_resting', label: '1. Battery Key-Off Voltage', sub: 'Resting state of charge test' },
                      { id: 'cranking', label: '2. Starter Cranking Voltage', sub: 'Tests battery under 65A starter load' },
                      { id: 'stator_charging', label: '3. Stator / Rectifier Charging', sub: 'Measures regulated DC @ 5,000 RPM' },
                      { id: 'fuse_check', label: '4. Main 15A Blade Fuse', sub: 'Inspects continuity through fuse link' },
                    ].map((pt) => (
                      <button
                        key={pt.id}
                        onClick={() => setTestPoint(pt.id as any)}
                        className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                          testPoint === pt.id 
                            ? 'bg-rose-600/20 border-rose-500 text-white' 
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <strong className="block text-white text-xs">{pt.label}</strong>
                        <span className="text-[11px] text-slate-400">{pt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Battery Health Selector */}
                <div className="bg-white/5 border border-slate-800 rounded-xl p-4">
                  <span className="text-xs font-bold uppercase text-slate-400 block mb-2">
                    Simulate Battery Cell Health
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 text-xs">
                    {(['healthy', 'weak', 'dead'] as const).map((b) => (
                      <button
                        key={b}
                        onClick={() => setBatteryHealth(b)}
                        className={`py-1.5 rounded border font-semibold ${
                          batteryHealth === b 
                            ? 'bg-rose-600 text-white border-rose-500' 
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}
                      >
                        {b.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Direct Action Guide */}
                <button
                  onClick={() => onOpenFixCard && onOpenFixCard(8)}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition-all shadow-lg shadow-rose-900/30 flex items-center justify-center gap-1.5"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Open Battery Maintenance Guide (#8)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
