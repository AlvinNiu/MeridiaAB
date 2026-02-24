import type { 
  Experiment, 
  Metric, 
  User, 
  StrategyTemplate, 
  AuditLog,
  StatisticalTestResult,
  DimensionAnalysis
} from '@/types'
import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'

// ==================== 内存存储 ====================
export const memoryStorage = {
  experiments: [] as Experiment[],
  metrics: [] as Metric[],
  users: [] as User[],
  templates: [] as StrategyTemplate[],
  auditLogs: [] as AuditLog[],
  metricResults: new Map<string, any>(),
  currentUser: null as User | null
}

// ==================== 初始化指标数据 ====================
const initMetrics = () => {
  memoryStorage.metrics = [
    // 转化类指标
    {
      id: 'repayment_rate',
      name: '还款完成率',
      description: '到期还款完成的比例',
      type: 'conversion',
      dataType: 'proportion',
      unit: '%',
      priority: 'highest'
    },
    {
      id: 'marketing_response_rate',
      name: '营销响应率',
      description: '营销活动参与比例',
      type: 'conversion',
      dataType: 'proportion',
      unit: '%',
      priority: 'high'
    },
    {
      id: 'registration_conversion',
      name: '注册转化率',
      description: '访客完成注册的比例',
      type: 'conversion',
      dataType: 'proportion',
      unit: '%',
      priority: 'high'
    },
    // 风险类指标
    {
      id: 'overdue_dpd30',
      name: 'DPD30+逾期率',
      description: '逾期30天以上比例',
      type: 'risk',
      dataType: 'proportion',
      unit: '%',
      priority: 'highest',
      threshold: { warning: 5, critical: 10 }
    },
    {
      id: 'overdue_dpd90',
      name: 'DPD90+逾期率',
      description: '逾期90天以上比例',
      type: 'risk',
      dataType: 'proportion',
      unit: '%',
      priority: 'highest',
      threshold: { warning: 2, critical: 5 }
    },
    {
      id: 'bad_debt_rate',
      name: '坏账率',
      description: '无法收回的债务比例',
      type: 'risk',
      dataType: 'proportion',
      unit: '%',
      priority: 'high'
    },
    {
      id: 'roll_rate_m0_m1',
      name: '滚动率 M0→M1',
      description: '正常状态转为逾期的比例',
      type: 'risk',
      dataType: 'proportion',
      unit: '%',
      priority: 'high'
    },
    // 辅助指标
    {
      id: 'complaint_rate',
      name: '投诉率',
      description: '用户投诉比例',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'medium',
      threshold: { warning: 1, critical: 3 }
    },
    {
      id: 'operation_cost',
      name: '运营成本',
      description: '每用户运营成本',
      type: 'auxiliary',
      dataType: 'mean',
      unit: '元',
      priority: 'medium'
    },
    {
      id: 'nps_score',
      name: 'NPS满意度',
      description: '净推荐值',
      type: 'auxiliary',
      dataType: 'mean',
      unit: '分',
      priority: 'low'
    }
  ]
}

// ==================== 初始化用户数据 ====================
const initUsers = () => {
  memoryStorage.users = [
    {
      id: 'user_001',
      username: 'admin',
      nickname: '平台管理员',
      role: 'admin',
      permissions: ['*']
    },
    {
      id: 'user_002',
      username: 'zhangsan',
      nickname: '张三',
      role: 'creator',
      permissions: ['experiment:create', 'experiment:edit', 'experiment:view']
    },
    {
      id: 'user_003',
      username: 'lisi',
      nickname: '李四',
      role: 'analyst',
      permissions: ['experiment:view', 'analysis:full', 'report:generate']
    },
    {
      id: 'user_004',
      username: 'wangwu',
      nickname: '王五',
      role: 'viewer',
      permissions: ['experiment:view']
    }
  ]
  memoryStorage.currentUser = memoryStorage.users[0]
}

