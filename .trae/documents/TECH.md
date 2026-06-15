## 1. 架构设计

```mermaid
graph TD
    A["前端 React SPA"] --> B["状态管理 Context API"]
    A --> C["UI组件库 Ant Design"]
    A --> D["图表库 ECharts"]
    A --> E["Mock数据层"]
    E --> F["localStorage 持久化"]
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3
- **UI组件**：Ant Design@5
- **图表库**：ECharts@5
- **路由管理**：React Router@6
- **状态管理**：React Context API
- **数据持久化**：localStorage（模拟后端）
- **Mock数据**：内置完整Mock数据，无需后端服务即可运行
- **日期处理**：dayjs

## 3. 路由定义

| 路由 | 页面 | 访问权限 |
|------|------|----------|
| /login | 登录页 | 公开 |
| /dashboard | 数据看板 | 种植户/帮工 |
| /batches | 菌棒批次列表 | 种植户/帮工 |
| /batches/new | 新增菌棒批次 | 种植户 |
| /batches/:id | 批次详情 | 种植户/帮工 |
| /inspection | 环境巡检 | 种植户/帮工 |
| /inspection/new | 新增巡检记录 | 种植户/帮工 |
| /harvest | 采收记录 | 种植户/帮工 |
| /harvest/new | 新增采收记录 | 种植户/帮工 |
| /processing | 加工管理 | 种植户/帮工 |
| /processing/new | 新增加工记录 | 种植户/帮工 |
| /supplies | 耗材管理 | 种植户/帮工 |
| /supplies/new | 耗材出入库 | 种植户 |
| /system/users | 用户管理 | 种植户 |
| /system/config | 基础配置 | 种植户 |

## 4. 核心类型定义

```typescript
// 用户类型
interface User {
  id: string;
  username: string;
  name: string;
  role: 'owner' | 'worker';
  createdAt: string;
}

// 菌棒批次
interface MushroomBatch {
  id: string;
  batchNo: string;
  variety: string; // 香菇、平菇、金针菇、杏鲍菇、木耳
  inoculationDate: string;
  mediumFormula: string;
  sterilizationMethod: string;
  location: { type: 'cultivation_room' | 'fruiting_shed'; name: string; shelfNo: string };
  status: 'incubation' | 'afterripening' | 'fruiting' | 'resting' | 'discarded';
  quantity: number;
  currentQuantity: number;
  statusHistory: { status: string; date: string; note: string }[];
  createdAt: string;
}

// 环境巡检记录
interface InspectionRecord {
  id: string;
  date: string;
  location: { type: 'cultivation_room' | 'fruiting_shed'; name: string };
  temperature: number;
  humidity: number;
  co2: number;
  operatorId: string;
  notes: string;
  contaminations: ContaminationRecord[];
}

// 杂菌感染记录
interface ContaminationRecord {
  id: string;
  inspectionId: string;
  type: 'green_mold' | 'trichoderma' | 'neurospora' | 'bacterial';
  affectedCount: number;
  disposalMethod: string;
  handled: boolean;
  handledDate?: string;
}

// 采收记录
interface HarvestRecord {
  id: string;
  batchId: string;
  date: string;
  flushNo: number;
  totalWeight: number;
  grading: {
    special: number;
    grade1: number;
    grade2: number;
    substandard: number;
  };
  sales?: {
    buyer: string;
    unitPrice: number;
    totalAmount: number;
  };
  operatorId: string;
}

// 加工记录
interface ProcessingRecord {
  id: string;
  batchId: string;
  date: string;
  method: 'drying' | 'salting' | 'canning';
  rawWeight: number;
  finishedWeight: number;
  stock: number;
  notes: string;
}

// 耗材
interface Supply {
  id: string;
  name: string;
  category: 'bag' | 'ring' | 'disinfectant' | 'other';
  unit: string;
  stock: number;
  minStock: number;
  price: number;
}

// 耗材出入库记录
interface SupplyTransaction {
  id: string;
  supplyId: string;
  type: 'in' | 'out';
  quantity: number;
  date: string;
  operatorId: string;
  notes: string;
}
```

## 5. 数据模型ER图

```mermaid
erDiagram
    USER ||--o{ INSPECTION_RECORD : "操作人"
    USER ||--o{ HARVEST_RECORD : "操作人"
    USER ||--o{ SUPPLY_TRANSACTION : "操作人"
    MUSHROOM_BATCH ||--o{ HARVEST_RECORD : "采收"
    MUSHROOM_BATCH ||--o{ PROCESSING_RECORD : "加工"
    INSPECTION_RECORD ||--o{ CONTAMINATION_RECORD : "包含"
    SUPPLY ||--o{ SUPPLY_TRANSACTION : "出入库"
    
    USER {
        string id
        string username
        string name
        string role
    }
    
    MUSHROOM_BATCH {
        string id
        string batchNo
        string variety
        string inoculationDate
        string mediumFormula
        string sterilizationMethod
        string location
        string status
        int quantity
        int currentQuantity
    }
    
    INSPECTION_RECORD {
        string id
        string date
        string location
        float temperature
        float humidity
        float co2
        string operatorId
    }
    
    CONTAMINATION_RECORD {
        string id
        string inspectionId
        string type
        int affectedCount
        string disposalMethod
        boolean handled
    }
    
    HARVEST_RECORD {
        string id
        string batchId
        string date
        int flushNo
        float totalWeight
        float special
        float grade1
        float grade2
        float substandard
        string buyer
        float unitPrice
    }
    
    PROCESSING_RECORD {
        string id
        string batchId
        string date
        string method
        float rawWeight
        float finishedWeight
        float stock
    }
    
    SUPPLY {
        string id
        string name
        string category
        string unit
        float stock
        float minStock
    }
    
    SUPPLY_TRANSACTION {
        string id
        string supplyId
        string type
        float quantity
        string date
        string operatorId
    }
```

## 6. 模块划分

```
src/
├── assets/          # 静态资源
├── components/      # 公共组件
│   ├── Layout/      # 布局组件
│   ├── Charts/      # 图表组件
│   └── Common/      # 通用组件
├── context/         # 全局状态
│   ├── AuthContext.tsx
│   └── DataContext.tsx
├── mock/            # Mock数据
│   ├── users.ts
│   ├── batches.ts
│   ├── inspections.ts
│   ├── harvests.ts
│   └── supplies.ts
├── pages/           # 页面组件
│   ├── Login/
│   ├── Dashboard/
│   ├── Batches/
│   ├── Inspection/
│   ├── Harvest/
│   ├── Processing/
│   ├── Supplies/
│   └── System/
├── types/           # 类型定义
├── utils/           # 工具函数
├── App.tsx
└── main.tsx
```

## 7. 关键技术点

1. **权限控制**：通过AuthContext管理登录状态，路由守卫根据角色控制访问
2. **数据持久化**：所有数据操作同步到localStorage，刷新页面不丢失
3. **图表展示**：使用ECharts实现各类数据可视化
4. **状态流转**：菌棒状态变更时记录历史，支持追溯
5. **异常提醒**：杂菌感染记录未处理时在看板高亮提醒
6. **低库存提醒**：耗材库存低于安全值时显示红色警告
7. **产量汇总**：自动计算各批次各潮次总产量，生成对比图表

