import { User } from '../types';

export const mockUsers: User[] = [
  {
    id: 'user-001',
    username: 'owner',
    name: '张种植',
    password: '123456',
    role: 'owner',
    createdAt: '2025-01-01',
  },
  {
    id: 'user-002',
    username: 'worker1',
    name: '李帮工',
    password: '123456',
    role: 'worker',
    createdAt: '2025-02-15',
  },
  {
    id: 'user-003',
    username: 'worker2',
    name: '王助手',
    password: '123456',
    role: 'worker',
    createdAt: '2025-03-10',
  },
];
