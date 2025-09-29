<template>
  <div 
    :class="[
      'card p-3 mb-2 cursor-pointer transition-all duration-200 hover:shadow-md',
      isSelected ? 'ring-2 ring-primary-500 bg-primary-50' : 'hover:bg-gray-50'
    ]"
    @click="$emit('select')"
  >
    <div class="flex justify-between items-start mb-2">
      <h4 class="font-medium text-gray-900 text-sm line-clamp-1 flex-1 mr-2">
        {{ note.title || '无标题' }}
      </h4>
      <div class="flex items-center space-x-1">
        <!-- 紧急程度指示器 -->
        <span 
          :class="[
            'w-2 h-2 rounded-full',
            urgencyColor
          ]"
          :title="urgencyText"
        ></span>
        <!-- 删除按钮 -->
        <button
          @click.stop="$emit('delete')"
          class="p-1 text-gray-400 hover:text-red-500 rounded transition-colors"
          title="删除笔记"
        >
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
        </button>
      </div>
    </div>

    <!-- 内容预览 -->
    <p class="text-gray-600 text-xs line-clamp-2 mb-2">
      {{ contentPreview }}
    </p>

    <!-- 底部信息 -->
    <div class="flex justify-between items-center text-xs text-gray-500">
      <div class="flex items-center space-x-2">
        <!-- 分类标签 -->
        <span 
          :class="[
            'px-2 py-1 rounded-full text-xs',
            categoryStyle
          ]"
        >
          {{ categoryIcon }} {{ categoryText }}
        </span>
        <!-- 标签 -->
        <div v-if="note.tags && note.tags.length > 0" class="flex space-x-1">
          <span 
            v-for="tag in note.tags.slice(0, 2)"
            :key="tag"
            class="px-1 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
          >
            #{{ tag }}
          </span>
          <span v-if="note.tags.length > 2" class="text-gray-400">
            +{{ note.tags.length - 2 }}
          </span>
        </div>
      </div>
      
      <!-- 时间 -->
      <span :title="formatFullDate(note.updatedAt || note.createdAt)">
        {{ formatRelativeTime(note.updatedAt || note.createdAt) }}
      </span>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'NoteItem',
  props: {
    note: {
      type: Object,
      required: true
    },
    isSelected: {
      type: Boolean,
      default: false
    }
  },
  emits: ['select', 'delete'],
  setup(props) {
    const contentPreview = computed(() => {
      if (!props.note.content) return '暂无内容'
      return props.note.content.replace(/\n/g, ' ').substring(0, 100)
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

    const categoryStyle = computed(() => {
      switch (props.note.category) {
        case 'work': return 'bg-blue-100 text-blue-800'
        case 'study': return 'bg-green-100 text-green-800'
        case 'life': return 'bg-purple-100 text-purple-800'
        default: return 'bg-gray-100 text-gray-800'
      }
    })

    const categoryIcon = computed(() => {
      switch (props.note.category) {
        case 'work': return '💼'
        case 'study': return '📚'
        case 'life': return '🏠'
        default: return '📝'
      }
    })

    const categoryText = computed(() => {
      switch (props.note.category) {
        case 'work': return '工作'
        case 'study': return '学习'
        case 'life': return '生活'
        default: return '其他'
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
      categoryStyle,
      categoryIcon,
      categoryText,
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

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>