import type {
  GinsengSite, SeedBatch, SowingRecord, TransplantRecord,
  FertilizerRecord, ShadingConfig, DiseaseRecord, HarvestRecord,
  GradingRecord, ProcessingRecord, SortingRecord, Customer, SalesOrder
} from '@/types';

export const mockGinsengSites: GinsengSite[] = [
  { id: 'S001', name: '长白山北坡一号林地', location: '吉林省延边州安图县二道白河镇', areaMu: 50, slope: '15°-20°', soilType: '暗棕壤', altitude: 850, canopyCoverage: 75, status: '遮阴管理', createdAt: '2021-03-15', notes: '坡向东北，排水良好' },
  { id: 'S002', name: '长白山南坡二号林地', location: '吉林省白山市抚松县松江河镇', areaMu: 80, slope: '10°-15°', soilType: '棕色森林土', altitude: 920, canopyCoverage: 80, status: '待采收', createdAt: '2020-05-20', notes: '靠近溪流，需注意防涝' },
  { id: 'S003', name: '长白山西坡三号参地', location: '吉林省白山市长白县宝泉山镇', areaMu: 35, slope: '20°-25°', soilType: '灰棕壤', altitude: 1100, canopyCoverage: 70, status: '移栽中', createdAt: '2023-04-10' },
  { id: 'S004', name: '露水河四号参场', location: '吉林省白山市抚松县露水河镇', areaMu: 120, slope: '5°-10°', soilType: '暗棕壤', altitude: 780, canopyCoverage: 85, status: '育苗中', createdAt: '2024-04-05' },
  { id: 'S005', name: '漫江五号林地', location: '吉林省白山市抚松县漫江镇', areaMu: 60, slope: '15°-20°', soilType: '棕色森林土', altitude: 880, canopyCoverage: 78, status: '已采收', createdAt: '2019-06-12' },
  { id: 'S006', name: '泉阳六号参地', location: '吉林省白山市抚松县泉阳镇', areaMu: 45, slope: '10°-15°', soilType: '灰棕壤', altitude: 950, canopyCoverage: 72, status: '闲置', createdAt: '2025-02-28' },
  { id: 'S007', name: '兴参七号林地', location: '吉林省白山市抚松县兴参镇', areaMu: 100, slope: '20°-25°', soilType: '暗棕壤', altitude: 820, canopyCoverage: 68, status: '遮阴管理', createdAt: '2021-08-15' },
  { id: 'S008', name: '仙人桥八号参场', location: '吉林省白山市抚松县仙人桥镇', areaMu: 75, slope: '5°-10°', soilType: '棕色森林土', altitude: 760, canopyCoverage: 82, status: '移栽中', createdAt: '2022-05-30' },
];

export const mockSeedBatches: SeedBatch[] = [
  { id: 'B001', batchNo: '2024-CBS-001', variety: '长白山林下参', quantityKg: 25, harvestYear: 2023, origin: '长白山自然保护区' },
  { id: 'B002', batchNo: '2024-CBS-002', variety: '二马芽', quantityKg: 40, harvestYear: 2023, origin: '抚松县种子站' },
  { id: 'B003', batchNo: '2024-CBS-003', variety: '大马芽', quantityKg: 15, harvestYear: 2023, origin: '安图县种源基地' },
  { id: 'B004', batchNo: '2023-CBS-004', variety: '长白山林下参', quantityKg: 30, harvestYear: 2022, origin: '长白山自然保护区' },
];

export const mockSowingRecords: SowingRecord[] = [
  { id: 'SW001', siteId: 'S004', seedBatchId: 'B001', sowingDate: '2024-04-20', germinationMethod: '室外催芽法', spacingCm: 10, seedAmountKg: 8, germinationRate: 82 },
  { id: 'SW002', siteId: 'S004', seedBatchId: 'B002', sowingDate: '2024-04-25', germinationMethod: '恒温催芽法', spacingCm: 12, seedAmountKg: 12, germinationRate: 78 },
  { id: 'SW003', siteId: 'S003', seedBatchId: 'B003', sowingDate: '2023-05-10', germinationMethod: '室外催芽法', spacingCm: 10, seedAmountKg: 5, germinationRate: 85, notes: '出苗整齐' },
  { id: 'SW004', siteId: 'S001', seedBatchId: 'B004', sowingDate: '2021-04-15', germinationMethod: '恒温催芽法', spacingCm: 10, seedAmountKg: 15, germinationRate: 88 },
];

