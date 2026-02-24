<template>
  <div class="traffic-config">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>流量分配配置</span>
          <el-button type="primary" :icon="Refresh" @click="refreshCache">
            刷新缓存
          </el-button>
        </div>
      </template>
      
      <el-alert
        title="流量分配说明"
        description="本页面用于配置实验的流量分配策略。支持Hash分流、分层抽样和时间轮转三种算法。白名单用户优先分配，黑名单用户被排除。"
        type="info"
        show-icon
        :closable="false"
        style="margin-bottom: 20px;"
      />
      
      <el-row :gutter="20">
        <!-- 分流算法说明 -->
        <el-col :span="8" v-for="algo in algorithms" :key="algo.type">
          <el-card class="algo-card" :class="{ active: selectedAlgo === algo.type }" @click="selectedAlgo = algo.type">
            <template #header>
              <div class="algo-header">
                <el-icon size="24" :color="algo.color"><component :is="algo.icon" /></el-icon>
                <span class="algo-name">{{ algo.name }}</span>
              </div>
            </template>
            <div class="algo-desc">{{ algo.description }}</div>
            <div class="algo-usecase">
              <el-tag size="small" :type="algo.tagType">{{ algo.usecase }}</el-tag>
            </div>
          </el-card>
        </el-col>
      </el-row>
      
      <el-divider />
      
      <!-- 实验流量分配 -->
      <div class="section-title">运行中实验流量分配</div>
      
      <el-table :data="runningExperiments" v-loading="loading" border>
        <el-table-column prop="name" label="实验名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeType(row.type)" size="small">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="分流算法" width="120">
          <template #default="{ row }">
            {{ getDiversionText(row.trafficConfig.diversionType) }}
          </template>
        </el-table-column>
        <el-table-column label="实验组配置" min-width="250">
          <template #default="{ row }">
            <div class="traffic-bars">
              <div class="traffic-bar control" :style="{ width: row.controlGroup.trafficPercent + '%' }">
                对照 {{ row.controlGroup.trafficPercent }}%
              </div>
              <div 
                v-for="group in row.treatmentGroups" 
                :key="group.id"
                class="traffic-bar treatment"
                :style="{ width: group.trafficPercent + '%' }"
              >
                {{ group.name.slice(0, 4) }} {{ group.trafficPercent }}%
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="白名单" width="100">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.trafficConfig.whitelist.length }} 人</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="黑名单" width="100">
          <template #default="{ row }">
            <el-tag size="small" type="danger">{{ row.trafficConfig.blacklist.length }} 人</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="editTraffic(row)">配置</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-empty v-if="!runningExperiments.length" description="暂无运行中实验" />
    </el-card>
    
    <!-- 流量模拟测试 -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>流量分配模拟</span>
        </div>
      </template>
      
      <el-form :model="testForm" inline>
        <el-form-item label="用户ID">
          <el-input v-model="testForm.userId" placeholder="输入用户ID" style="width: 200px;" />
        </el-form-item>
        <el-form-item label="选择实验">
          <el-select v-model="testForm.experimentId" placeholder="选择实验" style="width: 200px;">
            <el-option 
              v-for="exp in runningExperiments" 
              :key="exp.id" 
              :label="exp.name" 
              :value="exp.id" 
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="simulateTraffic">模拟分配</el-button>
        </el-form-item>
      </el-form>
      
      <div v-if="testResult" class="test-result">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="用户ID">{{ testForm.userId }}</el-descriptions-item>
          <el-descriptions-item label="分配实验">{{ testResult.experimentName }}</el-descriptions-item>
          <el-descriptions-item label="分配组">
            <el-tag :type="testResult.isControl ? 'info' : 'success'">
              {{ testResult.groupName }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="Hash值">{{ testResult.hashValue }}</el-descriptions-item>
          <el-descriptions-item label="分配逻辑" :span="2">{{ testResult.logic }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-card>
    
    <!-- 编辑流量配置对话框 -->
    <el-dialog v-model="editDialogVisible" title="编辑流量配置" width="600px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="白名单">
          <el-input 
            v-model="editForm.whitelist" 
            type="textarea" 
            :rows="4"
            placeholder="用户ID:组ID，每行一个"
          />
        </el-form-item>
        <el-form-item label="黑名单">
          <el-input 
            v-model="editForm.blacklist" 
            type="textarea" 
            :rows="3"
            placeholder="用户ID，每行一个"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTrafficConfig">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Link, Histogram, Timer } from '@element-plus/icons-vue'
import { useExperimentStore } from '@/stores'
import type { Experiment, ExperimentType } from '@/types'
import { MurmurHash3 } from '@/utils/hash'

const experimentStore = useExperimentStore()
const loading = ref(false)
const selectedAlgo = ref('hash')

const algorithms = [
  {
    type: 'hash',
    name: 'Hash分流',
    icon: 'Link',
    color: '#409eff',
    tagType: 'primary',
    description: '基于用户ID进行MurmurHash3哈希计算，保证同一用户始终进入同一实验组',
    usecase: '标准AB测试、长期追踪'
  },
  {
    type: 'stratified',
    name: '分层抽样',
    icon: 'Histogram',
    color: '#67c23a',
    tagType: 'success',
    description: '按关键变量（如信用分等级）分层，每层内进行随机分配，保证组间均衡',
    usecase: '用户异质性高的场景'
  },
  {
    type: 'time_rotation',
    name: '时间轮转',
    icon: 'Timer',
    color: '#e6a23c',
    tagType: 'warning',
    description: '按时间窗口轮转分配，如每小时切换一次实验组',
    usecase: '时间敏感实验'
  }
]

const runningExperiments = computed(() => experimentStore.runningExperiments)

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

const getDiversionText = (type: string) => {
  const map: Record<string, string> = {
    hash: 'Hash',
    stratified: '分层',
    time_rotation: '时间'
  }
  return map[type] || type
}

const refreshCache = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('缓存已刷新')
  }, 500)
}

