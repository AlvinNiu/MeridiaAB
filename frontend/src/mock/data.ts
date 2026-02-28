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
    // ========== 转化类指标 ==========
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
      id: 'inflow_rate',
      name: '流入率',
      description: '逾期的贷款余额/到期的贷款余额',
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
    // ========== 风险类指标 ==========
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
    // ========== AI外呼专用指标 ==========
    {
      id: 'call_count',
      name: '拨打数',
      description: '外呼拨打电话总数',
      type: 'auxiliary',
      dataType: 'count',
      unit: '次',
      priority: 'high'
    },
    {
      id: 'call_connected',
      name: '接通数',
      description: '外呼成功接通的电话数',
      type: 'auxiliary',
      dataType: 'count',
      unit: '次',
      priority: 'high'
    },
    {
      id: 'call_effective',
      name: '有效接通数',
      description: '通话时长大于10s的有效接通数',
      type: 'auxiliary',
      dataType: 'count',
      unit: '次',
      priority: 'high'
    },
    {
      id: 'call_connection_rate',
      name: '接通率',
      description: '接通数/拨打数',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'high'
    },
    {
      id: 'call_effective_rate',
      name: '有效接通率',
      description: '有效接通数/拨打数',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'high'
    },
    // ========== 企微专用指标 ==========
    {
      id: 'qw_follow_count',
      name: '企微关注数',
      description: '关注企业微信的用户数',
      type: 'auxiliary',
      dataType: 'count',
      unit: '人',
      priority: 'high'
    },
    {
      id: 'qw_follow_rate',
      name: '企微关注率',
      description: '关注企微客户占自营客户比例',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'high'
    },
    {
      id: 'qw_inflow_compare',
      name: '企微流入率对比',
      description: '关注vs未关注企微的还款流入率差异',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'high'
    },
    {
      id: 'touch_overlay_effect',
      name: '触达叠加效果',
      description: '多波次触达 vs 单波次触达效果对比',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'medium'
    },
    // ========== 小程序专用指标 ==========
    {
      id: 'mp_subscribe_count',
      name: '订阅数',
      description: '小程序消息订阅用户数',
      type: 'auxiliary',
      dataType: 'count',
      unit: '人',
      priority: 'high'
    },
    {
      id: 'mp_subscribe_rate',
      name: '订阅率',
      description: '弹窗→订阅的转化率',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'high'
    },
    {
      id: 'mp_reject_rate',
      name: '拒绝订阅率',
      description: '拒绝订阅的用户比例',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'medium'
    },
    {
      id: 'mp_unsubscribe_rate',
      name: '退订率',
      description: '退订消息的用户比例',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'medium'
    },
    {
      id: 'mp_push_success_rate',
      name: '推送成功率',
      description: '消息推送成功的比例',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'high'
    },
    {
      id: 'mp_push_fail_rate',
      name: '推送失败率',
      description: '推送失败的比例及原因分析',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'medium'
    },
    {
      id: 'mp_click_rate',
      name: '消息点击率',
      description: '用户点击消息的比例',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'high'
    },
    {
      id: 'mp_repayment_effect',
      name: '订阅用户还款履约率',
      description: '订阅用户vs未订阅用户还款率对比',
      type: 'auxiliary',
      dataType: 'proportion',
      unit: '%',
      priority: 'highest'
    },
    // ========== 通用辅助指标 ==========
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
      nickname: '张三-业务运营',
      role: 'creator',
      permissions: ['experiment:create', 'experiment:edit', 'experiment:view']
    },
    {
      id: 'user_003',
      username: 'lisi',
      nickname: '李四-数据分析师',
      role: 'analyst',
      permissions: ['experiment:view', 'analysis:full', 'report:generate']
    },
    {
      id: 'user_004',
      username: 'wangwu',
      nickname: '王五-风控专员',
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
      id: 'tpl_ai_call',
      name: 'AI外呼还款提醒',
      description: '针对中高风险客户和批扣失败客户的AI外呼提醒策略',
      type: 'customer_touch',
      applicableScenarios: ['T-2/T日还款提醒', '批扣失败后补救'],
      defaultConfig: {
        duration: 14,
        trafficPercent: 50,
        metrics: ['inflow_rate', 'call_effective_rate', 'repayment_rate']
      },
      bestPractices: 'T-2上午9点针对中高风险客户；批扣失败后15点及时触达；话术突出还款便利性',
      pitfalls: '避免过度打扰导致投诉；注意拨打频次控制；话术需合规避免威胁性语言',
      benchmarkEffect: '有效接通率 35-45%，流入率提升 5-12%，投诉率 <0.8%'
    },
    {
      id: 'tpl_qw',
      name: '企微还款提醒',
      description: '通过企业微信进行多波次还款提醒',
      type: 'customer_touch',
      applicableScenarios: ['T-3/T-1/T日多波次提醒'],
      defaultConfig: {
        duration: 21,
        trafficPercent: 60,
        metrics: ['qw_follow_rate', 'inflow_rate', 'touch_overlay_effect']
      },
      bestPractices: 'T-3/T-1/T日三波次提醒；上午11点推送效果最佳；关注用户分层运营',
      pitfalls: '避免消息过度推送导致取关；需引导客户先关注企微',
      benchmarkEffect: '企微关注率 25-35%，关注客户流入率提升 8-15%，三波次叠加效果最佳'
    },
    {
      id: 'tpl_mp',
      name: '小程序订阅还款提醒',
      description: '微信小程序订阅消息还款提醒',
      type: 'customer_touch',
      applicableScenarios: ['T-5/T-2/T日订阅提醒', '逾期提醒', '还款失败提醒'],
      defaultConfig: {
        duration: 30,
        trafficPercent: 40,
        metrics: ['mp_subscribe_rate', 'mp_push_success_rate', 'mp_repayment_effect']
      },
      bestPractices: '借款/还款环节引导订阅；T-5/T-2/T日三阶段提醒；逾期T+2/T+7/T+20分层催收',
      pitfalls: '订阅率提升困难；用户可能关闭订阅权限；需配合其他渠道使用',
      benchmarkEffect: '订阅率 15-25%，推送成功率 70-85%，订阅用户还款率提升 10-18%'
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
    // ========== AI外呼实验 ==========
    {
      id: 'exp_ai_call_001',
      name: 'AI外呼_T-2中高风险客户_还款提醒',
      description: '还款日T-2针对中高风险未还款客户进行AI外呼提醒，测试外呼对还款流入率的影响',
      type: 'customer_touch',
      status: 'running',
      creator: '张三-业务运营',
      createdAt: now.subtract(25, 'day').format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: now.subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
      startTime: now.subtract(21, 'day').format('YYYY-MM-DD HH:mm:ss'),
      endTime: now.add(7, 'day').format('YYYY-MM-DD HH:mm:ss'),
      duration: 28,
      version: 1,
      history: [],
      
      controlGroup: {
        id: 'grp_control',
        name: '对照组-不外呼',
        description: '中高风险客户不拨打AI外呼，仅接收原有短信提醒',
        trafficPercent: 50,
        config: { 
          channel: 'sms_only',
          sceneCode: 'SMS_REPAYMENT_T2_001',
          targetGroup: '中高风险未还款客户',
          pushTime: 'T-2 09:00',
          smsTemplateId: 'SMS_REPAYMENT_REMIND_001',
          smsContent: '【XX金融】您的借款将于{X}月{X}日到期，请及时还款。',
          smsSignName: 'XX金融',
          smsType: 'notification',
          smsChannel: 'aliyun',
          smsPriority: 'normal',
          fallbackPolicy: 'none',
          dedupInterval: 0
        }
      },
      treatmentGroups: [
        {
          id: 'grp_treatment_9am',
          name: '实验组1-T-2上午9点外呼',
          description: 'T-2上午9点对中高风险客户进行AI外呼提醒',
          trafficPercent: 25,
          config: { 
            channel: 'ai_call',
            sceneCode: 'AI_CALL_REPAYMENT_T2_001',
            targetGroup: '中高风险未还款客户',
            triggerCondition: 'T-2 09:00',
            pushTime: 'T-2 09:00',
            callTimeWindow: '09:00-12:00',
            outboundLineId: 'LINE_AI_001',
            outboundNumber: '400-888-8888',
            asrEngine: 'aliyun',
            ttsEngine: 'aliyun',
            voiceType: 'female_sweet',
            callScriptId: 'AI_CALL_SCRIPT_001',
            callScriptName: '标准还款提醒话术',
            callScriptContent: '您好，这里是XX金融客服中心。您的借款将于后天到期，金额为{X}元，请及时还款。如需帮助请按1，重复请按2。',
            maxRetryCount: 3,
            retryInterval: 30,
            effectiveDuration: 10,
            callPriority: 'high',
            callTimeout: 60,
            ringDuration: 45,
            noAnswerAction: 'retry_next_day',
            busyAction: 'retry_after_30min',
            hangupPolicy: 'hangup_after_completion',
            intentRecognition: {
              enabled: true,
              intentList: ['will_repay', 'need_help', 'no_intent'],
              confidenceThreshold: 0.75
            },
            transferToAgent: {
              enabled: true,
              triggerKeywords: ['人工', '客服', '帮助'],
              maxQueueTime: 300
            },
            smsFallback: {
              enabled: true,
              trigger: 'call_fail_or_no_answer',
              delay: 60,
              templateId: 'SMS_FALLBACK_001'
            }
          }
        },
        {
          id: 'grp_treatment_12pm',
          name: '实验组2-T-2中午12点外呼',
          description: 'T-2中午12点对中高风险客户进行AI外呼提醒，测试不同时段效果',
          trafficPercent: 25,
          config: { 
            channel: 'ai_call',
            sceneCode: 'AI_CALL_REPAYMENT_T2_002',
            targetGroup: '中高风险未还款客户',
            triggerCondition: 'T-2 12:00',
            pushTime: 'T-2 12:00',
            callTimeWindow: '12:00-14:00',
            outboundLineId: 'LINE_AI_002',
            outboundNumber: '400-888-8888',
            asrEngine: 'aliyun',
            ttsEngine: 'aliyun',
            voiceType: 'female_calm',
            callScriptId: 'AI_CALL_SCRIPT_001',
            callScriptName: '标准还款提醒话术',
            callScriptContent: '您好，这里是XX金融客服中心。您的借款将于后天到期，金额为{X}元，请及时还款。如需帮助请按1，重复请按2。',
            maxRetryCount: 3,
            retryInterval: 30,
            effectiveDuration: 10,
            callPriority: 'medium',
            callTimeout: 60,
            ringDuration: 45,
            noAnswerAction: 'retry_next_day',
            busyAction: 'retry_after_30min',
            hangupPolicy: 'hangup_after_completion',
            intentRecognition: {
              enabled: true,
              intentList: ['will_repay', 'need_help', 'no_intent'],
              confidenceThreshold: 0.75
            },
            transferToAgent: {
              enabled: true,
              triggerKeywords: ['人工', '客服', '帮助'],
              maxQueueTime: 300
            },
            smsFallback: {
              enabled: true,
              trigger: 'call_fail_or_no_answer',
              delay: 60,
              templateId: 'SMS_FALLBACK_001'
            }
          }
        }
      ],
      
      trafficConfig: {
        diversionType: 'hash',
        whitelist: [],
        blacklist: [],
        segments: [
          {
            id: 'seg_001',
            name: '中高风险客户',
            rules: [
              { field: 'risk_level', operator: 'in', value: '中风险,高风险' },
              { field: 'repayment_status', operator: 'eq', value: '未还款' }
            ],
            estimatedSize: 5000
          }
        ]
      },
      
      targetMetrics: ['inflow_rate', 'repayment_rate'],
      auxiliaryMetrics: ['call_count', 'call_connected', 'call_effective', 'call_connection_rate', 'call_effective_rate', 'operation_cost'],
      circuitBreakerMetrics: ['complaint_rate'],
      
      sampleSizeConfig: {
        baselineRate: 0.65,
        mde: 0.08,
        alpha: 0.05,
        power: 0.8,
        estimatedSampleSize: 8000,
        estimatedDuration: 28
      }
    },
    {
      id: 'exp_ai_call_002',
      name: 'AI外呼_批扣失败后_补救提醒',
      description: '15点批扣失败后，对失败客户进行AI外呼补救提醒',
      type: 'customer_touch',
      status: 'running',
      creator: '张三-业务运营',
      createdAt: now.subtract(18, 'day').format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: now.subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
      startTime: now.subtract(14, 'day').format('YYYY-MM-DD HH:mm:ss'),
      endTime: now.add(14, 'day').format('YYYY-MM-DD HH:mm:ss'),
      duration: 28,
      version: 1,
      history: [],
      
      controlGroup: {
        id: 'grp_control',
        name: '对照组-不补救',
        description: '批扣失败后不进行外呼补救',
        trafficPercent: 50,
        config: { 
          channel: 'none',
          targetGroup: '批扣失败客户',
          pushTime: 'T日 15:00后',
          triggerCondition: 'batch_deduction_fail',
          triggerDelay: 0
        }
      },
      treatmentGroups: [
        {
          id: 'grp_treatment_call',
          name: '实验组-批扣失败后外呼',
          description: '批扣失败后15-17点陆续进行AI外呼提醒',
          trafficPercent: 50,
          config: { 
            channel: 'ai_call',
            targetGroup: '批扣失败客户',
            triggerCondition: 'batch_deduction_fail',
            triggerDelay: 30,
            pushTime: 'T日 15:30-17:00',
            callTimeWindow: '15:30-17:00',
            callScriptId: 'AI_CALL_SCRIPT_002',
            callScriptName: '批扣失败补救话术',
            callScriptContent: '您好，这里是XX金融客服中心。今日系统尝试从您绑定银行卡扣款失败，为避免逾期请尽快手动还款。如需帮助请按1。',
            maxRetryCount: 2,
            retryInterval: 60,
            effectiveDuration: 15,
            callPriority: 'urgent',
            outboundNumber: '400-XXX-XXXX',
            alternativeChannel: 'sms',
            alternativeSmsTemplateId: 'SMS_DEDUCTION_FAIL_001'
          }
        }
      ],
      
      trafficConfig: {
        diversionType: 'hash',
        whitelist: [],
        blacklist: [],
        segments: [
          {
            id: 'seg_002',
            name: '批扣失败客户',
            rules: [
              { field: 'batch_deduction_status', operator: 'eq', value: '失败' }
            ],
            estimatedSize: 3000
          }
        ]
      },
      
      targetMetrics: ['inflow_rate', 'repayment_rate'],
      auxiliaryMetrics: ['call_count', 'call_connected', 'call_effective', 'call_effective_rate'],
      circuitBreakerMetrics: ['complaint_rate'],
      
      sampleSizeConfig: {
        baselineRate: 0.45,
        mde: 0.1,
        alpha: 0.05,
        power: 0.8,
        estimatedSampleSize: 6000,
        estimatedDuration: 28
      }
    },
    // ========== 企微实验 ==========
    {
      id: 'exp_qw_001',
      name: '企微提醒_T-3/T-1/T日_多波次还款提醒',
      description: '通过企业微信进行T-3/T-1/T日三波次还款提醒，测试多波次触达效果',
      type: 'customer_touch',
      status: 'running',
      creator: '张三-业务运营',
      createdAt: now.subtract(30, 'day').format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: now.subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
      startTime: now.subtract(28, 'day').format('YYYY-MM-DD HH:mm:ss'),
      endTime: now.add(14, 'day').format('YYYY-MM-DD HH:mm:ss'),
      duration: 42,
      version: 1,
      history: [],
      
      controlGroup: {
        id: 'grp_control',
        name: '对照组-仅短信提醒',
        description: '仅接收原有短信提醒，不接收企微消息',
        trafficPercent: 40,
        config: { 
          channel: 'sms_only',
          pushTimes: [],
          targetGroup: '已关注企微客户',
          qwMessageEnabled: false,
          smsTemplateId: 'SMS_REPAYMENT_REMIND_001',
          smsContent: '【XX金融】您的借款将于{X}月{X}日到期，请及时还款。'
        }
      },
      treatmentGroups: [
        {
          id: 'grp_qw_3wave',
          name: '实验组1-三波次企微提醒',
          description: 'T-3/T-1/T日三波次企微消息提醒',
          trafficPercent: 30,
          config: { 
            channel: 'qw_message',
            qwMessageEnabled: true,
            targetGroup: '已关注企微客户',
            pushTimes: ['T-3 11:00', 'T-1 11:00', 'T日 11:00'],
            messageWaves: [
              {
                waveIndex: 1,
                triggerDay: 'T-3',
                pushTime: '11:00',
                messageTemplateId: 'QW_REPAYMENT_T3_001',
                messageTitle: '还款提醒',
                messageContent: '您的借款将于3天后到期，金额{X}元，请确保账户余额充足。',
                buttonText: '立即还款',
                jumpUrl: '/pages/repayment/index?orderId={orderId}',
                messageType: 'text_card'
              },
              {
                waveIndex: 2,
                triggerDay: 'T-1',
                pushTime: '11:00',
                messageTemplateId: 'QW_REPAYMENT_T1_001',
                messageTitle: '还款提醒',
                messageContent: '您的借款将于明天到期，金额{X}元，请及时还款避免逾期。',
                buttonText: '立即还款',
                jumpUrl: '/pages/repayment/index?orderId={orderId}',
                messageType: 'text_card'
              },
              {
                waveIndex: 3,
                triggerDay: 'T日',
                pushTime: '11:00',
                messageTemplateId: 'QW_REPAYMENT_T0_001',
                messageTitle: '今日到期提醒',
                messageContent: '您的借款今日到期，金额{X}元，请立即还款。',
                buttonText: '立即还款',
                jumpUrl: '/pages/repayment/index?orderId={orderId}&urgent=true',
                messageType: 'text_card',
                urgencyLevel: 'high'
              }
            ],
            followUpStrategy: 'continue_if_unread',
            unreadFallbackChannel: 'sms',
            unreadFallbackDelay: 120
          }
        },
        {
          id: 'grp_qw_2wave',
          name: '实验组2-两波次企微提醒',
          description: 'T-2/T日两波次企微消息提醒，对比三波次效果',
          trafficPercent: 30,
          config: { 
            channel: 'qw_message',
            qwMessageEnabled: true,
            targetGroup: '已关注企微客户',
            pushTimes: ['T-2 11:00', 'T日 11:00'],
            messageWaves: [
              {
                waveIndex: 1,
                triggerDay: 'T-2',
                pushTime: '11:00',
                messageTemplateId: 'QW_REPAYMENT_T2_001',
                messageTitle: '还款提醒',
                messageContent: '您的借款将于2天后到期，金额{X}元，请确保账户余额充足。',
                buttonText: '立即还款',
                jumpUrl: '/pages/repayment/index?orderId={orderId}',
                messageType: 'text_card'
              },
              {
                waveIndex: 2,
                triggerDay: 'T日',
                pushTime: '11:00',
                messageTemplateId: 'QW_REPAYMENT_T0_001',
                messageTitle: '今日到期提醒',
                messageContent: '您的借款今日到期，金额{X}元，请立即还款。',
                buttonText: '立即还款',
                jumpUrl: '/pages/repayment/index?orderId={orderId}&urgent=true',
                messageType: 'text_card',
                urgencyLevel: 'high'
              }
            ],
            followUpStrategy: 'continue_if_unread',
            unreadFallbackChannel: 'sms',
            unreadFallbackDelay: 120
          }
        }
      ],
      
      trafficConfig: {
        diversionType: 'hash',
        whitelist: [],
        blacklist: [],
        segments: [
          {
            id: 'seg_qw_followed',
            name: '已关注企微客户',
            rules: [
              { field: 'qw_follow_status', operator: 'eq', value: '已关注' },
              { field: 'product_type', operator: 'eq', value: '自营产品' }
            ],
            estimatedSize: 8000
          }
        ]
      },
      
      targetMetrics: ['inflow_rate', 'repayment_rate'],
      auxiliaryMetrics: ['qw_follow_rate', 'touch_overlay_effect', 'complaint_rate'],
      circuitBreakerMetrics: ['complaint_rate'],
      
      sampleSizeConfig: {
        baselineRate: 0.72,
        mde: 0.05,
        alpha: 0.05,
        power: 0.8,
        estimatedSampleSize: 10000,
        estimatedDuration: 42
      }
    },
    // ========== 小程序实验 ==========
    {
      id: 'exp_mp_001',
      name: '小程序订阅_T-5/T-2/T日_还款提醒',
      description: '引导用户订阅小程序消息，进行T-5/T-2/T日三阶段还款提醒',
      type: 'customer_touch',
      status: 'running',
      creator: '李四-数据分析师',
      createdAt: now.subtract(35, 'day').format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: now.subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
      startTime: now.subtract(30, 'day').format('YYYY-MM-DD HH:mm:ss'),
      endTime: now.add(30, 'day').format('YYYY-MM-DD HH:mm:ss'),
      duration: 60,
      version: 1,
      history: [],
      
      controlGroup: {
        id: 'grp_control',
        name: '对照组-不推送订阅消息',
        description: '不引导订阅小程序消息，仅使用原有提醒渠道',
        trafficPercent: 50,
        config: { 
          channel: 'sms_only',
          subscribeGuide: false,
          pushEnabled: false,
          smsTemplateId: 'SMS_REPAYMENT_REMIND_001',
          smsContent: '【XX金融】您的借款将于{X}月{X}日到期，请及时还款。'
        }
      },
      treatmentGroups: [
        {
          id: 'grp_mp_subscribe',
          name: '实验组-引导订阅+推送',
          description: '在借款/还款环节引导订阅，订阅后推送T-5/T-2/T日提醒',
          trafficPercent: 50,
          config: { 
            channel: 'mp_subscribe',
            subscribeGuide: true,
            pushEnabled: true,
            subscribeNodes: [
              {
                node: '立即借款',
                triggerPage: '/pages/loan/apply',
                popupType: 'modal',
                popupTitle: '开启还款提醒',
                popupContent: '订阅消息提醒，还款日前自动通知您，避免逾期。',
                confirmButtonText: '立即开启',
                cancelButtonText: '暂不开启',
                subscribeTemplateIds: ['TEMPLATE_REPAYMENT_REMIND', 'TEMPLATE_OVERDUE_ALERT']
              },
              {
                node: '账单还款',
                triggerPage: '/pages/repayment/index',
                popupType: 'modal',
                popupTitle: '开启还款提醒',
                popupContent: '订阅后将在还款日前5天、2天、当天提醒您。',
                confirmButtonText: '立即开启',
                cancelButtonText: '暂不开启',
                subscribeTemplateIds: ['TEMPLATE_REPAYMENT_REMIND', 'TEMPLATE_OVERDUE_ALERT']
              },
              {
                node: '查看账单',
                triggerPage: '/pages/bill/detail',
                popupType: 'toast',
                popupContent: '订阅还款提醒，避免逾期',
                confirmButtonText: '开启提醒',
                subscribeTemplateIds: ['TEMPLATE_REPAYMENT_REMIND']
              }
            ],
            subscribeTemplates: [
              {
                templateId: 'TEMPLATE_REPAYMENT_REMIND',
                templateName: '还款提醒通知',
                templateType: '一次性订阅',
                usageScenarios: ['T-5还款提醒', 'T-2还款提醒', 'T日还款提醒']
              },
              {
                templateId: 'TEMPLATE_OVERDUE_ALERT',
                templateName: '逾期提醒通知',
                templateType: '一次性订阅',
                usageScenarios: ['T+2逾期提醒', 'T+7逾期提醒', 'T+20逾期提醒']
              }
            ],
            pushSchedule: [
              {
                phase: 'T-5',
                pushTime: '10:00',
                templateId: 'TEMPLATE_REPAYMENT_REMIND',
                pagePath: '/pages/repayment/index?orderId={orderId}',
                dataMapping: {
                  thing1: '{到期日期}',
                  amount2: '{应还金额}',
                  thing3: '{产品名称}'
                }
              },
              {
                phase: 'T-2',
                pushTime: '10:00',
                templateId: 'TEMPLATE_REPAYMENT_REMIND',
                pagePath: '/pages/repayment/index?orderId={orderId}&urgent=true',
                dataMapping: {
                  thing1: '{到期日期}',
                  amount2: '{应还金额}',
                  thing3: '{产品名称}'
                }
              },
              {
                phase: 'T日',
                pushTime: '10:00',
                templateId: 'TEMPLATE_REPAYMENT_REMIND',
                pagePath: '/pages/repayment/index?orderId={orderId}&urgent=true',
                dataMapping: {
                  thing1: '今日',
                  amount2: '{应还金额}',
                  thing3: '{产品名称}'
                },
                urgencyLevel: 'high'
              }
            ],
            smartDedup: true,
            dedupStrategy: 'if_repaid_stop',
            fallbackChannel: 'sms',
            fallbackTrigger: 'push_fail_or_unsubscribed'
          }
        }
      ],
      
      trafficConfig: {
        diversionType: 'hash',
        whitelist: [],
        blacklist: [],
        segments: [
          {
            id: 'seg_mp_users',
            name: '小程序活跃用户',
            rules: [
              { field: 'channel', operator: 'eq', value: '小程序' },
              { field: 'active_status', operator: 'eq', value: '活跃' }
            ],
            estimatedSize: 12000
          }
        ]
      },
      
      targetMetrics: ['mp_repayment_effect', 'repayment_rate'],
      auxiliaryMetrics: ['mp_subscribe_rate', 'mp_push_success_rate', 'mp_click_rate', 'mp_reject_rate'],
      circuitBreakerMetrics: ['mp_unsubscribe_rate'],
      
      sampleSizeConfig: {
        baselineRate: 0.68,
        mde: 0.06,
        alpha: 0.05,
        power: 0.8,
        estimatedSampleSize: 15000,
        estimatedDuration: 60
      }
    },
    {
      id: 'exp_mp_002',
      name: '小程序订阅_逾期提醒_T+2/T+7/T+20',
      description: '针对逾期客户推送T+2/T+7/T+20三波次逾期提醒',
      type: 'customer_touch',
      status: 'pending_review',
      creator: '李四-数据分析师',
      reviewer: '王五-风控专员',
      createdAt: now.subtract(5, 'day').format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: now.subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
      duration: 45,
      version: 1,
      history: [],
      
      controlGroup: {
        id: 'grp_control',
        name: '对照组-人工催收',
        description: '逾期后使用现有人工催收方式',
        trafficPercent: 50,
        config: { 
          channel: 'manual_call',
          reminderType: 'manual_call_only',
          pushTimes: [],
          manualCallSchedule: [
            { day: 'T+1', time: '14:00', priority: 'normal' },
            { day: 'T+3', time: '10:00', priority: 'high' },
            { day: 'T+7', time: '09:00', priority: 'urgent' }
          ]
        }
      },
      treatmentGroups: [
        {
          id: 'grp_mp_overdue',
          name: '实验组-小程序逾期提醒+人工',
          description: '小程序T+2/T+7/T+20提醒+人工催收结合',
          trafficPercent: 50,
          config: { 
            channel: 'mp_plus_manual',
            reminderType: 'mp_plus_manual',
            subscribeRequirement: true,
            subscribeTemplateId: 'TEMPLATE_OVERDUE_ALERT',
            pushSchedule: [
              {
                phase: 'T+2',
                pushTime: '10:00',
                templateId: 'TEMPLATE_OVERDUE_ALERT',
                pagePath: '/pages/repayment/index?orderId={orderId}&overdue=true',
                dataMapping: {
                  thing1: '{逾期天数}',
                  amount2: '{逾期金额}',
                  thing3: '请尽快还款，避免影响征信',
                  thing4: '点击立即还款'
                },
                urgencyLevel: 'medium'
              },
              {
                phase: 'T+7',
                pushTime: '10:00',
                templateId: 'TEMPLATE_OVERDUE_ALERT',
                pagePath: '/pages/repayment/index?orderId={orderId}&overdue=true',
                dataMapping: {
                  thing1: '{逾期天数}',
                  amount2: '{逾期金额}',
                  thing3: '已逾期7天，请立即还款',
                  thing4: '联系客服协商还款方案'
                },
                urgencyLevel: 'high',
                manualCallTrigger: {
                  enabled: true,
                  condition: 'push_unread_after_4h',
                  callPriority: 'urgent'
                }
              },
              {
                phase: 'T+20',
                pushTime: '10:00',
                templateId: 'TEMPLATE_OVERDUE_ALERT',
                pagePath: '/pages/repayment/index?orderId={orderId}&overdue=true',
                dataMapping: {
                  thing1: '{逾期天数}',
                  amount2: '{逾期金额}',
                  thing3: '严重逾期，请立即处理',
                  thing4: '法律风险提示'
                },
                urgencyLevel: 'critical',
                manualCallTrigger: {
                  enabled: true,
                  condition: 'immediate_after_push',
                  callPriority: 'urgent'
                }
              }
            ],
            manualCallSchedule: [
              { day: 'T+3', time: '14:00', priority: 'high' },
              { day: 'T+10', time: '10:00', priority: 'urgent' },
              { day: 'T+25', time: '09:00', priority: 'urgent' }
            ],
            fallbackChannel: 'ai_call',
            fallbackTrigger: 'unsubscribed_and_overdue_3d',
            escalationStrategy: 'intensify_if_unpaid'
          }
        }
      ],
      
      trafficConfig: {
        diversionType: 'hash',
        whitelist: [],
        blacklist: [],
        segments: [
          {
            id: 'seg_overdue',
            name: '逾期客户',
            rules: [
              { field: 'overdue_status', operator: 'eq', value: '已逾期' },
              { field: 'overdue_days', operator: 'lte', value: '5' }
            ],
            estimatedSize: 5000
          }
        ]
      },
      
      targetMetrics: ['overdue_dpd30', 'inflow_rate', 'bad_debt_rate'],
      auxiliaryMetrics: ['mp_push_success_rate', 'mp_click_rate', 'operation_cost'],
      circuitBreakerMetrics: ['complaint_rate'],
      
      sampleSizeConfig: {
        baselineRate: 0.55,
        mde: 0.08,
        alpha: 0.05,
        power: 0.8,
        estimatedSampleSize: 8000,
        estimatedDuration: 45
      }
    },
    // ========== 原有示例实验 ==========
    {
      id: 'exp_001',
      name: '还款提醒_短信文案_提升还款率',
      description: '测试不同还款提醒短信文案对还款率的影响',
      type: 'customer_touch',
      status: 'ended',
      creator: '张三-业务运营',
      createdAt: now.subtract(60, 'day').format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: now.subtract(30, 'day').format('YYYY-MM-DD HH:mm:ss'),
      startTime: now.subtract(55, 'day').format('YYYY-MM-DD HH:mm:ss'),
      endTime: now.subtract(30, 'day').format('YYYY-MM-DD HH:mm:ss'),
      duration: 25,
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
    }
  ]
}