export const mockTransplantRecords: TransplantRecord[] = [
  { id: 'TP001', siteId: 'S003', transplantDate: '2025-04-12', seedlingAge: '二年生', densityPerSqm: 45, totalPlants: 105000, notes: '选用壮苗移栽' },
  { id: 'TP002', siteId: 'S008', transplantDate: '2025-04-18', seedlingAge: '二年生', densityPerSqm: 50, totalPlants: 250000 },
  { id: 'TP003', siteId: 'S001', transplantDate: '2023-04-08', seedlingAge: '二年生', densityPerSqm: 45, totalPlants: 150000 },
  { id: 'TP004', siteId: 'S007', transplantDate: '2023-05-02', seedlingAge: '三年生', densityPerSqm: 40, totalPlants: 266667 },
];

export const mockFertilizerRecords: FertilizerRecord[] = [
  { id: 'FT001', transplantId: 'TP001', siteId: 'S003', applyDate: '2025-04-20', fertilizerType: '腐熟农家肥（鹿粪）', amountKg: 2500, method: '穴施', notes: '每穴施用50g' },
  { id: 'FT002', transplantId: 'TP002', siteId: 'S008', applyDate: '2025-04-22', fertilizerType: '腐熟农家肥（猪粪+秸秆）', amountKg: 6000, method: '条施' },
  { id: 'FT003', transplantId: 'TP003', siteId: 'S001', applyDate: '2024-04-15', fertilizerType: '腐熟农家肥（鸡粪）', amountKg: 3500, method: '穴施' },
  { id: 'FT004', transplantId: 'TP004', siteId: 'S007', applyDate: '2024-04-20', fertilizerType: '腐熟农家肥（牛厩肥）', amountKg: 8000, method: '撒施后覆土' },
  { id: 'FT005', transplantId: 'TP001', siteId: 'S003', applyDate: '2025-06-01', fertilizerType: '腐殖质土+饼肥', amountKg: 1500, method: '追施' },
];

export const mockShadingConfigs: ShadingConfig[] = [
  { id: 'SH001', siteId: 'S001', configDate: '2025-05-15', lightTransmission: 30, netType: '黑色遮阳网(6针)', heightM: 1.8, notes: '夏季高温期调节' },
  { id: 'SH002', siteId: 'S001', configDate: '2025-04-01', lightTransmission: 40, netType: '黑色遮阳网(4针)', heightM: 1.8 },
  { id: 'SH003', siteId: 'S007', configDate: '2025-05-10', lightTransmission: 25, netType: '黑色遮阳网(6针)', heightM: 2.0, notes: '郁闭度较低参地加强遮阴' },
  { id: 'SH004', siteId: 'S002', configDate: '2024-06-01', lightTransmission: 35, netType: '银灰色遮阳网', heightM: 1.8 },
  { id: 'SH005', siteId: 'S002', configDate: '2024-08-15', lightTransmission: 45, netType: '黑色遮阳网(4针)', heightM: 1.8, notes: '秋季增加光照' },
];

export const mockDiseaseRecords: DiseaseRecord[] = [
  { id: 'DS001', siteId: 'S001', foundDate: '2025-06-20', diseaseType: '锈病', severity: '轻微', areaAffected: 3, treatment: '喷施15%三唑酮可湿性粉剂1000倍液', treatmentDate: '2025-06-21', status: '已治愈' },
  { id: 'DS002', siteId: 'S002', foundDate: '2024-07-05', diseaseType: '立枯病', severity: '中度', areaAffected: 8, treatment: '拔除病株+恶霉灵灌根+通风排湿', treatmentDate: '2024-07-06', status: '已治愈' },
  { id: 'DS003', siteId: 'S007', foundDate: '2025-07-10', diseaseType: '锈病', severity: '中度', areaAffected: 10, treatment: '喷施敌锈钠200倍液，间隔7天重复一次', treatmentDate: '2025-07-11', status: '处理中' },
  { id: 'DS004', siteId: 'S003', foundDate: '2025-07-18', diseaseType: '立枯病', severity: '轻微', areaAffected: 2, treatment: '喷施多菌灵500倍液', treatmentDate: '2025-07-19', status: '处理中' },
  { id: 'DS005', siteId: 'S008', foundDate: '2025-07-22', diseaseType: '疫病', severity: '严重', areaAffected: 15, treatment: '喷施甲霜灵锰锌500倍液+加强排水', treatmentDate: '2025-07-22', status: '待处理' },
];

