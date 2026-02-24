# MeridiaAB 前端项目

消费金融行业 AB 实验平台前端实现

## 技术栈

- **框架**: Vue 3.4
- **语言**: TypeScript
- **UI 组件库**: Element Plus
- **状态管理**: Pinia
- **路由**: Vue Router 4
- **图表**: ECharts 5 + vue-echarts
- **构建工具**: Vite 5
- **样式**: SCSS

## 项目结构

```
frontend/
├── index.html              # 入口 HTML
├── package.json            # 依赖配置
├── vite.config.ts          # Vite 配置
├── tsconfig.json           # TypeScript 配置
├── src/
│   ├── main.ts             # 应用入口
│   ├── App.vue             # 根组件
│   ├── types/              # TypeScript 类型定义
│   │   └── index.ts
│   ├── router/             # 路由配置
│   │   └── index.ts
│   ├── stores/             # Pinia 状态管理
│   │   ├── index.ts
│   │   ├── user.ts
│   │   ├── experiment.ts
│   │   └── metric.ts
│   ├── mock/               # Mock 数据
│   │   └── data.ts
│   ├── utils/              # 工具函数
│   │   └── hash.ts         # MurmurHash3 实现
│   └── views/              # 页面组件
│       ├── Login.vue
│       ├── Layout.vue
│       ├── Dashboard.vue
│       ├── NotFound.vue
│       ├── experiment/     # 实验管理
│       │   ├── ExperimentList.vue
│       │   ├── ExperimentCreate.vue
│       │   └── ExperimentDetail.vue
│       ├── traffic/        # 流量分配
│       │   └── TrafficConfig.vue
│       ├── metrics/        # 指标管理
│       │   └── Metrics.vue
│       ├── analysis/       # 数据分析
│       │   └── Analysis.vue
│       ├── strategy/       # 策略优化
│       │   └── Strategy.vue
│       └── system/         # 系统管理
│           └── System.vue
```

## 功能模块

### 1. 实验管理
- 实验列表（搜索、筛选、分页）
- 创建实验（6步向导式）
- 实验详情（状态、指标、结果）
- 状态流转（草稿 → 审核 → 运行 → 结束）

### 2. 流量分配
- 分流算法配置（Hash、分层抽样、时间轮转）
- 黑白名单管理
- 流量分配模拟测试

### 3. 指标管理
- 三类指标：转化类、风险类、辅助类
- 指标优先级和阈值配置
- 计算公式定义

### 4. 数据分析
- 核心指标对比
- 趋势图表
- 多维度交叉分析
- 风险-收益矩阵

### 5. 策略优化
- 策略模板库
- 灰度发布管理
- 自动优化规则

### 6. 系统管理
- 用户管理
- 操作日志
- 系统状态监控

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产环境
npm run build
```

## 演示账号

- 管理员: `admin` / `admin`
- 创建者: `zhangsan` / `admin`

## Mock 数据说明

项目使用内存存储模拟后端数据：
- 实验数据存储在 `memoryStorage.experiments`
- 指标数据存储在 `memoryStorage.metrics`
- 用户数据存储在 `memoryStorage.users`

数据在页面刷新后会重置为初始状态。
