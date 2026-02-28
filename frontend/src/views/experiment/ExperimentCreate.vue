<template>
  <div class="experiment-create">
    <el-page-header @back="$router.back()" :title="isEdit ? '编辑实验' : '创建实验'" />
    
    <el-card style="margin-top: 20px;">
      <!-- 步骤条 -->
      <el-steps :active="currentStep" finish-status="success" simple>
        <el-step title="基本信息" />
        <el-step title="生效策略" />
        <el-step title="实验版本" />
        <el-step title="实验指标" />
      </el-steps>
      
      <!-- 步骤1: 基本信息 -->
      <div v-show="currentStep === 0" class="step-content">
        <el-form :model="form" :rules="step1Rules" ref="step1Form" label-width="120px">
          <el-form-item label="实验名称" prop="name">
            <el-input 
              v-model="form.name" 
              placeholder="建议格式：场景_方法_目标，如：还款提醒_短信文案_提升还款率"
              maxlength="50"
              show-word-limit
              style="width: 500px;"
            />
          </el-form-item>
          
          <el-form-item label="实验描述" prop="description">
            <el-input 
              v-model="form.description" 
              type="textarea" 
              :rows="3" 
              placeholder="描述实验背景、目的和预期效果，便于团队成员理解"
              maxlength="200"
              show-word-limit
              style="width: 500px;"
            />
          </el-form-item>
          
          <el-form-item label="实验标签">
            <el-select-v2
              v-model="form.tags"
              :options="tagOptions"
              placeholder="选择或输入标签，用于分类和筛选"
              multiple
              filterable
              allow-create
              clearable
              style="width: 500px;"
            />
            <div class="form-tip">建议按业务线、优化方向等关键词作为标签</div>
          </el-form-item>
          
          <el-form-item label="实验类型" prop="type">
            <el-radio-group v-model="form.type">
              <el-radio-button label="customer_touch">
                <el-icon><Message /></el-icon>
                触客推送
              </el-radio-button>
              <el-radio-button label="marketing">
                <el-icon><Present /></el-icon>
                营销活动
              </el-radio-button>
              <el-radio-button label="ui_change">
                <el-icon><Monitor /></el-icon>
                UI改动
              </el-radio-button>
              <el-radio-button label="algorithm">
                <el-icon><Cpu /></el-icon>
                算法策略
              </el-radio-button>
            </el-radio-group>
            <div class="form-tip">
              {{ typeDescription[form.type] }}
            </div>
          </el-form-item>
          
          <el-form-item label="实验时长" prop="duration">
            <el-input-number v-model="form.duration" :min="1" :max="90" :step="1" />
            <span style="margin-left: 8px;">天</span>
            <el-button type="primary" link style="margin-left: 16px;" @click="form.duration = 7">7天</el-button>
            <el-button type="primary" link @click="form.duration = 14">14天</el-button>
            <el-button type="primary" link @click="form.duration = 30">30天</el-button>
            <div class="form-tip">建议至少观察 2 个完整业务周期，避免工作日与周末的行为差异影响结果</div>
          </el-form-item>
          
          <el-form-item label="实验负责人">
            <el-input v-model="form.creator" disabled style="width: 200px;" />
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 步骤2: 生效策略 -->
      <div v-show="currentStep === 1" class="step-content">
        <el-alert
          title="生效策略说明"
          description="设置实验的生效范围，包括目标受众、实验流量等，确保参与实验的用户量充足且实验间互不干扰。"
          type="info"
          show-icon
          :closable="false"
          style="margin-bottom: 20px;"
        />
        
        <el-form :model="form" ref="step2Form" label-width="140px">
          <!-- 受众规则 -->
          <div class="section-title">
            <el-icon><User /></el-icon>
            受众规则
            <el-tooltip content="设置哪些用户可以参与实验">
              <el-icon><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
          
          <el-form-item label="目标受众">
            <el-radio-group v-model="audienceType">
              <el-radio label="all">全部用户</el-radio>
              <el-radio label="custom">自定义规则</el-radio>
              <el-radio label="whitelist">
                <el-tooltip content="仅白名单用户参与实验，固定分配至各实验组，不参与分流">
                  <span>白名单 <el-icon><QuestionFilled /></el-icon></span>
                </el-tooltip>
              </el-radio>
            </el-radio-group>
            <div class="form-tip" v-if="audienceType === 'whitelist'">
              白名单用户将固定分配至指定实验组，不受随机分流影响，适用于测试验证场景
            </div>
          </el-form-item>
          
          <template v-if="audienceType === 'custom'">
            <el-form-item label="添加筛选条件">
              <div class="filter-groups">
                <div v-for="(group, gIndex) in audienceFilters" :key="gIndex" class="filter-group">
                  <div class="filter-group-header">
                    <span>筛选组 {{ gIndex + 1 }}</span>
                    <el-button type="danger" link :icon="Delete" @click="removeFilterGroup(gIndex)">删除</el-button>
                  </div>
                  <div v-for="(condition, cIndex) in group.conditions" :key="cIndex" class="filter-condition">
                    <el-select v-model="condition.field" placeholder="选择属性" style="width: 150px;">
                      <el-option label="用户年龄段" value="age_group" />
                      <el-option label="信用分等级" value="credit_level" />
                      <el-option label="注册时长" value="register_days" />
                      <el-option label="历史还款次数" value="repayment_count" />
                      <el-option label="渠道来源" value="channel" />
                      <el-option label="设备类型" value="device_type" />
                    </el-select>
                    <el-select v-model="condition.operator" style="width: 100px; margin: 0 8px;">
                      <el-option label="等于" value="eq" />
                      <el-option label="不等于" value="ne" />
                      <el-option label="大于" value="gt" />
                      <el-option label="小于" value="lt" />
                      <el-option label="在范围内" value="in" />
                    </el-select>
                    <el-input v-model="condition.value" placeholder="输入值" style="width: 150px;" />
                    <el-button type="danger" link :icon="Delete" @click="removeCondition(gIndex, cIndex)">删除</el-button>
                  </div>
                  <el-button type="primary" link :icon="Plus" @click="addCondition(gIndex)">添加条件</el-button>
                </div>
                <el-button type="primary" :icon="Plus" @click="addFilterGroup">添加筛选组（或关系）</el-button>
              </div>
            </el-form-item>
          </template>
          
          <template v-if="audienceType === 'whitelist'">
            <el-form-item label="白名单用户">
              <el-select-v2
                v-model="whitelistUsers"
                :options="mockUserOptions"
                placeholder="选择白名单用户"
                multiple
                filterable
                allow-create
                clearable
                style="width: 100%;"
              />
              <div class="form-tip">白名单用户将参与实验，需在下方"实验版本"步骤中为各组分配白名单</div>
            </el-form-item>
          </template>
          
          <el-divider />
          
          <!-- 实验流量 -->
          <div class="section-title">
            <el-icon><Switch /></el-icon>
            实验流量
          </div>
          
          <el-form-item label="实验流量占比">
            <div class="traffic-slider">
              <el-slider v-model="form.trafficPercent" :min="1" :max="100" show-input style="width: 400px;" />
              <el-button type="primary" link @click="showTrafficCalculator = true">流量计算器</el-button>
            </div>
            <div class="form-tip">参与实验的用户占目标受众的比例，剩余用户保持原有体验</div>
          </el-form-item>
          
          <el-form-item label="流量均匀分配">
            <el-switch v-model="form.uniformTraffic" active-text="开启" inactive-text="关闭" />
            <div class="form-tip">开启后强制各实验版本流量均匀分配，关闭后可自定义各版本流量占比</div>
          </el-form-item>
          
          <el-form-item label="体验一致性">
            <el-switch v-model="form.consistentExperience" active-text="开启" inactive-text="关闭" />
            <div class="form-tip">开启后，实验期间用户生效版本不随流量调整变化，保证同一用户始终在同一版本</div>
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 步骤3: 实验版本 -->
      <div v-show="currentStep === 2" class="step-content">
        <el-alert
          title="实验版本说明"
          description="配置对照组和实验组，设置各版本的参数和测试用户。对照组一般为当前策略，实验组为新策略。"
          type="info"
          show-icon
          :closable="false"
          style="margin-bottom: 20px;"
        />
        
        <el-form :model="form" ref="step3Form" label-width="120px">
          <!-- 版本列表 -->
          <div class="version-list">
            <!-- 对照组 -->
            <el-card class="version-card control">
              <template #header>
                <div class="version-header">
                  <div class="version-title">
                    <el-tag type="info">对照组</el-tag>
                    <span class="version-name">{{ form.controlGroup.name }}</span>
                  </div>
                  <el-input 
                    v-model="form.controlGroup.name" 
                    placeholder="对照组名称" 
                    style="width: 200px;"
                  />
                </div>
              </template>
              
              <el-form-item label="版本描述">
                <el-input 
                  v-model="form.controlGroup.description" 
                  type="textarea" 
                  :rows="2"
                  placeholder="描述当前策略"
                />
              </el-form-item>
              
              <el-form-item label="流量占比" v-if="!form.uniformTraffic">
                <el-input-number v-model="form.controlGroup.trafficPercent" :min="1" :max="99" />
                <span style="margin-left: 8px;">%</span>
              </el-form-item>
              
              <el-form-item label="测试用户">
                <el-select-v2
                  v-model="form.controlGroup.testUsers"
                  :options="userOptions"
                  placeholder="选择测试用户（白名单）"
                  multiple
                  filterable
                  allow-create
                  clearable
                  style="width: 100%;"
                />
                <div class="form-tip">测试用户固定进入该版本，不受分流影响</div>
              </el-form-item>
              
              <el-form-item label="参数配置">
                <div class="param-list">
                  <div v-for="(param, index) in form.controlGroup.params" :key="index" class="param-item">
                    <el-input v-model="param.name" placeholder="参数名" style="width: 150px;" />
                    <el-select v-model="param.type" style="width: 100px; margin: 0 8px;">
                      <el-option label="字符串" value="string" />
                      <el-option label="数值" value="number" />
                      <el-option label="布尔" value="boolean" />
                      <el-option label="JSON" value="json" />
                    </el-select>
                    <el-input v-model="param.value" placeholder="参数值" style="width: 150px;" />
                    <el-button type="danger" link :icon="Delete" @click="removeParam('control', index)">删除</el-button>
                  </div>
                  <el-button type="primary" link :icon="Plus" @click="addParam('control')">添加参数</el-button>
                </div>
              </el-form-item>
            </el-card>
            
            <!-- 实验组 -->
            <el-card 
              v-for="(group, index) in form.treatmentGroups" 
              :key="group.id"
              class="version-card treatment"
            >
              <template #header>
                <div class="version-header">
                  <div class="version-title">
                    <el-tag type="success">实验组 {{ index + 1 }}</el-tag>
                    <span class="version-name">{{ group.name }}</span>
                  </div>
                  <div class="version-actions">
                    <el-input v-model="group.name" placeholder="实验组名称" style="width: 150px; margin-right: 8px;" />
                    <el-button type="danger" link :icon="Delete" @click="removeTreatmentGroup(index)">删除</el-button>
                  </div>
                </div>
              </template>
              
              <el-form-item label="版本描述">
                <el-input 
                  v-model="group.description" 
                  type="textarea" 
                  :rows="2"
                  placeholder="描述新策略"
                />
              </el-form-item>
              
              <el-form-item label="流量占比" v-if="!form.uniformTraffic">
                <el-input-number v-model="group.trafficPercent" :min="1" :max="99" />
                <span style="margin-left: 8px;">%</span>
              </el-form-item>
              
              <el-form-item label="测试用户">
                <el-select-v2
                  v-model="group.testUsers"
                  :options="userOptions"
                  placeholder="选择测试用户（白名单）"
                  multiple
                  filterable
                  allow-create
                  clearable
                  style="width: 100%;"
                />
              </el-form-item>
              
              <el-form-item label="参数配置">
                <div class="param-list">
                  <div v-for="(param, pIndex) in group.params" :key="pIndex" class="param-item">
                    <el-input v-model="param.name" placeholder="参数名" style="width: 150px;" />
                    <el-select v-model="param.type" style="width: 100px; margin: 0 8px;">
                      <el-option label="字符串" value="string" />
                      <el-option label="数值" value="number" />
                      <el-option label="布尔" value="boolean" />
                      <el-option label="JSON" value="json" />
                    </el-select>
                    <el-input v-model="param.value" placeholder="参数值" style="width: 150px;" />
                    <el-button type="danger" link :icon="Delete" @click="removeParam('treatment', index, pIndex)">删除</el-button>
                  </div>
                  <el-button type="primary" link :icon="Plus" @click="addParam('treatment', index)">添加参数</el-button>
                </div>
              </el-form-item>
            </el-card>
            
            <el-button type="primary" :icon="Plus" @click="addTreatmentGroup">添加实验组</el-button>
          </div>
          
          <!-- 流量校验 -->
          <el-alert
            v-if="!form.uniformTraffic && !trafficValid"
            title="流量分配总和不等于 100%"
            type="error"
            show-icon
            :closable="false"
            style="margin-top: 16px;"
          />
          <el-alert
            v-else-if="!form.uniformTraffic"
            title="流量分配校验通过"
            type="success"
            show-icon
            :closable="false"
            style="margin-top: 16px;"
          >
            对照组: {{ form.controlGroup.trafficPercent }}%, 实验组: {{ treatmentTrafficPercent }}%
          </el-alert>
        </el-form>
      </div>
      
      <!-- 步骤4: 实验指标 -->
      <div v-show="currentStep === 3" class="step-content">
        <el-alert
          title="实验指标说明"
          description="配置核心指标和关注指标，用于评估各实验版本的策略效果。核心指标是决策实验是否成功的直接效果指标。"
          type="info"
          show-icon
          :closable="false"
          style="margin-bottom: 20px;"
        />
        
        <el-form :model="form" ref="step4Form" label-width="120px">
          <!-- 核心指标 -->
          <div class="section-title">
            <el-icon><StarFilled /></el-icon>
            核心指标
            <el-tag type="danger" size="small" style="margin-left: 8px;">必填</el-tag>
          </div>
          
          <el-form-item prop="targetMetrics">
            <div class="metric-selector">
              <div class="metric-category" v-for="category in metricCategories" :key="category.type">
                <div class="category-title">{{ category.name }}</div>
                <el-checkbox-group v-model="form.targetMetrics">
                  <el-checkbox 
                    v-for="metric in category.metrics" 
                    :key="metric.id" 
                    :label="metric.id"
                    border
                    style="margin-bottom: 8px;"
                  >
                    {{ metric.name }}
                    <el-tag size="small" :type="getMetricTypeTag(metric.type)" style="margin-left: 4px;">
                      {{ metric.unit }}
                    </el-tag>
                  </el-checkbox>
                </el-checkbox-group>
              </div>
            </div>
          </el-form-item>
          
          <el-divider />
          
          <!-- 关注指标 -->
          <div class="section-title">
            <el-icon><View /></el-icon>
            关注指标
            <span class="section-desc">（可选）</span>
          </div>
          
          <el-form-item>
            <el-select-v2
              v-model="form.auxiliaryMetrics"
              :options="allMetricOptions"
              placeholder="选择需要关注的辅助指标"
              multiple
              clearable
              style="width: 100%;"
            />
          </el-form-item>
          
          <el-divider />
          
          <!-- 置信水平 -->
          <div class="section-title">
            <el-icon><CircleCheck /></el-icon>
            统计设置
          </div>
          
          <el-form-item label="置信水平">
            <el-radio-group v-model="form.confidenceLevel">
              <el-radio-button :label="0.9">90%</el-radio-button>
              <el-radio-button :label="0.95">95%</el-radio-button>
              <el-radio-button :label="0.99">99%</el-radio-button>
            </el-radio-group>
            <div class="form-tip">默认为 95%，置信水平越高，要求实验效果越显著才能判定为有效</div>
          </el-form-item>
          
          <el-form-item label="MDE (最小可检测效应)">
            <el-input-number v-model="form.mde" :min="0.01" :max="0.5" :step="0.01" :precision="2" />
            <span style="margin-left: 8px;">%</span>
            <el-button type="primary" link style="margin-left: 16px;" @click="calculateSampleSize">样本量估算</el-button>
            <div class="form-tip">预期实验组相对于对照组的相对提升，用于样本量估算</div>
          </el-form-item>
          
          <!-- 样本量估算结果 -->
          <el-alert
            v-if="sampleSizeResult"
            :title="`每组建议样本量: ${sampleSizeResult.perGroup.toLocaleString()} 人，总样本量: ${sampleSizeResult.total.toLocaleString()} 人`"
            type="success"
            show-icon
            :closable="false"
            style="margin-top: 16px;"
          />
        </el-form>
      </div>
      
      <!-- 操作按钮 -->
      <div class="step-actions">
        <el-button v-if="currentStep > 0" @click="prevStep">上一步</el-button>
        <el-button v-if="currentStep < 3" type="primary" @click="nextStep">下一步</el-button>
        <template v-else>
          <el-button type="success" @click="handleSubmit(false)">保存草稿</el-button>
          <el-button type="primary" @click="handleSubmit(true)">提交审核</el-button>
        </template>
      </div>
    </el-card>
    
    <!-- 流量计算器对话框 -->
    <el-dialog v-model="showTrafficCalculator" title="流量计算器" width="500px">
      <el-form :model="calculatorForm" label-width="120px">
        <el-form-item label="基线转化率">
          <el-input-number v-model="calculatorForm.baselineRate" :min="0.01" :max="0.99" :step="0.01" :precision="2" />
          <span style="margin-left: 8px;">%</span>
        </el-form-item>
        <el-form-item label="MDE">
          <el-input-number v-model="calculatorForm.mde" :min="0.01" :max="0.5" :step="0.01" :precision="2" />
          <span style="margin-left: 8px;">%</span>
        </el-form-item>
        <el-form-item label="统计功效">
          <el-slider v-model="calculatorForm.power" :min="0.7" :max="0.95" :step="0.05" show-stops />
            <span style="margin-left: 8px;">{{ Math.round(calculatorForm.power * 100) }}%</span>
        </el-form-item>
      </el-form>
      <div v-if="calculatorResult" class="calculator-result">
        <el-divider />
        <el-descriptions :column="1" border>
          <el-descriptions-item label="每组样本量">{{ calculatorResult.perGroup.toLocaleString() }} 人</el-descriptions-item>
          <el-descriptions-item label="总样本量">{{ calculatorResult.total.toLocaleString() }} 人</el-descriptions-item>
          <el-descriptions-item label="建议流量占比">{{ Math.min(100, Math.ceil(calculatorResult.total / 10000 * 100)) }}%</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="showTrafficCalculator = false">关闭</el-button>
        <el-button type="primary" @click="useCalculatorResult">应用结果</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  Plus, Delete, Message, Present, Monitor, Cpu, 
  User, Switch, StarFilled, View, CircleCheck, QuestionFilled 
} from '@element-plus/icons-vue'
import { useExperimentStore, useMetricStore, useUserStore } from '@/stores'
import { initMockData } from '@/mock/data'
import type { Experiment, ExperimentType, Metric } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const experimentStore = useExperimentStore()
const metricStore = useMetricStore()
const userStore = useUserStore()