// 编辑流量配置
const editDialogVisible = ref(false)
const editForm = ref({
  experimentId: '',
  whitelist: '',
  blacklist: ''
})

const editTraffic = (row: Experiment) => {
  editForm.value.experimentId = row.id
  editForm.value.whitelist = row.trafficConfig.whitelist.map(w => `${w.userId}:${w.groupId}`).join('\n')
  editForm.value.blacklist = row.trafficConfig.blacklist.join('\n')
  editDialogVisible.value = true
}

const saveTrafficConfig = () => {
  const exp = experimentStore.getExperimentById(editForm.value.experimentId)
  if (!exp) return
  
  const whitelist = editForm.value.whitelist.split('\n').filter(Boolean).map(line => {
    const [userId, groupId] = line.split(':')
    return { userId: userId.trim(), groupId: (groupId || 'grp_control').trim() }
  })
  
  const blacklist = editForm.value.blacklist.split('\n').filter(Boolean).map(id => id.trim())
  
  experimentStore.updateExperiment(editForm.value.experimentId, {
    trafficConfig: {
      ...exp.trafficConfig,
      whitelist,
      blacklist
    }
  })
  
  ElMessage.success('配置已保存')
  editDialogVisible.value = false
}

// 流量模拟
const testForm = ref({
  userId: 'user_12345',
  experimentId: ''
})

const testResult = ref<any>(null)

const simulateTraffic = () => {
  if (!testForm.value.userId || !testForm.value.experimentId) {
    ElMessage.warning('请输入用户ID并选择实验')
    return
  }
  
  const exp = experimentStore.getExperimentById(testForm.value.experimentId)
  if (!exp) return
  
  // 检查白名单
  const whitelistEntry = exp.trafficConfig.whitelist.find(w => w.userId === testForm.value.userId)
  if (whitelistEntry) {
    const group = [...exp.treatmentGroups, exp.controlGroup].find(g => g.id === whitelistEntry.groupId)
    testResult.value = {
      experimentName: exp.name,
      groupName: group?.name || whitelistEntry.groupId,
      isControl: whitelistEntry.groupId === exp.controlGroup.id,
      hashValue: '-',
      logic: '白名单优先分配'
    }
    return
  }
  
  // 检查黑名单
  if (exp.trafficConfig.blacklist.includes(testForm.value.userId)) {
    testResult.value = {
      experimentName: '未分配',
      groupName: '-',
      isControl: false,
      hashValue: '-',
      logic: '用户在黑名单中，不参与实验'
    }
    return
  }
  
  // Hash计算
  const hashInput = `${testForm.value.userId}:${exp.id}`
  const hashValue = MurmurHash3(hashInput)
  const hashPercent = (hashValue % 100 + 100) % 100
  
  // 确定分组
  let cumulative = 0
  let assignedGroup = exp.controlGroup
  let isControl = true
  
  for (const group of exp.treatmentGroups) {
    if (hashPercent >= cumulative && hashPercent < cumulative + group.trafficPercent) {
      assignedGroup = group
      isControl = false
      break
    }
    cumulative += group.trafficPercent
  }
  
  testResult.value = {
    experimentName: exp.name,
    groupName: assignedGroup.name,
    isControl,
    hashValue: hashValue.toString(),
    logic: `Hash(${hashInput}) % 100 = ${hashPercent % 100} → 落在${assignedGroup.name}区间`
  }
}
</script>

<style scoped lang="scss">
.traffic-config {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .algo-card {
    cursor: pointer;
    transition: all 0.3s;
    
    &:hover, &.active {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    
    &.active {
      border-color: #409eff;
    }
    
    .algo-header {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .algo-name {
        font-weight: 600;
        font-size: 16px;
      }
    }
    
    .algo-desc {
      font-size: 13px;
      color: #606266;
      line-height: 1.6;
      margin-bottom: 12px;
      min-height: 60px;
    }
  }
  
  .section-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
  }
  
  .traffic-bars {
    display: flex;
    height: 32px;
    border-radius: 4px;
    overflow: hidden;
    
    .traffic-bar {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      color: #fff;
      white-space: nowrap;
      overflow: hidden;
      
      &.control {
        background: #909399;
      }
      
      &.treatment {
        background: #409eff;
        
        &:nth-child(2) { background: #67c23a; }
        &:nth-child(3) { background: #e6a23c; }
        &:nth-child(4) { background: #f56c6c; }
      }
    }
  }
  
  .test-result {
    margin-top: 20px;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 8px;
  }
}
</style>