export const mockHarvestRecords: HarvestRecord[] = [
  { id: 'HV001', siteId: 'S002', harvestDate: '2024-09-25', totalCount: 28500, totalWeightKg: 2150, weather: '晴，微风', operator: '张师傅' },
  { id: 'HV002', siteId: 'S005', harvestDate: '2024-10-08', totalCount: 19800, totalWeightKg: 1480, weather: '多云', operator: '李师傅', notes: '起参品质优良' },
  { id: 'HV003', siteId: 'S002', harvestDate: '2025-09-20', totalCount: 31200, totalWeightKg: 2380, weather: '晴', operator: '张师傅', notes: '已进入收获季节' },
];

export const mockGradingRecords: GradingRecord[] = [
  { id: 'GD001', harvestId: 'HV003', siteId: 'S002', grade: '特等', count: 850, weightKg: 185, gradingDate: '2025-09-22', grader: '王质检员' },
  { id: 'GD002', harvestId: 'HV003', siteId: 'S002', grade: '一等', count: 5200, weightKg: 780, gradingDate: '2025-09-22', grader: '王质检员' },
  { id: 'GD003', harvestId: 'HV003', siteId: 'S002', grade: '二等', count: 12500, weightKg: 950, gradingDate: '2025-09-23', grader: '赵技术员' },
  { id: 'GD004', harvestId: 'HV003', siteId: 'S002', grade: '三等', count: 8900, weightKg: 335, gradingDate: '2025-09-23', grader: '赵技术员' },
  { id: 'GD005', harvestId: 'HV003', siteId: 'S002', grade: '等外', count: 3750, weightKg: 130, gradingDate: '2025-09-24', grader: '王质检员' },
];

export const mockProcessingRecords: ProcessingRecord[] = [
  { id: 'PC001', gradingId: 'GD001', processType: '红参蒸制烘干', startDate: '2025-09-25', endDate: '2025-10-05', temperature: 60, humidity: 35, status: '已完成', operator: '陈师傅', notes: '蒸制3小时，60℃烘干7天' },
  { id: 'PC002', gradingId: 'GD002', processType: '红参蒸制烘干', startDate: '2025-09-26', temperature: 58, humidity: 38, status: '进行中', operator: '陈师傅' },
  { id: 'PC003', gradingId: 'GD001', processType: '生晒参摊晾', startDate: '2025-09-25', temperature: 25, humidity: 45, status: '进行中', operator: '刘师傅', notes: '通风阴凉处摊晾' },
  { id: 'PC004', gradingId: 'GD003', processType: '生晒参摊晾', startDate: '2025-09-27', endDate: '2025-10-08', temperature: 22, humidity: 48, status: '已完成', operator: '刘师傅' },
];

export const mockSortingRecords: SortingRecord[] = [
  { id: 'SR001', processingId: 'PC001', sortingDate: '2025-10-06', partType: '全参', weightKg: 168, qualityGrade: '特级红参', sorter: '周师傅' },
  { id: 'SR002', processingId: 'PC001', sortingDate: '2025-10-06', partType: '参须', weightKg: 8.5, qualityGrade: '红参须', sorter: '周师傅' },
  { id: 'SR003', processingId: 'PC001', sortingDate: '2025-10-06', partType: '芦头', weightKg: 3.2, qualityGrade: '红参芦', sorter: '孙师傅' },
  { id: 'SR004', processingId: 'PC004', sortingDate: '2025-10-09', partType: '全参', weightKg: 865, qualityGrade: '一等生晒参', sorter: '周师傅' },
  { id: 'SR005', processingId: 'PC004', sortingDate: '2025-10-09', partType: '参须', weightKg: 42, qualityGrade: '生晒参须', sorter: '孙师傅' },
  { id: 'SR006', processingId: 'PC004', sortingDate: '2025-10-09', partType: '芦头', weightKg: 15, qualityGrade: '生晒参芦', sorter: '孙师傅' },
];