const isEdit = computed(() => !!route.params.id)
const currentStep = ref(0)
const audienceType = ref('custom')
const showTrafficCalculator = ref(false)
const sampleSizeResult = ref<{ perGroup: number; total: number } | null>(null)
const whitelistUsers = ref<string[]>([])

// 表单数据（带默认值，方便演示）
const form = reactive({
  name: '还款提醒_短信文案优化_提升还款率',
  description: '测试不同还款提醒短信文案对还款率的影响。预期新文案能提升用户还款意愿，同时不增加投诉率。',
  tags: ['还款提醒', '老用户'] as string[],
  type: 'customer_touch' as ExperimentType,
  duration: 14,
  creator: userStore.user?.nickname || '当前用户',
  trafficPercent: 100,
  uniformTraffic: true,
  consistentExperience: true,
  controlGroup: {
    id: `grp_control_${uuidv4().slice(0, 6)}`,
    name: '对照组-现有文案',
    description: '现有还款提醒短信文案：【XX金融】您的借款将于X月X日到期，请及时还款。',
    trafficPercent: 50,
    testUsers: ['user_test_001'] as string[],
    params: [
      { name: 'sms_template_id', type: 'string', value: 'TEMPLATE_001' },
      { name: 'remind_days', type: 'number', value: '3' }
    ] as { name: string; type: string; value: string }[]
  },
  treatmentGroups: [] as any[],
  targetMetrics: ['repayment_rate'] as string[],
  auxiliaryMetrics: ['complaint_rate', 'operation_cost'] as string[],
  confidenceLevel: 0.95,
  mde: 0.05
})