// ==================== 生成模拟统计数据 ====================
export const generateMockStats = (experimentId: string): StatisticalTestResult[] => {
  const now = dayjs()
  
  // AI外呼实验统计数据
  if (experimentId.includes('ai_call')) {
    return [
      {
        metricId: 'inflow_rate',
        controlValue: 0.652,
        treatmentValue: 0.728,
        absoluteDiff: 0.076,
        relativeDiff: 0.117,
        pValue: 0.001,
        confidenceLevel: 0.95,
        significanceStars: 3,
        recommendation: '实验组流入率显著优于对照组，AI外呼效果明显，建议全量推广'
      },
      {
        metricId: 'repayment_rate',
        controlValue: 0.721,
        treatmentValue: 0.798,
        absoluteDiff: 0.077,
        relativeDiff: 0.107,
        pValue: 0.002,
        confidenceLevel: 0.95,
        significanceStars: 3,
        recommendation: '还款率显著提升，实验组效果良好'
      },
      {
        metricId: 'call_effective_rate',
        controlValue: 0,
        treatmentValue: 0.382,
        absoluteDiff: 0.382,
        relativeDiff: 0,
        pValue: 0,
        confidenceLevel: 0.95,
        significanceStars: 3,
        recommendation: '有效接通率38.2%，处于行业正常水平'
      },
      {
        metricId: 'complaint_rate',
        controlValue: 0.012,
        treatmentValue: 0.015,
        absoluteDiff: 0.003,
        relativeDiff: 0.25,
        pValue: 0.18,
        confidenceLevel: 0.95,
        significanceStars: 0,
        recommendation: '投诉率略有上升但无显著差异，仍在可控范围'
      }
    ]
  }
  
  // 企微实验统计数据
  if (experimentId.includes('qw')) {
    return [
      {
        metricId: 'inflow_rate',
        controlValue: 0.718,
        treatmentValue: 0.812,
        absoluteDiff: 0.094,
        relativeDiff: 0.131,
        pValue: 0.0005,
        confidenceLevel: 0.95,
        significanceStars: 3,
        recommendation: '企微提醒组流入率显著高于对照组，三波次效果最佳'
      },
      {
        metricId: 'repayment_rate',
        controlValue: 0.785,
        treatmentValue: 0.862,
        absoluteDiff: 0.077,
        relativeDiff: 0.098,
        pValue: 0.001,
        confidenceLevel: 0.95,
        significanceStars: 3,
        recommendation: '企微提醒显著提升还款率'
      },
      {
        metricId: 'touch_overlay_effect',
        controlValue: 0,
        treatmentValue: 0.156,
        absoluteDiff: 0.156,
        relativeDiff: 0,
        pValue: 0,
        confidenceLevel: 0.95,
        significanceStars: 3,
        recommendation: '三波次触达叠加效果显著，1+1+1>3'
      }
    ]
  }
  
  // 小程序实验统计数据
  if (experimentId.includes('mp')) {
    return [
      {
        metricId: 'mp_repayment_effect',
        controlValue: 0.682,
        treatmentValue: 0.791,
        absoluteDiff: 0.109,
        relativeDiff: 0.16,
        pValue: 0.0001,
        confidenceLevel: 0.95,
        significanceStars: 3,
        recommendation: '订阅用户还款履约率显著高于未订阅用户'
      },
      {
        metricId: 'repayment_rate',
        controlValue: 0.682,
        treatmentValue: 0.745,
        absoluteDiff: 0.063,
        relativeDiff: 0.092,
        pValue: 0.003,
        confidenceLevel: 0.95,
        significanceStars: 3,
        recommendation: '整体还款率提升明显'
      },
      {
        metricId: 'mp_subscribe_rate',
        controlValue: 0,
        treatmentValue: 0.218,
        absoluteDiff: 0.218,
        relativeDiff: 0,
        pValue: 0,
        confidenceLevel: 0.95,
        significanceStars: 3,
        recommendation: '订阅率21.8%，有提升空间'
      },
      {
        metricId: 'mp_push_success_rate',
        controlValue: 0,
        treatmentValue: 0.768,
        absoluteDiff: 0.768,
        relativeDiff: 0,
        pValue: 0,
        confidenceLevel: 0.95,
        significanceStars: 3,
        recommendation: '推送成功率76.8%，需关注失败原因'
      }
    ]
  }
  
  // 默认统计数据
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

export const generateMockDimensionAnalysis = (experimentId?: string): DimensionAnalysis[] => {
  // AI外呼实验维度分析
  if (experimentId?.includes('ai_call')) {
    return [
      {
        dimension: '客群风险等级',
        segments: [
          { value: '高风险', controlRate: 0.52, treatmentRate: 0.68, lift: 0.308, sampleSize: 1500 },
          { value: '中风险', controlRate: 0.65, treatmentRate: 0.76, lift: 0.169, sampleSize: 3500 },
          { value: '低风险', controlRate: 0.82, treatmentRate: 0.85, lift: 0.037, sampleSize: 2000 }
        ]
      },
      {
        dimension: '拨打时段',
        segments: [
          { value: '上午9点', controlRate: 0.65, treatmentRate: 0.75, lift: 0.154, sampleSize: 2500 },
          { value: '中午12点', controlRate: 0.65, treatmentRate: 0.71, lift: 0.092, sampleSize: 2500 },
          { value: '下午15点', controlRate: 0.45, treatmentRate: 0.58, lift: 0.289, sampleSize: 2000 }
        ]
      },
      {
        dimension: '接通时长',
        segments: [
          { value: '有效接通(>10s)', controlRate: 0, treatmentRate: 0.82, lift: 0, sampleSize: 1900 },
          { value: '短接通(<10s)', controlRate: 0, treatmentRate: 0.45, lift: 0, sampleSize: 600 },
          { value: '未接通', controlRate: 0, treatmentRate: 0.52, lift: 0, sampleSize: 1500 }
        ]
      }
    ]
  }
  
  // 企微实验维度分析
  if (experimentId?.includes('qw')) {
    return [
      {
        dimension: '触达频次',
        segments: [
          { value: '3波次全触达', controlRate: 0, treatmentRate: 0.88, lift: 0, sampleSize: 2800 },
          { value: '2波次触达', controlRate: 0, treatmentRate: 0.79, lift: 0, sampleSize: 1500 },
          { value: '1波次触达', controlRate: 0, treatmentRate: 0.72, lift: 0, sampleSize: 800 },
          { value: '0波次(对照)', controlRate: 0.718, treatmentRate: 0, lift: 0, sampleSize: 2400 }
        ]
      },
      {
        dimension: '产品类型',
        segments: [
          { value: '信用贷', controlRate: 0.72, treatmentRate: 0.82, lift: 0.139, sampleSize: 3500 },
          { value: '消费分期', controlRate: 0.68, treatmentRate: 0.79, lift: 0.162, sampleSize: 2800 },
          { value: '现金贷', controlRate: 0.75, treatmentRate: 0.81, lift: 0.08, sampleSize: 1200 }
        ]
      }
    ]
  }
  
  // 小程序实验维度分析
  if (experimentId?.includes('mp')) {
    return [
      {
        dimension: '订阅状态',
        segments: [
          { value: '已订阅且点击', controlRate: 0, treatmentRate: 0.92, lift: 0, sampleSize: 1800 },
          { value: '已订阅未点击', controlRate: 0, treatmentRate: 0.76, lift: 0, sampleSize: 1200 },
          { value: '未订阅', controlRate: 0.682, treatmentRate: 0, lift: 0, sampleSize: 3500 }
        ]
      },
      {
        dimension: '消息类型',
        segments: [
          { value: '还款提醒(T-5)', controlRate: 0, treatmentRate: 0.78, lift: 0, sampleSize: 2800 },
          { value: '还款提醒(T-2)', controlRate: 0, treatmentRate: 0.85, lift: 0, sampleSize: 2600 },
          { value: '还款提醒(T日)', controlRate: 0, treatmentRate: 0.88, lift: 0, sampleSize: 2400 }
        ]
      }
    ]
  }
  
  // 默认维度分析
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

// 生成外呼详细数据
export const generateCallDetailData = () => {
  return {
    summary: {
      totalCalls: 5000,
      connectedCalls: 2500,
      effectiveCalls: 1900,
      connectionRate: 0.50,
      effectiveRate: 0.38
    },
    hourlyDistribution: [
      { hour: '09:00', calls: 800, connected: 420, effective: 350 },
      { hour: '10:00', calls: 750, connected: 400, effective: 320 },
      { hour: '11:00', calls: 600, connected: 280, effective: 200 },
      { hour: '12:00', calls: 400, connected: 180, effective: 120 },
      { hour: '14:00', calls: 700, connected: 350, effective: 280 },
      { hour: '15:00', calls: 850, connected: 420, effective: 350 },
      { hour: '16:00', calls: 600, connected: 290, effective: 220 },
      { hour: '17:00', calls: 300, connected: 160, effective: 60 }
    ],
    durationDistribution: [
      { range: '0-10秒', count: 600, percentage: 0.12 },
      { range: '10-30秒', count: 1200, percentage: 0.24 },
      { range: '30-60秒', count: 1500, percentage: 0.30 },
      { range: '60-120秒', count: 1100, percentage: 0.22 },
      { range: '>120秒', count: 600, percentage: 0.12 }
    ]
  }
}

// 生成企微详细数据
export const generateQWDetailData = () => {
  return {
    summary: {
      totalUsers: 10000,
      followedUsers: 3200,
      followRate: 0.32,
      messageSent: 15000,
      messageDelivered: 14250,
      deliveryRate: 0.95
    },
    waveEffect: [
      { wave: 'T-3', singleWaveInflow: 0.72, accumulatedInflow: 0.72, users: 2800 },
      { wave: 'T-1', singleWaveInflow: 0.78, accumulatedInflow: 0.84, users: 2600 },
      { wave: 'T日', singleWaveInflow: 0.85, accumulatedInflow: 0.91, users: 2400 }
    ],
    productBreakdown: [
      { product: '信用贷', followRate: 0.35, inflowRate: 0.82, users: 4500 },
      { product: '消费分期', followRate: 0.28, inflowRate: 0.79, users: 3800 },
      { product: '现金贷', followRate: 0.31, inflowRate: 0.81, users: 1700 }
    ]
  }
}

// 生成小程序详细数据
export const generateMPDetailData = () => {
  return {
    summary: {
      totalUsers: 15000,
      subscribedUsers: 3270,
      subscribeRate: 0.218,
      rejectedUsers: 4200,
      rejectRate: 0.28,
      unsubscribedUsers: 180,
      unsubscribeRate: 0.055
    },
    subscribeFunnel: [
      { stage: '弹窗曝光', count: 15000, rate: 1.0 },
      { stage: '点击订阅', count: 8250, rate: 0.55 },
      { stage: '确认订阅', count: 3270, rate: 0.218 },
      { stage: '拒绝订阅', count: 4200, rate: 0.28 }
    ],
    messagePerformance: [
      { type: '还款提醒(T-5)', sent: 2800, delivered: 2180, clicked: 650, deliveryRate: 0.779, clickRate: 0.298 },
      { type: '还款提醒(T-2)', sent: 2600, delivered: 2080, clicked: 720, deliveryRate: 0.80, clickRate: 0.346 },
      { type: '还款提醒(T日)', sent: 2400, delivered: 1950, clicked: 780, deliveryRate: 0.813, clickRate: 0.40 },
      { type: '逾期提醒', sent: 1200, delivered: 890, clicked: 280, deliveryRate: 0.742, clickRate: 0.315 }
    ],
    failureReasons: [
      { reason: '未订阅', count: 980, percentage: 0.35 },
      { reason: '无openid', count: 420, percentage: 0.15 },
      { reason: '微信通道失败', count: 350, percentage: 0.125 },
      { reason: '用户拒收', count: 700, percentage: 0.25 },
      { reason: '其他', count: 350, percentage: 0.125 }
    ]
  }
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
