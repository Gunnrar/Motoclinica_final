export interface TriageRule {
  id: string;
  system: 'CVT' | 'engine' | 'electrical' | 'brakes' | 'chassis';
  symptomKey: string;
  symptomTitle: string;
  symptomDesc: string;
  recommendedCardId: number;
}

export const DEFAULT_TRIAGE_RULES: TriageRule[] = [
  // 1. CVT / DRIVETRAIN
  {
    id: 'triage-cvt-1',
    system: 'CVT',
    symptomKey: 'shudder',
    symptomTitle: 'Shuddering / Vibrating during take-off (Palyado / Nanginginig)',
    symptomDesc: 'Scooter shakes violently when opening throttle from stop due to clutch dust, glazed bell, or flat rollers.',
    recommendedCardId: 10
  },
  {
    id: 'triage-cvt-2',
    system: 'CVT',
    symptomKey: 'belt',
    symptomTitle: 'Loss of top-end speed or whining noise from transmission',
    symptomDesc: 'Drive belt width wear, cracking teeth, worn torque spring, or variator guide slide wear.',
    recommendedCardId: 11
  },

  // 2. ENGINE & LUBRICATION
  {
    id: 'triage-eng-1',
    system: 'engine',
    symptomKey: 'oil_change',
    symptomTitle: 'Scheduled 4-stroke engine oil replacement (1,500km–2,000km)',
    symptomDesc: 'Crankcase oil drain, strainer inspection, and fresh JASO MB lubricant replenishment.',
    recommendedCardId: 3
  },
  {
    id: 'triage-eng-2',
    system: 'engine',
    symptomKey: 'oil_level',
    symptomTitle: 'Checking dipstick oil volume and clarity before daily commute',
    symptomDesc: 'Verify crosshatch level and inspect oil dark soot contamination to prevent dry-seizure.',
    recommendedCardId: 2
  },
  {
    id: 'triage-eng-3',
    system: 'engine',
    symptomKey: 'air_filter',
    symptomTitle: 'Sluggish throttle response or heavy fuel consumption',
    symptomDesc: 'Clogged viscous paper air filter cartridge restricting airflow into throttle body.',
    recommendedCardId: 4
  },
  {
    id: 'triage-eng-4',
    system: 'engine',
    symptomKey: 'leaks',
    symptomTitle: 'Puddle drops or oily residue beneath the engine crankcase',
    symptomDesc: 'Checking for engine oil, gear oil, coolant weep hole, or fuel line seepage.',
    recommendedCardId: 15
  },

  // 3. ELECTRICAL & IGNITION
  {
    id: 'triage-elec-1',
    system: 'electrical',
    symptomKey: 'spark',
    symptomTitle: 'Hard starting, cold-start hesitation, or ignition misfires',
    symptomDesc: 'Fouled electrode tip or out-of-spec spark plug gap (0.8–0.9mm).',
    recommendedCardId: 5
  },
  {
    id: 'triage-elec-2',
    system: 'electrical',
    symptomKey: 'battery',
    symptomTitle: 'Starter motor clicking or instrument cluster resetting',
    symptomDesc: 'Corroded battery terminal posts, loose clamp screws, or low terminal voltage under load.',
    recommendedCardId: 8
  },
  {
    id: 'triage-elec-3',
    system: 'electrical',
    symptomKey: 'fuse',
    symptomTitle: 'Complete loss of electrical power, dead horn, or dead lights',
    symptomDesc: 'Blown automotive mini-blade fuse in main or sub-fuse box from circuit overload.',
    recommendedCardId: 9
  },

  // 4. BRAKES & HYDRAULIC
  {
    id: 'triage-brk-1',
    system: 'brakes',
    symptomKey: 'brake_noise',
    symptomTitle: 'Squealing / Grinding sound or excessive lever travel',
    symptomDesc: 'Testing front hydraulic and rear drum lever free play and brake pad wear limits.',
    recommendedCardId: 6
  },
  {
    id: 'triage-brk-2',
    system: 'brakes',
    symptomKey: 'brake_fluid',
    symptomTitle: 'Spongy front brake lever or dark fluid in sight glass',
    symptomDesc: 'Inspecting master cylinder sight glass level and DOT 4 clarity for moisture contamination.',
    recommendedCardId: 7
  },

  // 5. CHASSIS & TIRES
  {
    id: 'triage-chs-1',
    system: 'chassis',
    symptomKey: 'tire',
    symptomTitle: 'Wandering steering, heavy cornering feel, or poor fuel economy',
    symptomDesc: 'Under-inflated pneumatic tires, low PSI, or center tread groove wear.',
    recommendedCardId: 1
  }
];
