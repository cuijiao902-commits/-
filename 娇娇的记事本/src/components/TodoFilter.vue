<template>
  <div class="bg-white border-b border-gray-200 px-4 py-3">
    <div class="flex items-center justify-between">
      <!-- 筛选按钮组 -->
      <div class="flex items-center space-x-1">
        <button
          v-for="filter in filters"
          :key="filter.value"
          @click="$emit('filter-change', filter.value)"
          :class="[
            'px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200',
            activeFilter === filter.value
              ? 'bg-primary-500 text-white'
              : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
          ]"
        >
          {{ filter.label }}
          <span v-if="filter.count !== undefined" class="ml-2 px-2 py-1 text-xs rounded-full"
                :class="activeFilter === filter.value ? 'bg-white/20' : 'bg-gray-200 text-gray-600'">
            {{ filter.count }}
          </span>
        </button>
      </div>
      
      <!-- 统计信息 -->
      <div class="flex items-center space-x-4 text-sm text-gray-500">
        <span v-if="stats.total > 0">
          完成率: {{ stats.completionRate }}%
        </span>
        <span>
          共 {{ stats.total }} 项任务
        </span>
      </div>
    </div>
    
    <!-- 进度条 -->
    <div v-if="stats.total > 0" class="mt-3">
      <div class="w-full bg-gray-200 rounded-full h-2">
        <div 
          class="bg-primary-500 h-2 rounded-full transition-all duration-300"
          :style="{ width: stats.completionRate + '%' }"
        ></div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'TodoFilter',
  emits: ['filter-change'],
  props: {
    activeFilter: {
      type: String,
      default: 'all'
    },
    stats: {
      type: Object,
      default: () => ({
        total: 0,
        completed: 0,
        active: 0,
        completionRate: 0
      })
    }
  },
  setup(props) {
    const filters = computed(() => [
      {
        value: 'all',
        label: '全部',
        count: props.stats.total
      },
      {
        value: 'active',
        label: '待办',
        count: props.stats.active
      },
      {
        value: 'completed',
        label: '已完成',
        count: props.stats.completed
      }
    ])
    
    return {
      filters
    }
  }
}
</script>