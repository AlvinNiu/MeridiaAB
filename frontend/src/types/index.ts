// ==================== 实验类型定义 ====================

export type ExperimentStatus = 'draft' | 'pending_review' | 'running' | 'paused' | 'ended' | 'archived'
export type ExperimentType = 'customer_touch' | 'marketing' | 'ui_change' | 'algorithm'
export type DiversionType = 'hash' | 'stratified' | 'time_rotation'

export interface Experiment {
  id: string
  name: string
  description: string
  type: ExperimentType
  status: ExperimentStatus
  creator: string
  reviewer?: string
  createdAt: string
  updatedAt: string
  startTime?: string
  endTime?: string
  duration: number // 实验持续天数
  
  // 实验组配置
  controlGroup: ExperimentGroup
  treatmentGroups: ExperimentGroup[]
  
  // 流量配置
  trafficConfig: TrafficConfig
  
  // 目标指标
  targetMetrics: string[]
  auxiliaryMetrics: string[]
  circuitBreakerMetrics: string[]
  
  // 样本量计算
  sampleSizeConfig?: SampleSizeConfig
  
  // 版本控制
  version: number
  history: ExperimentHistory[]
}

export interface ExperimentParam {
  name: string
  type: 'string' | 'number' | 'boolean' | 'json'
  value: string
}

export interface ExperimentGroup {
  id: string
  name: string
  description: string
  trafficPercent: number
  params?: ExperimentParam[]
}

export interface TrafficConfig {
  diversionType: DiversionType
  whitelist: WhitelistEntry[]
  blacklist: string[] // user_id 列表
  segments: UserSegment[]
}

export interface WhitelistEntry {
  userId: string
  groupId: string
}

export interface UserSegment {
  id: string
  name: string
  rules: SegmentRule[]
  estimatedSize?: number
}

export interface SegmentRule {
  field: string
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'not_in' | 'between'
  value: any
}

export interface SampleSizeConfig {
  baselineRate: number
  mde: number // 最小可检测效应
  alpha: number // 显著性水平，默认0.05
  power: number // 统计功效，默认0.8
  estimatedSampleSize: number
  estimatedDuration: number
}

export interface ExperimentHistory {
  version: number
  operator: string
  operation: string
  timestamp: string
  changes: string
}

// ==================== 指标类型定义 ====================

export type MetricType = 'conversion' | 'risk' | 'auxiliary'
export type MetricDataType = 'proportion' | 'mean' | 'count'

export interface Metric {
  id: string
  name: string
  description: string
  type: MetricType
  dataType: MetricDataType
  unit?: string
  formula?: string
  priority: 'highest' | 'high' | 'medium' | 'low'
  threshold?: {
    warning?: number
    critical?: number
  }
}

export interface MetricResult {
  metricId: string
  groupId: string
  value: number
  sampleSize: number
  confidenceInterval?: [number, number]
  pValue?: number
  isSignificant?: boolean
  updatedAt: string
}

// ==================== 用户类型定义 ====================

export type UserRole = 'admin' | 'creator' | 'analyst' | 'viewer'

export interface User {
  id: string
  username: string
  nickname: string
  role: UserRole
  permissions: string[]
}

// ==================== 统计分析类型 ====================

export interface StatisticalTestResult {
  metricId: string
  controlValue: number
  treatmentValue: number
  absoluteDiff: number
  relativeDiff: number
  pValue: number
  confidenceLevel: number
  significanceStars: 0 | 1 | 2 | 3
  recommendation: string
}

export interface DimensionAnalysis {
  dimension: string
  segments: {
    value: string
    controlRate: number
    treatmentRate: number
    lift: number
    sampleSize: number
  }[]
}

// ==================== 策略模板类型 ====================

export interface StrategyTemplate {
  id: string
  name: string
  description: string
  type: ExperimentType
  applicableScenarios: string[]
  defaultConfig: {
    duration: number
    trafficPercent: number
    metrics: string[]
  }
  bestPractices: string
  pitfalls: string
  benchmarkEffect: string
}

// ==================== 系统日志类型 ====================

export interface AuditLog {
  id: string
  operator: string
  operation: string
  targetType: string
  targetId: string
  details: string
  timestamp: string
  ip?: string
}