const audienceFilters = ref<any[]>([
  {
    conditions: [
      { field: 'credit_level', operator: 'in', value: '良好,优秀' },
      { field: 'register_days', operator: 'gt', value: '30' }
    ]
  }
])

// 验证规则
const step1Rules = {
  name: [
    { required: true, message: '请输入实验名称', trigger: 'blur' },
    { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' }
  ],
  description: [{ required: true, message: '请输入实验描述', trigger: 'blur' }],
  type: [{ required: true, message: '请选择实验类型', trigger: 'change' }],
  duration: [{ required: true, message: '请输入实验时长', trigger: 'blur' }]
}

// 选项数据
const tagOptions = [
  { value: '还款提醒', label: '还款提醒' },
  { value: '营销转化', label: '营销转化' },
  { value: 'UI优化', label: 'UI优化' },
  { value: '风控策略', label: '风控策略' },
  { value: '新用户', label: '新用户' },
  { value: '老用户', label: '老用户' }
]

const typeDescription: Record<ExperimentType, string> = {
  customer_touch: '适用于短信、推送、外呼等触客渠道的优化实验',
  marketing: '适用于营销活动、优惠券、促销策略等实验',
  ui_change: '适用于页面布局、交互流程、视觉设计等实验',
  algorithm: '适用于风控模型、推荐算法、授信策略等实验'
}

const userOptions = [
  { value: 'user_test_001', label: '测试用户001' },
  { value: 'user_test_002', label: '测试用户002' },
  { value: 'user_test_003', label: '测试用户003' }
]

// 白名单用户选项（用于目标受众选择白名单模式）
const mockUserOptions = [
  { value: 'user_whitelist_001', label: '白名单用户001 (13800138001)' },
  { value: 'user_whitelist_002', label: '白名单用户002 (13800138002)' },
  { value: 'user_whitelist_003', label: '白名单用户003 (13800138003)' },
  { value: 'user_whitelist_004', label: '白名单用户004 (13800138004)' },
  { value: 'user_whitelist_005', label: '白名单用户005 (13800138005)' },
  { value: 'user_test_001', label: '测试用户001 (13900139001)' },
  { value: 'user_test_002', label: '测试用户002 (13900139002)' },
  { value: 'user_test_003', label: '测试用户003 (13900139003)' }
]

// 指标分类
const metricCategories = computed(() => [
  { type: 'conversion', name: '转化类指标', metrics: metricStore.conversionMetrics },
  { type: 'risk', name: '风险类指标', metrics: metricStore.riskMetrics },
  { type: 'auxiliary', name: '辅助类指标', metrics: metricStore.auxiliaryMetrics }
])

const allMetricOptions = computed(() => 
  metricStore.metrics.map(m => ({ value: m.id, label: m.name }))
)

const treatmentTrafficPercent = computed(() => 
  form.treatmentGroups.reduce((sum, g) => sum + (g.trafficPercent || 0), 0)
)

const trafficValid = computed(() => {
  if (form.uniformTraffic) return true
  const total = form.controlGroup.trafficPercent + treatmentTrafficPercent.value
  return total === 100
})

// 计算器
const calculatorForm = reactive({
  baselineRate: 0.15,
  mde: 0.05,
  power: 0.8
})

const calculatorResult = computed(() => {
  const zAlpha = 1.96 // 95% 置信水平
  const zBeta = 0.84 // 80% 功效
  const p1 = calculatorForm.baselineRate
  const p2 = p1 * (1 + calculatorForm.mde)
  const pAvg = (p1 + p2) / 2
  
  const n = Math.ceil(
    (2 * pAvg * (1 - pAvg) * Math.pow(zAlpha + zBeta, 2)) / Math.pow(p2 - p1, 2)
  )
  
  return {
    perGroup: n,
    total: n * 2
  }
})

// 方法
const addFilterGroup = () => {
  audienceFilters.value.push({
    conditions: [{ field: '', operator: 'eq', value: '' }]
  })
}

const removeFilterGroup = (index: number) => {
  audienceFilters.value.splice(index, 1)
}

const addCondition = (groupIndex: number) => {
  audienceFilters.value[groupIndex].conditions.push({ field: '', operator: 'eq', value: '' })
}

const removeCondition = (groupIndex: number, conditionIndex: number) => {
  audienceFilters.value[groupIndex].conditions.splice(conditionIndex, 1)
}

const addTreatmentGroup = () => {
  const groupIndex = form.treatmentGroups.length + 1
  form.treatmentGroups.push({
    id: `grp_treatment_${uuidv4().slice(0, 6)}`,
    name: `实验组${groupIndex}-强调优惠`,
    description: '新文案强调提前还款优惠：【XX金融】您的借款即将到期，提前还款可享手续费减免，点击查看详情。',
    trafficPercent: 50,
    testUsers: ['user_test_002'],
    params: [
      { name: 'sms_template_id', type: 'string', value: `TEMPLATE_00${groupIndex + 1}` },
      { name: 'remind_days', type: 'number', value: '3' },
      { name: 'show_discount', type: 'boolean', value: 'true' }
    ]
  })
  // 均匀分配时自动调整流量
  if (form.uniformTraffic) {
    const totalGroups = form.treatmentGroups.length + 1
    const basePercent = Math.floor(100 / totalGroups)
    form.controlGroup.trafficPercent = basePercent
    form.treatmentGroups.forEach(g => g.trafficPercent = basePercent)
  }
}

const removeTreatmentGroup = (index: number) => {
  form.treatmentGroups.splice(index, 1)
  if (form.uniformTraffic) {
    const totalGroups = form.treatmentGroups.length + 1
    const basePercent = Math.floor(100 / totalGroups)
    form.controlGroup.trafficPercent = basePercent
    form.treatmentGroups.forEach(g => g.trafficPercent = basePercent)
  }
}

const addParam = (type: 'control' | 'treatment', groupIndex?: number) => {
  const param = { name: '', type: 'string', value: '' }
  if (type === 'control') {
    form.controlGroup.params.push(param)
  } else if (groupIndex !== undefined) {
    form.treatmentGroups[groupIndex].params.push(param)
  }
}

const removeParam = (type: 'control' | 'treatment', index: number, pIndex?: number) => {
  if (type === 'control') {
    form.controlGroup.params.splice(index, 1)
  } else if (pIndex !== undefined) {
    form.treatmentGroups[index].params.splice(pIndex, 1)
  }
}

const getMetricTypeTag = (type: string) => {
  const map: Record<string, string> = {
    conversion: 'success',
    risk: 'danger',
    auxiliary: 'info'
  }
  return map[type] || 'info'
}

const calculateSampleSize = () => {
  const zAlpha = form.confidenceLevel === 0.95 ? 1.96 : (form.confidenceLevel === 0.99 ? 2.576 : 1.645)
  const zBeta = 0.84 // 80% 功效
  const p1 = 0.15 // 假设基线转化率
  const p2 = p1 * (1 + form.mde)
  const pAvg = (p1 + p2) / 2
  
  const n = Math.ceil(
    (2 * pAvg * (1 - pAvg) * Math.pow(zAlpha + zBeta, 2)) / Math.pow(p2 - p1, 2)
  )
  
  sampleSizeResult.value = {
    perGroup: n,
    total: n * 2
  }
}

const useCalculatorResult = () => {
  form.trafficPercent = Math.min(100, Math.ceil(calculatorResult.value.total / 10000 * 100))
  showTrafficCalculator.value = false
  ElMessage.success('流量占比已更新')
}

// 步骤控制
const step1Form = ref()
const step2Form = ref()
const step3Form = ref()
const step4Form = ref()

const nextStep = async () => {
  const forms = [step1Form, step2Form, step3Form, step4Form]
  if (currentStep.value === 0) {
    await step1Form.value.validate()
  }
  if (currentStep.value === 2 && !trafficValid.value) {
    ElMessage.error('请确保流量分配总和等于 100%')
    return
  }
  if (currentStep.value === 3 && form.targetMetrics.length === 0) {
    ElMessage.error('请至少选择一个核心指标')
    return
  }
  if (currentStep.value < 3) {
    currentStep.value++
  }
}

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const handleSubmit = (submitForReview: boolean) => {
  // 构建受众规则
  let segments: any[] = []
  if (audienceType.value === 'custom') {
    segments = audienceFilters.value
  } else if (audienceType.value === 'whitelist') {
    segments = [{
      id: 'seg_whitelist',
      name: '白名单用户',
      type: 'whitelist',
      userList: whitelistUsers.value
    }]
  }
  
  const experimentData: Partial<Experiment> = {
    name: form.name,
    description: form.description,
    type: form.type,
    duration: form.duration,
    creator: form.creator,
    controlGroup: {
      id: form.controlGroup.id,
      name: form.controlGroup.name,
      description: form.controlGroup.description,
      trafficPercent: form.controlGroup.trafficPercent,
      params: form.controlGroup.params
    },
    treatmentGroups: form.treatmentGroups.map(g => ({
      id: g.id,
      name: g.name,
      description: g.description,
      trafficPercent: g.trafficPercent,
      params: g.params
    })),
    trafficConfig: {
      diversionType: 'hash',
      whitelist: [
        ...form.controlGroup.testUsers.map((userId: string) => ({ userId, groupId: form.controlGroup.id })),
        ...form.treatmentGroups.flatMap((g: any) => g.testUsers.map((userId: string) => ({ userId, groupId: g.id })))
      ],
      blacklist: [],
      segments: segments
    },
    targetMetrics: form.targetMetrics,
    auxiliaryMetrics: form.auxiliaryMetrics,
    circuitBreakerMetrics: [],
    status: submitForReview ? 'pending_review' : 'draft'
  }
  
  if (isEdit.value) {
    experimentStore.updateExperiment(route.params.id as string, experimentData)
  } else {
    experimentStore.createExperiment(experimentData)
  }
  
  ElMessage.success(submitForReview ? '实验已提交审核' : '实验草稿已保存')
  router.push('/experiments')
}

onMounted(() => {
  initMockData()
  // 默认添加一个实验组
  if (form.treatmentGroups.length === 0) {
    addTreatmentGroup()
  }
  
  if (isEdit.value) {
    const exp = experimentStore.getExperimentById(route.params.id as string)
    if (exp) {
      Object.assign(form, {
        name: exp.name,
        description: exp.description,
        type: exp.type,
        duration: exp.duration,
        controlGroup: { ...exp.controlGroup, testUsers: [] },
        treatmentGroups: exp.treatmentGroups.map(g => ({ ...g, testUsers: [] })),
        targetMetrics: exp.targetMetrics,
        auxiliaryMetrics: exp.auxiliaryMetrics
      })
    }
  }
})
</script>

<style scoped lang="scss">
.experiment-create {
  .step-content {
    min-height: 500px;
    padding: 30px 0;
  }
  
  .form-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }
  
  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
    
    .section-desc {
      font-size: 13px;
      color: #909399;
      font-weight: normal;
    }
  }
  
  .filter-groups {
    .filter-group {
      background: #f5f7fa;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 12px;
      
      .filter-group-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        font-weight: 500;
      }
      
      .filter-condition {
        display: flex;
        align-items: center;
        margin-bottom: 8px;
      }
    }
  }
  
  .traffic-slider {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  
  .version-list {
    .version-card {
      margin-bottom: 20px;
      
      &.control {
        border-left: 4px solid #909399;
      }
      
      &.treatment {
        border-left: 4px solid #67c23a;
      }
      
      :deep(.el-card__header) {
        padding: 12px 20px;
      }
      
      .version-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .version-title {
          display: flex;
          align-items: center;
          gap: 12px;
          
          .version-name {
            font-weight: 600;
          }
        }
        
        .version-actions {
          display: flex;
          align-items: center;
        }
      }
    }
  }
  
  .param-list {
    .param-item {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
    }
  }
  
  .metric-selector {
    .metric-category {
      margin-bottom: 20px;
      
      .category-title {
        font-weight: 500;
        color: #606266;
        margin-bottom: 12px;
        padding-left: 8px;
        border-left: 3px solid #409eff;
      }
      
      :deep(.el-checkbox) {
        margin-right: 12px;
      }
    }
  }
  
  .step-actions {
    display: flex;
    justify-content: center;
    gap: 16px;
    padding-top: 30px;
    border-top: 1px solid #ebeef5;
  }
  
  .calculator-result {
    padding: 20px;
    background: #f5f7fa;
    border-radius: 8px;
  }
}
</style>
