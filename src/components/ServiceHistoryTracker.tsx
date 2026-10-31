import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  Calendar, 
  Gauge, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ArrowRight, 
  FileText, 
  RotateCcw, 
  Filter, 
  Droplets, 
  Cog, 
  ShieldCheck, 
  Bike, 
  Edit3, 
  X, 
  Download, 
  Check, 
  ExternalLink,
  ChevronRight,
  Info
} from 'lucide-react';

export type ServiceCategory = 
  | 'oil_change' 
  | 'cvt_cleaning' 
  | 'gear_oil' 
  | 'drive_belt' 
  | 'spark_plug' 
  | 'air_filter' 
  | 'brakes' 
  | 'general';

export interface ServiceRecord {
  id: string;
  category: ServiceCategory;
  customTitle?: string;
  date: string; // YYYY-MM-DD
  mileageKm: number;
  brandOrParts: string;
  notes?: string;
  servicedBy: 'diy' | 'shop';
  shopName?: string;
  costPhp?: number;
  fixCardId?: number;
  createdAt: number;
}

export interface ScooterProfile {
  scooterModel: string;
  nickname: string;
  plateNumber: string;
  currentOdometerKm: number;
  lastUpdatedDate: string;
  oilIntervalKm: number;
  cvtIntervalKm: number;
  gearOilIntervalKm: number;
  beltIntervalKm: number;
}

const STORAGE_PROFILE_KEY = 'motoclinica_scooter_profile';
const STORAGE_RECORDS_KEY = 'motoclinica_service_history';

const POPULAR_SCOOTERS = [
  'Honda Click 125i',
  'Honda Click 150i / 160',
  'Honda Beat 110',
  'Honda PCX 160',
  'Honda ADV 160',
  'Yamaha Mio i125 / M3',
  'Yamaha Aerox 155',
  'Yamaha NMAX 155',
  'Yamaha Fazzio 125',
  'Suzuki Burgman Street 125',
  'Custom / Other Scooter'
];

const DEFAULT_PROFILE: ScooterProfile = {
  scooterModel: 'Honda Click 125i',
  nickname: 'Daily Commuter',
  plateNumber: 'ABC 1234',
  currentOdometerKm: 14250,
  lastUpdatedDate: new Date().toISOString().split('T')[0],
  oilIntervalKm: 2000,
  cvtIntervalKm: 6000,
  gearOilIntervalKm: 6000,
  beltIntervalKm: 20000,
};

const DEFAULT_RECORDS: ServiceRecord[] = [
  {
    id: 'rec-1',
    category: 'oil_change',
    date: '2026-08-20',
    mileageKm: 13500,
    brandOrParts: 'Honda 4T Scooter JASO MB 10W-30 (800ml)',
    notes: 'Replaced crankcase engine oil. Cleaned oil strainer screen mesh and replaced copper washer. Dipstick checked halfway up hash marks.',
    servicedBy: 'diy',
    costPhp: 280,
    fixCardId: 2,
    createdAt: Date.now() - 30 * 24 * 3600 * 1000,
  },
  {
    id: 'rec-2',
    category: 'cvt_cleaning',
    date: '2026-07-15',
    mileageKm: 11800,
    brandOrParts: 'Brake cleaner spray, 400-grit sandpaper, 3x OEM slide pieces',
    notes: 'Deglazed clutch bell inner lining, inspected 6 flyball roller weights (no flat spots), wiped variator tracks clean of belt dust. Shudder at take-off eliminated.',
    servicedBy: 'diy',
    costPhp: 150,
    fixCardId: 10,
    createdAt: Date.now() - 65 * 24 * 3600 * 1000,
  },
  {
    id: 'rec-3',
    category: 'gear_oil',
    date: '2026-07-15',
    mileageKm: 11800,
    brandOrParts: 'Honda Scooter Gear Oil SAE 80W-90 (120ml tube)',
    notes: 'Final drive gear case drained and refilled alongside 12,000km major CVT cleaning.',
    servicedBy: 'diy',
    costPhp: 90,
    fixCardId: 15,
    createdAt: Date.now() - 65 * 24 * 3600 * 1000,
  }
];