export const mockCustomers: Customer[] = [
  { id: 'C001', name: '同仁堂药业集团', contact: '采购部王经理', phone: '13800138001', address: '北京市东城区兴隆街5号', totalPurchases: 2850000 },
  { id: 'C002', name: '吉林敖东药业', contact: '李采购', phone: '13800138002', address: '吉林省敦化市敖东大街88号', totalPurchases: 1980000 },
  { id: 'C003', name: '康美药业', contact: '张主任', phone: '13800138003', address: '广东省普宁市流沙镇', totalPurchases: 1560000 },
  { id: 'C004', name: '长白山参茸特产店', contact: '金老板', phone: '13800138004', address: '吉林省安图县二道白河镇', totalPurchases: 680000 },
  { id: 'C005', name: '修正药业', contact: '孙经理', phone: '13800138005', address: '吉林省通化市修正路', totalPurchases: 2350000 },
];

export const mockSalesOrders: SalesOrder[] = [
  { id: 'SO001', orderNo: 'XSS-20251010-001', customerId: 'C001', sortingId: 'SR001', orderDate: '2025-10-10', productName: '特级红参（全参）', weightKg: 50, unitPrice: 6800, totalAmount: 340000, weighDate: '2025-10-12', grossWeight: 52.5, tareWeight: 2.5, netWeight: 50, weigher: '司磅员老王', status: '已过磅' },
  { id: 'SO002', orderNo: 'XSS-20251010-002', customerId: 'C005', sortingId: 'SR004', orderDate: '2025-10-10', productName: '一等生晒参（全参）', weightKg: 200, unitPrice: 3200, totalAmount: 640000, weighDate: '2025-10-12', grossWeight: 205, tareWeight: 5, netWeight: 200, weigher: '司磅员老王', status: '已发货' },
  { id: 'SO003', orderNo: 'XSS-20251012-003', customerId: 'C002', sortingId: 'SR001', orderDate: '2025-10-12', productName: '特级红参（全参）', weightKg: 80, unitPrice: 6800, totalAmount: 544000, weighDate: '2025-10-14', grossWeight: 83.2, tareWeight: 3.2, netWeight: 80, weigher: '司磅员老李', status: '已完成' },
  { id: 'SO004', orderNo: 'XSS-20251015-004', customerId: 'C003', sortingId: 'SR002', orderDate: '2025-10-15', productName: '红参须', weightKg: 30, unitPrice: 1200, totalAmount: 36000, status: '待过磅' },
  { id: 'SO005', orderNo: 'XSS-20251015-005', customerId: 'C004', sortingId: 'SR005', orderDate: '2025-10-15', productName: '生晒参须', weightKg: 15, unitPrice: 800, totalAmount: 12000, status: '待过磅' },
  { id: 'SO006', orderNo: 'XSS-20250928-006', customerId: 'C001', sortingId: 'SR004', orderDate: '2025-09-28', productName: '一等生晒参（全参）', weightKg: 150, unitPrice: 3200, totalAmount: 480000, weighDate: '2025-09-30', grossWeight: 153, tareWeight: 3, netWeight: 150, weigher: '司磅员老李', status: '已完成' },
];

export const mockMonthlySales = [
  { month: '1月', 销售额: 85000 },
  { month: '2月', 销售额: 120000 },
  { month: '3月', 销售额: 95000 },
  { month: '4月', 销售额: 180000 },
  { month: '5月', 销售额: 220000 },
  { month: '6月', 销售额: 280000 },
  { month: '7月', 销售额: 320000 },
  { month: '8月', 销售额: 450000 },
  { month: '9月', 销售额: 680000 },
  { month: '10月', 销售额: 2052000 },
  { month: '11月', 销售额: 0 },
  { month: '12月', 销售额: 0 },
];

export const mockSowingProgress = [
  { 年份: '2021', 育苗: 50, 移栽: 45, 遮阴: 50, 采收: 0 },
  { 年份: '2022', 育苗: 45, 移栽: 50, 遮阴: 48, 采收: 0 },
  { 年份: '2023', 育苗: 35, 移栽: 120, 遮阴: 60, 采收: 50 },
  { 年份: '2024', 育苗: 120, 移栽: 75, 遮阴: 50, 采收: 130 },
  { 年份: '2025', 育苗: 0, 移栽: 110, 遮阴: 150, 采收: 80 },
];
