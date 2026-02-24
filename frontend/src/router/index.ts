import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue'),
      meta: { public: true }
    },
    {
      path: '/',
      name: 'Layout',
      component: () => import('@/views/Layout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('@/views/Dashboard.vue'),
          meta: { title: '首页', icon: 'HomeFilled' }
        },
        {
          path: 'experiments',
          name: 'ExperimentList',
          component: () => import('@/views/experiment/ExperimentList.vue'),
          meta: { title: '实验管理', icon: 'Aim' }
        },
        {
          path: 'experiments/create',
          name: 'ExperimentCreate',
          component: () => import('@/views/experiment/ExperimentCreate.vue'),
          meta: { title: '创建实验', hideInMenu: true }
        },
        {
          path: 'experiments/:id',
          name: 'ExperimentDetail',
          component: () => import('@/views/experiment/ExperimentDetail.vue'),
          meta: { title: '实验详情', hideInMenu: true }
        },
        {
          path: 'experiments/:id/edit',
          name: 'ExperimentEdit',
          component: () => import('@/views/experiment/ExperimentCreate.vue'),
          meta: { title: '编辑实验', hideInMenu: true }
        },
        {
          path: 'metrics',
          name: 'Metrics',
          component: () => import('@/views/metrics/Metrics.vue'),
          meta: { title: '指标管理', icon: 'TrendCharts' }
        },
        {
          path: 'analysis',
          name: 'Analysis',
          component: () => import('@/views/analysis/Analysis.vue'),
          meta: { title: '数据分析', icon: 'DataAnalysis' }
        },
        {
          path: 'strategy',
          name: 'Strategy',
          component: () => import('@/views/strategy/Strategy.vue'),
          meta: { title: '策略优化', icon: 'MagicStick' }
        },
        {
          path: 'system',
          name: 'System',
          component: () => import('@/views/system/System.vue'),
          meta: { title: '系统管理', icon: 'Setting', adminOnly: true }
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/views/NotFound.vue')
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (!to.meta.public && !userStore.isLoggedIn) {
    next('/login')
    return
  }
  
  if (to.meta.adminOnly && userStore.user?.role !== 'admin') {
    next('/')
    return
  }
  
  next()
})

export default router