const CATEGORY_META: Record<ServiceCategory, { label: string; icon: React.ComponentType<{ className?: string }>; color: string; defaultInterval: number; fixCardId?: number }> = {
  oil_change: {
    label: 'Engine Oil Change',
    icon: Droplets,
    color: 'amber',
    defaultInterval: 2000,
    fixCardId: 2
  },
  cvt_cleaning: {
    label: 'CVT Cleaning & Inspection',
    icon: Cog,
    color: 'sky',
    defaultInterval: 6000,
    fixCardId: 10
  },
  gear_oil: {
    label: 'Final Drive Gear Oil',
    icon: Droplets,
    color: 'emerald',
    defaultInterval: 6000,
    fixCardId: 15
  },
  drive_belt: {
    label: 'CVT Drive Belt Replacement',
    icon: Wrench,
    color: 'rose',
    defaultInterval: 20000,
    fixCardId: 11
  },
  spark_plug: {
    label: 'Spark Plug Replacement',
    icon: Gauge,
    color: 'purple',
    defaultInterval: 10000,
  },
  air_filter: {
    label: 'Air Filter Element',
    icon: ShieldCheck,
    color: 'teal',
    defaultInterval: 12000,
    fixCardId: 3
  },
  brakes: {
    label: 'Brake Pads & Fluid',
    icon: AlertTriangle,
    color: 'indigo',
    defaultInterval: 10000,
    fixCardId: 6
  },
  general: {
    label: 'General Maintenance / Repair',
    icon: Wrench,
    color: 'slate',
    defaultInterval: 5000,
  }
};

interface ServiceHistoryTrackerProps {
  onOpenFixCard?: (cardId: number) => void;
  currentUser?: {
    id: number;
    name: string;
    email: string;
    role?: string;
    skillTier?: string;
    scooterModel?: string;
  } | null;
}

