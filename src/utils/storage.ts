import { mockUsers } from '../mock/users';
import { mockBatches } from '../mock/batches';
import { mockInspections } from '../mock/inspections';
import { mockHarvests, mockProcessings } from '../mock/harvests';
import { mockSupplies, mockSupplyTransactions, mockSystemConfig } from '../mock/supplies';

const STORAGE_KEYS = {
  USERS: 'mushroom_users',
  BATCHES: 'mushroom_batches',
  INSPECTIONS: 'mushroom_inspections',
  HARVESTS: 'mushroom_harvests',
  PROCESSINGS: 'mushroom_processings',
  SUPPLIES: 'mushroom_supplies',
  SUPPLY_TRANSACTIONS: 'mushroom_supply_transactions',
  SYSTEM_CONFIG: 'mushroom_system_config',
  CURRENT_USER: 'mushroom_current_user',
};

export const initializeData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(mockUsers));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BATCHES)) {
    localStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(mockBatches));
  }
  if (!localStorage.getItem(STORAGE_KEYS.INSPECTIONS)) {
    localStorage.setItem(STORAGE_KEYS.INSPECTIONS, JSON.stringify(mockInspections));
  }
  if (!localStorage.getItem(STORAGE_KEYS.HARVESTS)) {
    localStorage.setItem(STORAGE_KEYS.HARVESTS, JSON.stringify(mockHarvests));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROCESSINGS)) {
    localStorage.setItem(STORAGE_KEYS.PROCESSINGS, JSON.stringify(mockProcessings));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SUPPLIES)) {
    localStorage.setItem(STORAGE_KEYS.SUPPLIES, JSON.stringify(mockSupplies));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SUPPLY_TRANSACTIONS)) {
    localStorage.setItem(STORAGE_KEYS.SUPPLY_TRANSACTIONS, JSON.stringify(mockSupplyTransactions));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SYSTEM_CONFIG)) {
    localStorage.setItem(STORAGE_KEYS.SYSTEM_CONFIG, JSON.stringify(mockSystemConfig));
  }
};

export const getUsers = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
};

export const setUsers = (users: unknown) => {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
};

export const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || 'null');
};

export const setCurrentUser = (user: unknown) => {
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
};

export const clearCurrentUser = () => {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
};

export const getBatches = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.BATCHES) || '[]');
};

export const setBatches = (batches: unknown) => {
  localStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(batches));
};

export const getInspections = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.INSPECTIONS) || '[]');
};

export const setInspections = (inspections: unknown) => {
  localStorage.setItem(STORAGE_KEYS.INSPECTIONS, JSON.stringify(inspections));
};

export const getHarvests = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.HARVESTS) || '[]');
};

export const setHarvests = (harvests: unknown) => {
  localStorage.setItem(STORAGE_KEYS.HARVESTS, JSON.stringify(harvests));
};

export const getProcessings = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROCESSINGS) || '[]');
};

export const setProcessings = (processings: unknown) => {
  localStorage.setItem(STORAGE_KEYS.PROCESSINGS, JSON.stringify(processings));
};

export const getSupplies = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SUPPLIES) || '[]');
};

export const setSupplies = (supplies: unknown) => {
  localStorage.setItem(STORAGE_KEYS.SUPPLIES, JSON.stringify(supplies));
};

export const getSupplyTransactions = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SUPPLY_TRANSACTIONS) || '[]');
};

export const setSupplyTransactions = (transactions: unknown) => {
  localStorage.setItem(STORAGE_KEYS.SUPPLY_TRANSACTIONS, JSON.stringify(transactions));
};

export const getSystemConfig = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SYSTEM_CONFIG) || '{}');
};

export const setSystemConfig = (config: unknown) => {
  localStorage.setItem(STORAGE_KEYS.SYSTEM_CONFIG, JSON.stringify(config));
};

export const generateId = (prefix: string) => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
