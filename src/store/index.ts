import { create } from 'zustand';
import type {
  GinsengSite, SeedBatch, SowingRecord, TransplantRecord,
  FertilizerRecord, ShadingConfig, DiseaseRecord, HarvestRecord,
  GradingRecord, ProcessingRecord, SortingRecord, Customer, SalesOrder, DashboardStats
} from '@/types';
import {
  mockGinsengSites, mockSeedBatches, mockSowingRecords, mockTransplantRecords,
  mockFertilizerRecords, mockShadingConfigs, mockDiseaseRecords, mockHarvestRecords,
  mockGradingRecords, mockProcessingRecords, mockSortingRecords, mockCustomers,
  mockSalesOrders, mockMonthlySales, mockSowingProgress
} from '@/data/mockData';

const STORAGE_KEY = 'ginseng-farm-data-v1';

const persistKeys = [
  'sites', 'seedBatches', 'sowingRecords', 'transplantRecords',
  'fertilizerRecords', 'shadingConfigs', 'diseaseRecords', 'harvestRecords',
  'gradingRecords', 'processingRecords', 'sortingRecords', 'customers', 'salesOrders'
] as const;

type PersistKey = typeof persistKeys[number];

function loadFromStorage(): Partial<Record<PersistKey, unknown>> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed;
  } catch {
    return null;
  }
}

