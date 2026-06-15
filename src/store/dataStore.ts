import { create } from 'zustand';
import {
  MushroomBatch,
  InspectionRecord,
  HarvestRecord,
  ProcessingRecord,
  Supply,
  SupplyTransaction,
  ContaminationRecord,
  SystemConfig,
  User,
} from '../types';
import {
  getBatches,
  setBatches,
  getInspections,
  setInspections,
  getHarvests,
  setHarvests,
  getProcessings,
  setProcessings,
  getSupplies,
  setSupplies,
  getSupplyTransactions,
  setSupplyTransactions,
  getSystemConfig,
  setSystemConfig,
  getUsers,
  setUsers,
  generateId,
} from '../utils/storage';

interface DataState {
  batches: MushroomBatch[];
  inspections: InspectionRecord[];
  harvests: HarvestRecord[];
  processings: ProcessingRecord[];
  supplies: Supply[];
  supplyTransactions: SupplyTransaction[];
  systemConfig: SystemConfig;
  users: User[];
  loadData: () => void;

  addBatch: (batch: Omit<MushroomBatch, 'id' | 'createdAt' | 'statusHistory'>) => void;
  updateBatch: (id: string, updates: Partial<MushroomBatch>) => void;
  changeBatchStatus: (id: string, newStatus: MushroomBatch['status'], note: string) => void;

  addInspection: (inspection: Omit<InspectionRecord, 'id'>) => void;
  updateContamination: (contaminationId: string, handled: boolean) => void;

  addHarvest: (harvest: Omit<HarvestRecord, 'id'>) => void;
  addProcessing: (processing: Omit<ProcessingRecord, 'id'>) => void;

  addSupply: (supply: Omit<Supply, 'id'>) => void;
  updateSupply: (id: string, updates: Partial<Supply>) => void;
  addSupplyTransaction: (transaction: Omit<SupplyTransaction, 'id'>) => void;

  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;

  updateSystemConfig: (config: Partial<SystemConfig>) => void;
}

export const useDataStore = create<DataState>((set, get) => ({
  batches: [],
  inspections: [],
  harvests: [],
  processings: [],
  supplies: [],
  supplyTransactions: [],
  systemConfig: {} as SystemConfig,
  users: [],

  loadData: () => {
    set({
      batches: getBatches(),
      inspections: getInspections(),
      harvests: getHarvests(),
      processings: getProcessings(),
      supplies: getSupplies(),
      supplyTransactions: getSupplyTransactions(),
      systemConfig: getSystemConfig(),
      users: getUsers(),
    });
  },

  addBatch: (batchData) => {
    const newBatch: MushroomBatch = {
      ...batchData,
      id: generateId('batch'),
      createdAt: new Date().toISOString().split('T')[0],
      statusHistory: [
        {
          status: batchData.status,
          date: new Date().toISOString().split('T')[0],
          note: '批次创建',
        },
      ],
    };
    const batches = [...get().batches, newBatch];
    set({ batches });
    setBatches(batches);
  },

  updateBatch: (id, updates) => {
    const batches = get().batches.map((b) =>
      b.id === id ? { ...b, ...updates } : b
    );
    set({ batches });
    setBatches(batches);
  },

  changeBatchStatus: (id, newStatus, note) => {
    const batches = get().batches.map((b) => {
      if (b.id === id) {
        return {
          ...b,
          status: newStatus,
          statusHistory: [
            ...b.statusHistory,
            {
              status: newStatus,
              date: new Date().toISOString().split('T')[0],
              note,
            },
          ],
        };
      }
      return b;
    });
    set({ batches });
    setBatches(batches);
  },

  addInspection: (inspectionData) => {
    const newId = generateId('inspect');
    const newInspection: InspectionRecord = {
      ...inspectionData,
      id: newId,
      contaminations: inspectionData.contaminations?.map((c) => ({
        ...c,
        inspectionId: newId,
      })) || [],
    };
    const inspections = [newInspection, ...get().inspections];
    set({ inspections });
    setInspections(inspections);
  },

  updateContamination: (contaminationId, handled) => {
    const inspections = get().inspections.map((inspection) => ({
      ...inspection,
      contaminations: inspection.contaminations.map((c) =>
        c.id === contaminationId
          ? { ...c, handled, handledDate: handled ? new Date().toISOString().split('T')[0] : undefined }
          : c
      ),
    }));
    set({ inspections });
    setInspections(inspections);
  },

  addHarvest: (harvestData) => {
    const newHarvest: HarvestRecord = {
      ...harvestData,
      id: generateId('harvest'),
    };
    const harvests = [newHarvest, ...get().harvests];
    set({ harvests });
    setHarvests(harvests);
  },

  addProcessing: (processingData) => {
    const newProcessing: ProcessingRecord = {
      ...processingData,
      id: generateId('process'),
    };
    const processings = [newProcessing, ...get().processings];
    set({ processings });
    setProcessings(processings);
  },

  addSupply: (supplyData) => {
    const newSupply: Supply = {
      ...supplyData,
      id: generateId('supply'),
    };
    const supplies = [...get().supplies, newSupply];
    set({ supplies });
    setSupplies(supplies);
  },

  updateSupply: (id, updates) => {
    const supplies = get().supplies.map((s) =>
      s.id === id ? { ...s, ...updates } : s
    );
    set({ supplies });
    setSupplies(supplies);
  },

  addSupplyTransaction: (transactionData) => {
    const newTransaction: SupplyTransaction = {
      ...transactionData,
      id: generateId('trans'),
    };
    const transactions = [newTransaction, ...get().supplyTransactions];
    set({ supplyTransactions: transactions });
    setSupplyTransactions(transactions);

    const supplies = get().supplies.map((s) => {
      if (s.id === transactionData.supplyId) {
        return {
          ...s,
          stock:
            transactionData.type === 'in'
              ? s.stock + transactionData.quantity
              : s.stock - transactionData.quantity,
        };
      }
      return s;
    });
    set({ supplies });
    setSupplies(supplies);
  },

  addUser: (userData) => {
    const newUser: User = {
      ...userData,
      id: generateId('user'),
      createdAt: new Date().toISOString().split('T')[0],
    };
    const users = [...get().users, newUser];
    set({ users });
    setUsers(users);
  },

  updateUser: (id, updates) => {
    const users = get().users.map((u) =>
      u.id === id ? { ...u, ...updates } : u
    );
    set({ users });
    setUsers(users);
  },

  deleteUser: (id) => {
    const users = get().users.filter((u) => u.id !== id);
    set({ users });
    setUsers(users);
  },

  updateSystemConfig: (config) => {
    const newConfig = { ...get().systemConfig, ...config };
    set({ systemConfig: newConfig });
    setSystemConfig(newConfig);
  },
}));
