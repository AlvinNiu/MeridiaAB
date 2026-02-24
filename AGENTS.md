# AGENTS.md - Consumer Finance AB Experimentation Platform

## Project Overview

This is a **design specification document** for a Consumer Finance Industry AB Experimentation Platform (消费金融行业AB实验平台). The project currently contains a comprehensive design document (`README.md`) written in Chinese, outlining the functional architecture, technical implementation, and UI prototype specifications for building an AB testing platform tailored for consumer finance businesses.

The platform is designed for **small-scale scenarios**: approximately 10 concurrent users and approximately 10 daily experiments. The architecture prioritizes simplicity and efficiency while maintaining flexibility for future expansion.

### Core Purpose

The platform enables consumer finance companies to:
- Design, execute, and analyze AB experiments across multiple touchpoints (repayment reminders, marketing campaigns, UI changes, algorithm strategies)
- Scientifically allocate traffic using hash-based, stratified sampling, or time-rotation algorithms
- Monitor both conversion metrics (repayment rates, marketing response) and risk metrics (overdue rates, bad debt rates)
- Make data-driven decisions while maintaining regulatory compliance

---

## Technology Stack

### Frontend
| Component | Technology |
|-----------|------------|
| Framework | Vue 3 |
| UI Library | Element Plus |
| Language | TypeScript |
| API Style | Composition API |
| Charts | ECharts |

### Backend (Spring Boot Microservices)
| Service | Responsibility | Key Technologies |
|---------|---------------|------------------|
| Experiment Config Service | CRUD, version control, state machine | Spring Statemachine, JPA |
| Traffic Assignment Service | Real-time分流计算, low latency | Caffeine, Redis, MurmurHash3 |
| Metrics Calculation Service | Offline/Realtime computation | Airflow/DolphinScheduler, Flink |
| Report Generation Service | Pre-computed reports, ad-hoc queries | ClickHouse |

### Data Layer
| Component | Purpose |
|-----------|---------|
| MySQL | Metadata, configurations, logs |
| Hive | Offline analytical data warehouse |
| Redis | Real-time caching, assignment results |
| ClickHouse | OLAP for ad-hoc queries |

### Infrastructure
| Component | Purpose |
|-----------|---------|
| Nginx | Load balancing |
| API Gateway | Rate limiting, authentication, logging |
| Kafka | Real-time event streaming (for metrics) |

---

## Architecture Overview

### Six-Layer Pyramid Architecture

```
┌─────────────────────────────────────┐
│  Layer 1: Experiment Management     │ ← Core entry: lifecycle management
│           (实验管理中枢)              │
├─────────────────────────────────────┤
│  Layer 2: Traffic Allocation        │ ← Scientific分流 (hash/stratified/time)
│           (流量分配引擎)              │
├─────────────────────────────────────┤
│  Layer 3: Metrics Management        │ ← Measurement standards
│           (指标体系管理)              │
├─────────────────────────────────────┤
│  Layer 4: Data Analysis & Insights  │ ← Intelligent decision support
│           (数据分析与洞察)            │
├─────────────────────────────────────┤
│  Layer 5: Strategy Optimization     │ ← Value闭环: experiment → production
│           (策略优化与发布)            │
├─────────────────────────────────────┤
│  Layer 6: System Support & Security │ ← Infrastructure, permissions, audit
│           (系统支撑与安全)            │
└─────────────────────────────────────┘
```

---

## Core Module Details

### 1. Experiment Management (实验管理中枢)

**Key Features:**
- **Experiment Lifecycle**: Draft → Pending Review → Running → Paused → Ended → Archived
- **5-Step Creation Wizard**: Basic Info → Variant Design → Audience/Traffic → Target Metrics → Review/Submit
- **Review Mechanism**: 3-tier review based on risk level (single/two-level/three-level)
- **Status Transitions**: Event-driven architecture with state machine management

**Experiment Types:**
| Type | Color Tag | Description |
|------|-----------|-------------|
| Customer Touch (触客推送) | Blue | SMS, push notifications, calls |
| Marketing Campaign (营销活动) | Orange | Promotions, coupons |
| UI Changes (UI改动) | Purple | Page layouts, elements, flows |
| Algorithm Strategy (算法策略) | Cyan | Models, features, policies |

### 2. Traffic Allocation (流量分配引擎)

**User Segmentation:**
- Multi-dimensional tag system (user attributes, behavioral features, business attributes)
- Dynamic rule engine with 3 modes: Visual, SQL, Similarity expansion
- Real-time preview of segment size and TGI index

**Diversion Algorithms:**
| Algorithm | Core Mechanism | Use Case |
|-----------|---------------|----------|
| Hash分流 | MurmurHash3(user_id+experiment_id)%100 | Standard AB tests, long-term tracking |
| Stratified Sampling | Layer by key variables, random within layers | High user heterogeneity |
| Time Rotation | Time window alternating | Time-sensitive experiments |

**Consistency Guarantee (3-tier cache):**
- L1: Caffeine local cache (hot experiment configs)
- L2: Redis distributed cache (user-experiment group assignments)
- L3: Real-time computation (cache miss fallback)
- Target P99 latency: <50ms

### 3. Metrics Management (指标体系管理)

**Consumer Finance Core Metrics:**

| Category | Key Metrics | Priority |
|----------|-------------|----------|
| **Conversion** | Repayment completion rate | Highest |
| | Marketing response rate | High |
| | Registration conversion rate | High |
| **Risk** | Overdue rate (DPD30+/DPD90+) | Highest |
| | Bad debt rate | High |
| | Roll rate (M0→M1/M1→M2) | High |
| **Auxiliary** | Complaint rate | Medium (circuit-breaker) |
| | Operation cost | Medium |
| | Customer satisfaction (NPS) | Low |

