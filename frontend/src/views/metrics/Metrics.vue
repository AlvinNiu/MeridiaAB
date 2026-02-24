<template>
  <div class="metrics-page">
    <el-row :gutter="20">
      <!-- 指标概览 -->
      <el-col :span="6">
        <el-card class="metric-stat">
          <div class="stat-value">{{ conversionMetrics.length }}</div>
          <div class="stat-label">转化类指标</div>
          <el-icon class="stat-icon" color="#409eff"><TrendCharts /></el-icon>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="metric-stat">
          <div class="stat-value">{{ riskMetrics.length }}</div>
          <div class="stat-label">风险类指标</div>
          <el-icon class="stat-icon" color="#f56c6c"><Warning /></el-icon>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="metric-stat">
          <div class="stat-value">{{ auxiliaryMetrics.length }}</div>
          <div class="stat-label">辅助指标</div>
          <el-icon class="stat-icon" color="#67c23a"><InfoFilled /></el-icon>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="metric-stat">
          <div class="stat-value">{{ allMetrics.length }}</div>
          <div class="stat-label">指标总数</div>
          <el-icon class="stat-icon" color="#909399"><Collection /></el-icon>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 指标列表 -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-radio-group v-model="activeCategory" size="small">
              <el-radio-button label="all">全部</el-radio-button>
              <el-radio-button label="conversion">转化类</el-radio-button>
              <el-radio-button label="risk">风险类</el-radio-button>
              <el-radio-button label="auxiliary">辅助类</el-radio-button>
            </el-radio-group>
          </div>
          <el-button type="primary" :icon="Plus" @click="handleCreate">
            新建指标
          </el-button>
        </div>
      </template>
      
      <el-table :data="filteredMetrics" stripe>
        <el-table-column prop="name" label="指标名称" min-width="150" />
        <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeType(row.type)" size="small">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="dataType" label="数据类型" width="100">
          <template #default="{ row }">
            {{ getDataTypeText(row.dataType) }}
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="priority" label="优先级" width="100">
          <template #default="{ row }">
            <el-tag :type="getPriorityType(row.priority)" size="small">
              {{ getPriorityText(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="阈值配置" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.threshold" size="small" type="danger">
              {{ row.threshold.warning }}/{{ row.threshold.critical }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 指标说明卡片 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>指标优先级说明</span>
          </template>
          <el-timeline>
            <el-timeline-item type="danger">
              <div class="priority-item">
                <div class="priority-title">最高优先级</div>
                <div class="priority-desc">核心业务指标，直接影响业务决策和监管报告</div>
              </div>
            </el-timeline-item>
            <el-timeline-item type="warning">
              <div class="priority-item">
                <div class="priority-title">高优先级</div>
                <div class="priority-desc">重要业务指标，需要在实验中重点关注</div>
              </div>
            </el-timeline-item>
            <el-timeline-item type="primary">
              <div class="priority-item">
                <div class="priority-title">中优先级</div>
                <div class="priority-desc">辅助指标，可作为熔断或参考指标</div>
              </div>
            </el-timeline-item>
            <el-timeline-item type="info">
              <div class="priority-item">
                <div class="priority-title">低优先级</div>
                <div class="priority-desc">参考性指标，用于完善分析视角</div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>阈值配置说明</span>
          </template>
          <div class="threshold-info">
            <div class="threshold-section">
              <div class="section-title">警告阈值</div>
              <p>指标值达到警告阈值时，系统会发出预警通知，提醒实验负责人关注。</p>
            </div>
            <el-divider />
            <div class="threshold-section">
              <div class="section-title">严重阈值</div>
              <p>指标值达到严重阈值时，如果配置了熔断机制，实验将自动暂停。</p>
            </div>
            <el-divider />
            <div class="threshold-section">
              <div class="section-title">适用场景</div>
              <ul>
                <li>风险类指标：逾期率、坏账率</li>
                <li>体验类指标：投诉率、NPS</li>
                <li>成本类指标：运营成本</li>
              </ul>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑指标' : '新建指标'" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="指标名称" prop="name">
          <el-input v-model="form.name" placeholder="输入指标名称" />
        </el-form-item>
        <el-form-item label="指标描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="2" placeholder="描述指标的业务含义和计算逻辑" />
        </el-form-item>
        <el-form-item label="指标类型" prop="type">
          <el-select v-model="form.type" placeholder="选择指标类型" style="width: 100%;">
            <el-option label="转化类" value="conversion" />
            <el-option label="风险类" value="risk" />
            <el-option label="辅助类" value="auxiliary" />
          </el-select>
        </el-form-item>
        <el-form-item label="数据类型" prop="dataType">
          <el-select v-model="form.dataType" placeholder="选择数据类型" style="width: 100%;">
            <el-option label="比率" value="proportion" />
            <el-option label="均值" value="mean" />
            <el-option label="计数" value="count" />
          </el-select>
        </el-form-item>
        <el-form-item label="单位">
          <el-input v-model="form.unit" placeholder="如：%、元、次" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="form.priority" placeholder="选择优先级" style="width: 100%;">
            <el-option label="最高" value="highest" />
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="阈值配置">
          <el-row :gutter="10">
            <el-col :span="12">
              <el-input-number v-model="form.threshold.warning" :min="0" :max="100" placeholder="警告阈值" style="width: 100%;" />
            </el-col>
            <el-col :span="12">
              <el-input-number v-model="form.threshold.critical" :min="0" :max="100" placeholder="严重阈值" style="width: 100%;" />
            </el-col>
          </el-row>
        </el-form-item>
        <el-form-item label="计算公式">
          <el-input v-model="form.formula" type="textarea" :rows="2" placeholder="可选：输入指标的计算公式" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, TrendCharts, Warning, InfoFilled, Collection } from '@element-plus/icons-vue'
import { useMetricStore } from '@/stores'
import { initMockData } from '@/mock/data'
import type { Metric, MetricType } from '@/types'

const metricStore = useMetricStore()
const activeCategory = ref('all')

const allMetrics = computed(() => metricStore.metrics)
const conversionMetrics = computed(() => metricStore.conversionMetrics)
const riskMetrics = computed(() => metricStore.riskMetrics)
const auxiliaryMetrics = computed(() => metricStore.auxiliaryMetrics)

const filteredMetrics = computed(() => {
  if (activeCategory.value === 'all') return allMetrics.value
  return allMetrics.value.filter(m => m.type === activeCategory.value)
})

const getTypeType = (type: MetricType) => {
  const map: Record<MetricType, string> = {
    conversion: 'success',
    risk: 'danger',
    auxiliary: 'info'
  }
  return map[type]
}

const getTypeText = (type: MetricType) => {
  const map: Record<MetricType, string> = {
    conversion: '转化',
    risk: '风险',
    auxiliary: '辅助'
  }
  return map[type]
}

const getDataTypeText = (type: string) => {
  const map: Record<string, string> = {
    proportion: '比率',
    mean: '均值',
    count: '计数'
  }
  return map[type] || type
}

const getPriorityType = (priority: string) => {
  const map: Record<string, string> = {
    highest: 'danger',
    high: 'warning',
    medium: 'primary',
    low: 'info'
  }
  return map[priority] || 'info'
}

const getPriorityText = (priority: string) => {
  const map: Record<string, string> = {
    highest: '最高',
    high: '高',
    medium: '中',
    low: '低'
  }
  return map[priority] || priority
}

// 对话框
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()
const form = ref({
  id: '',
  name: '',
  description: '',
  type: 'conversion' as MetricType,
  dataType: 'proportion',
  unit: '%',
  priority: 'high' as const,
  threshold: { warning: undefined as number | undefined, critical: undefined as number | undefined },
  formula: ''
})

const rules = {
  name: [{ required: true, message: '请输入指标名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择指标类型', trigger: 'change' }],
  dataType: [{ required: true, message: '请选择数据类型', trigger: 'change' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }]
}

const handleCreate = () => {
  isEdit.value = false
  form.value = {
    id: '',
    name: '',
    description: '',
    type: 'conversion',
    dataType: 'proportion',
    unit: '%',
    priority: 'high',
    threshold: { warning: undefined, critical: undefined },
    formula: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: Metric) => {
  isEdit.value = true
  form.value = { ...row, threshold: { ...row.threshold } }
  dialogVisible.value = true
}

const handleDelete = (row: Metric) => {
  ElMessageBox.confirm(`确定删除指标 "${row.name}" 吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    metricStore.deleteMetric(row.id)
    ElMessage.success('删除成功')
  })
}

const handleSubmit = async () => {
  await formRef.value.validate()
  
  if (isEdit.value) {
    metricStore.updateMetric(form.value.id, form.value)
    ElMessage.success('更新成功')
  } else {
    metricStore.addMetric(form.value)
    ElMessage.success('创建成功')
  }
  
  dialogVisible.value = false
}

onMounted(() => {
  initMockData()
})
</script>

<style scoped lang="scss">
.metrics-page {
  .metric-stat {
    position: relative;
    overflow: hidden;
    
    :deep(.el-card__body) {
      padding: 20px;
    }
    
    .stat-value {
      font-size: 32px;
      font-weight: 600;
      color: #303133;
    }
    
    .stat-label {
      font-size: 14px;
      color: #909399;
      margin-top: 4px;
    }
    
    .stat-icon {
      position: absolute;
      right: 20px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 48px;
      opacity: 0.2;
    }
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .priority-item {
    .priority-title {
      font-weight: 600;
      margin-bottom: 4px;
    }
    
    .priority-desc {
      font-size: 13px;
      color: #606266;
    }
  }
  
  .threshold-info {
    .threshold-section {
      .section-title {
        font-weight: 600;
        margin-bottom: 8px;
        color: #303133;
      }
      
      p, ul {
        font-size: 14px;
        color: #606266;
        line-height: 1.6;
      }
      
      ul {
        padding-left: 20px;
        
        li {
          margin-bottom: 4px;
        }
      }
    }
  }
}
</style>
