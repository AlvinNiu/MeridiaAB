<template>
  <div class="experiment-list">
    <el-card>
      <template #header>
        <div class="header-content">
          <div class="header-left">
            <el-input
              v-model="searchQuery"
              placeholder="搜索实验名称"
              style="width: 300px"
              clearable
              :prefix-icon="Search"
            />
            <el-select v-model="filterType" placeholder="实验类型" clearable style="width: 150px; margin-left: 12px;">
              <el-option label="触客推送" value="customer_touch" />
              <el-option label="营销活动" value="marketing" />
              <el-option label="UI改动" value="ui_change" />
              <el-option label="算法策略" value="algorithm" />
            </el-select>
            <el-select v-model="filterStatus" placeholder="实验状态" clearable style="width: 150px; margin-left: 12px;">
              <el-option label="草稿" value="draft" />
              <el-option label="待审核" value="pending_review" />
              <el-option label="运行中" value="running" />
              <el-option label="已暂停" value="paused" />
              <el-option label="已结束" value="ended" />
              <el-option label="已归档" value="archived" />
            </el-select>
          </div>
          <el-button type="primary" :icon="Plus" @click="handleCreate">
            创建实验
          </el-button>
        </div>
      </template>
      
      <el-table :data="filteredExperiments" v-loading="loading" stripe>
        <el-table-column prop="name" label="实验名称" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <el-link type="primary" @click="viewDetail(row.id)">{{ row.name }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeType(row.type)" size="small">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creator" label="创建人" width="100" />
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="实验组" width="120">
          <template #default="{ row }">
            {{ row.treatmentGroups.length + 1 }} 组
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="viewDetail(row.id)">详情</el-button>
            <el-button 
              link type="primary" 
              size="small" 
              @click="handleEdit(row.id)"
            >
              编辑
            </el-button>
            <el-button 
              v-if="row.status === 'draft'" 
              link type="success" 
              size="small" 
              @click="handleSubmit(row)"
            >
              提交审核
            </el-button>
            <el-button 
              v-if="row.status === 'pending_review' && canReview" 
              link type="warning" 
              size="small" 
              @click="handleReview(row)"
            >
              审核
            </el-button>
            <el-button 
              v-if="row.status === 'running'" 
              link type="danger" 
              size="small" 
              @click="handlePause(row)"
            >
              暂停
            </el-button>
            <el-button 
              v-if="row.status === 'paused'" 
              link type="success" 
              size="small" 
              @click="handleResume(row)"
            >
              恢复
            </el-button>
            <el-button 
              v-if="['running', 'paused'].includes(row.status)" 
              link type="danger" 
              size="small" 
              @click="handleEnd(row)"
            >
              结束
            </el-button>
            <el-button 
              v-if="row.status === 'draft'" 
              link type="danger" 
              size="small" 
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="filteredExperiments.length"
          layout="total, sizes, prev, pager, next"
        />
      </div>
    </el-card>
    
    <!-- 审核对话框 -->
    <el-dialog v-model="reviewDialogVisible" title="实验审核" width="500px">
      <el-form :model="reviewForm" label-width="80px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="reviewForm.result">
            <el-radio label="approve">通过</el-radio>
            <el-radio label="reject">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input 
            v-model="reviewForm.comment" 
            type="textarea" 
            :rows="3"
            placeholder="请输入审核意见"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmReview">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { useExperimentStore, useUserStore } from '@/stores'
import type { Experiment, ExperimentType, ExperimentStatus } from '@/types'
import dayjs from 'dayjs'

const router = useRouter()
const experimentStore = useExperimentStore()
const userStore = useUserStore()

const loading = ref(false)
const searchQuery = ref('')
const filterType = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

const canReview = computed(() => 
  userStore.user?.role === 'admin' || userStore.user?.role === 'analyst'
)

const filteredExperiments = computed(() => {
  let result = experimentStore.experimentList
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(e => 
      e.name.toLowerCase().includes(query) || 
      e.description.toLowerCase().includes(query)
    )
  }
  
  if (filterType.value) {
    result = result.filter(e => e.type === filterType.value)
  }
  
  if (filterStatus.value) {
    result = result.filter(e => e.status === filterStatus.value)
  }
  
  return result
})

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

const getStatusType = (status: ExperimentStatus) => {
  const map: Record<ExperimentStatus, string> = {
    draft: 'info',
    pending_review: 'warning',
    running: 'success',
    paused: 'danger',
    ended: '',
    archived: 'info'
  }
  return map[status]
}

const getStatusText = (status: ExperimentStatus) => {
  const map: Record<ExperimentStatus, string> = {
    draft: '草稿',
    pending_review: '待审核',
    running: '运行中',
    paused: '已暂停',
    ended: '已结束',
    archived: '已归档'
  }
  return map[status]
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const handleCreate = () => {
  router.push('/experiments/create')
}

const viewDetail = (id: string) => {
  router.push(`/experiments/${id}`)
}

const handleEdit = (id: string) => {
  router.push(`/experiments/${id}/edit`)
}

const handleSubmit = (row: Experiment) => {
  ElMessageBox.confirm(`确定提交实验 "${row.name}" 进行审核吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    experimentStore.changeStatus(row.id, 'pending_review')
    ElMessage.success('已提交审核')
  })
}

// 审核
const reviewDialogVisible = ref(false)
const reviewForm = ref({
  result: 'approve',
  comment: ''
})
const currentReviewExperiment = ref<Experiment | null>(null)

const handleReview = (row: Experiment) => {
  currentReviewExperiment.value = row
  reviewDialogVisible.value = true
}

const confirmReview = () => {
  if (!currentReviewExperiment.value) return
  
  const newStatus = reviewForm.value.result === 'approve' ? 'running' : 'draft'
  experimentStore.changeStatus(
    currentReviewExperiment.value.id, 
    newStatus,
    userStore.user?.nickname
  )
  
  ElMessage.success(reviewForm.value.result === 'approve' ? '审核通过' : '已驳回')
  reviewDialogVisible.value = false
  reviewForm.value = { result: 'approve', comment: '' }
}

const handlePause = (row: Experiment) => {
  ElMessageBox.confirm(`确定暂停实验 "${row.name}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    experimentStore.changeStatus(row.id, 'paused')
    ElMessage.success('实验已暂停')
  })
}

const handleResume = (row: Experiment) => {
  experimentStore.changeStatus(row.id, 'running')
  ElMessage.success('实验已恢复')
}

const handleEnd = (row: Experiment) => {
  ElMessageBox.confirm(`确定结束实验 "${row.name}" 吗？结束后无法恢复。`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    experimentStore.changeStatus(row.id, 'ended')
    ElMessage.success('实验已结束')
  })
}

const handleDelete = (row: Experiment) => {
  ElMessageBox.confirm(`确定删除实验 "${row.name}" 吗？此操作不可恢复。`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(() => {
    experimentStore.deleteExperiment(row.id)
    ElMessage.success('删除成功')
  })
}
</script>

<style scoped lang="scss">
.experiment-list {
  .header-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
