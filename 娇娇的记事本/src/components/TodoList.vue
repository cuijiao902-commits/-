<template>
  <div class="flex-1 overflow-y-auto">
    <!-- 空状态 -->
    <div v-if="todos.length === 0" class="flex flex-col items-center justify-center h-full text-gray-500">
      <svg class="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
      </svg>
      <p class="text-lg font-medium mb-2">{{ getEmptyMessage() }}</p>
      <p class="text-sm">{{ getEmptySubMessage() }}</p>
    </div>
    
    <!-- 待办事项列表 -->
    <div v-else class="p-4 space-y-2">
      <TodoItem
        v-for="todo in todos"
        :key="todo.id"
        :todo="todo"
        @toggle-complete="$emit('toggle-complete', $event)"
        @delete="$emit('delete-todo', $event)"
        @edit="$emit('edit-todo', $event)"
      />
    </div>
    
    <!-- 批量操作区域 -->
    <div v-if="todos.length > 0" class="border-t border-gray-200 p-4 bg-gray-50">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button
            v-if="hasCompleted"
            @click="$emit('clear-completed')"
            class="text-sm text-red-600 hover:text-red-800 font-medium"
          >
            清除已完成
          </button>
          
          <button
            v-if="hasActive"
            @click="$emit('mark-all-complete')"
            class="text-sm text-primary-600 hover:text-primary-800 font-medium"
          >
            全部标记为完成
          </button>
        </div>
        
        <div class="text-sm text-gray-500">
          {{ getStatusText() }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import TodoItem from './TodoItem.vue'

export default {
  name: 'TodoList',
  components: {
    TodoItem
  },
  emits: ['toggle-complete', 'delete-todo', 'edit-todo', 'clear-completed', 'mark-all-complete'],
  props: {
    todos: {
      type: Array,
      default: () => []
    },
    filter: {
      type: String,
      default: 'all'
    }
  },
  setup(props) {
    const hasCompleted = computed(() => {
      return props.todos.some(todo => todo.completed)
    })
    
    const hasActive = computed(() => {
      return props.todos.some(todo => !todo.completed)
    })
    
    const completedCount = computed(() => {
      return props.todos.filter(todo => todo.completed).length
    })
    
    const activeCount = computed(() => {
      return props.todos.filter(todo => !todo.completed).length
    })
    
    const getEmptyMessage = () => {
      switch (props.filter) {
        case 'active':
          return '没有待办任务'
        case 'completed':
          return '没有已完成任务'
        default:
          return '暂无任务'
      }
    }
    
    const getEmptySubMessage = () => {
      switch (props.filter) {
        case 'active':
          return '所有任务都已完成！'
        case 'completed':
          return '还没有完成任何任务'
        default:
          return '添加第一个任务开始管理您的待办事项'
      }
    }
    
    const getStatusText = () => {
      const total = props.todos.length
      const completed = completedCount.value
      const active = activeCount.value
      
      if (props.filter === 'completed') {
        return `已完成 ${completed} 项任务`
      } else if (props.filter === 'active') {
        return `还有 ${active} 项待办任务`
      } else {
        return `共 ${total} 项任务，已完成 ${completed} 项`
      }
    }
    
    return {
      hasCompleted,
      hasActive,
      getEmptyMessage,
      getEmptySubMessage,
      getStatusText
    }
  }
}
</script>