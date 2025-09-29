<template>
  <div class="flex flex-col h-full">
    <!-- 分类筛选器 -->
    <div class="p-4 border-b border-gray-200">
      <h2 class="text-lg font-semibold text-gray-800 mb-3">笔记分类</h2>
      <div class="space-y-2">
        <button
          v-for="category in categories"
          :key="category.value"
          @click="$emit('category-change', category.value)"
          :class="[
            'w-full text-left px-3 py-2 rounded-lg transition-colors duration-200',
            selectedCategory === category.value
              ? 'bg-primary-500 text-white'
              : 'text-gray-700 hover:bg-gray-100'
          ]"
        >
          <span class="mr-2">{{ category.icon }}</span>
          {{ category.label }}
          <span class="float-right text-sm opacity-75">
            {{ getCategoryCount(category.value) }}
          </span>
        </button>
      </div>
    </div>

    <!-- 笔记列表 -->
    <div class="flex-1 overflow-y-auto">
      <div class="p-4">
        <div class="flex justify-between items-center mb-3">
          <h3 class="text-lg font-semibold text-gray-800">笔记列表</h3>
          <button
            @click="$emit('note-select', null)"
            class="btn-primary text-sm px-3 py-1"
            title="新建笔记"
          >
            + 新建
          </button>
        </div>

        <!-- 时间分组 -->
        <div v-if="groupedNotes.today.length > 0" class="mb-6">
          <h4 class="text-sm font-medium text-gray-500 mb-2">今天</h4>
          <NoteItem
            v-for="note in groupedNotes.today"
            :key="note.id"
            :note="note"
            :isSelected="selectedNote && selectedNote.id === note.id"
            @select="$emit('note-select', note)"
            @delete="$emit('note-delete', note.id)"
          />
        </div>

        <div v-if="groupedNotes.thisWeek.length > 0" class="mb-6">
          <h4 class="text-sm font-medium text-gray-500 mb-2">本周</h4>
          <NoteItem
            v-for="note in groupedNotes.thisWeek"
            :key="note.id"
            :note="note"
            :isSelected="selectedNote && selectedNote.id === note.id"
            @select="$emit('note-select', note)"
            @delete="$emit('note-delete', note.id)"
          />
        </div>

        <div v-if="groupedNotes.thisMonth.length > 0" class="mb-6">
          <h4 class="text-sm font-medium text-gray-500 mb-2">本月</h4>
          <NoteItem
            v-for="note in groupedNotes.thisMonth"
            :key="note.id"
            :note="note"
            :isSelected="selectedNote && selectedNote.id === note.id"
            @select="$emit('note-select', note)"
            @delete="$emit('note-delete', note.id)"
          />
        </div>

        <div v-if="groupedNotes.older.length > 0">
          <h4 class="text-sm font-medium text-gray-500 mb-2">更早</h4>
          <NoteItem
            v-for="note in groupedNotes.older"
            :key="note.id"
            :note="note"
            :isSelected="selectedNote && selectedNote.id === note.id"
            @select="$emit('note-select', note)"
            @delete="$emit('note-delete', note.id)"
          />
        </div>

        <!-- 空状态 -->
        <div v-if="filteredNotes.length === 0" class="text-center py-8">
          <div class="text-gray-400 mb-2">
            <svg class="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
          </div>
          <p class="text-gray-500 text-sm">暂无笔记</p>
          <p class="text-gray-400 text-xs mt-1">点击右上角"新建"按钮创建第一篇笔记</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import NoteItem from './NoteItem.vue'

export default {
  name: 'LeftSidebar',
  components: {
    NoteItem
  },
  props: {
    notes: {
      type: Array,
      default: () => []
    },
    selectedCategory: {
      type: String,
      default: 'all'
    },
    selectedNote: {
      type: Object,
      default: null
    }
  },
  emits: ['category-change', 'note-select', 'note-delete'],
  setup(props) {
    const categories = [
      { value: 'all', label: '全部', icon: '📝' },
      { value: 'work', label: '工作', icon: '💼' },
      { value: 'study', label: '学习', icon: '📚' },
      { value: 'life', label: '生活', icon: '🏠' },
      { value: 'projects', label: '项目管理', icon: '📊' }
    ]

    const filteredNotes = computed(() => {
      if (props.selectedCategory === 'all') {
        return props.notes
      }
      return props.notes.filter(note => note.category === props.selectedCategory)
    })

    const getCategoryCount = (category) => {
      if (category === 'all') {
        return props.notes.length
      }
      return props.notes.filter(note => note.category === category).length
    }

    const groupedNotes = computed(() => {
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const thisWeekStart = new Date(today)
      thisWeekStart.setDate(today.getDate() - today.getDay())
      const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)

      const groups = {
        today: [],
        thisWeek: [],
        thisMonth: [],
        older: []
      }

      filteredNotes.value.forEach(note => {
        const noteDate = new Date(note.createdAt)
        const noteDateOnly = new Date(noteDate.getFullYear(), noteDate.getMonth(), noteDate.getDate())

        if (noteDateOnly.getTime() === today.getTime()) {
          groups.today.push(note)
        } else if (noteDate >= thisWeekStart) {
          groups.thisWeek.push(note)
        } else if (noteDate >= thisMonthStart) {
          groups.thisMonth.push(note)
        } else {
          groups.older.push(note)
        }
      })

      return groups
    })

    return {
      categories,
      filteredNotes,
      groupedNotes,
      getCategoryCount
    }
  }
}
</script>