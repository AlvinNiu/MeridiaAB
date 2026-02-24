import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Metric, MetricType } from '@/types'
import { getMetrics } from '@/mock/data'

export const useMetricStore = defineStore('metric', () => {
  // State
  const metrics = ref<Metric[]>(getMetrics())
  
  // Getters
  const conversionMetrics = computed(() => 
    metrics.value.filter(m => m.type === 'conversion')
  )
  
  const riskMetrics = computed(() => 
    metrics.value.filter(m => m.type === 'risk')
  )
  
  const auxiliaryMetrics = computed(() => 
    metrics.value.filter(m => m.type === 'auxiliary')
  )
  
  const getMetricById = (id: string) => {
    return metrics.value.find(m => m.id === id) || null
  }
  
  const getMetricsByIds = (ids: string[]) => {
    return metrics.value.filter(m => ids.includes(m.id))
  }
  
  // Actions
  const addMetric = (metric: Omit<Metric, 'id'>) => {
    const newMetric: Metric = {
      ...metric,
      id: `metric_${Date.now()}`
    }
    metrics.value.push(newMetric)
    return newMetric
  }
  
  const updateMetric = (id: string, data: Partial<Metric>) => {
    const index = metrics.value.findIndex(m => m.id === id)
    if (index === -1) return null
    
    metrics.value[index] = { ...metrics.value[index], ...data }
    return metrics.value[index]
  }
  
  const deleteMetric = (id: string) => {
    const index = metrics.value.findIndex(m => m.id === id)
    if (index === -1) return false
    
    metrics.value.splice(index, 1)
    return true
  }
  
  return {
    metrics,
    conversionMetrics,
    riskMetrics,
    auxiliaryMetrics,
    getMetricById,
    getMetricsByIds,
    addMetric,
    updateMetric,
    deleteMetric
  }
})
