<template>
  <div class="analysis-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>实验数据分析</span>
        </div>
      </template>
      
      <!-- 实验选择 -->
      <el-form :model="queryForm" inline>
        <el-form-item label="选择实验">
          <el-select v-model="queryForm.experimentId" placeholder="选择要分析的实验" style="width: 300px;" @change="onExperimentChange">
            <el-option-group label="运行中">
              <el-option 
                v-for="exp in runningExperiments" 
                :key="exp.id" 
                :label="exp.name" 
                :value="exp.id" 
              />
            </el-option-group>
            <el-option-group label="已结束">
              <el-option 
                v-for="exp in endedExperiments" 
                :key="exp.id" 
                :label="exp.name" 
                :value="exp.id" 
              />
            </el-option-group>
          </el-select>
        </el-form-item>
        <el-form-item label="分析维度">
          <el-select v-model="queryForm.dimension" placeholder="选择维度" style="width: 150px;">
            <el-option label="整体" value="overall" />
            <el-option label="年龄段" value="age_group" />
            <el-option label="信用等级" value="credit_level" />
            <el-option label="渠道来源" value="channel" />
            <el-option label="设备类型" value="device_type" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="analyze">分析</el-button>
          <el-button :icon="Download" @click="exportReport">导出报告</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 分析结果 -->
    <template v-if="currentExperiment">
      <!-- 核心指标概览 -->
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="8" v-for="metric in coreMetrics" :key="metric.id">
          <el-card class="metric-card">
            <div class="metric-name">{{ metric.name }}</div>
            <div class="metric-comparison">
              <div class="metric-item">
                <div class="metric-label">对照组</div>
                <div class="metric-value">{{ (metric.controlValue * 100).toFixed(2) }}%</div>
              </div>
              <div class="metric-diff">
                <div class="diff-arrow" :class="metric.diff > 0 ? 'up' : 'down'">
                  <el-icon><component :is="metric.diff > 0 ? 'ArrowUp' : 'ArrowDown'" /></el-icon>
                </div>
                <div class="diff-value" :class="metric.diff > 0 ? 'positive' : 'negative'">
                  {{ metric.diff > 0 ? '+' : '' }}{{ (metric.diff * 100).toFixed(2) }}%
                </div>
              </div>
              <div class="metric-item">
                <div class="metric-label">实验组</div>
                <div class="metric-value highlight">{{ (metric.treatmentValue * 100).toFixed(2) }}%</div>
              </div>
            </div>
            <div class="metric-significance">
              <span>显著性: </span>
              <span class="stars">{{ getSignificanceStars(metric.significance) }}</span>
              <el-tag size="small" :type="getRecommendationType(metric.recommendation)" style="margin-left: 8px;">
                {{ metric.recommendation }}
              </el-tag>
            </div>
          </el-card>
        </el-col>
      </el-row>
      
      <!-- 图表区域 -->
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>指标趋势对比</span>
            </template>
            <v-chart class="chart" :option="trendChartOption" autoresize />
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>累计效果</span>
            </template>
            <v-chart class="chart" :option="cumulativeChartOption" autoresize />
          </el-card>
        </el-col>
      </el-row>
      
      <!-- 多维度分析 -->
      <el-card style="margin-top: 20px;">
        <template #header>
          <div class="card-header">
            <span>多维度交叉分析</span>
            <el-radio-group v-model="dimensionView" size="small">
              <el-radio-button label="table">表格</el-radio-button>
              <el-radio-button label="chart">图表</el-radio-button>
            </el-radio-group>
          </div>
        </template>
        
        <!-- 表格视图 -->
        <el-table v-if="dimensionView === 'table'" :data="dimensionData" border>
          <el-table-column prop="dimension" label="维度值" min-width="150" />
          <el-table-column prop="sampleSize" label="样本量" width="100" />
          <el-table-column label="对照组转化率" width="130">
            <template #default="{ row }">
              {{ (row.controlRate * 100).toFixed(2) }}%
            </template>
          </el-table-column>
          <el-table-column label="实验组转化率" width="130">
            <template #default="{ row }">
              {{ (row.treatmentRate * 100).toFixed(2) }}%
            </template>
          </el-table-column>
          <el-table-column label="提升幅度" width="120">
            <template #default="{ row }">
              <span :class="row.lift > 0 ? 'positive' : 'negative'">
                {{ row.lift > 0 ? '+' : '' }}{{ (row.lift * 100).toFixed(1) }}%
              </span>
            </template>
          </el-table-column>
          <el-table-column label="置信区间" min-width="150">
            <template #default="{ row }">
              [{{ (row.ciLower * 100).toFixed(1) }}%, {{ (row.ciUpper * 100).toFixed(1) }}%]
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 图表视图 -->
        <v-chart v-else class="dimension-chart" :option="dimensionChartOption" autoresize />
      </el-card>
      
      <!-- 风险-收益矩阵 -->
      <el-card style="margin-top: 20px;">
        <template #header>
          <span>风险-收益矩阵</span>
        </template>
        <div class="risk-return-matrix">
          <v-chart class="matrix-chart" :option="matrixChartOption" autoresize />
          <div class="matrix-legend">
            <div class="quadrant q1">
              <div class="q-title">高收益 低风险</div>
              <div class="q-desc">✓ 推荐全量发布</div>
            </div>
            <div class="quadrant q2">
              <div class="q-title">高收益 高风险</div>
              <div class="q-desc">⚠ 需要权衡</div>
            </div>
            <div class="quadrant q3">
              <div class="q-title">低收益 低风险</div>
              <div class="q-desc">→ 收益有限</div>
            </div>
            <div class="quadrant q4">
              <div class="q-title">低收益 高风险</div>
              <div class="q-desc">✗ 不建议发布</div>
            </div>
          </div>
        </div>
      </el-card>
      
      <!-- 分析结论 -->
      <el-card style="margin-top: 20px;">
        <template #header>
          <span>分析结论与建议</span>
        </template>
        <div class="conclusion">
          <el-alert
            :title="analysisResult.title"
            :type="analysisResult.type"
            :description="analysisResult.description"
            show-icon
            :closable="false"
          />
          <div class="suggestions">
            <div class="suggestion-title">操作建议：</div>
            <ol>
              <li v-for="(item, index) in analysisResult.suggestions" :key="index">
                {{ item }}
              </li>
            </ol>
          </div>
        </div>
      </el-card>
    </template>
    
    <el-empty v-else description="请选择要分析的实验" style="margin-top: 40px;" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Download, ArrowUp, ArrowDown } from '@element-plus/icons-vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, ScatterChart } from 'echarts/charts'
