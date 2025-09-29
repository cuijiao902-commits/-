<template>
  <div 
    :class="[
      'p-3 rounded-lg cursor-pointer transition-colors duration-200',
      isHighlighted ? 'bg-primary-50 border border-primary-200' : 'hover:bg-gray-50'
    ]"
    @click="$emit('select')"
  >
    <div class="flex items-start justify-between mb-2">
      <h4 class="font-medium text-gray-900 text-sm flex-1 mr-2">
        {{ result.note.title || '无标题' }}
      </h4>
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
        <!-- 相关性评分 -->
        <span class="text-xs text-gray-400">
          {{ Math.round(result.relevance) }}%
        </span>
      </div>
    </div>

    <!-- 匹配内容 -->
    <div class="space-y-1">
      <div 
        v-for="(match, index) in result.matches.slice(0, 3)"
        :key="index"
        class="text-xs"
      >
        <div class="flex items-center space-x-2">
          <span 
            :class="[
              'px-1 py-0.5 rounded text-xs font-medium',
              getMatchTypeStyle(match.type)
            ]"
          >
            {{ getMatchTypeLabel(match.type) }}
          </span>
          <span 
            class="text-gray-600 flex-1"
            v-html="match.highlighted"
          ></span>
        </div>
      </div>
      
      <!-- 更多匹配提示 -->
      <div v-if="result.matches.length > 3" class="text-xs text-gray-400">
        还有 {{ result.matches.length - 3 }} 个匹配项...
      </div>
    </div>

    <!-- 底部信息 -->
    <div class="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
      <div class="flex items-center space-x-2">
        <!-- 紧急程度 -->
        <span 
          :class="[
            'w-2 h-2 rounded-full',
            urgencyColor
          ]"
          :title="urgencyText"
        ></span>
        
        <!-- 标签 -->
        <div v-if="result.note.tags && result.note.tags.length > 0" class="flex space-x-1">
          <span 
            v-for="tag in result.note.tags.slice(0, 2)"
            :key="tag"
            class="px-1 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
          >
            #{{ tag }}
          </span>
          <span v-if="result.note.tags.length > 2" class="text-gray-400 text-xs">
            +{{ result.note.tags.length - 2 }}
          </span>
        </div>
      </div>
      
      <!-- 时间 -->
      <span class="text-xs text-gray-500">
        {{ formatRelativeTime(result.note.updatedAt || result.note.createdAt) }}
      </span>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'SearchResultItem',
  props: {
    result: {
      type: Object,
      required: true
    },
    isHighlighted: {
      type: Boolean,
      default: false
    }
  },
  emits: ['select'],
  setup(props) {
    const categoryStyle = computed(() => {
      switch (props.result.note.category) {
        case 'work': return 'bg-blue-100 text-blue-800'
        case 'study': return 'bg-green-100 text-green-800'
        case 'life': return 'bg-purple-100 text-purple-800'
        default: return 'bg-gray-100 text-gray-800'
      }
    })

    const categoryIcon = computed(() => {
      switch (props.result.note.category) {
        case 'work': return '💼'
        case 'study': return '📚'
        case 'life': return '🏠'
        default: return '📝'
      }
    })

    const categoryText = computed(() => {
      switch (props.result.note.category) {
        case 'work': return '工作'
        case 'study': return '学习'
        case 'life': return '生活'
        default: return '其他'
      }
    })

    const urgencyColor = computed(() => {
      switch (props.result.note.urgency) {
        case 'high': return 'bg-red-500'
        case 'medium': return 'bg-yellow-500'
        case 'low': return 'bg-green-500'
        default: return 'bg-gray-300'
      }
    })

    const urgencyText = computed(() => {
      switch (props.result.note.urgency) {
        case 'high': return '高优先级'
        case 'medium': return '中优先级'
        case 'low': return '低优先级'
        default: return '未设置优先级'
      }
    })

    const getMatchTypeStyle = (type) => {
      switch (type) {
        case 'title': return 'bg-blue-100 text-blue-800'
        case 'content': return 'bg-green-100 text-green-800'
        case 'tag': return 'bg-purple-100 text-purple-800'
        default: return 'bg-gray-100 text-gray-800'
      }
    }

    const getMatchTypeLabel = (type) => {
      switch (type) {
        case 'title': return '标题'
        case 'content': return '内容'
        case 'tag': return '标签'
        default: return '其他'
      }
    }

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

    return {
      categoryStyle,
      categoryIcon,
      categoryText,
      urgencyColor,
      urgencyText,
      getMatchTypeStyle,
      getMatchTypeLabel,
      formatRelativeTime
    }
  }
}
</script>

<style scoped>
/* 搜索高亮样式 */
:deep(mark) {
  background-color: #fef08a;
  padding: 1px 2px;
  border-radius: 2px;
  font-weight: 500;
}
</style>