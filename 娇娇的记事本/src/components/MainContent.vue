<template>
  <div class="flex flex-col h-full">
    <!-- 标题区域 -->
    <div class="p-4 border-b border-gray-200">
      <div class="flex items-center justify-between mb-2">
        <h2 class="text-lg font-semibold text-gray-800">今日待办</h2>
        <span class="text-sm text-gray-500">{{ currentDate }}</span>
      </div>
      <p class="text-sm text-gray-600">
        共 {{ todayNotes.length }} 项任务
        <span v-if="completedCount > 0" class="text-green-600">
          · 已完成 {{ completedCount }} 项
        </span>
      </p>
    </div>

    <!-- 待办列表 -->
    <div class="flex-1 overflow-y-auto">
      <div class="p-4">
        <!-- 按分类分组显示 -->
        <div v-if="groupedTodos.work.length > 0" class="mb-6">
          <h3 class="flex items-center text-sm font-medium text-gray-700 mb-3">
            <span class="mr-2">💼</span>
            工作相关
            <span class="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              {{ groupedTodos.work.length }}
            </span>
          </h3>
          <NoteTodoItem
            v-for="note in groupedTodos.work"
            :key="note.id"
            :note="note"
            @select="$emit('note-select', note)"
            @toggle-complete="handleToggleComplete"
          />
        </div>

        <div v-if="groupedTodos.study.length > 0" class="mb-6">
          <h3 class="flex items-center text-sm font-medium text-gray-700 mb-3">
            <span class="mr-2">📚</span>
            学习相关
            <span class="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
              {{ groupedTodos.study.length }}
            </span>
          </h3>
          <NoteTodoItem
            v-for="note in groupedTodos.study"
            :key="note.id"
            :note="note"
            @select="$emit('note-select', note)"
            @toggle-complete="handleToggleComplete"
          />
        </div>

        <div v-if="groupedTodos.life.length > 0" class="mb-6">
          <h3 class="flex items-center text-sm font-medium text-gray-700 mb-3">
            <span class="mr-2">🏠</span>
            生活相关
            <span class="ml-2 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
              {{ groupedTodos.life.length }}
            </span>
          </h3>
          <NoteTodoItem
            v-for="note in groupedTodos.life"
            :key="note.id"
            :note="note"
            @select="$emit('note-select', note)"
            @toggle-complete="handleToggleComplete"
          />
        </div>

        <div v-if="groupedTodos.other.length > 0">
          <h3 class="flex items-center text-sm font-medium text-gray-700 mb-3">
            <span class="mr-2">📝</span>
            其他
            <span class="ml-2 px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
              {{ groupedTodos.other.length }}
            </span>
          </h3>
          <NoteTodoItem
            v-for="note in groupedTodos.other"
            :key="note.id"
            :note="note"
            @select="$emit('note-select', note)"
            @toggle-complete="handleToggleComplete"
          />
        </div>

        <!-- 空状态 -->
        <div v-if="todayNotes.length === 0" class="text-center py-12">
          <div class="text-gray-400 mb-4">
            <svg class="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-500 mb-2">今天还没有待办事项</h3>
          <p class="text-gray-400 text-sm mb-4">创建一些笔记来开始你的一天吧！</p>
          <button 
            @click="$emit('note-select', null)"
            class="btn-primary"
          >
            创建第一个笔记
          </button>
        </div>

        <!-- 完成状态提示 -->
        <div v-if="todayNotes.length > 0 && completedCount === todayNotes.length" class="text-center py-8">
          <div class="text-green-500 mb-2">
            <svg class="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <h3 class="text-lg font-medium text-green-600 mb-1">🎉 今日任务全部完成！</h3>
          <p class="text-green-500 text-sm">干得漂亮，享受你的成就感吧！</p>
        </div>
      </div>
    </div>

    <!-- 底部统计 -->
    <div v-if="todayNotes.length > 0" class="p-4 border-t border-gray-200 bg-gray-50">
      <div class="flex items-center justify-between text-sm">
        <span class="text-gray-600">完成进度</span>
        <span class="font-medium text-gray-800">
          {{ completedCount }} / {{ todayNotes.length }}
        </span>
      </div>
      <div class="mt-2 bg-gray-200 rounded-full h-2">
        <div 
          class="bg-primary-500 h-2 rounded-full transition-all duration-300"
          :style="{ width: `${progressPercentage}%` }"
        ></div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import NoteTodoItem from './NoteTodoItem.vue'

export default {
  name: 'MainContent',
  components: {
    NoteTodoItem
  },
  props: {
    todayNotes: {
      type: Array,
      default: () => []
    }
  },
  emits: ['note-select'],
  setup(props) {
    const currentDate = computed(() => {
      const today = new Date()
      return today.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
      })
    })

    const groupedTodos = computed(() => {
      const groups = {
        work: [],
        study: [],
        life: [],
        other: []
      }

      props.todayNotes.forEach(note => {
        if (groups[note.category]) {
          groups[note.category].push(note)
        } else {
          groups.other.push(note)
        }
      })

      return groups
    })

    const completedCount = computed(() => {
      return props.todayNotes.filter(note => note.completed).length
    })

    const progressPercentage = computed(() => {
      if (props.todayNotes.length === 0) return 0
      return Math.round((completedCount.value / props.todayNotes.length) * 100)
    })

    const handleToggleComplete = (noteId) => {
      // 这个功能需要在父组件中实现，因为需要修改notes数组
      console.log('Toggle complete for note:', noteId)
    }

    return {
      currentDate,
      groupedTodos,
      completedCount,
      progressPercentage,
      handleToggleComplete
    }
  }
}
</script>