import { 
  GridComponent, TooltipComponent, LegendComponent, TitleComponent,
  MarkLineComponent, MarkAreaComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import { useExperimentStore, useMetricStore } from '@/stores'
import { generateMockStats, generateMockDimensionAnalysis, initMockData } from '@/mock/data'
import type { Experiment } from '@/types'
import dayjs from 'dayjs'

use([CanvasRenderer, LineChart, BarChart, ScatterChart, GridComponent, 
     TooltipComponent, LegendComponent, TitleComponent, MarkLineComponent, MarkAreaComponent])

const experimentStore = useExperimentStore()
const metricStore = useMetricStore()

const queryForm = ref({
  experimentId: '',
  dimension: 'overall'
})

const dimensionView = ref('table')
const currentExperiment = ref<Experiment | null>(null)

const runningExperiments = computed(() => experimentStore.runningExperiments)
const endedExperiments = computed(() => experimentStore.endedExperiments)

// 模拟核心指标数据
const coreMetrics = ref<any[]>([])
const dimensionData = ref<any[]>([])

const onExperimentChange = (id: string) => {
  currentExperiment.value = experimentStore.getExperimentById(id)
  analyze()
}

const analyze = () => {
  if (!queryForm.value.experimentId) {
    ElMessage.warning('请选择实验')
    return
  }
  
  // 生成模拟统计数据
  const stats = generateMockStats(queryForm.value.experimentId)
  coreMetrics.value = stats.map(s => ({
    id: s.metricId,
    name: metricStore.getMetricById(s.metricId)?.name || s.metricId,
    controlValue: s.controlValue,
    treatmentValue: s.treatmentValue,
    diff: s.relativeDiff,
    significance: s.significanceStars,
    recommendation: s.significanceStars >= 2 ? '推荐发布' : (s.significanceStars >= 1 ? '继续观察' : '效果不明显')
  }))
  
  // 生成维度分析数据
  const dimAnalysis = generateMockDimensionAnalysis()
  if (dimAnalysis.length > 0) {
    dimensionData.value = dimAnalysis[0].segments.map(s => ({
      dimension: s.value,
      sampleSize: s.sampleSize,
      controlRate: s.controlRate,
      treatmentRate: s.treatmentRate,
      lift: s.lift,
      ciLower: s.lift - 0.05,
      ciUpper: s.lift + 0.05
    }))
  }
}

const exportReport = () => {
  ElMessage.success('报告导出成功')
}

const getSignificanceStars = (stars: number) => {
  if (stars === 0) return 'ns'
  return '★'.repeat(stars)
}

const getRecommendationType = (rec: string) => {
  if (rec.includes('推荐')) return 'success'
  if (rec.includes('观察')) return 'warning'
  return 'info'
}

// 图表配置
const trendChartOption = computed(() => {
  const dates = []
  const controlData = []
  const treatmentData = []
  
  for (let i = 0; i < 14; i++) {
    dates.push(dayjs().subtract(13 - i, 'day').format('MM-DD'))
    controlData.push(0.72 + Math.random() * 0.04)
    treatmentData.push(0.76 + Math.random() * 0.04)
  }
  
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['对照组', '实验组'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value', min: 0.65, max: 0.85, axisLabel: { formatter: '{value}%' } },
    series: [
      { name: '对照组', type: 'line', data: controlData, smooth: true, symbol: 'none' },
      { name: '实验组', type: 'line', data: treatmentData, smooth: true, symbol: 'none' }
    ]
  }
})

const cumulativeChartOption = computed(() => {
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['对照组累计', '实验组累计'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
    xAxis: { type: 'category', data: ['Day1', 'Day3', 'Day5', 'Day7', 'Day10', 'Day14'] },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}' } },
    series: [
      { name: '对照组累计', type: 'bar', data: [120, 380, 650, 920, 1350, 1890] },
      { name: '实验组累计', type: 'bar', data: [135, 425, 720, 1020, 1480, 2050] }
    ]
  }
})

