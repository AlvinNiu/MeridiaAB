<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #e6f7ff; color: #1890ff;">
            <el-icon size="32"><Aim /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ runningCount }}</div>
            <div class="stat-label">运行中实验</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #fff7e6; color: #fa8c16;">
            <el-icon size="32"><Timer /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ pendingCount }}</div>
            <div class="stat-label">待审核实验</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #f6ffed; color: #52c41a;">
            <el-icon size="32"><Check /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ endedCount }}</div>
            <div class="stat-label">已完成实验</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #f9f0ff; color: #722ed1;">
            <el-icon size="32"><TrendCharts /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ successRate }}%</div>
            <div class="stat-label">实验成功率</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 运行中实验 -->
    <el-card class="dashboard-card">
      <template #header>
        <div class="card-header">
          <span>运行中实验</span>
          <el-button type="primary" size="small" @click="$router.push('/experiments')">
            查看全部
          </el-button>
        </div>
      </template>
      
      <el-table :data="runningExperiments" v-loading="loading">
        <el-table-column prop="name" label="实验名称" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <el-link type="primary" @click="viewExperiment(row.id)">{{ row.name }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeType(row.type)" size="small">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="进度" width="200">
          <template #default="{ row }">
            <el-progress 
              :percentage="getProgress(row)" 
              :status="getProgressStatus(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="剩余时间" width="120">
          <template #default="{ row }">
            {{ getRemainingDays(row) }} 天
          </template>
        </el-table-column>
        <el-table-column label="核心指标" min-width="180">
          <template #default="{ row }">
            <el-tag v-for="metricId in row.targetMetrics" :key="metricId" size="small" class="metric-tag">
              {{ getMetricName(metricId) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 快捷操作 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="dashboard-card">
          <template #header>
            <div class="card-header">
              <span>快捷操作</span>
            </div>
          </template>
          <div class="quick-actions">
            <el-button type="primary" size="large" @click="$router.push('/experiments/create')">
              <el-icon><Plus /></el-icon>
              创建新实验
            </el-button>
            <el-button size="large" @click="$router.push('/experiments')">
              <el-icon><Aim /></el-icon>
              管理实验
            </el-button>
            <el-button size="large" @click="$router.push('/analysis')">
              <el-icon><DataAnalysis /></el-icon>
              查看报告
            </el-button>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="dashboard-card">
          <template #header>
            <div class="card-header">
              <span>系统公告</span>
            </div>
          </template>
          <el-timeline>
            <el-timeline-item 
              v-for="(notice, index) in notices" 
              :key="index"
              :type="notice.type"
              :timestamp="notice.time"
            >
              {{ notice.content }}
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Aim, Timer, Check, TrendCharts, Plus, DataAnalysis } from '@element-plus/icons-vue'
import { useExperimentStore, useMetricStore } from '@/stores'
import type { Experiment, ExperimentType } from '@/types'
import dayjs from 'dayjs'

const router = useRouter()
const experimentStore = useExperimentStore()
const metricStore = useMetricStore()

const loading = ref(false)

const runningCount = computed(() => experimentStore.runningExperiments.length)
const pendingCount = computed(() => experimentStore.pendingExperiments.length)
const endedCount = computed(() => experimentStore.endedExperiments.length)
const successRate = computed(() => {
  const ended = experimentStore.endedExperiments
  if (ended.length === 0) return 0
  // Mock 成功率计算
  return Math.round((ended.length * 0.7) / ended.length * 100)
})

const runningExperiments = computed(() => 
  experimentStore.runningExperiments.slice(0, 5)
)

const notices = ref([
  { type: 'primary', content: '平台已完成 v1.0.0 版本升级', time: '2024-01-15' },
  { type: 'success', content: '新实验模板「风控模型迭代」已上线', time: '2024-01-14' },
  { type: 'warning', content: '系统将于本周六凌晨2点进行维护', time: '2024-01-13' }
])

const getTypeType = (type: ExperimentType) => {
  const map: Record<ExperimentType, string> = {
    customer_touch: 'primary',
    marketing: 'warning',
    ui_change: 'success',
    algorithm: 'danger'
  }
  return map[type]
}

const getTypeText = (type: ExperimentType) => {
  const map: Record<ExperimentType, string> = {
    customer_touch: '触客推送',
    marketing: '营销活动',
    ui_change: 'UI改动',
    algorithm: '算法策略'
  }
  return map[type]
}

const getProgress = (experiment: Experiment) => {
  if (!experiment.startTime || !experiment.endTime) return 0
  const start = dayjs(experiment.startTime)
  const end = dayjs(experiment.endTime)
  const now = dayjs()
  const total = end.diff(start, 'day')
  const passed = now.diff(start, 'day')
  return Math.min(Math.round((passed / total) * 100), 100)
}

const getProgressStatus = (experiment: Experiment) => {
  const progress = getProgress(experiment)
  if (progress >= 100) return 'success'
  if (progress >= 80) return 'warning'
  return ''
}

const getRemainingDays = (experiment: Experiment) => {
  if (!experiment.endTime) return 0
  const remaining = dayjs(experiment.endTime).diff(dayjs(), 'day')
  return Math.max(0, remaining)
}

const getMetricName = (metricId: string) => {
  const metric = metricStore.getMetricById(metricId)
  return metric?.name || metricId
}

const viewExperiment = (id: string) => {
  router.push(`/experiments/${id}`)
}
</script>

<style scoped lang="scss">
.dashboard {
  .stat-card {
    margin-bottom: 20px;
    
    :deep(.el-card__body) {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    
    .stat-icon {
      width: 64px;
      height: 64px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .stat-content {
      .stat-value {
        font-size: 28px;
        font-weight: 600;
        color: #303133;
      }
      
      .stat-label {
        font-size: 14px;
        color: #909399;
        margin-top: 4px;
      }
    }
  }
  
  .dashboard-card {
    margin-bottom: 20px;
    
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 600;
    }
    
    .metric-tag {
      margin-right: 8px;
      margin-bottom: 4px;
    }
    
    .quick-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
    }
  }
}
</style>