// ==================== 初始化策略模板 ====================
const initTemplates = () => {
  memoryStorage.templates = [
    {
      id: 'tpl_001',
      name: '还款提醒短信优化',
      description: '优化还款提醒短信文案，提升还款率',
      type: 'customer_touch',
      applicableScenarios: ['到期提醒', '逾期催收'],
      defaultConfig: {
        duration: 14,
        trafficPercent: 50,
        metrics: ['repayment_rate', 'overdue_dpd30', 'complaint_rate']
      },
      bestPractices: '文案简洁明了，突出逾期后果；发送时间选择工作日上午10点或下午3点',
      pitfalls: '避免过于强硬的措辞，可能引起用户反感；注意短信频率控制',
      benchmarkEffect: '还款率提升 3-8%，投诉率增加 <0.5%'
    },
    {
      id: 'tpl_002',
      name: '营销弹窗A/B测试',
      description: '测试不同营销弹窗设计对转化率的影响',
      type: 'marketing',
      applicableScenarios: ['首页弹窗', '活动页推广'],
      defaultConfig: {
        duration: 7,
        trafficPercent: 30,
        metrics: ['marketing_response_rate', 'operation_cost']
      },
      bestPractices: '弹窗内容突出核心利益点；设置合理的关闭按钮；控制展示频次',
      pitfalls: '弹窗过于频繁会导致用户体验下降；利益点不清晰的弹窗转化率低',
      benchmarkEffect: '响应率提升 5-15%，成本增加 10-20%'
    },
    {
      id: 'tpl_003',
      name: 'UI布局优化',
      description: '优化页面布局和交互流程',
      type: 'ui_change',
      applicableScenarios: ['注册流程', '借款流程', '还款流程'],
      defaultConfig: {
        duration: 21,
        trafficPercent: 50,
        metrics: ['registration_conversion', 'repayment_rate', 'complaint_rate']
      },
      bestPractices: '减少操作步骤；重要信息突出显示；保持一致的设计风格',
      pitfalls: '改变用户习惯可能导致短期转化下降；需要考虑多端适配',
      benchmarkEffect: '转化率提升 2-5%，需持续观察用户满意度'
    },
    {
      id: 'tpl_004',
      name: '风控模型迭代',
      description: '测试新风控模型的效果',
      type: 'algorithm',
      applicableScenarios: ['授信审批', '额度调整'],
      defaultConfig: {
        duration: 30,
        trafficPercent: 20,
        metrics: ['overdue_dpd30', 'overdue_dpd90', 'bad_debt_rate', 'registration_conversion']
      },
      bestPractices: '小流量测试，严格控制风险敞口；建立熔断机制；多维度评估效果',
      pitfalls: '新模型可能存在未知的偏置；需要充分的历史数据验证',
      benchmarkEffect: '逾期率降低 5-20%，通过率变化 ±5%'
    }
  ]
}

// ==================== 初始化示例实验 ====================
const initExperiments = () => {
  const now = dayjs()
  
  memoryStorage.experiments = [
    {
      id: 'exp_001',
      name: '还款提醒_短信文案_提升还款率',
      description: '测试不同还款提醒短信文案对还款率的影响',
      type: 'customer_touch',
      status: 'running',
      creator: '张三',
      createdAt: now.subtract(20, 'day').format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: now.subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
      startTime: now.subtract(14, 'day').format('YYYY-MM-DD HH:mm:ss'),
      endTime: now.add(7, 'day').format('YYYY-MM-DD HH:mm:ss'),
      duration: 21,
      version: 1,
      history: [],
      
      controlGroup: {
        id: 'grp_control',
        name: '对照组',
        description: '现有短信文案',
        trafficPercent: 50,
        config: { smsTemplate: 'template_A' }
      },
      treatmentGroups: [
        {
          id: 'grp_treatment_1',
          name: '实验组1-强调优惠',
          description: '强调提前还款优惠',
          trafficPercent: 25,
          config: { smsTemplate: 'template_B' }
        },
        {
          id: 'grp_treatment_2',
          name: '实验组2-强调便利',
          description: '强调还款便利性',
          trafficPercent: 25,
          config: { smsTemplate: 'template_C' }
        }
      ],
      
      trafficConfig: {
        diversionType: 'hash',
        whitelist: [],
        blacklist: [],
        segments: []
      },
      
      targetMetrics: ['repayment_rate'],
      auxiliaryMetrics: ['operation_cost', 'complaint_rate'],
      circuitBreakerMetrics: ['complaint_rate'],
      
      sampleSizeConfig: {
        baselineRate: 0.75,
        mde: 0.05,
        alpha: 0.05,
        power: 0.8,
        estimatedSampleSize: 5000,
        estimatedDuration: 14
      }
    },
    {
      id: 'exp_002',
      name: '营销_首页弹窗_提升响应率',
      description: '测试新设计的营销弹窗效果',
      type: 'marketing',
      status: 'pending_review',
      creator: '张三',
      reviewer: '李四',
      createdAt: now.subtract(3, 'day').format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: now.subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
      duration: 7,
      version: 1,
      history: [],
      
      controlGroup: {
        id: 'grp_control',
        name: '对照组',
        description: '现有弹窗设计',
        trafficPercent: 70,
        config: { popupDesign: 'design_A' }
      },
      treatmentGroups: [
        {
          id: 'grp_treatment',
          name: '实验组',
          description: '新弹窗设计-大按钮',
          trafficPercent: 30,
          config: { popupDesign: 'design_B' }
        }
      ],
      
      trafficConfig: {
        diversionType: 'hash',
        whitelist: [],
        blacklist: [],
        segments: []
      },
      
      targetMetrics: ['marketing_response_rate'],
      auxiliaryMetrics: ['operation_cost'],
      circuitBreakerMetrics: ['complaint_rate'],
      
      sampleSizeConfig: {
        baselineRate: 0.15,
        mde: 0.03,
        alpha: 0.05,
        power: 0.8,
        estimatedSampleSize: 8000,
        estimatedDuration: 7
      }
    },
    {
      id: 'exp_003',
      name: 'UI_注册流程_简化步骤',
      description: '简化注册流程，减少必填项',
      type: 'ui_change',
      status: 'ended',
      creator: '张三',
      createdAt: now.subtract(45, 'day').format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: now.subtract(15, 'day').format('YYYY-MM-DD HH:mm:ss'),
      startTime: now.subtract(40, 'day').format('YYYY-MM-DD HH:mm:ss'),
      endTime: now.subtract(15, 'day').format('YYYY-MM-DD HH:mm:ss'),
      duration: 25,
      version: 1,
      history: [],
      
      controlGroup: {
        id: 'grp_control',
        name: '对照组',
        description: '现有5步注册流程',
        trafficPercent: 50,
        config: { flowSteps: 5 }
      },
      treatmentGroups: [
        {
          id: 'grp_treatment',
          name: '实验组',
          description: '简化3步注册流程',
          trafficPercent: 50,
          config: { flowSteps: 3 }
        }
      ],
      
      trafficConfig: {
        diversionType: 'hash',
        whitelist: [],
        blacklist: [],
        segments: []
      },
      
      targetMetrics: ['registration_conversion'],
      auxiliaryMetrics: ['overdue_dpd30', 'complaint_rate'],
      circuitBreakerMetrics: ['overdue_dpd30'],
      
      sampleSizeConfig: {
        baselineRate: 0.45,
        mde: 0.05,
        alpha: 0.05,
        power: 0.8,
        estimatedSampleSize: 3000,
        estimatedDuration: 21
      }
    }
  ]
}