const dimensionChartOption = computed(() => {
  const categories = dimensionData.value.map(d => d.dimension)
  const controlData = dimensionData.value.map(d => (d.controlRate * 100).toFixed(2))
  const treatmentData = dimensionData.value.map(d => (d.treatmentRate * 100).toFixed(2))
  
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['对照组', '实验组'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
    xAxis: { type: 'category', data: categories },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
    series: [
      { name: '对照组', type: 'bar', data: controlData },
      { name: '实验组', type: 'bar', data: treatmentData }
    ]
  }
})

const matrixChartOption = computed(() => {
  return {
    tooltip: {
      formatter: (param: any) => {
        return `${param.data[3]}<br/>收益: ${(param.data[0] * 100).toFixed(1)}%<br/>风险: ${(param.data[1] * 100).toFixed(1)}%`
      }
    },
    grid: { left: '10%', right: '10%', top: '10%', bottom: '10%' },
    xAxis: { 
      name: '相对收益', 
      nameLocation: 'middle',
      nameGap: 25,
      min: -0.1, 
      max: 0.2,
      axisLabel: { formatter: (v: number) => `${(v * 100).toFixed(0)}%` }
    },
    yAxis: { 
      name: '风险变化',
      nameLocation: 'middle',
      nameGap: 35,
      min: -0.1, 
      max: 0.1,
      axisLabel: { formatter: (v: number) => `${(v * 100).toFixed(0)}%` }
    },
    series: [{
      type: 'scatter',
      symbolSize: 20,
      data: [
        [0.061, 0.01, 1, '当前实验'],
        [0.03, -0.02, 2, '历史平均'],
        [0.08, 0.03, 3, '最佳实验']
      ],
      itemStyle: {
        color: (params: any) => ['#409eff', '#67c23a', '#e6a23c'][params.data[2] - 1]
      }
    }],
    markLine: {
      silent: true,
      lineStyle: { type: 'solid', color: '#ccc' },
      data: [
        { xAxis: 0 },
        { yAxis: 0 }
      ]
    }
  }
})

