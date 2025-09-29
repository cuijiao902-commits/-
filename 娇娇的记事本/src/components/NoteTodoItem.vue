<template>
  <div 
    :class="[
      'card p-3 mb-2 cursor-pointer transition-all duration-200 hover:shadow-md',
      note.completed ? 'bg-green-50 border-green-200' : 'hover:bg-gray-50'
    ]"
    @click="$emit('select')"
  >
    <div class="flex items-start space-x-3">
      <!-- 完成状态复选框 -->
      <button
        @click.stop="$emit('toggle-complete', note.id)"
        :class="[
          'flex-shrink-0 w-5 h-5 rounded border-2 transition-all duration-200 flex items-center justify-center mt-0.5',
          note.completed 
            ? 'bg-green-500 border-green-500 text-white' 
            : 'border-gray-300 hover:border-green-400'
        ]"
      >
        <svg 
          v-if="note.completed" 
          class="w-3 h-3" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
        </svg>
      </button>

      <!-- 内容区域 -->
      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between mb-1">
          <h4 
            :class="[
              'font-medium text-sm flex-1 mr-2',
              note.completed ? 'text-green-700 line-through' : 'text-gray-900'
            ]"
          >
            {{ note.title || '无标题' }}
          </h4>
          
          <!-- 紧急程度指示器 -->
          <span 
            v-if="!note.completed"
            :class="[
              'flex-shrink-0 w-2 h-2 rounded-full',
              urgencyColor
            ]"
            :title="urgencyText"
          ></span>
        </div>

        <!-- 内容预览 -->
        <p 
          v-if="contentPreview"
          :class="[
            'text-xs mb-2 line-clamp-1',
            note.completed ? 'text-green-600' : 'text-gray-600'
          ]"
        >
          {{ contentPreview }}
        </p>

        <!-- 底部信息 -->
        <div class="flex items-center justify-between text-xs">
          <div class="flex items-center space-x-2">
            <!-- 标签 -->
            <div v-if="note.tags && note.tags.length > 0" class="flex space-x-1">
              <span 
                v-for="tag in note.tags.slice(0, 2)"
                :key="tag"
                :class="[
                  'px-1 py-0.5 rounded text-xs',
                  note.completed 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-gray-100 text-gray-600'
                ]"
              >
                #{{ tag }}
              </span>
              <span v-if="note.tags.length > 2" class="text-gray-400">
                +{{ note.tags.length - 2 }}
              </span>
            </div>
          </div>
          
          <!-- 时间 -->
          <span 
            :class="[
              note.completed ? 'text-green-500' : 'text-gray-500'
            ]"
            :title="formatFullDate(note.updatedAt || note.createdAt)"
          >
            {{ formatRelativeTime(note.updatedAt || note.createdAt) }}
          </span>
        </div>
      </div>
    </div>

    <!-- 完成时间提示 -->
    <div v-if="note.completed && note.completedAt" class="mt-2 pt-2 border-t border-green-200">
      <p class="text-xs text-green-600 flex items-center">
        <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
        </svg>
        完成于 {{ formatRelativeTime(note.completedAt) }}
      </p>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'NoteTodoItem',
  props: {
    note: {
      type: Object,
      required: true
    }
  },
  emits: ['select', 'toggle-complete'],
  setup(props) {
    const contentPreview = computed(() => {
      if (!props.note.content) return ''
      return props.note.content.replace(/\n/g, ' ').substring(0, 60)
    })

    const urgencyColor = computed(() => {
      switch (props.note.urgency) {
        case 'high': return 'bg-red-500'
        case 'medium': return 'bg-yellow-500'
        case 'low': return 'bg-green-500'
        default: return 'bg-gray-300'
      }
    })

    const urgencyText = computed(() => {
      switch (props.note.urgency) {
        case 'high': return '高优先级'
        case 'medium': return '中优先级'
        case 'low': return '低优先级'
        default: return '未设置优先级'
      }
    })

    const formatRelativeTime = (dateString) => {
      const date = new Date(dateString)
      const now = new Date()
      const diffInSeconds = Math.floor((now - date) / 1000)

      if (diffInSeconds < 60) {
        return '刚刚'
      } else if (diffInSeconds < 3600) {
        return `${Math.floor(diffInSeconds / 60)}分钟前`
      } else if (diffInSeconds < 86400) {
        return `${Math.floor(diffInSeconds / 3600)}小时前`
      } else if (diffInSeconds < 604800) {
        return `${Math.floor(diffInSeconds / 86400)}天前`
      } else {
        return date.toLocaleDateString('zh-CN', {
          month: 'short',
          day: 'numeric'
        })
      }
    }

    const formatFullDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    return {
      contentPreview,
      urgencyColor,
      urgencyText,
      formatRelativeTime,
      formatFullDate
    }
  }
}
</script>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>