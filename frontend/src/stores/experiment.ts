import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'
import type { Experiment, ExperimentStatus, ExperimentType } from '@/types'
import { memoryStorage, getExperiments } from '@/mock/data'

export const useExperimentStore = defineStore('experiment', () => {
  // State
  const experiments = ref<Experiment[]>(getExperiments())
  const loading = ref(false)
  const currentExperiment = ref<Experiment | null>(null)
  
  // Getters
  const experimentList = computed(() => {
    return [...experiments.value].sort((a, b) => 
      dayjs(b.updatedAt).valueOf() - dayjs(a.updatedAt).valueOf()
    )
  })
  
  const getExperimentsByStatus = (status: ExperimentStatus) => {
    return experimentList.value.filter(e => e.status === status)
  }
  
  const runningExperiments = computed(() => getExperimentsByStatus('running'))
  const pendingExperiments = computed(() => getExperimentsByStatus('pending_review'))
  const endedExperiments = computed(() => 
    experimentList.value.filter(e => e.status === 'ended' || e.status === 'archived')
  )
  
  const getExperimentById = (id: string) => {
    return experiments.value.find(e => e.id === id) || null
  }
  
  // Actions
  const createExperiment = (data: Partial<Experiment>) => {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const newExperiment: Experiment = {
      id: `exp_${uuidv4().slice(0, 8)}`,
      name: data.name || '',
      description: data.description || '',
      type: data.type || 'customer_touch',
      status: 'draft',
      creator: data.creator || '当前用户',
      createdAt: now,
      updatedAt: now,
      duration: data.duration || 14,
      version: 1,
      history: [],
      controlGroup: data.controlGroup || {
        id: `grp_control_${uuidv4().slice(0, 6)}`,
        name: '对照组',
        description: '对照组',
        trafficPercent: 50,
        params: []
      },
      treatmentGroups: data.treatmentGroups || [],
      trafficConfig: data.trafficConfig || {
        diversionType: 'hash',
        whitelist: [],
        blacklist: [],
        segments: []
      },
      targetMetrics: data.targetMetrics || [],
      auxiliaryMetrics: data.auxiliaryMetrics || [],
      circuitBreakerMetrics: data.circuitBreakerMetrics || [],
      sampleSizeConfig: data.sampleSizeConfig
    }
    
    experiments.value.push(newExperiment)
    memoryStorage.experiments = experiments.value
    return newExperiment
  }
  
  const updateExperiment = (id: string, data: Partial<Experiment>) => {
    const index = experiments.value.findIndex(e => e.id === id)
    if (index === -1) return null
    
    const updated = {
      ...experiments.value[index],
      ...data,
      updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      version: experiments.value[index].version + 1
    }
    
    experiments.value[index] = updated
    memoryStorage.experiments = experiments.value
    return updated
  }
  
  const deleteExperiment = (id: string) => {
    const index = experiments.value.findIndex(e => e.id === id)
    if (index === -1) return false
    
    experiments.value.splice(index, 1)
    memoryStorage.experiments = experiments.value
    return true
  }
  
  const changeStatus = (id: string, newStatus: ExperimentStatus, operator?: string) => {
    const experiment = getExperimentById(id)
    if (!experiment) return null
    
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const updates: Partial<Experiment> = { status: newStatus }
    
    // 状态转换逻辑
    if (newStatus === 'running') {
      updates.startTime = now
      updates.endTime = dayjs().add(experiment.duration, 'day').format('YYYY-MM-DD HH:mm:ss')
    }
    
    if (newStatus === 'ended') {
      updates.endTime = now
    }
    
    // 添加历史记录
    const historyEntry = {
      version: experiment.version + 1,
      operator: operator || '当前用户',
      operation: `状态变更: ${getStatusText(experiment.status)} → ${getStatusText(newStatus)}`,
      timestamp: now,
      changes: JSON.stringify(updates)
    }
    
    updates.history = [...experiment.history, historyEntry]
    
    return updateExperiment(id, updates)
  }
  
  const setCurrentExperiment = (id: string | null) => {
    if (!id) {
      currentExperiment.value = null
      return
    }
    currentExperiment.value = getExperimentById(id)
  }
  
  return {
    experiments,
    loading,
    currentExperiment,
    experimentList,
    runningExperiments,
    pendingExperiments,
    endedExperiments,
    getExperimentById,
    createExperiment,
    updateExperiment,
    deleteExperiment,
    changeStatus,
    setCurrentExperiment
  }
})

// 辅助函数
function getStatusText(status: ExperimentStatus): string {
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
