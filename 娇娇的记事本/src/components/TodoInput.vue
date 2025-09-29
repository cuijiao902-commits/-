<template>
  <div class="bg-white border-b border-gray-200 p-4">
    <form @submit.prevent="handleSubmit" class="flex items-center space-x-3">
      <div class="flex-1 relative">
        <input
          v-model="inputText"
          type="text"
          placeholder="添加新任务..."
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
          :disabled="isLoading"
        />
        <div v-if="isLoading" class="absolute right-3 top-1/2 transform -translate-y-1/2">
          <svg class="animate-spin h-5 w-5 text-primary-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      </div>
      
      <button
        type="submit"
        :disabled="!inputText.trim() || isLoading"
        class="btn-primary px-6 py-3 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
        </svg>
        <span>添加</span>
      </button>
    </form>
    
    <!-- 快捷提示 -->
    <div v-if="showTips" class="mt-3 text-sm text-gray-500">
      <p>💡 小贴士：按 Enter 键快速添加任务</p>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  name: 'TodoInput',
  emits: ['add-todo'],
  props: {
    isLoading: {
      type: Boolean,
      default: false
    },
    showTips: {
      type: Boolean,
      default: true
    }
  },
  setup(props, { emit }) {
    const inputText = ref('')
    
    const handleSubmit = () => {
      const text = inputText.value.trim()
      if (text && !props.isLoading) {
        emit('add-todo', text)
        inputText.value = ''
      }
    }
    
    return {
      inputText,
      handleSubmit
    }
  }
}
</script>