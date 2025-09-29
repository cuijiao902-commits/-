<template>
  <div 
    :class="[
      'flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200 transition-all duration-200',
      todo.completed ? 'opacity-75 bg-gray-50' : 'hover:shadow-sm hover:border-gray-300'
    ]"
  >
    <!-- 完成状态复选框 -->
    <button
      @click="$emit('toggle-complete', todo.id)"
      :class="[
        'flex-shrink-0 w-5 h-5 rounded border-2 transition-all duration-200 flex items-center justify-center',
        todo.completed 
          ? 'bg-primary-500 border-primary-500 text-white' 
          : 'border-gray-300 hover:border-primary-400'
      ]"
    >
      <svg 
        v-if="todo.completed" 
        class="w-3 h-3" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
      </svg>
    </button>

    <!-- 任务内容 -->
    <div class="flex-1 min-w-0">
      <div class="flex items-center justify-between">
        <p 
          :class="[
            'text-sm font-medium truncate',
            todo.completed ? 'text-gray-500 line-through' : 'text-gray-900'
          ]"
        >
          {{ todo.text }}
        </p>
        
        <!-- 操作按钮 -->
        <div class="flex items-center space-x-1 ml-2">
          <!-- 编辑按钮 -->
          <button
            v-if="!todo.completed"
            @click="$emit('edit', todo)"
            class="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
            title="编辑"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
            </svg>
          </button>
          
          <!-- 删除按钮 -->
          <button
            @click="handleDelete"
            class="p-1 text-gray-400 hover:text-red-600 rounded transition-colors"
            title="删除"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
            </svg>
          </button>
        </div>
      </div>
      
      <!-- 创建时间 -->
      <p class="text-xs text-gray-500 mt-1">
        创建于 {{ formatRelativeTime(todo.createdAt) }}
        <span v-if="todo.completed && todo.updatedAt !== todo.createdAt" class="ml-2">
          · 完成于 {{ formatRelativeTime(todo.updatedAt) }}
        </span>
      </p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TodoItem',
  props: {
    todo: {
      type: Object,
      required: true
    }
  },
  emits: ['toggle-complete', 'delete', 'edit'],
  setup(props, { emit }) {
    const handleDelete = () => {
      if (confirm('确定要删除这个任务吗？')) {
        emit('delete', props.todo.id)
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
      handleDelete,
      formatRelativeTime
    }
  }
}
</script>