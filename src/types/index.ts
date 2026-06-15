export type SiteStatus = '闲置' | '育苗中' | '移栽中' | '遮阴管理' | '待采收' | '已采收';

export interface GinsengSite {
  id: string;
  name: string;
  location: string;
  areaMu: number;
  slope: string;
  soilType: string;
  altitude: number;
  canopyCoverage: number;
  status: SiteStatus;
  createdAt: string;
  notes?: string;
}

export interface SeedBatch {
  id: string;
  batchNo: string;
  variety: string;
  quantityKg: number;
  harvestYear: number;
  origin: string;
}

export interface SowingRecord {
  id: string;
  siteId: string;
  seedBatchId: string;
  sowingDate: string;
  germinationMethod: string;
  spacingCm: number;
  seedAmountKg: number;
  germinationRate: number;
  notes?: string;
}

export interface TransplantRecord {
  id: string;
  siteId: string;
  transplantDate: string;
  seedlingAge: string;
  densityPerSqm: number;
  totalPlants: number;
  notes?: string;
}

export interface FertilizerRecord {
  id: string;
  transplantId: string;
  siteId: string;
  applyDate: string;
  fertilizerType: string;
  amountKg: number;
  method: string;
  notes?: string;
}

export interface ShadingConfig {
  id: string;
  siteId: string;
  configDate: string;
  lightTransmission: number;
  netType: string;
  heightM: number;
  notes?: string;
}

export type DiseaseType = '锈病' | '立枯病' | '疫病' | '菌核病' | '其他';
export type Severity = '轻微' | '中度' | '严重';

export interface DiseaseRecord {
  id: string;
  siteId: string;
  foundDate: string;
  diseaseType: DiseaseType;
  severity: Severity;
  areaAffected: number;
  treatment: string;
  treatmentDate: string;
  status: '待处理' | '处理中' | '已治愈';
}

export interface HarvestRecord {
  id: string;
  siteId: string;
  harvestDate: string;
  totalCount: number;
  totalWeightKg: number;
  weather: string;
  operator: string;
  notes?: string;
}

export type Grade = '特等' | '一等' | '二等' | '三等' | '等外';

export interface GradingRecord {
  id: string;
  harvestId: string;
  siteId: string;
  grade: Grade;
  count: number;
  weightKg: number;
  gradingDate: string;
  grader: string;
}

export type ProcessType = '红参蒸制烘干' | '生晒参摊晾';
export type ProcessStatus = '待加工' | '进行中' | '已完成';

export interface ProcessingRecord {
  id: string;
  gradingId: string;
  processType: ProcessType;
  startDate: string;
  endDate?: string;
  temperature: number;
  humidity: number;
  status: ProcessStatus;
  operator: string;
  notes?: string;
}

export type PartType = '参须' | '芦头' | '主根' | '全参' | '侧根';

export interface SortingRecord {
  id: string;
  processingId: string;
  sortingDate: string;
  partType: PartType;
  weightKg: number;
  qualityGrade: string;
  sorter: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  contact: string;
  phone: string;
  address: string;
  totalPurchases?: number;
}

export type OrderStatus = '待过磅' | '已过磅' | '已发货' | '已完成';

export interface SalesOrder {
  id: string;
  orderNo: string;
  customerId: string;
  sortingId: string;
  orderDate: string;
  productName: string;
  weightKg: number;
  unitPrice: number;
  totalAmount: number;
  weighDate?: string;
  grossWeight?: number;
  tareWeight?: number;
  netWeight?: number;
  weigher?: string;
  status: OrderStatus;
  notes?: string;
}

export interface DashboardStats {
  totalSites: number;
  totalAreaMu: number;
  activeSites: number;
  harvestThisYear: number;
  salesThisMonth: number;
  pendingTasks: number;
  diseaseAlerts: number;
  processingTasks: number;
}