export const ServiceHistoryTracker: React.FC<ServiceHistoryTrackerProps> = ({ onOpenFixCard, currentUser }) => {
  // Compute user-isolated storage keys so each rider has their own separate private records
  const userKey = currentUser ? `user_${currentUser.id}_` : 'guest_';
  const profileStorageKey = `motoclinica_${userKey}scooter_profile`;
  const recordsStorageKey = `motoclinica_${userKey}service_history`;

  const getUserDefaultProfile = (): ScooterProfile => ({
    scooterModel: currentUser?.scooterModel || 'Honda Click 125i',
    nickname: currentUser?.name ? `${currentUser.name.split(' ')[0]}'s Ride` : 'Daily Commuter',
    plateNumber: 'ABC 1234',
    currentOdometerKm: 14250,
    lastUpdatedDate: new Date().toISOString().split('T')[0],
    oilIntervalKm: 2000,
    cvtIntervalKm: 6000,
    gearOilIntervalKm: 6000,
    beltIntervalKm: 20000,
  });

  // 1. User-isolated Local Storage State
  const [profile, setProfile] = useState<ScooterProfile>(() => {
    try {
      const saved = localStorage.getItem(profileStorageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed reading scooter profile from localStorage', e);
    }
    return getUserDefaultProfile();
  });

  const [records, setRecords] = useState<ServiceRecord[]>(() => {
    try {
      const saved = localStorage.getItem(recordsStorageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed reading service records from localStorage', e);
    }
    return DEFAULT_RECORDS;
  });

  // Reload isolated data when currentUser changes
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(profileStorageKey);
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      } else {
        setProfile(getUserDefaultProfile());
      }

      const savedRecords = localStorage.getItem(recordsStorageKey);
      if (savedRecords) {
        setRecords(JSON.parse(savedRecords));
      } else {
        setRecords(DEFAULT_RECORDS);
      }
    } catch (e) {
      console.error('Failed reloading user-isolated records', e);
    }
  }, [profileStorageKey, recordsStorageKey]);

  // 2. Modals & Form State
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isOdoModalOpen, setIsOdoModalOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);

  // Form input fields
  const [formCategory, setFormCategory] = useState<ServiceCategory>('oil_change');
  const [formCustomTitle, setFormCustomTitle] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formMileage, setFormMileage] = useState<number>(profile.currentOdometerKm);
  const [formBrandParts, setFormBrandParts] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formServicedBy, setFormServicedBy] = useState<'diy' | 'shop'>('diy');
  const [formShopName, setFormShopName] = useState('');
  const [formCost, setFormCost] = useState<string>('');

  // Profile Edit fields
  const [tempModel, setTempModel] = useState(profile.scooterModel);
  const [tempNickname, setTempNickname] = useState(profile.nickname);
  const [tempPlate, setTempPlate] = useState(profile.plateNumber);
  const [tempOilInterval, setTempOilInterval] = useState(profile.oilIntervalKm);
  const [tempCvtInterval, setTempCvtInterval] = useState(profile.cvtIntervalKm);

  // Odometer Quick Update field
  const [tempOdo, setTempOdo] = useState<number>(profile.currentOdometerKm);

  // Synchronize to user-isolated localStorage
  useEffect(() => {
    try {
      localStorage.setItem(profileStorageKey, JSON.stringify(profile));
    } catch (e) {
      console.error('Failed saving profile to localStorage', e);
    }
  }, [profile, profileStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(recordsStorageKey, JSON.stringify(records));
    } catch (e) {
      console.error('Failed saving records to localStorage', e);
    }
  }, [records, recordsStorageKey]);

  // Calculations for specific maintenance services
  const getLatestService = (category: ServiceCategory): ServiceRecord | null => {
    const matching = records.filter(r => r.category === category);
    if (matching.length === 0) return null;
    return matching.sort((a, b) => {
      if (b.mileageKm !== a.mileageKm) return b.mileageKm - a.mileageKm;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    })[0];
  };

  const getServiceStatus = (category: ServiceCategory, intervalKm: number) => {
    const latest = getLatestService(category);
    if (!latest) {
      return {
        hasRecord: false,
        lastDate: 'Never logged',
        lastKm: 0,
        kmSince: 0,
        kmRemaining: intervalKm,
        percent: 0,
        status: 'unlogged' as const,
        label: 'No log yet',
        colorClass: 'text-slate-400 bg-slate-100 border-slate-200',
      };
    }

    const kmSince = Math.max(0, profile.currentOdometerKm - latest.mileageKm);
    const kmRemaining = intervalKm - kmSince;
    const percent = Math.min(100, Math.max(0, Math.round((kmSince / intervalKm) * 100)));

    let status: 'good' | 'due_soon' | 'overdue' = 'good';
    let label = `${kmRemaining.toLocaleString()} km remaining`;
    let colorClass = 'text-emerald-700 bg-emerald-50 border-emerald-200';

    if (kmRemaining <= 0) {
      status = 'overdue';
      label = `OVERDUE by ${Math.abs(kmRemaining).toLocaleString()} km`;
      colorClass = 'text-rose-700 bg-rose-50 border-rose-200 animate-pulse';
    } else if (kmRemaining <= 300) {
      status = 'due_soon';
      label = `Due soon (${kmRemaining.toLocaleString()} km left)`;
      colorClass = 'text-amber-700 bg-amber-50 border-amber-200';
    }

    return {
      hasRecord: true,
      lastDate: latest.date,
      lastKm: latest.mileageKm,
      kmSince,
      kmRemaining,
      percent,
      status,
      label,
      colorClass,
      recordId: latest.id
    };
  };

  const oilStatus = getServiceStatus('oil_change', profile.oilIntervalKm);
  const cvtStatus = getServiceStatus('cvt_cleaning', profile.cvtIntervalKm);
  const gearOilStatus = getServiceStatus('gear_oil', profile.gearOilIntervalKm);
  const beltStatus = getServiceStatus('drive_belt', profile.beltIntervalKm);

  // Open Log Modal preconfigured
  const openNewLogModal = (category: ServiceCategory = 'oil_change') => {
    setEditingRecordId(null);
    setFormCategory(category);
    setFormCustomTitle('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormMileage(profile.currentOdometerKm);
    setFormBrandParts(
      category === 'oil_change' 
        ? 'Honda 4T Scooter JASO MB 10W-30 (800ml)' 
        : category === 'cvt_cleaning' 
        ? 'Brake cleaner, deglazing sandpaper, 3x slide pieces'
        : category === 'gear_oil'
        ? 'Honda Gear Oil SAE 80W-90 (120ml)'
        : category === 'drive_belt'
        ? 'OEM Drive Belt (Spec width 19.5mm)'
        : ''
    );
    setFormNotes('');
    setFormServicedBy('diy');
    setFormShopName('');
    setFormCost('');
    setIsLogModalOpen(true);
  };

  // Open Log Modal to edit existing record
  const openEditLogModal = (record: ServiceRecord) => {
    setEditingRecordId(record.id);
    setFormCategory(record.category);
    setFormCustomTitle(record.customTitle || '');
    setFormDate(record.date);
    setFormMileage(record.mileageKm);
    setFormBrandParts(record.brandOrParts || '');
    setFormNotes(record.notes || '');
    setFormServicedBy(record.servicedBy);
    setFormShopName(record.shopName || '');
    setFormCost(record.costPhp ? record.costPhp.toString() : '');
    setIsLogModalOpen(true);
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();

    const costNum = formCost ? parseFloat(formCost) : undefined;
    const fixCardId = CATEGORY_META[formCategory]?.fixCardId;

    if (editingRecordId) {
      // Update existing record
      setRecords(prev => prev.map(r => {
        if (r.id === editingRecordId) {
          return {
            ...r,
            category: formCategory,
            customTitle: formCategory === 'general' ? formCustomTitle : undefined,
            date: formDate,
            mileageKm: Number(formMileage),
            brandOrParts: formBrandParts,
            notes: formNotes,
            servicedBy: formServicedBy,
            shopName: formServicedBy === 'shop' ? formShopName : undefined,
            costPhp: costNum,
            fixCardId
          };
        }
        return r;
      }));
    } else {
      // Create new record
      const newRecord: ServiceRecord = {
        id: `rec-${Date.now()}`,
        category: formCategory,
        customTitle: formCategory === 'general' ? formCustomTitle : undefined,
        date: formDate,
        mileageKm: Number(formMileage),
        brandOrParts: formBrandParts,
        notes: formNotes,
        servicedBy: formServicedBy,
        shopName: formServicedBy === 'shop' ? formShopName : undefined,
        costPhp: costNum,
        fixCardId,
        createdAt: Date.now()
      };
      setRecords(prev => [newRecord, ...prev]);
    }

    // If logged mileage exceeds current odometer, update odometer automatically
    if (Number(formMileage) > profile.currentOdometerKm) {
      setProfile(prev => ({
        ...prev,
        currentOdometerKm: Number(formMileage),
        lastUpdatedDate: formDate
      }));
    }

    setIsLogModalOpen(false);
  };

  const handleDeleteRecord = (id: string) => {
    if (window.confirm('Delete this service record? This action cannot be undone.')) {
      setRecords(prev => prev.filter(r => r.id !== id));
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile(prev => ({
      ...prev,
      scooterModel: tempModel,
      nickname: tempNickname,
      plateNumber: tempPlate,
      oilIntervalKm: Number(tempOilInterval) || 2000,
      cvtIntervalKm: Number(tempCvtInterval) || 6000,
    }));
    setIsProfileModalOpen(false);
  };

  const handleSaveOdometer = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempOdo >= 0) {
      setProfile(prev => ({
        ...prev,
        currentOdometerKm: Number(tempOdo),
        lastUpdatedDate: new Date().toISOString().split('T')[0]
      }));
      setIsOdoModalOpen(false);
    }
  };

  const handleResetToDefaults = () => {
    if (window.confirm('Reset all service records and scooter profile to standard factory demo data?')) {
      setProfile(DEFAULT_PROFILE);
      setRecords(DEFAULT_RECORDS);
    }
  };

  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ profile, records }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `motoclinica_service_history_${profile.scooterModel.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Filtered list of records
  const filteredRecords = records
    .filter(record => {
      if (filterCategory !== 'all' && record.category !== filterCategory) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchTitle = (record.customTitle || CATEGORY_META[record.category]?.label || '').toLowerCase().includes(q);
        const matchBrand = (record.brandOrParts || '').toLowerCase().includes(q);
        const matchNotes = (record.notes || '').toLowerCase().includes(q);
        const matchShop = (record.shopName || '').toLowerCase().includes(q);
        if (!matchTitle && !matchBrand && !matchNotes && !matchShop) return false;
      }
      return true;
    })
    .sort((a, b) => {
      // Sort primarily by mileage descending, then date descending
      if (b.mileageKm !== a.mileageKm) return b.mileageKm - a.mileageKm;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

  return (
    <div className="space-y-8" id="service-history-tracker-view">
      {/* 1. Header & Scooter Profile Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 flex-shrink-0">
              <Bike className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  {profile.scooterModel}
                </h2>
                {profile.nickname && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    {profile.nickname}
                  </span>
                )}
                {profile.plateNumber && (
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-amber-400">
                    {profile.plateNumber}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Local Storage Maintenance Diary &bull; Automatic Scooter Interval Calibrations
              </p>
            </div>
          </div>

          {/* Odometer & Quick Log Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Odometer Capsule */}
            <div 
              onClick={() => {
                setTempOdo(profile.currentOdometerKm);
                setIsOdoModalOpen(true);
              }}
              className="bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3.5 py-2 rounded-lg cursor-pointer transition-colors flex items-center gap-2.5 group"
              title="Click to update odometer"
            >
              <Gauge className="w-4 h-4 text-slate-500 group-hover:text-slate-900 transition-colors" />
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400 leading-none">Odometer</div>
                <div className="text-base font-extrabold font-mono text-slate-900 leading-tight">
                  {profile.currentOdometerKm.toLocaleString()} <span className="text-xs font-sans font-normal text-slate-500">km</span>
                </div>
              </div>
              <Edit3 className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Edit Profile Button */}
            <button
              onClick={() => {
                setTempModel(profile.scooterModel);
                setTempNickname(profile.nickname);
                setTempPlate(profile.plateNumber);
                setTempOilInterval(profile.oilIntervalKm);
                setTempCvtInterval(profile.cvtIntervalKm);
                setIsProfileModalOpen(true);
              }}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors flex items-center gap-1.5"
              title="Configure Scooter Model and Service Intervals"
            >
              <Wrench className="w-3.5 h-3.5 text-slate-500" />
              <span>Settings</span>
            </button>

            {/* Log New Service Button */}
            <button
              id="btn-log-new-service-main"
              onClick={() => openNewLogModal('oil_change')}
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Maintenance</span>
            </button>
          </div>
        </div>

        {/* 2. Top Metric Trackers: Oil Change & CVT Cleaning Prominence */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6">
          {/* Engine Oil Tracker */}
          <div className="border border-slate-200 rounded-xl p-5 bg-gradient-to-br from-amber-50/40 via-white to-white relative overflow-hidden">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center">
                  <Droplets className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Engine Oil Change
                  </h3>
                  <p className="text-xs text-slate-500">
                    Recommended every {profile.oilIntervalKm.toLocaleString()} km (JASO MB 4T)
                  </p>
                </div>
              </div>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${oilStatus.colorClass}`}>
                {oilStatus.label}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="my-3">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Traveled: <strong>{oilStatus.kmSince.toLocaleString()} km</strong></span>
                <span>Interval: {profile.oilIntervalKm.toLocaleString()} km</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div 
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    oilStatus.status === 'overdue' 
                      ? 'bg-rose-600' 
                      : oilStatus.status === 'due_soon' 
                      ? 'bg-amber-500' 
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, oilStatus.percent)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Last done: <strong>{oilStatus.lastDate}</strong> ({oilStatus.lastKm.toLocaleString()} km)</span>
              </div>
              <div className="flex items-center gap-2">
                {onOpenFixCard && (
                  <button
                    onClick={() => onOpenFixCard(2)}
                    className="text-amber-700 hover:text-amber-800 font-semibold flex items-center gap-1 hover:underline"
                  >
                    View DIY Guide &rarr;
                  </button>
                )}
                <button
                  onClick={() => openNewLogModal('oil_change')}
                  className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white font-medium shadow-xs"
                >
                  Log Oil Change
                </button>
              </div>
            </div>
          </div>

          {/* CVT Cleaning & Inspection Tracker */}
          <div className="border border-slate-200 rounded-xl p-5 bg-gradient-to-br from-sky-50/40 via-white to-white relative overflow-hidden">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-sky-100 border border-sky-300 text-sky-800 flex items-center justify-center">
                  <Cog className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    CVT Cleaning & Inspection
                  </h3>
                  <p className="text-xs text-slate-500">
                    Recommended every {profile.cvtIntervalKm.toLocaleString()} km (Bell, Rollers, Belt)
                  </p>
                </div>
              </div>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${cvtStatus.colorClass}`}>
                {cvtStatus.label}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="my-3">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Traveled: <strong>{cvtStatus.kmSince.toLocaleString()} km</strong></span>
                <span>Interval: {profile.cvtIntervalKm.toLocaleString()} km</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div 
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    cvtStatus.status === 'overdue' 
                      ? 'bg-rose-600' 
                      : cvtStatus.status === 'due_soon' 
                      ? 'bg-amber-500' 
                      : 'bg-sky-500'
                  }`}
                  style={{ width: `${Math.min(100, cvtStatus.percent)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Last done: <strong>{cvtStatus.lastDate}</strong> ({cvtStatus.lastKm.toLocaleString()} km)</span>
              </div>
              <div className="flex items-center gap-2">
                {onOpenFixCard && (
                  <button
                    onClick={() => onOpenFixCard(10)}
                    className="text-sky-700 hover:text-sky-800 font-semibold flex items-center gap-1 hover:underline"
                  >
                    View DIY Guide &rarr;
                  </button>
                )}
                <button
                  onClick={() => openNewLogModal('cvt_cleaning')}
                  className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-700 text-white font-medium shadow-xs"
                >
                  Log CVT Cleaning
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Auxiliary Status Badges (Gear Oil & Drive Belt) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span>Final Gear Oil</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${gearOilStatus.colorClass}`}>
                {gearOilStatus.status === 'overdue' ? 'Overdue' : `${gearOilStatus.kmRemaining} km`}
              </span>
            </div>
            <div className="font-mono text-slate-800 font-bold">
              {gearOilStatus.lastDate}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Every {profile.gearOilIntervalKm.toLocaleString()} km
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span>Drive Belt</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${beltStatus.colorClass}`}>
                {beltStatus.status === 'overdue' ? 'Overdue' : `${beltStatus.kmRemaining} km`}
              </span>
            </div>
            <div className="font-mono text-slate-800 font-bold">
              {beltStatus.lastDate}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Every {profile.beltIntervalKm.toLocaleString()} km
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span>Total Service Logs</span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-200 text-slate-700">
                {records.length} entries
              </span>
            </div>
            <div className="font-mono text-slate-800 font-bold">
              ₱{records.reduce((sum, r) => sum + (r.costPhp || 0), 0).toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Total maintenance spend
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs flex flex-col justify-between">
            <div className="text-slate-500 mb-1 flex items-center gap-1">
              <Info className="w-3 h-3 text-slate-400" />
              <span>Data Storage</span>
            </div>
            <div className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Saved in Browser
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Offline-ready local state
            </div>
          </div>
        </div>
      </div>

      {/* 3. Service History Log Timeline / Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-600" />
              Service History Logs ({filteredRecords.length})
            </h3>
            <p className="text-xs text-slate-500">
              Chronological ledger of past oil changes, CVT cleanings, and mechanical services.
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportJson}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1"
              title="Download backup file of your service records"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={handleResetToDefaults}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1"
              title="Reset records to default sample entries"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset Demo</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                filterCategory === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Records ({records.length})
            </button>
            <button
              onClick={() => setFilterCategory('oil_change')}
              className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors whitespace-nowrap flex items-center gap-1 ${
                filterCategory === 'oil_change'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              <Droplets className="w-3 h-3" />
              Oil Changes ({records.filter(r => r.category === 'oil_change').length})
            </button>
            <button
              onClick={() => setFilterCategory('cvt_cleaning')}
              className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors whitespace-nowrap flex items-center gap-1 ${
                filterCategory === 'cvt_cleaning'
                  ? 'bg-sky-600 text-white'
                  : 'bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100'
              }`}
            >
              <Cog className="w-3 h-3" />
              CVT Cleanings ({records.filter(r => r.category === 'cvt_cleaning').length})
            </button>
            <button
              onClick={() => setFilterCategory('gear_oil')}
              className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                filterCategory === 'gear_oil'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              Gear Oil ({records.filter(r => r.category === 'gear_oil').length})
            </button>
          </div>

          {/* Search Input */}
          <div className="w-full md:w-64">
            <input
              type="text"
              placeholder="Search by parts, brand, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-amber-500 bg-slate-50 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Record Cards List */}
        {filteredRecords.length === 0 ? (
          <div className="text-center py-12 px-4 border border-dashed border-slate-200 rounded-xl">
            <Wrench className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-700">No service records found</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              {searchQuery || filterCategory !== 'all' 
                ? 'Try adjusting your search query or filter category.' 
                : 'Start logging your motorcycle maintenance by clicking the "Log Maintenance" button above.'}
            </p>
            <button
              onClick={() => openNewLogModal('oil_change')}
              className="mt-4 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Log First Service
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRecords.map(record => {
              const meta = CATEGORY_META[record.category] || CATEGORY_META.general;
              const IconComp = meta.icon;
              const kmDiff = profile.currentOdometerKm - record.mileageKm;

              return (
                <div
                  key={record.id}
                  className="border border-slate-200 hover:border-slate-300 rounded-xl p-4 bg-white transition-shadow hover:shadow-xs flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 flex-1">
                    {/* Category Icon Badge */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      record.category === 'oil_change'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : record.category === 'cvt_cleaning'
                        ? 'bg-sky-50 text-sky-700 border border-sky-200'
                        : record.category === 'gear_oil'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : record.category === 'drive_belt'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}>
                      <IconComp className="w-5 h-5" />
                    </div>

                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {record.customTitle || meta.label}
                        </span>
                        <span className="text-[11px] font-mono font-extrabold px-2 py-0.2 rounded bg-slate-100 text-slate-800">
                          {record.mileageKm.toLocaleString()} km
                        </span>
                        {kmDiff > 0 && (
                          <span className="text-[10px] text-slate-400">
                            ({kmDiff.toLocaleString()} km ago)
                          </span>
                        )}
                        <span className={`text-[10px] font-semibold px-2 py-0.2 rounded-full ${
                          record.servicedBy === 'diy' 
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' 
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}>
                          {record.servicedBy === 'diy' ? 'DIY Mechanic' : (record.shopName || 'Workshop')}
                        </span>
                        {record.costPhp !== undefined && record.costPhp > 0 && (
                          <span className="text-[11px] font-semibold text-emerald-700">
                            ₱{record.costPhp.toLocaleString()}
                          </span>
                        )}
                      </div>

                      {/* Consumables / Brand / Parts */}
                      {record.brandOrParts && (
                        <div className="text-xs text-slate-700 font-medium flex items-center gap-1.5">
                          <span className="text-slate-400 font-normal">Parts / Fluid:</span>
                          <span>{record.brandOrParts}</span>
                        </div>
                      )}

                      {/* Notes / Details */}
                      {record.notes && (
                        <p className="text-xs text-slate-600 leading-relaxed pt-0.5">
                          {record.notes}
                        </p>
                      )}

                      {/* Date & Related Fix Card */}
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {record.date}
                        </span>
                        {record.fixCardId && onOpenFixCard && (
                          <button
                            onClick={() => onOpenFixCard(record.fixCardId!)}
                            className="text-amber-700 hover:text-amber-800 font-semibold flex items-center gap-1 hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            Reference Fix Card #{record.fixCardId}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions (Edit / Delete) */}
                  <div className="flex items-center gap-1 self-end sm:self-start pt-1 sm:pt-0">
                    <button
                      onClick={() => openEditLogModal(record)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Edit Service Record"
                      aria-label="Edit Service Record"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteRecord(record.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete Service Record"
                      aria-label="Delete Service Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. MODAL: Log / Edit Service Record */}
      {isLogModalOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsLogModalOpen(false)}
        >
          <div 
            className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                  <Wrench className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-white">
                  {editingRecordId ? 'Edit Service Record' : 'Log Scooter Maintenance'}
                </h3>
              </div>
              <button 
                onClick={() => setIsLogModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveLog} className="p-5 space-y-4 text-xs">
              {/* Service Type Selection */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Service Category <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => {
                    const cat = e.target.value as ServiceCategory;
                    setFormCategory(cat);
                    if (cat === 'oil_change' && !formBrandParts) {
                      setFormBrandParts('Honda 4T Scooter JASO MB 10W-30 (800ml)');
                    } else if (cat === 'cvt_cleaning' && !formBrandParts) {
                      setFormBrandParts('Brake cleaner, deglazing sandpaper, 3x slide pieces');
                    } else if (cat === 'gear_oil' && !formBrandParts) {
                      setFormBrandParts('Honda Scooter Gear Oil SAE 80W-90 (120ml)');
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-medium"
                >
                  <option value="oil_change">Engine Oil Change (Every 2,000 km)</option>
                  <option value="cvt_cleaning">CVT Cleaning & Inspection (Every 6,000 km)</option>
                  <option value="gear_oil">Final Drive Gear Oil (Every 6,000 km)</option>
                  <option value="drive_belt">CVT Drive Belt Replacement (Every 20,000 km)</option>
                  <option value="spark_plug">Spark Plug Replacement</option>
                  <option value="air_filter">Air Filter Element Replacement</option>
                  <option value="brakes">Brake Pads / Hydraulic Fluid Service</option>
                  <option value="general">Other Custom Service / Repair</option>
                </select>
              </div>

              {formCategory === 'general' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Custom Service Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Battery replacement, Tire change, Valve clearance"
                    value={formCustomTitle}
                    onChange={(e) => setFormCustomTitle(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}

              {/* Date & Mileage Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Date Completed <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Mileage (km) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formMileage}
                    onChange={(e) => setFormMileage(Number(e.target.value))}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-amber-500"
                  />
                  <span className="text-[10px] text-slate-400">
                    Current Odo: {profile.currentOdometerKm.toLocaleString()} km
                  </span>
                </div>
              </div>

              {/* Consumables / Brand / Specs */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Brand, Viscosity & Parts Used
                </label>
                <input
                  type="text"
                  placeholder="e.g. Motul Scooter Expert 10W-30 JASO MB, OEM Honda Drive Belt"
                  value={formBrandParts}
                  onChange={(e) => setFormBrandParts(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Serviced By & Cost */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Serviced By</label>
                  <div className="flex items-center gap-3 pt-1">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="servicedBy"
                        checked={formServicedBy === 'diy'}
                        onChange={() => setFormServicedBy('diy')}
                        className="text-amber-600 focus:ring-amber-500"
                      />
                      <span>DIY (Self)</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="servicedBy"
                        checked={formServicedBy === 'shop'}
                        onChange={() => setFormServicedBy('shop')}
                        className="text-amber-600 focus:ring-amber-500"
                      />
                      <span>Repair Shop</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Cost (₱)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 280"
                    value={formCost}
                    onChange={(e) => setFormCost(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {formServicedBy === 'shop' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Shop / Mechanic Name</label>
                  <input
                    type="text"
                    placeholder="e.g. MotoFix Makati, Honda Prestige"
                    value={formShopName}
                    onChange={(e) => setFormShopName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Workshop Notes & Observations
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Oil color was dark amber; no metal flakes found. Deglazed clutch bell inner surface; take-off vibration resolved."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsLogModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-sm transition-colors"
                >
                  {editingRecordId ? 'Update Record' : 'Save Service Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. MODAL: Edit Scooter Profile & Intervals */}
      {isProfileModalOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setIsProfileModalOpen(false)}
        >
          <div 
            className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bike className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Configure Scooter Profile</h3>
              </div>
              <button 
                onClick={() => setIsProfileModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Scooter Model</label>
                <input
                  type="text"
                  list="scooter-models-list"
                  value={tempModel}
                  onChange={(e) => setTempModel(e.target.value)}
                  required
                  placeholder="e.g. Honda Click 125i, Yamaha Mio i125"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-medium"
                />
                <datalist id="scooter-models-list">
                  {POPULAR_SCOOTERS.map(s => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nickname</label>
                  <input
                    type="text"
                    value={tempNickname}
                    onChange={(e) => setTempNickname(e.target.value)}
                    placeholder="e.g. Daily Ride"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Plate / Conduction</label>
                  <input
                    type="text"
                    value={tempPlate}
                    onChange={(e) => setTempPlate(e.target.value)}
                    placeholder="e.g. ABC 1234"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Target Service Intervals (km)
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Engine Oil Interval</label>
                    <input
                      type="number"
                      step="500"
                      value={tempOilInterval}
                      onChange={(e) => setTempOilInterval(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                    <span className="text-[10px] text-slate-400">Default: 2,000 km</span>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">CVT Cleaning Interval</label>
                    <input
                      type="number"
                      step="1000"
                      value={tempCvtInterval}
                      onChange={(e) => setTempCvtInterval(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                    <span className="text-[10px] text-slate-400">Default: 6,000 km</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. MODAL: Update Odometer */}
      {isOdoModalOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setIsOdoModalOpen(false)}
        >
          <div 
            className="bg-white border border-slate-200 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gauge className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Update Odometer</h3>
              </div>
              <button 
                onClick={() => setIsOdoModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOdometer} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Current Mileage Reading (km)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={tempOdo}
                    onChange={(e) => setTempOdo(Number(e.target.value))}
                    required
                    autoFocus
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-lg font-mono font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                  <span className="absolute right-3.5 top-3.5 text-xs text-slate-400 font-semibold">
                    KM
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Updating this odometer will recalibrate your remaining oil change and CVT cleaning service intervals immediately.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOdoModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-sm"
                >
                  Update Reading
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