// ==================== 生成模拟统计数据 ====================
export const generateMockStats = (experimentId: string): StatisticalTestResult[] => {
  return [
    {
      metricId: 'repayment_rate',
      controlValue: 0.752,
      treatmentValue: 0.798,
      absoluteDiff: 0.046,
      relativeDiff: 0.061,
      pValue: 0.003,
      confidenceLevel: 0.95,
      significanceStars: 3,
      recommendation: '实验组显著优于对照组，建议全量发布'
    },
    {
      metricId: 'complaint_rate',
      controlValue: 0.012,
      treatmentValue: 0.013,
      absoluteDiff: 0.001,
      relativeDiff: 0.083,
      pValue: 0.42,
      confidenceLevel: 0.95,
      significanceStars: 0,
      recommendation: '投诉率无显著差异，可接受'
    }
  ]
}

export const generateMockDimensionAnalysis = (): DimensionAnalysis[] => {
  return [
    {
      dimension: '用户年龄段',
      segments: [
        { value: '18-25岁', controlRate: 0.72, treatmentRate: 0.78, lift: 0.083, sampleSize: 1200 },
        { value: '26-35岁', controlRate: 0.78, treatmentRate: 0.82, lift: 0.051, sampleSize: 2100 },
        { value: '36-45岁', controlRate: 0.76, treatmentRate: 0.79, lift: 0.039, sampleSize: 1500 },
        { value: '46岁以上', controlRate: 0.71, treatmentRate: 0.73, lift: 0.028, sampleSize: 800 }
      ]
    },
    {
      dimension: '信用分等级',
      segments: [
        { value: '优秀(750+)', controlRate: 0.88, treatmentRate: 0.91, lift: 0.034, sampleSize: 1800 },
        { value: '良好(650-749)', controlRate: 0.76, treatmentRate: 0.81, lift: 0.066, sampleSize: 2400 },
        { value: '一般(550-649)', controlRate: 0.62, treatmentRate: 0.68, lift: 0.097, sampleSize: 1200 },
        { value: '较差(<550)', controlRate: 0.48, treatmentRate: 0.52, lift: 0.083, sampleSize: 400 }
      ]
    }
  ]
}

// ==================== 初始化所有数据 ====================
export const initMockData = () => {
  initMetrics()
  initUsers()
  initTemplates()
  initExperiments()
  console.log('[Mock] 数据初始化完成')
}

// 导出便捷方法
export const getExperiments = () => memoryStorage.experiments
export const getMetrics = () => memoryStorage.metrics
export const getUsers = () => memoryStorage.users
export const getTemplates = () => memoryStorage.templates
export const getCurrentUser = () => memoryStorage.currentUser
