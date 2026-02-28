<template>
  <div class="experiment-detail">
    <el-page-header @back="$router.back()" :title="experiment?.name || '实验详情'" />
    
    <el-row :gutter="20" style="margin-top: 20px;">
      <!-- 左侧：实验信息 -->
      <el-col :span="16">
        <el-card class="detail-card">
          <template #header>
            <div class="card-header">
              <span>基本信息</span>
              <el-tag :type="getStatusType(experiment?.status)">
                {{ getStatusText(experiment?.status) }}
              </el-tag>
            </div>
          </template>
          
          <el-descriptions :column="2">
            <el-descriptions-item label="实验ID">{{ experiment?.id }}</el-descriptions-item>
            <el-descriptions-item label="实验类型">{{ getTypeText(experiment?.type) }}</el-descriptions-item>
            <el-descriptions-item label="创建人">{{ experiment?.creator }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDate(experiment?.createdAt) }}</el-descriptions-item>
            <el-descriptions-item label="实验周期">{{ experiment?.duration }} 天</el-descriptions-item>
            <el-descriptions-item label="实验流量">{{ experiment?.trafficPercent || 100 }}%</el-descriptions-item>
            <el-descriptions-item label="开始时间" v-if="experiment?.startTime">
              {{ formatDate(experiment.startTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="预计结束" v-if="experiment?.endTime">
              {{ formatDate(experiment.endTime) }}
            </el-descriptions-item>
          </el-descriptions>
          
          <el-divider />
          
          <div class="section-title">实验描述</div>
          <p class="description">{{ experiment?.description || '暂无描述' }}</p>
        </el-card>
        
        <!-- 实验组信息 -->
        <el-card class="detail-card">
          <template #header>
            <div class="card-header">
              <span>实验组配置</span>
            </div>
          </template>
          
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="group-card control">
                <div class="group-title">对照组 ({{ experiment?.controlGroup.trafficPercent }}%)</div>
                <div class="group-name">{{ experiment?.controlGroup.name }}</div>
                <div class="group-desc">{{ experiment?.controlGroup.description }}</div>
                <div class="group-params" v-if="experiment?.controlGroup.params?.length">
                  <el-divider content-position="left">参数配置</el-divider>
                  <el-descriptions :column="1" size="small" border>
                    <el-descriptions-item 
                      v-for="param in experiment.controlGroup.params" 
                      :key="param.name"
                      :label="param.name"
                    >
                      {{ param.value }}
                    </el-descriptions-item>
                  </el-descriptions>
                </div>
                <div class="group-sample">
                  <el-statistic title="样本量" :value="mockSampleData.control" />
                </div>
              </div>
            </el-col>
            <el-col 
              v-for="group in experiment?.treatmentGroups" 
              :key="group.id" 
              :span="12"
              style="margin-bottom: 20px;"
            >
              <div class="group-card treatment">
                <div class="group-title">实验组 ({{ group.trafficPercent }}%)</div>
                <div class="group-name">{{ group.name }}</div>
                <div class="group-desc">{{ group.description }}</div>
                <div class="group-params" v-if="group.params?.length">
                  <el-divider content-position="left">参数配置</el-divider>
                  <el-descriptions :column="1" size="small" border>
                    <el-descriptions-item 
                      v-for="param in group.params" 
                      :key="param.name"
                      :label="param.name"
                    >
                      {{ param.value }}
                    </el-descriptions-item>
                  </el-descriptions>
                </div>
                <div class="group-sample">
                  <el-statistic title="样本量" :value="mockSampleData[group.id] || 0" />
                </div>
              </div>
            </el-col>
          </el-row>
        </el-card>
        
        <!-- 实验结果 -->
        <el-card class="detail-card" v-if="showResults">
          <template #header>
            <div class="card-header">
              <span>实验结果</span>
              <el-radio-group v-model="resultView" size="small">
                <el-radio-button label="overview">概览</el-radio-button>
                <el-radio-button label="detail">详细数据</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          
          <!-- 结果概览 -->
          <div v-if="resultView === 'overview'">
            <el-table :data="statResults" border>
              <el-table-column prop="metricName" label="指标" min-width="150" />
              <el-table-column label="对照组" width="120">
                <template #default="{ row }">
                  {{ (row.controlValue * 100).toFixed(2) }}%
                </template>
              </el-table-column>
              <el-table-column label="实验组" width="120">
                <template #default="{ row }">
                  {{ (row.treatmentValue * 100).toFixed(2) }}%
                </template>
              </el-table-column>
              <el-table-column label="绝对差异" width="120">
                <template #default="{ row }">
                  <span :class="row.absoluteDiff > 0 ? 'positive' : 'negative'">
                    {{ row.absoluteDiff > 0 ? '+' : '' }}{{ (row.absoluteDiff * 100).toFixed(2) }}%
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="相对提升" width="120">
                <template #default="{ row }">
                  <span :class="row.relativeDiff > 0 ? 'positive' : 'negative'">
                    {{ row.relativeDiff > 0 ? '+' : '' }}{{ (row.relativeDiff * 100).toFixed(1) }}%
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="显著性" width="100">
                <template #default="{ row }">
                  <span class="significance">{{ getSignificanceStars(row.significanceStars) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="P值" width="100">
                <template #default="{ row }">
                  {{ row.pValue.toFixed(4) }}
                </template>
              </el-table-column>
              <el-table-column label="建议" min-width="200">
                <template #default="{ row }">
                  {{ row.recommendation }}
                </template>
              </el-table-column>
            </el-table>
            
            <div class="significance-legend">
              <span>显著性说明：</span>
              <span class="significance">★★★</span> P &lt; 0.01 (高度显著)
              <span class="significance" style="margin-left: 16px;">★★</span> P &lt; 0.05 (显著)
              <span class="significance" style="margin-left: 16px;">★</span> P &lt; 0.1 (边缘显著)
              <span style="margin-left: 16px;">ns</span> 不显著
            </div>
          </div>
          
          <!-- 详细数据 -->
          <div v-else>
            <v-chart class="chart" :option="chartOption" autoresize />
          </div>
        </el-card>
      </el-col>
      
      <!-- 右侧：操作和指标 -->
      <el-col :span="8">
        <!-- 操作按钮 -->
        <el-card class="detail-card">
          <template #header>
            <div class="card-header">
              <span>实验操作</span>
            </div>
          </template>
          
          <div class="action-buttons">
            <el-button 
              v-if="experiment?.status === 'draft'" 
              type="success" 
              style="width: 100%; margin-bottom: 12px;"
              @click="handleSubmit"
            >
              提交审核
            </el-button>
            <el-button 
              v-if="experiment?.status === 'pending_review' && canReview" 
              type="warning" 
              style="width: 100%; margin-bottom: 12px;"
              @click="handleReview"
            >
              审核实验
            </el-button>
            <el-button 
              v-if="experiment?.status === 'running'" 
              type="danger" 
              style="width: 100%; margin-bottom: 12px;"
              @click="handlePause"
            >
              暂停实验
            </el-button>
            <el-button 
              v-if="experiment?.status === 'paused'" 
              type="success" 
              style="width: 100%; margin-bottom: 12px;"
              @click="handleResume"
            >
              恢复实验
            </el-button>
            <el-button 
              v-if="['running', 'paused'].includes(experiment?.status || '')" 
              type="info" 
              style="width: 100%; margin-bottom: 12px;"
              @click="handleEnd"
            >
              结束实验
            </el-button>
            <el-button 
              v-if="experiment?.status === 'ended'" 
              type="primary" 
              style="width: 100%; margin-bottom: 12px;"
              @click="handleArchive"
            >
              归档实验
            </el-button>
            <el-button 
              v-if="experiment?.status === 'draft'" 
              style="width: 100%; margin-bottom: 12px;"
              @click="handleEdit"
            >
              编辑实验
            </el-button>
          </div>
        </el-card>
        
        <!-- 指标配置 -->
        <el-card class="detail-card">
          <template #header>
            <div class="card-header">
              <span>指标配置</span>
            </div>
          </template>
          
          <div class="metric-section">
            <div class="metric-title">核心指标</div>
            <el-tag 
              v-for="metricId in experiment?.targetMetrics" 
              :key="metricId"
              type="success"
              class="metric-tag"
            >
              {{ getMetricName(metricId) }}
            </el-tag>
          </div>
          
          <el-divider />
          
          <div class="metric-section">
            <div class="metric-title">辅助指标</div>
            <el-tag 
              v-for="metricId in experiment?.auxiliaryMetrics" 
              :key="metricId"
              type="info"
              class="metric-tag"
            >
              {{ getMetricName(metricId) }}
            </el-tag>
            <el-empty v-if="!experiment?.auxiliaryMetrics?.length" description="未配置" :image-size="60" />
          </div>
          
          <el-divider />
          
          <div class="metric-section">
            <div class="metric-title">熔断指标</div>
            <el-tag 
              v-for="metricId in experiment?.circuitBreakerMetrics" 
              :key="metricId"
              type="danger"
              class="metric-tag"
            >
              {{ getMetricName(metricId) }}
            </el-tag>
            <el-empty v-if="!experiment?.circuitBreakerMetrics?.length" description="未配置" :image-size="60" />
          </div>
        </el-card>
        
        <!-- 版本历史 -->
        <el-card class="detail-card">
          <template #header>
            <div class="card-header">
              <span>版本历史</span>
            </div>
          </template>
          
          <el-timeline>
            <el-timeline-item 
              v-for="(history, index) in experiment?.history.slice().reverse()" 
              :key="index"
              :timestamp="formatDate(history.timestamp)"
            >
              <div class="history-item">
                <div class="history-operator">{{ history.operator }}</div>
                <div class="history-operation">{{ history.operation }}</div>
              </div>
            </el-timeline-item>
            <el-timeline-item :timestamp="formatDate(experiment?.createdAt)" type="primary">
              <div class="history-item">
                <div class="history-operator">{{ experiment?.creator }}</div>
                <div class="history-operation">创建实验</div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent, TitleComponent } from 'echarts/components'
import VChart from 'vue-echarts'
import { useExperimentStore, useMetricStore, useUserStore } from '@/stores'
import { generateMockStats } from '@/mock/data'
import type { Experiment, ExperimentStatus, ExperimentType } from '@/types'
import dayjs from 'dayjs'

use([CanvasRenderer, LineChart, BarChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent])

const route = useRoute()
const router = useRouter()
const experimentStore = useExperimentStore()
const metricStore = useMetricStore()
const userStore = useUserStore()

const experiment = ref<Experiment | null>(null)
const resultView = ref('overview')
const statResults = ref<any[]>([])

const showResults = computed(() => 
  ['running', 'paused', 'ended', 'archived'].includes(experiment.value?.status || '')
)

const canReview = computed(() => 
  userStore.user?.role === 'admin' || userStore.user?.role === 'analyst'
)

// Mock 样本数据
const mockSampleData = computed(() => {
  if (!experiment.value) return { control: 0 }
  const base = 5000
  const data: Record<string, number> = {
    control: Math.round(base * (experiment.value.controlGroup.trafficPercent / 100))
  }
  experiment.value.treatmentGroups.forEach(group => {
    data[group.id] = Math.round(base * (group.trafficPercent / 100))
  })
  return data
})

// 图表配置
const chartOption = computed(() => {
  if (!experiment.value) return {}
  
  const dates = []
  const controlData = []
  const treatmentData = []
  
  for (let i = 0; i < 14; i++) {
    dates.push(dayjs().subtract(13 - i, 'day').format('MM-DD'))
    controlData.push(0.72 + Math.random() * 0.05)
    treatmentData.push(0.76 + Math.random() * 0.05)
  }
  
  return {
    title: { text: '核心指标趋势', left: 'center' },
    tooltip: { trigger: 'axis' },
    legend: { data: ['对照组', '实验组'], bottom: 0 },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value', min: 0.6, max: 0.9, axisLabel: { formatter: '{value}%' } },
    series: [
      { name: '对照组', type: 'line', data: controlData, smooth: true },
      { name: '实验组', type: 'line', data: treatmentData, smooth: true }
    ]
  }
})

const getStatusType = (status?: ExperimentStatus) => {
  const map: Record<ExperimentStatus, string> = {
    draft: 'info',
    pending_review: 'warning',
    running: 'success',
    paused: 'danger',
    ended: '',
    archived: 'info'
  }
  return map[status || 'draft']
}

const getStatusText = (status?: ExperimentStatus) => {
  const map: Record<ExperimentStatus, string> = {
    draft: '草稿',
    pending_review: '待审核',
    running: '运行中',
    paused: '已暂停',
    ended: '已结束',
    archived: '已归档'
  }
  return map[status || 'draft']
}

const getTypeText = (type?: ExperimentType) => {
  const map: Record<ExperimentType, string> = {
    customer_touch: '触客推送',
    marketing: '营销活动',
    ui_change: 'UI改动',
    algorithm: '算法策略'
  }
  return map[type || 'customer_touch']
}

const getMetricName = (id: string) => {
  return metricStore.getMetricById(id)?.name || id
}

const getSignificanceStars = (stars: number) => {
  if (stars === 0) return 'ns'
  return '★'.repeat(stars)
}

const formatDate = (date?: string) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

// 展平配置对象
const flattenConfig = (config: Record<string, any>, prefix = ''): Record<string, any> => {
  const result: Record<string, any> = {}
  for (const key in config) {
    const newKey = prefix ? `${prefix}.${key}` : key
    if (typeof config[key] === 'object' && config[key] !== null) {
      Object.assign(result, flattenConfig(config[key], newKey))
    } else {
      result[newKey] = config[key]
    }
  }
  return result
}

// 操作
const handleSubmit = () => {
  ElMessageBox.confirm('确定提交实验进行审核吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    experimentStore.changeStatus(experiment.value!.id, 'pending_review')
    experiment.value!.status = 'pending_review'
    ElMessage.success('已提交审核')
  })
}

const handleReview = () => {
  ElMessageBox.confirm('审核通过？', '实验审核', {
    confirmButtonText: '通过',
    cancelButtonText: '驳回',
    distinguishCancelAndClose: true
  }).then(() => {
    experimentStore.changeStatus(experiment.value!.id, 'running', userStore.user?.nickname)
    experiment.value!.status = 'running'
    ElMessage.success('审核通过，实验已启动')
  }).catch((action) => {
    if (action === 'cancel') {
      experimentStore.changeStatus(experiment.value!.id, 'draft', userStore.user?.nickname)
      experiment.value!.status = 'draft'
      ElMessage.info('已驳回')
    }
  })
}

const handlePause = () => {
  experimentStore.changeStatus(experiment.value!.id, 'paused')
  experiment.value!.status = 'paused'
  ElMessage.success('实验已暂停')
}

const handleResume = () => {
  experimentStore.changeStatus(experiment.value!.id, 'running')
  experiment.value!.status = 'running'
  ElMessage.success('实验已恢复')
}

const handleEnd = () => {
  ElMessageBox.confirm('确定结束实验吗？结束后无法恢复。', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    experimentStore.changeStatus(experiment.value!.id, 'ended')
    experiment.value!.status = 'ended'
    ElMessage.success('实验已结束')
  })
}

const handleArchive = () => {
  experimentStore.changeStatus(experiment.value!.id, 'archived')
  experiment.value!.status = 'archived'
  ElMessage.success('实验已归档')
}

const handleEdit = () => {
  router.push(`/experiments/${experiment.value?.id}/edit`)
}

// 初始化
onMounted(() => {
  const exp = experimentStore.getExperimentById(route.params.id as string)
  if (exp) {
    experiment.value = exp
    // 生成模拟统计数据
    statResults.value = generateMockStats(exp.id).map(s => ({
      ...s,
      metricName: getMetricName(s.metricId)
    }))
  }
})
</script>

<style scoped lang="scss">
.experiment-detail {
  .detail-card {
    margin-bottom: 20px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 600;
    }
    
    .section-title {
      font-weight: 600;
      margin-bottom: 12px;
      color: #303133;
    }
    
    .description {
      color: #606266;
      line-height: 1.6;
    }
  }
  
  .group-card {
    padding: 16px;
    border-radius: 8px;
    border: 2px solid #e4e7ed;
    
    &.control {
      border-color: #909399;
      background: #f4f4f5;
    }
    
    &.treatment {
      border-color: #409eff;
      background: #ecf5ff;
    }
    
    .group-title {
      font-size: 12px;
      color: #909399;
      margin-bottom: 8px;
    }
    
    .group-name {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 8px;
    }
    
    .group-desc {
      font-size: 13px;
      color: #606266;
      margin-bottom: 16px;
    }
    
    .group-params {
      margin: 12px 0;
      
      :deep(.el-divider__text) {
        font-size: 12px;
        color: #909399;
      }
      
      :deep(.el-descriptions__label) {
        width: 120px;
        background: rgba(255, 255, 255, 0.6);
      }
      
      :deep(.el-descriptions__content) {
        word-break: break-all;
        font-size: 12px;
      }
    }
    
    .group-sample {
      margin-top: 16px;
    }
  }
  
  .chart {
    height: 300px;
  }
  
  .significance {
    color: #f7ba2a;
    font-size: 16px;
  }
  
  .positive {
    color: #67c23a;
  }
  
  .negative {
    color: #f56c6c;
  }
  
  .significance-legend {
    margin-top: 16px;
    padding: 12px;
    background: #f5f7fa;
    border-radius: 4px;
    font-size: 13px;
    color: #606266;
  }
  
  .action-buttons {
    .el-button {
      margin-left: 0;
    }
  }
  
  .metric-section {
    .metric-title {
      font-size: 13px;
      color: #909399;
      margin-bottom: 12px;
    }
    
    .metric-tag {
      margin-right: 8px;
      margin-bottom: 8px;
    }
  }
  
  .history-item {
    .history-operator {
      font-weight: 500;
      color: #303133;
    }
    
    .history-operation {
      font-size: 13px;
      color: #606266;
      margin-top: 4px;
    }
  }
}
</style>
