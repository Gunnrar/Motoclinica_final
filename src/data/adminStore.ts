import { FIX_CARDS_LIBRARY, FixCardData } from './fixCards';
import { DEFAULT_TRIAGE_RULES, TriageRule } from './triageRules';
import { DEFAULT_COST_CATALOG, ServiceItem } from '../components/tools/CostEstimator';

export const ADMIN_STORAGE_KEYS = {
  FIX_CARDS: 'motoclinica_admin_fix_cards',
  TRIAGE_RULES: 'motoclinica_admin_triage_rules',
  COST_CATALOG: 'motoclinica_admin_cost_catalog',
};

// 1. FIX CARDS STORE
export function getStoredFixCards(): FixCardData[] {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEYS.FIX_CARDS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed reading stored fix cards from localStorage', err);
  }
  return FIX_CARDS_LIBRARY;
}

export function saveStoredFixCards(cards: FixCardData[]): void {
  try {
    localStorage.setItem(ADMIN_STORAGE_KEYS.FIX_CARDS, JSON.stringify(cards));
  } catch (err) {
    console.error('Failed saving fix cards to localStorage', err);
  }
}

// 2. TRIAGE RULES STORE
export function getStoredTriageRules(): TriageRule[] {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEYS.TRIAGE_RULES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed reading stored triage rules from localStorage', err);
  }
  return DEFAULT_TRIAGE_RULES;
}

export function saveStoredTriageRules(rules: TriageRule[]): void {
  try {
    localStorage.setItem(ADMIN_STORAGE_KEYS.TRIAGE_RULES, JSON.stringify(rules));
  } catch (err) {
    console.error('Failed saving triage rules to localStorage', err);
  }
}

// 3. COST ESTIMATOR CATALOG STORE
export function getStoredCostCatalog(): ServiceItem[] {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEYS.COST_CATALOG);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed reading stored cost catalog from localStorage', err);
  }
  return DEFAULT_COST_CATALOG;
}

export function saveStoredCostCatalog(catalog: ServiceItem[]): void {
  try {
    localStorage.setItem(ADMIN_STORAGE_KEYS.COST_CATALOG, JSON.stringify(catalog));
  } catch (err) {
    console.error('Failed saving cost catalog to localStorage', err);
  }
}

// 4. RESET ALL TO FACTORY DEFAULTS
export function resetAllAdminModulesToDefaults(): {
  cards: FixCardData[];
  rules: TriageRule[];
  catalog: ServiceItem[];
} {
  try {
    localStorage.removeItem(ADMIN_STORAGE_KEYS.FIX_CARDS);
    localStorage.removeItem(ADMIN_STORAGE_KEYS.TRIAGE_RULES);
    localStorage.removeItem(ADMIN_STORAGE_KEYS.COST_CATALOG);
  } catch (err) {
    console.error('Failed clearing admin storage keys', err);
  }
  return {
    cards: FIX_CARDS_LIBRARY,
    rules: DEFAULT_TRIAGE_RULES,
    catalog: DEFAULT_COST_CATALOG,
  };
}