**Dual-Link Computation:**
| Link | Latency | Accuracy | Use Case |
|------|---------|----------|----------|
| Real-time Estimate | T+0 (minute-level) | Approximate (±5%) | Quick observation, early warning |
| Offline Precise | T+1 (daily) | Exact | Final conclusions, regulatory reports |

### 4. Data Analysis (数据分析与洞察)

**Statistical Testing:**
| Metric Type | Test Method | Implementation |
|-------------|-------------|----------------|
| Proportion (e.g., repayment rate) | Two-sample Z-test | Apache Commons Math |
| Mean (e.g., repayment amount) | Welch's T-test | Apache Commons Math |
| Small sample/Skewed | Bootstrap resampling | Custom (1000 iterations) |

**Significance Display Simplification:**
- ★★★ : P < 0.01 (highly significant)
- ★★ : P < 0.05 (significant)
- ★ : P < 0.1 (marginally significant)
- ns : Not significant

**Multi-dimensional Drill-down Analysis:**
- Retention-Conversion Matrix (four quadrants)
| Risk-Return Scatter Plot
| Cross-analysis tables (any two dimensions)
| Time-series comparison (pre/post experiment)

### 5. Strategy Optimization (策略优化与发布)

**Strategy Template Library:**
- Applicable scenarios
- Variable configurations (control vs. treatment)
- Metric systems (core, auxiliary, circuit-breaker)
| Best practices and pitfalls
| Effect benchmarks from historical experiments

**Release Workflow:**
```
Experiment Validation → Gray Release (5%→20%→50%) → Full Release → Long-term Monitoring
         ↑___________________________________________________________↓
                    (Iterative optimization when needed)
```

**Auto-Optimization Rules:**
| Trigger Condition | Evaluation Logic | Action |
|-------------------|-----------------|--------|
| Sample size met + P<0.05 | Core metric positive, no risk deterioration | Recommend "treatment full rollout" |
| Sample size met + P≥0.05 | Effect size < MDE or CI includes zero | Suggest "continue observe" or "terminate" |
| Auxiliary metric triggers circuit-breaker | Complaint rate exceeds threshold | Auto-pause + alert |
| Period expired | Regardless of significance | Generate final report |

### 6. System Support & Security (系统支撑与安全)

**Role-Based Permissions:**
| Role | Core Permissions | Typical Users |
|------|-----------------|---------------|
| Platform Admin | Full permissions, system config | Platform ops team |
| Experiment Creator | Create/edit own experiments | PMs, operation managers |
| Data Analyst | View all experiment data, deep analysis | Data scientists, risk analysts |
| Business Viewer | Read-only access to authorized experiments | Management, auditors |

**Audit & Compliance:**
- Full operation logs retained ≥5 years
- Data lineage tracking
| Regulatory reporting interfaces

---

## Key Workflows

### Experiment Creation Flow
```
Business User → Vue3 Frontend → Experiment Config Service → MySQL
                                                      ↓
                                               Workflow Engine
                                                      ↓
                                              Review → Running
                                                      ↓
                                               Hive (metric tasks)
```

### Real-time Traffic Assignment Flow
```
Client (Push System/App) → Traffic Assignment Service
                                   ↓
                         L1: Caffeine (config cache)
                                   ↓
                         L2: Redis (assignment cache hit)
                                   ↓
                         L3: Real-time computation (cache miss)
                             - Query user tags
                             - Segment matching
                             - MurmurHash3 calculation
                             - Group assignment
                             - Write to Redis (TTL = remaining period)
```

---

## Naming Conventions (from Design Document)

### Experiment Naming Format
```
{Scene}_{Method}_{Goal}
```
Example: `还款提醒_短信文案_提升还款率` (RepaymentReminder_SMSContent_IncreaseRepaymentRate)

### Database/Cache Key Patterns
| Purpose | Pattern |
|---------|---------|
| Assignment cache key | `ab:assign:{exp_id}:{user_id}` |

---

## Project Status

**Current State:** Design specification phase
- Only documentation exists (`README.md`)
- No implementation code present
- No build configuration files (pom.xml, package.json, etc.)
- `.vscode/settings.json` contains only editor preference: `kimi.yoloMode: true`

**Expected Implementation Scale:**
- Target Users: ~10 concurrent
- Target Experiments: ~10 daily
- Architecture approach: Simple and efficient, avoid over-engineering

---

## Development Notes for AI Agents

When working with this project:

1. **Language**: All documentation is in Chinese. Maintain Chinese for any generated documentation or comments.

2. **Domain Context**: This is for consumer finance (消费信贷), not general e-commerce. Key concerns include:
   - Risk control (风控) is as important as conversion
   - Regulatory compliance is critical
   - User heterogeneity is high (credit score spans, repayment ability differences)

3. **Key Technical Requirements**:
   - Traffic assignment P99 latency < 50ms
   - Hash algorithm: MurmurHash3
   - Statistical confidence: 95% default, power 80% default
   - Dual-link metrics: Real-time (approximate) + Offline (exact)

4. **Experiment Types to Support**:
   - 触客推送 (Customer touch: SMS/push/calls)
   - 营销活动 (Marketing campaigns)
   - UI改动 (UI changes)
   - 算法策略 (Algorithm strategies)

5. **Status Machine States**: 草稿(draft) → 待审核(pending review) → 运行中(running) → 暂停(paused) → 结束(ended) → 已归档(archived)

---

## File Structure

```
MeridiaAB/
├── README.md           # Comprehensive design specification (720 lines, Chinese)
├── AGENTS.md           # This file
└── .vscode/
    └── settings.json   # VSCode settings: { "kimi.yoloMode": true }
```

---

*Last Updated: 2026-02-24*
*Document Source: README.md analysis and project structure exploration*
