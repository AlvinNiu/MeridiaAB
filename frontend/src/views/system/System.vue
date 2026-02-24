<template>
  <div class="system-page">
    <el-row :gutter="20">
      <!-- 系统状态 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>系统状态</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="系统版本">v1.0.0</el-descriptions-item>
            <el-descriptions-item label="运行状态">
              <el-tag type="success">正常运行</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="实验数量">{{ experiments.length }} 个</el-descriptions-item>
            <el-descriptions-item label="用户数量">{{ users.length }} 人</el-descriptions-item>
            <el-descriptions-item label="数据库状态">
              <el-tag type="success">正常</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="缓存状态">
              <el-tag type="success">正常</el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      
      <!-- 用户管理 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>用户管理</span>
              <el-button type="primary" size="small" :icon="Plus" @click="handleAddUser">
                添加用户
              </el-button>
            </div>
          </template>
          <el-table :data="users" size="small">
            <el-table-column prop="nickname" label="姓名" />
            <el-table-column prop="username" label="用户名" />
            <el-table-column prop="role" label="角色">
              <template #default="{ row }">
                <el-tag size="small" :type="getRoleType(row.role)">
                  {{ getRoleText(row.role) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="handleEditUser(row)">编辑</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 操作日志 -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>操作日志</span>
          <el-button :icon="Refresh" circle @click="refreshLogs" />
        </div>
      </template>
      <el-timeline>
        <el-timeline-item 
          v-for="log in logs" 
          :key="log.id"
          :timestamp="log.timestamp"
          :type="getLogType(log.operation)"
        >
          <div class="log-item">
            <span class="log-operator">{{ log.operator }}</span>
            <span class="log-operation">{{ log.operation }}</span>
            <el-tag size="small" type="info">{{ log.targetType }}</el-tag>
          </div>
        </el-timeline-item>
      </el-timeline>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import { useExperimentStore } from '@/stores'
import { getUsers, initMockData, memoryStorage } from '@/mock/data'
import type { User, UserRole } from '@/types'
import dayjs from 'dayjs'

const experimentStore = useExperimentStore()

const experiments = ref(experimentStore.experiments)
const users = ref<User[]>([])

const logs = ref([
  { id: 'log_001', operator: '张三', operation: '创建实验', targetType: '实验', targetId: 'exp_001', timestamp: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss') },
  { id: 'log_002', operator: '李四', operation: '审核通过', targetType: '实验', targetId: 'exp_002', timestamp: dayjs().subtract(5, 'hour').format('YYYY-MM-DD HH:mm:ss') },
  { id: 'log_003', operator: '王五', operation: '暂停实验', targetType: '实验', targetId: 'exp_001', timestamp: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss') },
  { id: 'log_004', operator: '张三', operation: '导出报告', targetType: '报告', targetId: 'rpt_001', timestamp: dayjs().subtract(2, 'day').format('YYYY-MM-DD HH:mm:ss') }
])

const getRoleType = (role: UserRole) => {
  const map: Record<UserRole, string> = {
    admin: 'danger',
    creator: 'primary',
    analyst: 'success',
    viewer: 'info'
  }
  return map[role]
}

const getRoleText = (role: UserRole) => {
  const map: Record<UserRole, string> = {
    admin: '管理员',
    creator: '实验创建者',
    analyst: '数据分析师',
    viewer: '业务 viewer'
  }
  return map[role]
}

const getLogType = (operation: string) => {
  if (operation.includes('创建')) return 'primary'
  if (operation.includes('审核')) return 'success'
  if (operation.includes('暂停') || operation.includes('删除')) return 'danger'
  return 'info'
}

const handleAddUser = () => {
  ElMessage.info('添加用户功能开发中')
}

const handleEditUser = (user: User) => {
  ElMessage.info(`编辑用户: ${user.nickname}`)
}

const refreshLogs = () => {
  ElMessage.success('日志已刷新')
}

onMounted(() => {
  initMockData()
  users.value = getUsers()
})
</script>

<style scoped lang="scss">
.system-page {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .log-item {
    display: flex;
    align-items: center;
    gap: 12px;
    
    .log-operator {
      font-weight: 500;
      color: #303133;
    }
    
    .log-operation {
      color: #606266;
    }
  }
}
</style>
