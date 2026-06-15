export type UserRole = 'owner' | 'worker';

export interface User {
  id: string;
  username: string;
  name: string;
  password: string;
  role: UserRole;
  createdAt: string;
}

export type BatchStatus = 'incubation' | 'afterripening' | 'fruiting' | 'resting' | 'discarded';

export type LocationType = 'cultivation_room' | 'fruiting_shed';

export interface Location {
  type: LocationType;
  name: string;
  shelfNo: string;
}

export interface StatusHistory {
  status: BatchStatus;
  date: string;
  note: string;
}

export interface MushroomBatch {
  id: string;
  batchNo: string;
  variety: string;
  inoculationDate: string;
  mediumFormula: string;
  sterilizationMethod: string;
  location: Location;
  status: BatchStatus;
  quantity: number;
  currentQuantity: number;
  statusHistory: StatusHistory[];
  createdAt: string;
}

export interface ContaminationRecord {
  id: string;
  inspectionId: string;
  type: 'green_mold' | 'trichoderma' | 'neurospora' | 'bacterial';
  affectedCount: number;
  disposalMethod: string;
  handled: boolean;
  handledDate?: string;
}

export interface InspectionRecord {
  id: string;
  date: string;
  location: { type: LocationType; name: string };
  temperature: number;
  humidity: number;
  co2: number;
  operatorId: string;
  notes: string;
  contaminations: ContaminationRecord[];
}

export interface HarvestGrading {
  special: number;
  grade1: number;
  grade2: number;
  substandard: number;
}

export interface HarvestSales {
  buyer: string;
  unitPrice: number;
  totalAmount: number;
}

export interface HarvestRecord {
  id: string;
  batchId: string;
  date: string;
  flushNo: number;
  totalWeight: number;
  grading: HarvestGrading;
  sales?: HarvestSales;
  operatorId: string;
}

export type ProcessingMethod = 'drying' | 'salting' | 'canning';

export interface ProcessingRecord {
  id: string;
  batchId: string;
  date: string;
  method: ProcessingMethod;
  rawWeight: number;
  finishedWeight: number;
  stock: number;
  notes: string;
}

export type SupplyCategory = 'bag' | 'ring' | 'disinfectant' | 'other';

export interface Supply {
  id: string;
  name: string;
  category: SupplyCategory;
  unit: string;
  stock: number;
  minStock: number;
  price: number;
}

export interface SupplyTransaction {
  id: string;
  supplyId: string;
  type: 'in' | 'out';
  quantity: number;
  date: string;
  operatorId: string;
  notes: string;
}

export interface SystemConfig {
  varieties: string[];
  cultivationRooms: string[];
  fruitingSheds: string[];
  sterilizationMethods: string[];
  contaminationTypes: Array<{ value: string; label: string }>;
  processingMethods: Array<{ value: string; label: string }>;
  supplyCategories: Array<{ value: string; label: string }>;
}

export const STATUS_LABELS: Record<BatchStatus, string> = {
  incubation: '养菌期',
  afterripening: '后熟期',
  fruiting: '出菇期',
  resting: '休菌期',
  discarded: '已废弃',
};

export const STATUS_COLORS: Record<BatchStatus, string> = {
  incubation: 'blue',
  afterripening: 'cyan',
  fruiting: 'green',
  resting: 'orange',
  discarded: 'red',
};

export const CONTAMINATION_LABELS: Record<string, string> = {
  green_mold: '绿霉',
  trichoderma: '木霉',
  neurospora: '链孢霉',
  bacterial: '细菌感染',
};

export const PROCESSING_LABELS: Record<string, string> = {
  drying: '烘干',
  salting: '盐渍',
  canning: '罐头',
};

export const SUPPLY_CATEGORY_LABELS: Record<string, string> = {
  bag: '菌袋',
  ring: '套环',
  disinfectant: '消毒剂',
  other: '其他',
};

export const LOCATION_TYPE_LABELS: Record<LocationType, string> = {
  cultivation_room: '培养室',
  fruiting_shed: '出菇棚',
};