const analysisResult = computed(() => {
  const hasPositive = coreMetrics.value.some(m => m.diff > 0 && m.significance >= 2)
  const hasRisk = coreMetrics.value.some(m => m.diff < 0 && m.name.includes('逾期'))
  
  if (hasPositive && !hasRisk) {
    return {
      title: '实验效果显著，建议发布',
      type: 'success' as const,
      description: '核心指标有显著提升，且风险指标无恶化，整体实验效果良好。',
      suggestions: [
        '建议全量发布实验组策略',
        '持续监控核心指标变化',
        '记录实验经验，沉淀最佳实践'
      ]
    }
  } else if (hasPositive && hasRisk) {
    return {
      title: '效果与风险并存，需要权衡',
      type: 'warning' as const,
      description: '核心指标有提升，但风险指标有所恶化，需要谨慎评估。',
      suggestions: [
        '分析风险指标恶化的具体原因',
        '考虑调整实验策略降低风险',
        '延长实验周期观察长期影响'
      ]
    }
  } else {
    return {
      title: '实验效果不明显',
      type: 'info' as const,
      description: '核心指标无显著变化，实验组与对照组差异不大。',
      suggestions: [
        '检查实验设计是否存在问题',
        '考虑调整实验变量或流量分配',
        '评估是否继续实验或终止'
      ]
    }
  }
})

onMounted(() => {
  initMockData()
})
</script>

<style scoped lang="scss">
.analysis-page {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .metric-card {
    .metric-name {
      font-size: 14px;
      color: #909399;
      margin-bottom: 16px;
    }
    
    .metric-comparison {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      
      .metric-item {
        text-align: center;
        
        .metric-label {
          font-size: 12px;
          color: #909399;
          margin-bottom: 4px;
        }
        
        .metric-value {
          font-size: 24px;
          font-weight: 600;
          color: #606266;
          
          &.highlight {
            color: #409eff;
          }
        }
      }
      
      .metric-diff {
        text-align: center;
        
        .diff-arrow {
          font-size: 20px;
          margin-bottom: 4px;
          
          &.up { color: #67c23a; }
          &.down { color: #f56c6c; }
        }
        
        .diff-value {
          font-size: 14px;
          font-weight: 600;
          
          &.positive { color: #67c23a; }
          &.negative { color: #f56c6c; }
        }
      }
    }
    
    .metric-significance {
      font-size: 13px;
      color: #606266;
      
      .stars {
        color: #f7ba2a;
      }
    }
  }
  
  .chart {
    height: 300px;
  }
  
  .dimension-chart {
    height: 350px;
  }
  
  .positive {
    color: #67c23a;
  }
  
  .negative {
    color: #f56c6c;
  }
  
  .risk-return-matrix {
    display: flex;
    gap: 20px;
    
    .matrix-chart {
      flex: 1;
      height: 350px;
    }
    
    .matrix-legend {
      width: 200px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      
      .quadrant {
        padding: 12px;
        border-radius: 8px;
        border: 2px solid;
        
        &.q1 { border-color: #67c23a; background: #f0f9eb; }
        &.q2 { border-color: #e6a23c; background: #fdf6ec; }
        &.q3 { border-color: #909399; background: #f4f4f5; }
        &.q4 { border-color: #f56c6c; background: #fef0f0; }
        
        .q-title {
          font-weight: 600;
          font-size: 14px;
          margin-bottom: 4px;
        }
        
        .q-desc {
          font-size: 13px;
          color: #606266;
        }
      }
    }
  }
  
  .conclusion {
    .suggestions {
      margin-top: 20px;
      padding: 16px;
      background: #f5f7fa;
      border-radius: 8px;
      
      .suggestion-title {
        font-weight: 600;
        margin-bottom: 12px;
      }
      
      ol {
        padding-left: 20px;
        
        li {
          margin-bottom: 8px;
          color: #606266;
        }
      }
    }
  }
}
</style>
