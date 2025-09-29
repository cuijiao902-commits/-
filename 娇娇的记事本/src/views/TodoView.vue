<template>
  <div class="todo-view h-screen bg-transparent">
    <!-- 顶部标题栏 -->
    <div class="bg-white border-b border-gray-200 px-6 py-4">
      <div class="max-w-4xl mx-auto">
        <h1 class="text-2xl font-bold text-gray-800">待办清单</h1>
        <p class="text-gray-600 text-sm mt-1">管理你的日常任务</p>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="max-w-4xl mx-auto px-6 py-6">
      <!-- 输入区域 -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <TodoInput 
          @add-todo="handleAddTodo"
          :loading="isLoading"
        />
      </div>

      <!-- 筛选器 -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <TodoFilter
          :current-filter="currentFilter"
          :todos="todos"
          @filter-change="handleFilterChange"
        />
      </div>

      <!-- 待办列表 -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <TodoList
          :todos="filteredTodos"
          @toggle-todo="handleToggleTodo"
          @delete-todo="handleDeleteTodo"
          @clear-completed="handleClearCompleted"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import TodoInput from '../components/TodoInput.vue'
import TodoFilter from '../components/TodoFilter.vue'
import TodoList from '../components/TodoList.vue'
import { 
  loadTodos, 
  saveTodos, 
  createTodo, 
  updateTodo, 
  deleteTodo,
  clearCompletedTodos
} from '../utils/todoStorage.js'

export default {
  name: 'TodoView',
  components: {
    TodoInput,
    TodoFilter,
    TodoList
  },
  setup() {
    const todos = ref([])
    const currentFilter = ref('all')
    const isLoading = ref(false)

    // 计算过滤后的待办事项
    const filteredTodos = computed(() => {
      switch (currentFilter.value) {
        case 'active':
          return todos.value.filter(todo => !todo.completed)
        case 'completed':
          return todos.value.filter(todo => todo.completed)
        default:
          return todos.value
      }
    })

    // 添加新待办事项
    const handleAddTodo = async (text) => {
      if (!text.trim()) return
      
      isLoading.value = true
      try {
        const newTodo = createTodo(text.trim())
        todos.value.unshift(newTodo)
        saveTodos(todos.value)
      } catch (error) {
        console.error('添加待办事项失败:', error)
      } finally {
        isLoading.value = false
      }
    }

    // 切换待办事项完成状态
    const handleToggleTodo = (todoId) => {
      const todo = todos.value.find(t => t.id === todoId)
      if (todo) {
        const updatedTodo = updateTodo(todo, { completed: !todo.completed })
        const index = todos.value.findIndex(t => t.id === todoId)
        todos.value[index] = updatedTodo
        saveTodos(todos.value)
      }
    }

    // 删除待办事项
    const handleDeleteTodo = (todoId) => {
      todos.value = todos.value.filter(t => t.id !== todoId)
      saveTodos(todos.value)
    }

    // 筛选器变化
    const handleFilterChange = (filter) => {
      currentFilter.value = filter
    }

    // 清除已完成的待办事项
    const handleClearCompleted = () => {
      todos.value = todos.value.filter(t => !t.completed)
      saveTodos(todos.value)
    }

    // 初始化加载数据
    onMounted(() => {
      todos.value = loadTodos()
    })

    return {
      todos,
      currentFilter,
      isLoading,
      filteredTodos,
      handleAddTodo,
      handleToggleTodo,
      handleDeleteTodo,
      handleFilterChange,
      handleClearCompleted
    }
  }
}
</script>

<style scoped>
.todo-view {
  min-height: 100vh;
}
</style>