function saveToStorage(state: Partial<Record<PersistKey, unknown>>) {
  try {
    const toSave: Partial<Record<PersistKey, unknown>> = {};
    persistKeys.forEach(key => {
      if (state[key] !== undefined) {
        toSave[key] = state[key];
      }
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    /* ignore */
  }
}

const storedData = loadFromStorage();

const initialState = {
  sites: (storedData?.sites as GinsengSite[]) ?? mockGinsengSites,
  seedBatches: (storedData?.seedBatches as SeedBatch[]) ?? mockSeedBatches,
  sowingRecords: (storedData?.sowingRecords as SowingRecord[]) ?? mockSowingRecords,
  transplantRecords: (storedData?.transplantRecords as TransplantRecord[]) ?? mockTransplantRecords,
  fertilizerRecords: (storedData?.fertilizerRecords as FertilizerRecord[]) ?? mockFertilizerRecords,
  shadingConfigs: (storedData?.shadingConfigs as ShadingConfig[]) ?? mockShadingConfigs,
  diseaseRecords: (storedData?.diseaseRecords as DiseaseRecord[]) ?? mockDiseaseRecords,
  harvestRecords: (storedData?.harvestRecords as HarvestRecord[]) ?? mockHarvestRecords,
  gradingRecords: (storedData?.gradingRecords as GradingRecord[]) ?? mockGradingRecords,
  processingRecords: (storedData?.processingRecords as ProcessingRecord[]) ?? mockProcessingRecords,
  sortingRecords: (storedData?.sortingRecords as SortingRecord[]) ?? mockSortingRecords,
  customers: (storedData?.customers as Customer[]) ?? mockCustomers,
  salesOrders: (storedData?.salesOrders as SalesOrder[]) ?? mockSalesOrders,
  monthlySales: mockMonthlySales,
  sowingProgress: mockSowingProgress,
};

interface GinsengStore {
  sites: GinsengSite[];
  seedBatches: SeedBatch[];
  sowingRecords: SowingRecord[];
  transplantRecords: TransplantRecord[];
  fertilizerRecords: FertilizerRecord[];
  shadingConfigs: ShadingConfig[];
  diseaseRecords: DiseaseRecord[];
  harvestRecords: HarvestRecord[];
  gradingRecords: GradingRecord[];
  processingRecords: ProcessingRecord[];
  sortingRecords: SortingRecord[];
  customers: Customer[];
  salesOrders: SalesOrder[];
  monthlySales: { month: string; 销售额: number }[];
  sowingProgress: { 年份: string; 育苗: number; 移栽: number; 遮阴: number; 采收: number }[];

  getDashboardStats: () => DashboardStats;
  getSiteNameById: (id: string) => string;
  getCustomerNameById: (id: string) => string;
  getRecordsBySiteId: (siteId: string) => {
    sowings: SowingRecord[];
    transplants: TransplantRecord[];
    shadings: ShadingConfig[];
    diseases: DiseaseRecord[];
    harvests: HarvestRecord[];
  };
  addSite: (site: GinsengSite) => void;
  updateSite: (id: string, site: Partial<GinsengSite>) => void;
  addSowing: (record: SowingRecord) => void;
  addTransplant: (record: TransplantRecord) => void;
  addFertilizer: (record: FertilizerRecord) => void;
  addShading: (config: ShadingConfig) => void;
  addDisease: (record: DiseaseRecord) => void;
  updateDisease: (id: string, data: Partial<DiseaseRecord>) => void;
  addHarvest: (record: HarvestRecord) => void;
  addGrading: (record: GradingRecord) => void;
  addProcessing: (record: ProcessingRecord) => void;
  updateProcessing: (id: string, data: Partial<ProcessingRecord>) => void;
  addSorting: (record: SortingRecord) => void;
  updateSalesOrder: (id: string, data: Partial<SalesOrder>) => void;
  addSalesOrder: (order: SalesOrder) => void;
  resetAllData: () => void;
}

export const useGinsengStore = create<GinsengStore>((set, get) => ({
  ...initialState,

  getDashboardStats: () => {
    const state = get();
    const totalSites = state.sites.length;
    const totalAreaMu = state.sites.reduce((s, x) => s + x.areaMu, 0);
    const activeSites = state.sites.filter(s => s.status !== '闲置' && s.status !== '已采收').length;
    const harvestThisYear = state.harvestRecords
      .filter(h => h.harvestDate.startsWith('2025'))
      .reduce((s, h) => s + h.totalWeightKg, 0);
    const currentMonthOrders = state.salesOrders.filter(o => o.orderDate.startsWith('2025-10'));
    const salesThisMonth = currentMonthOrders.reduce((s, o) => s + o.totalAmount, 0);
    const pendingTasks =
      state.salesOrders.filter(o => o.status === '待过磅').length +
      state.diseaseRecords.filter(d => d.status === '待处理').length +
      state.processingRecords.filter(p => p.status === '进行中').length;
    const diseaseAlerts = state.diseaseRecords.filter(d => d.status !== '已治愈').length;
    const processingTasks = state.processingRecords.filter(p => p.status === '进行中').length;

    return {
      totalSites, totalAreaMu, activeSites, harvestThisYear,
      salesThisMonth, pendingTasks, diseaseAlerts, processingTasks,
    };
  },

  getSiteNameById: (id) => {
    const site = get().sites.find(s => s.id === id);
    return site?.name || '未知参地';
  },

  getCustomerNameById: (id) => {
    const c = get().customers.find(x => x.id === id);
    return c?.name || '未知客户';
  },

  getRecordsBySiteId: (siteId) => ({
    sowings: get().sowingRecords.filter(r => r.siteId === siteId),
    transplants: get().transplantRecords.filter(r => r.siteId === siteId),
    shadings: get().shadingConfigs.filter(r => r.siteId === siteId),
    diseases: get().diseaseRecords.filter(r => r.siteId === siteId),
    harvests: get().harvestRecords.filter(r => r.siteId === siteId),
  }),

  addSite: (site) => {
    set(s => {
      const next = { sites: [...s.sites, site] };
      saveToStorage(next);
      return next;
    });
  },
  updateSite: (id, site) => set(s => {
    const next = { sites: s.sites.map(x => x.id === id ? { ...x, ...site } : x) };
    saveToStorage(next);
    return next;
  }),
  addSowing: (r) => set(s => {
    const next = { sowingRecords: [...s.sowingRecords, r] };
    saveToStorage(next);
    return next;
  }),
  addTransplant: (r) => set(s => {
    const next = { transplantRecords: [...s.transplantRecords, r] };
    saveToStorage(next);
    return next;
  }),
  addFertilizer: (r) => set(s => {
    const next = { fertilizerRecords: [...s.fertilizerRecords, r] };
    saveToStorage(next);
    return next;
  }),
  addShading: (r) => set(s => {
    const next = { shadingConfigs: [...s.shadingConfigs, r] };
    saveToStorage(next);
    return next;
  }),
  addDisease: (r) => set(s => {
    const next = { diseaseRecords: [...s.diseaseRecords, r] };
    saveToStorage(next);
    return next;
  }),
  updateDisease: (id, data) => set(s => {
    const next = { diseaseRecords: s.diseaseRecords.map(d => d.id === id ? { ...d, ...data } : d) };
    saveToStorage(next);
    return next;
  }),
  addHarvest: (r) => set(s => {
    const next = { harvestRecords: [...s.harvestRecords, r] };
    saveToStorage(next);
    return next;
  }),
  addGrading: (r) => set(s => {
    const next = { gradingRecords: [...s.gradingRecords, r] };
    saveToStorage(next);
    return next;
  }),
  addProcessing: (r) => set(s => {
    const next = { processingRecords: [...s.processingRecords, r] };
    saveToStorage(next);
    return next;
  }),
  updateProcessing: (id, data) => set(s => {
    const next = { processingRecords: s.processingRecords.map(p => p.id === id ? { ...p, ...data } : p) };
    saveToStorage(next);
    return next;
  }),
  addSorting: (r) => set(s => {
    const next = { sortingRecords: [...s.sortingRecords, r] };
    saveToStorage(next);
    return next;
  }),
  updateSalesOrder: (id, data) => set(s => {
    const next = { salesOrders: s.salesOrders.map(o => o.id === id ? { ...o, ...data } : o) };
    saveToStorage(next);
    return next;
  }),
  addSalesOrder: (o) => set(s => {
    const next = { salesOrders: [...s.salesOrders, o] };
    saveToStorage(next);
    return next;
  }),

  resetAllData: () => {
    const fresh = {
      sites: mockGinsengSites,
      seedBatches: mockSeedBatches,
      sowingRecords: mockSowingRecords,
      transplantRecords: mockTransplantRecords,
      fertilizerRecords: mockFertilizerRecords,
      shadingConfigs: mockShadingConfigs,
      diseaseRecords: mockDiseaseRecords,
      harvestRecords: mockHarvestRecords,
      gradingRecords: mockGradingRecords,
      processingRecords: mockProcessingRecords,
      sortingRecords: mockSortingRecords,
      customers: mockCustomers,
      salesOrders: mockSalesOrders,
    };
    saveToStorage(fresh);
    set(fresh);
  },
}));
