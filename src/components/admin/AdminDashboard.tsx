import React, { useState } from 'react';
import { 
  ShieldCheck, 
  BookOpen, 
  Activity, 
  Calculator, 
  Plus, 
  Edit3, 
  Trash2, 
  RotateCcw, 
  Check, 
  X, 
  AlertTriangle, 
  Search, 
  Sparkles, 
  Wrench, 
  ExternalLink,
  ChevronRight,
  Info,
  DollarSign,
  Layers,
  ArrowRight,
  SlidersHorizontal
} from 'lucide-react';
import { FixCardData, ScooterSystemTag } from '../../data/fixCards';
import { TriageRule } from '../../data/triageRules';
import { ServiceItem } from '../tools/CostEstimator';
import { 
  saveStoredFixCards, 
  saveStoredTriageRules, 
  saveStoredCostCatalog,
  resetAllAdminModulesToDefaults 
} from '../../data/adminStore';

interface AdminDashboardProps {
  cards: FixCardData[];
  onUpdateCards: (cards: FixCardData[]) => void;
  triageRules: TriageRule[];
  onUpdateTriageRules: (rules: TriageRule[]) => void;
  costCatalog: ServiceItem[];
  onUpdateCostCatalog: (catalog: ServiceItem[]) => void;
  onPreviewCard?: (cardId: number) => void;
  onNavigateTab?: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  cards,
  onUpdateCards,
  triageRules,
  onUpdateTriageRules,
  costCatalog,
  onUpdateCostCatalog,
  onPreviewCard,
  onNavigateTab,
}) => {
  const [activeAdminTab, setActiveAdminTab] = useState<'cards' | 'triage' | 'pricing'>('cards');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  // -------------------------------------------------------------
  // 1. FIX CARDS STATE & MODALS
  // -------------------------------------------------------------
  const [cardSearch, setCardSearch] = useState('');
  const [cardSystemFilter, setCardSystemFilter] = useState<string>('all');
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [editingCardId, setEditingCardId] = useState<number | null>(null);

  // Form state for Fix Card
  const [formCardTitle, setFormCardTitle] = useState('');
  const [formCardDesc, setFormCardDesc] = useState('');
  const [formCardSystem, setFormCardSystem] = useState<ScooterSystemTag>('CVT');
  const [formCardSkill, setFormCardSkill] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [formCardTools, setFormCardTools] = useState('');
  const [formCardParts, setFormCardParts] = useState('');
  const [formCardVideoUrl, setFormCardVideoUrl] = useState('');
  const [formCardVideoChannel, setFormCardVideoChannel] = useState('');
  const [formCardSteps, setFormCardSteps] = useState<{ step: number; title: string; caption: string }[]>([
    { step: 1, title: 'Initial Inspection & Setup', caption: 'Place scooter on center stand and inspect work area.' },
    { step: 2, title: 'Disassembly & Cleaning', caption: 'Carefully remove outer hardware with correct socket size.' },
    { step: 3, title: 'Component Inspection & Measurement', caption: 'Check wear limits and clean all mating surfaces.' },
    { step: 4, title: 'Reassembly & Torque Specification', caption: 'Reassemble with fresh seals/washers and test operation.' }
  ]);

  const handleOpenAddCardModal = () => {
    setEditingCardId(null);
    setFormCardTitle('');
    setFormCardDesc('');
    setFormCardSystem('CVT');
    setFormCardSkill('beginner');
    setFormCardTools('8mm T-handle, 12mm socket wrench, clean rags');
    setFormCardParts('OEM replacement parts / gasket');
    setFormCardVideoUrl('https://www.youtube.com/embed/-xg2PlVvUPk');
    setFormCardVideoChannel('MotoClinica Certified Workshop Lab');
    setFormCardSteps([
      { step: 1, title: 'Preparation & Safety', caption: 'Park scooter on flat level ground on center stand.' },
      { step: 2, title: 'Disassembly', caption: 'Carefully remove protective cover and fasteners.' },
      { step: 3, title: 'Cleaning & Inspection', caption: 'Degrease and measure tolerances.' },
      { step: 4, title: 'Reassembly & Verification', caption: 'Fasten to torque specifications and start engine.' }
    ]);
    setIsCardModalOpen(true);
  };

  const handleOpenEditCardModal = (card: FixCardData) => {
    setEditingCardId(card.id);
    setFormCardTitle(card.title);
    setFormCardDesc(card.description);
    setFormCardSystem(card.system_tag);
    setFormCardSkill(card.skill_level);
    setFormCardTools(card.tools_needed);
    setFormCardParts(card.parts_needed);
    setFormCardVideoUrl(card.video_url);
    setFormCardVideoChannel(card.video_channel);
    setFormCardSteps(card.photo_steps && card.photo_steps.length > 0 ? [...card.photo_steps] : [
      { step: 1, title: 'Step 1', caption: 'Initial step' }
    ]);
    setIsCardModalOpen(true);
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCardTitle.trim() || !formCardDesc.trim()) {
      alert('Please enter a title and description.');
      return;
    }

    let updatedList: FixCardData[];
    if (editingCardId !== null) {
      // Edit existing
      updatedList = cards.map(c => {
        if (c.id === editingCardId) {
          return {
            ...c,
            title: formCardTitle.trim(),
            description: formCardDesc.trim(),
            system_tag: formCardSystem,
            skill_level: formCardSkill,
            tools_needed: formCardTools.trim(),
            parts_needed: formCardParts.trim(),
            video_url: formCardVideoUrl.trim() || 'https://www.youtube.com/embed/-xg2PlVvUPk',
            video_channel: formCardVideoChannel.trim() || 'MotoClinica Workshop PH',
            photo_steps: formCardSteps,
          };
        }
        return c;
      });
      showToast(`Updated Fix Card #${editingCardId}: "${formCardTitle}"`);
    } else {
      // Create new
      const nextId = cards.length > 0 ? Math.max(...cards.map(c => c.id)) + 1 : 1;
      const newCard: FixCardData = {
        id: nextId,
        title: formCardTitle.trim(),
        description: formCardDesc.trim(),
        system_tag: formCardSystem,
        skill_level: formCardSkill,
        tools_needed: formCardTools.trim(),
        parts_needed: formCardParts.trim(),
        video_url: formCardVideoUrl.trim() || 'https://www.youtube.com/embed/-xg2PlVvUPk',
        video_channel: formCardVideoChannel.trim() || 'MotoClinica Workshop PH',
        photo_steps: formCardSteps,
      };
      updatedList = [newCard, ...cards];
      showToast(`Added new Fix Card #${nextId}: "${newCard.title}"`);
    }

    onUpdateCards(updatedList);
    saveStoredFixCards(updatedList);
    setIsCardModalOpen(false);
  };

  const handleDeleteCard = (cardId: number, cardTitle: string) => {
    if (confirm(`Are you sure you want to delete Fix Card #${cardId} ("${cardTitle}")?`)) {
      const updatedList = cards.filter(c => c.id !== cardId);
      onUpdateCards(updatedList);
      saveStoredFixCards(updatedList);
      showToast(`Deleted Fix Card #${cardId}.`);
    }
  };

  const filteredCards = cards.filter(c => {
    const matchesSystem = cardSystemFilter === 'all' || c.system_tag === cardSystemFilter;
    const matchesSearch = !cardSearch.trim() || 
      c.title.toLowerCase().includes(cardSearch.toLowerCase()) || 
      c.description.toLowerCase().includes(cardSearch.toLowerCase()) ||
      c.id.toString() === cardSearch.trim();
    return matchesSystem && matchesSearch;
  });

  // -------------------------------------------------------------
  // 2. SYMPTOM TRIAGE RULES STATE & MODALS
  // -------------------------------------------------------------
  const [isTriageModalOpen, setIsTriageModalOpen] = useState(false);
  const [editingTriageRuleId, setEditingTriageRuleId] = useState<string | null>(null);
  const [formTriageSystem, setFormTriageSystem] = useState<'CVT' | 'engine' | 'electrical' | 'brakes' | 'chassis'>('CVT');
  const [formTriageTitle, setFormTriageTitle] = useState('');
  const [formTriageDesc, setFormTriageDesc] = useState('');
  const [formTriageCardId, setFormTriageCardId] = useState<number>(cards[0]?.id || 1);

  const handleOpenAddTriageModal = () => {
    setEditingTriageRuleId(null);
    setFormTriageSystem('CVT');
    setFormTriageTitle('');
    setFormTriageDesc('');
    setFormTriageCardId(cards[0]?.id || 1);
    setIsTriageModalOpen(true);
  };

  const handleOpenEditTriageModal = (rule: TriageRule) => {
    setEditingTriageRuleId(rule.id);
    setFormTriageSystem(rule.system);
    setFormTriageTitle(rule.symptomTitle);
    setFormTriageDesc(rule.symptomDesc);
    setFormTriageCardId(rule.recommendedCardId);
    setIsTriageModalOpen(true);
  };

  const handleSaveTriageRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTriageTitle.trim() || !formTriageDesc.trim()) {
      alert('Please fill out all symptom triage fields.');
      return;
    }

    let updatedRules: TriageRule[];
    if (editingTriageRuleId) {
      updatedRules = triageRules.map(r => {
        if (r.id === editingTriageRuleId) {
          return {
            ...r,
            system: formTriageSystem,
            symptomTitle: formTriageTitle.trim(),
            symptomDesc: formTriageDesc.trim(),
            recommendedCardId: Number(formTriageCardId),
          };
        }
        return r;
      });
      showToast(`Updated symptom pathway: "${formTriageTitle}"`);
    } else {
      const newRule: TriageRule = {
        id: `triage-custom-${Date.now()}`,
        system: formTriageSystem,
        symptomKey: `custom_${Date.now()}`,
        symptomTitle: formTriageTitle.trim(),
        symptomDesc: formTriageDesc.trim(),
        recommendedCardId: Number(formTriageCardId),
      };
      updatedRules = [...triageRules, newRule];
      showToast(`Added new diagnostic pathway to ${formTriageSystem.toUpperCase()}.`);
    }

    onUpdateTriageRules(updatedRules);
    saveStoredTriageRules(updatedRules);
    setIsTriageModalOpen(false);
  };

  const handleDeleteTriageRule = (ruleId: string, title: string) => {
    if (confirm(`Delete symptom pathway "${title}"?`)) {
      const updatedRules = triageRules.filter(r => r.id !== ruleId);
      onUpdateTriageRules(updatedRules);
      saveStoredTriageRules(updatedRules);
      showToast(`Deleted symptom pathway.`);
    }
  };

  // -------------------------------------------------------------
  // 3. ANTI-TAGA PRICING STATE & MODALS
  // -------------------------------------------------------------
  const [costCategoryFilter, setCostCategoryFilter] = useState<'all' | 'fluids' | 'cvt' | 'brakes' | 'engine'>('all');
  const [isCostModalOpen, setIsCostModalOpen] = useState(false);
  const [editingCostItemId, setEditingCostItemId] = useState<string | null>(null);

  const [formCostName, setFormCostName] = useState('');
  const [formCostCategory, setFormCostCategory] = useState<'fluids' | 'cvt' | 'brakes' | 'engine'>('fluids');
  const [formCostPartsMin, setFormCostPartsMin] = useState<number>(100);
  const [formCostPartsMax, setFormCostPartsMax] = useState<number>(200);
  const [formCostLaborMin, setFormCostLaborMin] = useState<number>(50);
  const [formCostLaborMax, setFormCostLaborMax] = useState<number>(100);
  const [formCostDesc, setFormCostDesc] = useState('');
  const [formCostTagaAlert, setFormCostTagaAlert] = useState('');
  const [formCostDifficulty, setFormCostDifficulty] = useState<'Easy (DIY)' | 'Intermediate' | 'Shop Advised'>('Easy (DIY)');

  const handleOpenAddCostModal = () => {
    setEditingCostItemId(null);
    setFormCostName('');
    setFormCostCategory('fluids');
    setFormCostPartsMin(150);
    setFormCostPartsMax(250);
    setFormCostLaborMin(50);
    setFormCostLaborMax(100);
    setFormCostDesc('');
    setFormCostTagaAlert('Beware of shops charging excessive labor over ₱150 for this standard procedure.');
    setFormCostDifficulty('Easy (DIY)');
    setIsCostModalOpen(true);
  };

  const handleOpenEditCostModal = (item: ServiceItem) => {
    setEditingCostItemId(item.id);
    setFormCostName(item.name);
    setFormCostCategory(item.category);
    setFormCostPartsMin(item.partsMin);
    setFormCostPartsMax(item.partsMax);
    setFormCostLaborMin(item.laborMin);
    setFormCostLaborMax(item.laborMax);
    setFormCostDesc(item.description);
    setFormCostTagaAlert(item.tagaAlert || '');
    setFormCostDifficulty(item.diyDifficulty);
    setIsCostModalOpen(true);
  };

  const handleSaveCostItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCostName.trim() || !formCostDesc.trim()) {
      alert('Please fill out service name and description.');
      return;
    }

    let updatedCatalog: ServiceItem[];
    if (editingCostItemId) {
      updatedCatalog = costCatalog.map(item => {
        if (item.id === editingCostItemId) {
          return {
            ...item,
            name: formCostName.trim(),
            category: formCostCategory,
            partsMin: Number(formCostPartsMin),
            partsMax: Number(formCostPartsMax),
            laborMin: Number(formCostLaborMin),
            laborMax: Number(formCostLaborMax),
            description: formCostDesc.trim(),
            tagaAlert: formCostTagaAlert.trim(),
            diyDifficulty: formCostDifficulty,
          };
        }
        return item;
      });
      showToast(`Updated pricing for "${formCostName}"`);
    } else {
      const newItem: ServiceItem = {
        id: `custom_cost_${Date.now()}`,
        name: formCostName.trim(),
        category: formCostCategory,
        partsMin: Number(formCostPartsMin),
        partsMax: Number(formCostPartsMax),
        laborMin: Number(formCostLaborMin),
        laborMax: Number(formCostLaborMax),
        description: formCostDesc.trim(),
        tagaAlert: formCostTagaAlert.trim(),
        diyDifficulty: formCostDifficulty,
      };
      updatedCatalog = [...costCatalog, newItem];
      showToast(`Added "${newItem.name}" to Anti-Taga Price Guide.`);
    }

    onUpdateCostCatalog(updatedCatalog);
    saveStoredCostCatalog(updatedCatalog);
    setIsCostModalOpen(false);
  };

  const handleDeleteCostItem = (id: string, name: string) => {
    if (confirm(`Remove "${name}" from the Anti-Taga catalog?`)) {
      const updatedCatalog = costCatalog.filter(i => i.id !== id);
      onUpdateCostCatalog(updatedCatalog);
      saveStoredCostCatalog(updatedCatalog);
      showToast(`Removed service item.`);
    }
  };

  // Inline Quick Price Adjuster for Anti-Taga
  const handleQuickAdjustPrice = (
    itemId: string, 
    field: 'partsMin' | 'partsMax' | 'laborMin' | 'laborMax', 
    newVal: number
  ) => {
    const updatedCatalog = costCatalog.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          [field]: Math.max(0, newVal)
        };
      }
      return item;
    });
    onUpdateCostCatalog(updatedCatalog);
    saveStoredCostCatalog(updatedCatalog);
  };

  // -------------------------------------------------------------
  // 4. FACTORY RESET ALL
  // -------------------------------------------------------------
  const handleResetAllDefaults = () => {
    if (confirm('Are you sure you want to reset all Fix Cards, Triage Pathways, and Anti-Taga Prices back to factory defaults? Any custom additions will be reverted.')) {
      const defaults = resetAllAdminModulesToDefaults();
      onUpdateCards(defaults.cards);
      onUpdateTriageRules(defaults.rules);
      onUpdateCostCatalog(defaults.catalog);
      showToast('All modules reset to factory seed specifications.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-4 px-2 sm:px-4 space-y-6 animate-in fade-in duration-200">
      
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-950 text-white border border-emerald-500/50 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 animate-in slide-in-from-bottom duration-200 text-xs sm:text-sm font-semibold">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Admin Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 rounded-2xl p-6 sm:p-8 text-white border border-amber-500/30 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Administrator Workshop Console</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
              Content &amp; Module Management Studio
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              As an authorized administrator, you have full access to create and edit Fix Cards, configure diagnostic symptom triage pathways, and update Philippine fair-price labor &amp; parts benchmarks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={handleResetAllDefaults}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-700 cursor-pointer shadow-xs"
              title="Reset all modules to original default library data"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>Reset All to Defaults</span>
            </button>
          </div>
        </div>

        {/* Live Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <div className="text-lg font-extrabold text-white">{cards.length}</div>
              <div className="text-[11px] text-slate-400 font-semibold">Active Fix Cards</div>
            </div>
          </div>

          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <div className="text-lg font-extrabold text-white">{triageRules.length}</div>
              <div className="text-[11px] text-slate-400 font-semibold">Symptom Triage Pathways</div>
            </div>
          </div>

          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <div className="text-lg font-extrabold text-white">{costCatalog.length}</div>
              <div className="text-[11px] text-slate-400 font-semibold">Anti-Taga Catalog Items</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveAdminTab('cards')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeAdminTab === 'cards'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-900/20'
              : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Fix Card Library ({cards.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('triage')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeAdminTab === 'triage'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20'
              : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Symptom Triage Rulebook ({triageRules.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('pricing')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeAdminTab === 'pricing'
              ? 'bg-emerald-700 text-white shadow-md shadow-emerald-900/20'
              : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Anti-Taga Fair-Price Configurator ({costCatalog.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: FIX CARDS MANAGEMENT */}
      {/* ========================================================================= */}
      {activeAdminTab === 'cards' && (
        <div className="space-y-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search cards by ID or title..."
                  value={cardSearch}
                  onChange={(e) => setCardSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <select
                value={cardSystemFilter}
                onChange={(e) => setCardSystemFilter(e.target.value)}
                className="py-1.5 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="all">All Systems</option>
                <option value="CVT">CVT Transmission</option>
                <option value="engine">Engine &amp; Lube</option>
                <option value="electrical">Electrical</option>
                <option value="brakes">Brakes</option>
                <option value="chassis">Chassis &amp; Tires</option>
              </select>
            </div>

            <button
              onClick={handleOpenAddCardModal}
              className="w-full sm:w-auto px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-rose-900/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Fix Card</span>
            </button>
          </div>

          {/* Cards Table / Grid */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="divide-y divide-slate-100">
              {filteredCards.map((card) => (
                <div 
                  key={card.id}
                  className="p-4 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 font-extrabold text-xs flex items-center justify-center shrink-0 border border-slate-200">
                      #{card.id}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-extrabold text-sm text-slate-900">
                          {card.title}
                        </h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                          {card.system_tag}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                          card.skill_level === 'beginner' 
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                            : card.skill_level === 'intermediate'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-rose-50 text-rose-800 border border-rose-200'
                        }`}>
                          {card.skill_level}
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {card.photo_steps?.length || 0} Steps
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-1 max-w-2xl">
                        {card.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    {onPreviewCard && (
                      <button
                        onClick={() => onPreviewCard(card.id)}
                        className="px-2.5 py-1 text-xs text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        title="Preview card detail"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleOpenEditCardModal(card)}
                      className="px-2.5 py-1 text-xs text-blue-700 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      title="Edit this card"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => handleDeleteCard(card.id, card.title)}
                      className="px-2.5 py-1 text-xs text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      title="Delete card"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}

              {filteredCards.length === 0 && (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No Fix Cards match the current filter.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: SYMPTOM TRIAGE MANAGEMENT */}
      {/* ========================================================================= */}
      {activeAdminTab === 'triage' && (
        <div className="space-y-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-sm text-slate-900">
                Diagnostic Pathway Mapping
              </h2>
              <p className="text-xs text-slate-500">
                Maps rider symptoms directly to verified Fix Cards. Riders select their subsystem to view these pathways.
              </p>
            </div>

            <button
              onClick={handleOpenAddTriageModal}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-blue-900/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Symptom Pathway</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {['CVT', 'engine', 'electrical', 'brakes', 'chassis'].map((sysKey) => {
              const sysRules = triageRules.filter(r => r.system === sysKey);
              return (
                <div key={sysKey} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      <span>{sysKey.toUpperCase()} Subsystem</span>
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">
                      {sysRules.length} Pathway{sysRules.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {sysRules.map((rule) => {
                      const linkedCard = cards.find(c => c.id === rule.recommendedCardId);
                      return (
                        <div 
                          key={rule.id}
                          className="p-3 bg-slate-50 rounded-xl border border-slate-200 hover:border-blue-300 transition-all flex flex-col justify-between gap-2"
                        >
                          <div>
                            <div className="font-bold text-xs text-slate-900 mb-0.5">
                              {rule.symptomTitle}
                            </div>
                            <div className="text-[11px] text-slate-500 leading-relaxed mb-2">
                              {rule.symptomDesc}
                            </div>
                            <div className="inline-flex items-center gap-1 text-[11px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded font-semibold">
                              <span>Recommends: Fix Card #{rule.recommendedCardId}</span>
                              {linkedCard && <span className="font-bold">&mdash; {linkedCard.title}</span>}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60 justify-end">
                            <button
                              onClick={() => handleOpenEditTriageModal(rule)}
                              className="px-2 py-0.5 text-[11px] text-blue-700 hover:text-blue-800 bg-white hover:bg-blue-50 border border-slate-200 rounded font-bold cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteTriageRule(rule.id, rule.symptomTitle)}
                              className="px-2 py-0.5 text-[11px] text-rose-700 hover:text-rose-800 bg-white hover:bg-rose-50 border border-slate-200 rounded font-bold cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {sysRules.length === 0 && (
                      <div className="p-4 text-center text-xs text-slate-400 italic">
                        No pathways registered for this subsystem yet.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ANTI-TAGA PRICING CONFIGURATOR */}
      {/* ========================================================================= */}
      {activeAdminTab === 'pricing' && (
        <div className="space-y-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-sm text-slate-900">
                Philippine Fair-Price &amp; Overcharging Thresholds
              </h2>
              <p className="text-xs text-slate-500">
                Configure genuine parts price ranges (₱) and standard mechanic labor limits. Edit values inline or update red-flag Taga alerts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={costCategoryFilter}
                onChange={(e) => setCostCategoryFilter(e.target.value as any)}
                className="py-1.5 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="all">All Categories</option>
                <option value="fluids">Fluids &amp; Filters</option>
                <option value="cvt">CVT Transmission</option>
                <option value="brakes">Brakes &amp; Wheels</option>
                <option value="engine">Engine &amp; Electrical</option>
              </select>

              <button
                onClick={handleOpenAddCostModal}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-emerald-900/20 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Service Item</span>
              </button>
            </div>
          </div>

          {/* Pricing Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="divide-y divide-slate-100">
              {costCatalog
                .filter(item => costCategoryFilter === 'all' || item.category === costCategoryFilter)
                .map((item) => (
                  <div key={item.id} className="p-4 sm:p-5 hover:bg-slate-50/60 transition-colors">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="font-extrabold text-sm text-slate-900">{item.name}</h3>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                            {item.category}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                            {item.diyDifficulty}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 max-w-2xl">{item.description}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                        <button
                          onClick={() => handleOpenEditCostModal(item)}
                          className="px-2.5 py-1 text-xs text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1 font-bold cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit Item</span>
                        </button>
                        <button
                          onClick={() => handleDeleteCostItem(item.id, item.name)}
                          className="px-2.5 py-1 text-xs text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1 font-bold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    {/* Inline Price Editors */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Parts Min (₱)
                        </label>
                        <input
                          type="number"
                          value={item.partsMin}
                          onChange={(e) => handleQuickAdjustPrice(item.id, 'partsMin', Number(e.target.value))}
                          className="w-full bg-white px-2 py-1 border border-slate-200 rounded font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Parts Max (₱)
                        </label>
                        <input
                          type="number"
                          value={item.partsMax}
                          onChange={(e) => handleQuickAdjustPrice(item.id, 'partsMax', Number(e.target.value))}
                          className="w-full bg-white px-2 py-1 border border-slate-200 rounded font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Labor Min (₱)
                        </label>
                        <input
                          type="number"
                          value={item.laborMin}
                          onChange={(e) => handleQuickAdjustPrice(item.id, 'laborMin', Number(e.target.value))}
                          className="w-full bg-white px-2 py-1 border border-slate-200 rounded font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Labor Max (₱)
                        </label>
                        <input
                          type="number"
                          value={item.laborMax}
                          onChange={(e) => handleQuickAdjustPrice(item.id, 'laborMax', Number(e.target.value))}
                          className="w-full bg-white px-2 py-1 border border-slate-200 rounded font-bold text-slate-900"
                        />
                      </div>
                    </div>

                    {item.tagaAlert && (
                      <div className="mt-2.5 flex items-start gap-2 bg-amber-50/70 border border-amber-200 p-2.5 rounded-lg text-xs text-amber-900">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-bold">Active Taga Red-Flag Alert:</strong> {item.tagaAlert}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD / EDIT FIX CARD */}
      {/* ========================================================================= */}
      {isCardModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-rose-600" />
                <span>{editingCardId ? `Edit Fix Card #${editingCardId}` : 'Create New Fix Card'}</span>
              </h3>
              <button 
                onClick={() => setIsCardModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCard} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Card Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Replace rear shock absorber"
                  value={formCardTitle}
                  onChange={(e) => setFormCardTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Subsystem Tag</label>
                  <select
                    value={formCardSystem}
                    onChange={(e) => setFormCardSystem(e.target.value as ScooterSystemTag)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                  >
                    <option value="CVT">CVT Transmission</option>
                    <option value="engine">Engine &amp; Lubrication</option>
                    <option value="electrical">Electrical &amp; Ignition</option>
                    <option value="brakes">Brakes &amp; Hydraulics</option>
                    <option value="chassis">Chassis &amp; Tires</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Skill Tier</label>
                  <select
                    value={formCardSkill}
                    onChange={(e) => setFormCardSkill(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description &amp; Purpose</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Explain why this procedure is necessary and symptom it resolves..."
                  value={formCardDesc}
                  onChange={(e) => setFormCardDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tools Needed</label>
                  <input
                    type="text"
                    placeholder="e.g. 10mm T-wrench, Phillips screwdriver"
                    value={formCardTools}
                    onChange={(e) => setFormCardTools(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Parts &amp; Consumables</label>
                  <input
                    type="text"
                    placeholder="e.g. Genuine OEM parts, brake cleaner"
                    value={formCardParts}
                    onChange={(e) => setFormCardParts(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Video Embed URL</label>
                  <input
                    type="text"
                    placeholder="https://www.youtube.com/embed/..."
                    value={formCardVideoUrl}
                    onChange={(e) => setFormCardVideoUrl(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Video Channel Name</label>
                  <input
                    type="text"
                    placeholder="e.g. MotoClinica Scooter Safety Guide"
                    value={formCardVideoChannel}
                    onChange={(e) => setFormCardVideoChannel(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              {/* Photo Steps */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-bold text-slate-700">
                    Step-by-Step Procedure ({formCardSteps.length} steps)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setFormCardSteps([
                        ...formCardSteps,
                        {
                          step: formCardSteps.length + 1,
                          title: `Step ${formCardSteps.length + 1}`,
                          caption: 'Describe this procedural action...'
                        }
                      ]);
                    }}
                    className="text-rose-600 hover:text-rose-700 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Step</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-44 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
                  {formCardSteps.map((st, idx) => (
                    <div key={idx} className="bg-white p-2.5 rounded-lg border border-slate-200 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 text-[11px]">
                          Step #{idx + 1}
                        </span>
                        {formCardSteps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setFormCardSteps(formCardSteps.filter((_, i) => i !== idx));
                            }}
                            className="text-slate-400 hover:text-rose-600 text-[10px]"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Step title"
                        value={st.title}
                        onChange={(e) => {
                          const updated = [...formCardSteps];
                          updated[idx].title = e.target.value;
                          setFormCardSteps(updated);
                        }}
                        className="w-full px-2 py-1 text-xs border border-slate-200 rounded"
                      />
                      <input
                        type="text"
                        placeholder="Step explanation/caption"
                        value={st.caption}
                        onChange={(e) => {
                          const updated = [...formCardSteps];
                          updated[idx].caption = e.target.value;
                          setFormCardSteps(updated);
                        }}
                        className="w-full px-2 py-1 text-[11px] border border-slate-200 rounded"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCardModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingCardId ? 'Save Changes' : 'Publish Fix Card'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD / EDIT TRIAGE PATHWAY */}
      {/* ========================================================================= */}
      {isTriageModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                <span>{editingTriageRuleId ? 'Edit Symptom Pathway' : 'Add Symptom Diagnostic Pathway'}</span>
              </h3>
              <button 
                onClick={() => setIsTriageModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTriageRule} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Subsystem</label>
                <select
                  value={formTriageSystem}
                  onChange={(e) => setFormTriageSystem(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                >
                  <option value="CVT">CVT Transmission</option>
                  <option value="engine">Engine &amp; Lubrication</option>
                  <option value="electrical">Electrical &amp; Ignition</option>
                  <option value="brakes">Brakes &amp; Hydraulics</option>
                  <option value="chassis">Chassis &amp; Tires</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Symptom Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Radiator fan does not turn on and engine overheats"
                  value={formTriageTitle}
                  onChange={(e) => setFormTriageTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Detailed Symptom Breakdown</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe sounds, smells, or visual indications..."
                  value={formTriageDesc}
                  onChange={(e) => setFormTriageDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Surfaced / Recommended Fix Card
                </label>
                <select
                  value={formTriageCardId}
                  onChange={(e) => setFormTriageCardId(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                >
                  {cards.map(c => (
                    <option key={c.id} value={c.id}>
                      #{c.id} &mdash; {c.title} ({c.system_tag})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsTriageModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingTriageRuleId ? 'Save Pathway' : 'Register Pathway'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD / EDIT COST ESTIMATOR ITEM */}
      {/* ========================================================================= */}
      {isCostModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-emerald-600" />
                <span>{editingCostItemId ? 'Edit Fair-Price Benchmark' : 'Add New Service Item to Catalog'}</span>
              </h3>
              <button 
                onClick={() => setIsCostModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCostItem} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Service / Part Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Throttle Body Sensor Recalibration"
                  value={formCostName}
                  onChange={(e) => setFormCostName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={formCostCategory}
                    onChange={(e) => setFormCostCategory(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                  >
                    <option value="fluids">Fluids &amp; Filters</option>
                    <option value="cvt">CVT Transmission</option>
                    <option value="brakes">Brakes &amp; Wheels</option>
                    <option value="engine">Engine &amp; Electrical</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">DIY Difficulty</label>
                  <select
                    value={formCostDifficulty}
                    onChange={(e) => setFormCostDifficulty(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                  >
                    <option value="Easy (DIY)">Easy (DIY)</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Shop Advised">Shop Advised</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Parts Min (₱)</label>
                  <input
                    type="number"
                    min={0}
                    value={formCostPartsMin}
                    onChange={(e) => setFormCostPartsMin(Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-slate-200 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Parts Max (₱)</label>
                  <input
                    type="number"
                    min={0}
                    value={formCostPartsMax}
                    onChange={(e) => setFormCostPartsMax(Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-slate-200 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Labor Min (₱)</label>
                  <input
                    type="number"
                    min={0}
                    value={formCostLaborMin}
                    onChange={(e) => setFormCostLaborMin(Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-slate-200 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Labor Max (₱)</label>
                  <input
                    type="number"
                    min={0}
                    value={formCostLaborMax}
                    onChange={(e) => setFormCostLaborMax(Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-slate-200 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Explain the procedure and parts included..."
                  value={formCostDesc}
                  onChange={(e) => setFormCostDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="font-bold text-amber-800 block mb-1 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Red-Flag "Taga Alert" Overcharging Advice</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Warning: Basic labor should never exceed ₱150. Refuse if mechanic asks ₱350+."
                  value={formCostTagaAlert}
                  onChange={(e) => setFormCostTagaAlert(e.target.value)}
                  className="w-full px-3 py-2 border border-amber-300 bg-amber-50/50 rounded-xl font-medium text-amber-950 focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCostModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingCostItemId ? 'Save Price Updates' : 'Add to Catalog'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
