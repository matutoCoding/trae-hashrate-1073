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
  addHarvest: (record: HarvestRecord) => void;
  addGrading: (record: GradingRecord) => void;
  addProcessing: (record: ProcessingRecord) => void;
  addSorting: (record: SortingRecord) => void;
  updateSalesOrder: (id: string, data: Partial<SalesOrder>) => void;
  addSalesOrder: (order: SalesOrder) => void;
}

export const useGinsengStore = create<GinsengStore>((set, get) => ({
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
  monthlySales: mockMonthlySales,
  sowingProgress: mockSowingProgress,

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

  addSite: (site) => set(s => ({ sites: [...s.sites, site] })),
  updateSite: (id, site) => set(s => ({
    sites: s.sites.map(x => x.id === id ? { ...x, ...site } : x)
  })),
  addSowing: (r) => set(s => ({ sowingRecords: [...s.sowingRecords, r] })),
  addTransplant: (r) => set(s => ({ transplantRecords: [...s.transplantRecords, r] })),
  addFertilizer: (r) => set(s => ({ fertilizerRecords: [...s.fertilizerRecords, r] })),
  addShading: (r) => set(s => ({ shadingConfigs: [...s.shadingConfigs, r] })),
  addDisease: (r) => set(s => ({ diseaseRecords: [...s.diseaseRecords, r] })),
  addHarvest: (r) => set(s => ({ harvestRecords: [...s.harvestRecords, r] })),
  addGrading: (r) => set(s => ({ gradingRecords: [...s.gradingRecords, r] })),
  addProcessing: (r) => set(s => ({ processingRecords: [...s.processingRecords, r] })),
  addSorting: (r) => set(s => ({ sortingRecords: [...s.sortingRecords, r] })),
  updateSalesOrder: (id, data) => set(s => ({
    salesOrders: s.salesOrders.map(o => o.id === id ? { ...o, ...data } : o)
  })),
  addSalesOrder: (o) => set(s => ({ salesOrders: [...s.salesOrders, o] })),
}));
