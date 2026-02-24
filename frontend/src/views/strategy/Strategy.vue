<template>
  <div class="strategy-page">
    <el-row :gutter="20">
      <!-- 策略模板库 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>策略模板库</span>
              <el-button type="primary" :icon="Plus" size="small" @click="handleCreateTemplate">
                新建模板
              </el-button>
            </div>
          </template>
          
          <el-input
            v-model="templateSearch"
            placeholder="搜索模板"
            :prefix-icon="Search"
            clearable
            style="margin-bottom: 16px;"
          />
          
          <div class="template-list">
            <el-card 
              v-for="tpl in filteredTemplates" 
              :key="tpl.id"
              class="template-item"
              :class="{ active: selectedTemplate?.id === tpl.id }"
              shadow="hover"
              @click="selectTemplate(tpl)"
            >
              <div class="template-header">
                <el-tag :type="getTypeType(tpl.type)" size="small">{{ getTypeText(tpl.type) }}</el-tag>
                <span class="template-name">{{ tpl.name }}</span>
              </div>
              <div class="template-desc">{{ tpl.description }}</div>
              <div class="template-meta">
                <el-tag size="small" type="info">{{ tpl.defaultConfig.duration }}天</el-tag>
                <el-tag size="small" type="success">{{ tpl.defaultConfig.metrics.length }}个指标</el-tag>
              </div>
            </el-card>
          </div>
        </el-card>
      </el-col>
      
      <!-- 模板详情 -->
      <el-col :span="12">
        <el-card v-if="selectedTemplate">
          <template #header>
            <div class="card-header">
              <span>模板详情</span>
              <el-button type="primary" @click="useTemplate">
                使用此模板创建实验
              </el-button>
            </div>
          </template>
          
          <el-descriptions :column="1" border>
            <el-descriptions-item label="模板名称">{{ selectedTemplate.name }}</el-descriptions-item>
            <el-descriptions-item label="适用场景">
              <el-tag 
                v-for="scene in selectedTemplate.applicableScenarios" 
                :key="scene"
                size="small"
                style="margin-right: 8px;"
              >
                {{ scene }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="默认配置">
              <div>实验周期: {{ selectedTemplate.defaultConfig.duration }} 天</div>
              <div>流量占比: {{ selectedTemplate.defaultConfig.trafficPercent }}%</div>
            </el-descriptions-item>
            <el-descriptions-item label="默认指标">
              <el-tag 
                v-for="metricId in selectedTemplate.defaultConfig.metrics" 
                :key="metricId"
                size="small"
                style="margin-right: 8px; margin-bottom: 4px;"
              >
                {{ getMetricName(metricId) }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
          
          <el-divider />
          
          <div class="template-section">
            <div class="section-title">最佳实践</div>
            <p class="section-content">{{ selectedTemplate.bestPractices }}</p>
          </div>
          
          <div class="template-section">
            <div class="section-title">注意事项</div>
            <p class="section-content">{{ selectedTemplate.pitfalls }}</p>
          </div>
          
          <div class="template-section">
            <div class="section-title">效果基准</div>
            <el-alert :title="selectedTemplate.benchmarkEffect" type="success" :closable="false" />
          </div>
        </el-card>
        
        <el-empty v-else description="请选择模板查看详情" style="height: 400px;" />
      </el-col>
    </el-row>
    
    <!-- 发布管理 -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>灰度发布管理</span>
        </div>
      </template>
      
      <el-table :data="releaseList" border>
        <el-table-column prop="experimentName" label="实验名称" min-width="200" />
        <el-table-column prop="currentStage" label="当前阶段" width="120">
          <template #default="{ row }">
            <el-tag :type="getStageType(row.currentStage)">{{ row.currentStage }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="trafficPercent" label="流量占比" width="100">
          <template #default="{ row }">
            {{ row.trafficPercent }}%
          </template>
        </el-table-column>
        <el-table-column label="发布进度" min-width="200">
          <template #default="{ row }">
            <el-steps :active="getStageIndex(row.currentStage)" simple>
              <el-step title="5%" />
              <el-step title="20%" />
              <el-step title="50%" />
              <el-step title="100%" />
            </el-steps>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'running' ? 'success' : 'info'" size="small">
              {{ row.status === 'running' ? '进行中' : '已暂停' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button 
              v-if="row.currentStage !== '100%' && row.status === 'running'" 
              type="primary" 
              size="small"
              @click="promoteStage(row)"
            >
              升级
            </el-button>
            <el-button 
              v-if="row.status === 'running'" 
              type="danger" 
              size="small"
              @click="pauseRelease(row)"
            >
              暂停
            </el-button>
            <el-button 
              v-else 
              type="success" 
              size="small"
              @click="resumeRelease(row)"
            >
              恢复
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 自动优化规则 -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>自动优化规则</span>
          <el-switch v-model="autoOptimizeEnabled" active-text="启用" />
        </div>
      </template>
      
      <el-table :data="autoRules" border>
        <el-table-column prop="name" label="规则名称" min-width="200" />
        <el-table-column prop="condition" label="触发条件" min-width="250">
          <template #default="{ row }">
            <el-tag size="small">{{ row.condition }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="action" label="执行动作" min-width="200">
          <template #default="{ row }">
            {{ row.action }}
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="80">
          <template #default="{ row }">
            <el-switch v-model="row.enabled" size="small" />
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { getTemplates, initMockData } from '@/mock/data'
import { useMetricStore } from '@/stores'
import type { StrategyTemplate, ExperimentType } from '@/types'

const router = useRouter()
const metricStore = useMetricStore()

const templates = ref<StrategyTemplate[]>([])
const templateSearch = ref('')
const selectedTemplate = ref<StrategyTemplate | null>(null)
const autoOptimizeEnabled = ref(true)

const filteredTemplates = computed(() => {
  if (!templateSearch.value) return templates.value
  const query = templateSearch.value.toLowerCase()
  return templates.value.filter(t => 
    t.name.toLowerCase().includes(query) || 
    t.description.toLowerCase().includes(query)
  )
})

const releaseList = ref([
  { id: 'rel_001', experimentName: '还款提醒_短信文案_提升还款率', currentStage: '20%', trafficPercent: 20, status: 'running' },
  { id: 'rel_002', experimentName: '营销_首页弹窗_提升响应率', currentStage: '5%', trafficPercent: 5, status: 'paused' }
])

const autoRules = ref([
  { id: 'rule_001', name: '样本达标自动推荐', condition: '样本量达标 + P<0.05', action: '推荐全量发布', enabled: true },
  { id: 'rule_002', name: '效果不显著提醒', condition: '样本量达标 + P≥0.05', action: '建议继续观察或终止', enabled: true },
  { id: 'rule_003', name: '熔断自动暂停', condition: '熔断指标超过阈值', action: '自动暂停实验并告警', enabled: true },
  { id: 'rule_004', name: '周期结束报告', condition: '实验周期到期', action: '生成最终报告', enabled: false }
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
    customer_touch: '触客',
    marketing: '营销',
    ui_change: 'UI',
    algorithm: '算法'
  }
  return map[type]
}

const getMetricName = (id: string) => {
  return metricStore.getMetricById(id)?.name || id
}

const getStageType = (stage: string) => {
  const map: Record<string, string> = {
    '5%': 'info',
    '20%': 'warning',
    '50%': 'primary',
    '100%': 'success'
  }
  return map[stage] || 'info'
}

const getStageIndex = (stage: string) => {
  const map: Record<string, number> = {
    '5%': 1,
    '20%': 2,
    '50%': 3,
    '100%': 4
  }
  return map[stage] || 0
}

const selectTemplate = (tpl: StrategyTemplate) => {
  selectedTemplate.value = tpl
}

const useTemplate = () => {
  if (!selectedTemplate.value) return
  router.push({
    path: '/experiments/create',
    query: { template: selectedTemplate.value.id }
  })
}

const handleCreateTemplate = () => {
  ElMessage.info('新建模板功能开发中')
}

const promoteStage = (row: any) => {
  const stages = ['5%', '20%', '50%', '100%']
  const currentIndex = stages.indexOf(row.currentStage)
  if (currentIndex < stages.length - 1) {
    row.currentStage = stages[currentIndex + 1]
    row.trafficPercent = parseInt(row.currentStage)
    ElMessage.success(`已升级至 ${row.currentStage} 流量`)
  }
}

const pauseRelease = (row: any) => {
  row.status = 'paused'
  ElMessage.success('灰度发布已暂停')
}

const resumeRelease = (row: any) => {
  row.status = 'running'
  ElMessage.success('灰度发布已恢复')
}

onMounted(() => {
  initMockData()
  templates.value = getTemplates()
  if (templates.value.length > 0) {
    selectedTemplate.value = templates.value[0]
  }
})
</script>

<style scoped lang="scss">
.strategy-page {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .template-list {
    max-height: 500px;
    overflow-y: auto;
    
    .template-item {
      margin-bottom: 12px;
      cursor: pointer;
      transition: all 0.3s;
      
      &:hover, &.active {
        border-color: #409eff;
      }
      
      :deep(.el-card__body) {
        padding: 16px;
      }
      
      .template-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 8px;
        
        .template-name {
          font-weight: 600;
          color: #303133;
        }
      }
      
      .template-desc {
        font-size: 13px;
        color: #606266;
        margin-bottom: 12px;
        line-height: 1.5;
      }
      
      .template-meta {
        display: flex;
        gap: 8px;
      }
    }
  }
  
  .template-section {
    margin-bottom: 20px;
    
    .section-title {
      font-weight: 600;
      color: #303133;
      margin-bottom: 8px;
    }
    
    .section-content {
      font-size: 14px;
      color: #606266;
      line-height: 1.6;
    }
  }
}
</style>
