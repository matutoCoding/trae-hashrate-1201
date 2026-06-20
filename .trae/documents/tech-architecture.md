## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React SPA<br/>Vite + TailwindCSS"]
    end
    subgraph "状态管理层"
        B["Zustand Store<br/>场地/预约/额度/消费"]
    end
    subgraph "数据持久层"
        C["LocalStorage<br/>Mock数据持久化"]
    end
    A --> B
    B --> C
```

采用纯前端SPA架构，使用Zustand进行状态管理，LocalStorage实现数据持久化，无需后端服务即可完整运行所有业务逻辑。

## 2. 技术说明
- **前端框架**：React@18 + TypeScript
- **样式方案**：TailwindCSS@3 + CSS Variables（霓虹主题色）
- **构建工具**：Vite
- **状态管理**：Zustand（轻量、无模板代码）
- **路由**：React Router v6
- **图标**：Lucide React
- **动画**：Framer Motion
- **日期处理**：date-fns
- **数据持久化**：LocalStorage（Mock数据方案，无需后端）
- **初始化工具**：Vite init（react-ts模板）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 首页仪表盘，概览统计卡片 |
| /venues | 场地排期页面，场地区列表与时段排期 |
| /venues/:id | 场地区详情，周视图排期 |
| /periodic | 周期生成页面，规则设定与批量生成 |
| /quota | 额度管控页面，会员额度总览与操作 |
| /transactions | 消费明细页面，流水与护具租借记录 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    Venue ||--o{ TimeSlot : "has"
    Member ||--o{ PeriodicRule : "has"
    Member ||--o{ Reservation : "makes"
    Member ||--o{ QuotaRecord : "owns"
    Member ||--o{ Transaction : "has"
    Reservation }o--|| Venue : "books"
    Reservation }o--|| TimeSlot : "occupies"
    Transaction ||--o| GearRental : "includes"

    Venue {
        string id PK
        string name
        int capacity
        string status
        string openHours
    }
    TimeSlot {
        string id PK
        string venueId FK
        string dayOfWeek
        string startTime
        string endTime
    }
    Member {
        string id PK
        string name
        string phone
        string memberNo
    }
    PeriodicRule {
        string id PK
        string memberId FK
        string venueId FK
        string dayOfWeek
        string startTime
        string endTime
        date validFrom
        date validTo
    }
    Reservation {
        string id PK
        string memberId FK
        string venueId FK
        string timeSlotId FK
        string periodicRuleId FK
        date date
        string startTime
        string endTime
        string status
        string paymentType
        string source
    }
    QuotaRecord {
        string id PK
        string memberId FK
        int yearMonth
        int totalQuota
        int usedQuota
        int remainQuota
    }
    Transaction {
        string id PK
        string memberId FK
        string reservationId FK
        string type
        number amount
        string paymentType
        date date
    }
    GearRental {
        string id PK
        string transactionId FK
        string gearType
        int quantity
        number unitPrice
        string returnStatus
    }
```

### 4.2 数据定义

```sql
CREATE TABLE venue (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 30,
    status TEXT NOT NULL DEFAULT 'active',
    open_hours TEXT NOT NULL DEFAULT '09:00-21:00'
);

CREATE TABLE time_slot (
    id TEXT PRIMARY KEY,
    venue_id TEXT NOT NULL REFERENCES venue(id),
    day_of_week TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL
);

CREATE TABLE member (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    member_no TEXT UNIQUE NOT NULL
);

CREATE TABLE periodic_rule (
    id TEXT PRIMARY KEY,
    member_id TEXT NOT NULL REFERENCES member(id),
    venue_id TEXT NOT NULL REFERENCES venue(id),
    day_of_week TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    valid_from DATE NOT NULL,
    valid_to DATE NOT NULL
);

CREATE TABLE reservation (
    id TEXT PRIMARY KEY,
    member_id TEXT NOT NULL REFERENCES member(id),
    venue_id TEXT NOT NULL REFERENCES venue(id),
    time_slot_id TEXT REFERENCES time_slot(id),
    periodic_rule_id TEXT REFERENCES periodic_rule(id),
    date DATE NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed',
    payment_type TEXT NOT NULL DEFAULT 'free',
    source TEXT NOT NULL DEFAULT 'periodic'
);

CREATE TABLE quota_record (
    id TEXT PRIMARY KEY,
    member_id TEXT NOT NULL REFERENCES member(id),
    year_month INTEGER NOT NULL,
    total_quota INTEGER NOT NULL DEFAULT 8,
    used_quota INTEGER NOT NULL DEFAULT 0,
    remain_quota INTEGER NOT NULL DEFAULT 8
);

CREATE TABLE transaction (
    id TEXT PRIMARY KEY,
    member_id TEXT NOT NULL REFERENCES member(id),
    reservation_id TEXT REFERENCES reservation(id),
    type TEXT NOT NULL,
    amount REAL NOT NULL DEFAULT 0,
    payment_type TEXT NOT NULL DEFAULT 'free',
    date DATE NOT NULL
);

CREATE TABLE gear_rental (
    id TEXT PRIMARY KEY,
    transaction_id TEXT NOT NULL REFERENCES transaction(id),
    gear_type TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price REAL NOT NULL DEFAULT 10,
    return_status TEXT NOT NULL DEFAULT 'rented'
);
```

## 5. 核心业务逻辑

### 5.1 周期批量生成
- 输入：周期规则ID、起止日期范围
- 处理：遍历日期范围内每个匹配dayOfWeek的日期，为每个日期创建一条预约记录
- 冲突检测：检查同一会员同一日期时段是否已有预约，标记冲突项
- 输出：预约列表（含冲突标记），用户确认后批量写入

### 5.2 额度扣减与自费转换
- 入场签到时查询当月quota_record
- 若remain_quota > 0：扣减1次，payment_type='free'，amount=0
- 若remain_quota = 0：payment_type='self_pay'，amount=自费单价
- 同步创建transaction记录

### 5.3 月度额度重置
- 每月1日执行：为所有会员创建新的quota_record
- total_quota按会员配置设定（默认8次/月）
- used_quota=0, remain_quota=total_quota
- 上月剩余额度不累加

### 5.4 护具租借
- 入场时可选择租借护具套装（头盔+护膝+护肘+护腕）
- 每项单独计价，创建gear_rental记录关联到transaction
- 归还时更新return_status
