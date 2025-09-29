<template>
  <div class="h-full bg-transparent flex flex-col">
    <!-- 顶部工具栏 -->
    <header class="bg-white/90 backdrop-filter backdrop-blur-lg shadow-sm border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <!-- 搜索栏 -->
          <SearchBar 
            :search-query="searchQuery"
            :search-results="searchResults"
            @search="handleSearch"
            @select="handleSearchSelect"
          />
          
          <!-- 新建笔记按钮 -->
          <button 
            @click="createNote"
            class="btn-primary flex items-center space-x-2"
            title="新建笔记"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
            </svg>
            <span>新建</span>
          </button>
          
          <!-- 设置按钮 -->
          <button 
            @click="openSettings"
            class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="设置"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧边栏 - 笔记列表 -->
      <div class="w-80 bg-white/90 backdrop-filter backdrop-blur-lg border-r border-gray-200 flex flex-col">
        <LeftSidebar 
          :notes="filteredNotes"
          :grouped-notes="groupedNotes"
          :selected-category="selectedCategory"
          :selected-note="selectedNote"
          @category-change="handleCategoryChange"
          @note-select="selectNote"
          @note-delete="deleteNote"
        />
      </div>

      <!-- 中间内容区 - 今日待办 -->
      <div class="w-80 bg-gray-50 border-r border-gray-200 flex flex-col">
        <MainContent 
          :today-notes="todayNotes"
          @note-select="selectNote"
        />
      </div>

      <!-- 右侧编辑器 -->
      <div class="flex-1 bg-white flex flex-col">
        <NoteEditor 
          :note="selectedNote"
          :is-editing="isEditing"
          :is-loading="isLoading"
          :ai-status="aiStatus"
          @save-note="saveNote"
          @cancel-edit="() => { selectedNote = null; isEditing = false }"
          @ai-generate-title="handleAIGenerateTitle"
          @ai-polish-text="handleAIPolishText"
          @ai-continue-text="handleAIContinueText"
          @ai-summarize-text="handleAISummarizeText"
          @ai-generate-tags="handleAIGenerateTags"
        />
      </div>
    </div>

    <!-- 设置弹窗 -->
    <SettingsModal 
      v-if="showSettings"
      :settings="settings"
      :ai-status="aiStatus"
      @close="closeSettings"
      @save-settings="handleSaveSettings"
    />
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import LeftSidebar from '../components/LeftSidebar.vue'
import MainContent from '../components/MainContent.vue'
import NoteEditor from '../components/NoteEditor.vue'
import SearchBar from '../components/SearchBar.vue'
import SettingsModal from '../components/SettingsModal.vue'

// 导入工具函数
import {
  loadNotes,
  saveNotes,
  addNote,
  updateNote,
  deleteNote as deleteNoteFromStorage,
  searchNotes,
  filterNotesByCategory,
  getTodayNotes,
  groupNotesByTime,
  loadSettings,
  saveSettings
} from '../utils/storage.js'

import {
  generateTitle,
  polishText,
  continueText,
  summarizeText,
  generateTags,
  getAIStatus
} from '../utils/aiService.js'

export default {
  name: 'NotepadView',
  components: {
    LeftSidebar,
    MainContent,
    NoteEditor,
    SearchBar,
    SettingsModal
  },
  setup() {
    // 响应式数据
    const notes = ref([])
    const selectedNote = ref(null)
    const selectedCategory = ref('all')
    const searchQuery = ref('')
    const searchResults = ref([])
    const showSettings = ref(false)
    const isLoading = ref(false)
    const settings = ref({})
    const aiStatus = ref({})
    const isEditing = ref(false)

    // 计算属性
    const filteredNotes = computed(() => {
      if (selectedCategory.value === 'all') {
        return notes.value
      }
      return filterNotesByCategory(selectedCategory.value)
    })

    const todayNotes = computed(() => {
      return getTodayNotes()
    })

    const groupedNotes = computed(() => {
      return groupNotesByTime(filteredNotes.value)
    })

    // 方法
    const refreshNotes = () => {
      notes.value = loadNotes()
    }

    const refreshSettings = () => {
      settings.value = loadSettings()
      aiStatus.value = getAIStatus()
    }

    const createNote = () => {
      // 创建一个新的空笔记对象，但不立即保存到存储
      const newNote = {
        id: null, // 新笔记暂时没有ID
        title: '',
        content: '',
        category: selectedCategory.value === 'all' ? 'life' : selectedCategory.value,
        urgency: 'medium',
        tags: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      selectedNote.value = newNote
      isEditing.value = true
    }

    const handleCategoryChange = (category) => {
      if (category === 'projects') {
        // 跳转到项目管理页面
        window.location.href = '/projects'
        return
      }
      selectedCategory.value = category
    }

    const selectNote = (note) => {
      selectedNote.value = note
      isEditing.value = true
    }

    const deleteNote = (noteId) => {
      if (confirm('确定要删除这条笔记吗？')) {
        if (deleteNoteFromStorage(noteId)) {
          if (selectedNote.value && selectedNote.value.id === noteId) {
            selectedNote.value = null
            isEditing.value = false
          }
          refreshNotes()
        }
      }
    }

    const saveNote = async (noteData) => {
      if (!selectedNote.value) return
      
      try {
        isLoading.value = true
        
        // 如果启用了自动生成标题且标题为空
        if (settings.value.autoGenerateTitle && 
            !noteData.title && 
            noteData.content && 
            aiStatus.value.hasApiKey) {
          try {
            noteData.title = await generateTitle(noteData.content)
          } catch (error) {
            console.warn('自动生成标题失败:', error.message)
          }
        }
        
        let savedNote
        
        // 判断是新建笔记还是更新现有笔记
        if (!selectedNote.value.id) {
          // 新建笔记
          savedNote = addNote(noteData)
        } else {
          // 更新现有笔记
          savedNote = updateNote(selectedNote.value.id, noteData)
        }
        
        if (savedNote) {
          selectedNote.value = savedNote
          refreshNotes()
          isEditing.value = false
        } else {
          throw new Error('保存笔记失败')
        }
      } catch (error) {
        console.error('保存笔记失败:', error)
        alert('保存笔记失败: ' + error.message)
      } finally {
        isLoading.value = false
      }
    }

    const handleSearch = (query) => {
      searchQuery.value = query
      if (query) {
        searchResults.value = searchNotes(query)
      } else {
        searchResults.value = []
      }
    }

    const handleSearchSelect = (note) => {
      selectedNote.value = note
      searchQuery.value = ''
      searchResults.value = []
    }

    const handleAIGenerateTitle = async (content) => {
      try {
        isLoading.value = true
        return await generateTitle(content)
      } catch (error) {
        console.error('生成标题失败:', error)
        throw error
      } finally {
        isLoading.value = false
      }
    }

    const handleAIPolishText = async (text, style = 'formal') => {
      try {
        isLoading.value = true
        return await polishText(text, style)
      } catch (error) {
        console.error('润色文本失败:', error)
        throw error
      } finally {
        isLoading.value = false
      }
    }

    const handleAIContinueText = async (text, length = 'medium') => {
      try {
        isLoading.value = true
        return await continueText(text, length)
      } catch (error) {
        console.error('续写文本失败:', error)
        throw error
      } finally {
        isLoading.value = false
      }
    }

    const handleAISummarizeText = async (text, type = 'brief') => {
      try {
        isLoading.value = true
        return await summarizeText(text, type)
      } catch (error) {
        console.error('总结文本失败:', error)
        throw error
      } finally {
        isLoading.value = false
      }
    }

    const handleAIGenerateTags = async (content) => {
      try {
        isLoading.value = true
        return await generateTags(content)
      } catch (error) {
        console.error('生成标签失败:', error)
        throw error
      } finally {
        isLoading.value = false
      }
    }

    const handleSaveSettings = (newSettings) => {
      if (saveSettings(newSettings)) {
        refreshSettings()
        showSettings.value = false
        alert('设置已保存')
      } else {
        alert('保存设置失败')
      }
    }

    const openSettings = () => {
      showSettings.value = true
    }

    const closeSettings = () => {
      showSettings.value = false
    }

    // 生命周期
    onMounted(() => {
      refreshNotes()
      refreshSettings()
    })

    return {
      notes,
      selectedNote,
      selectedCategory,
      searchQuery,
      searchResults,
      showSettings,
      isLoading,
      settings,
      aiStatus,
      isEditing,
      filteredNotes,
      todayNotes,
      groupedNotes,
      createNote,
      handleCategoryChange,
      selectNote,
      deleteNote,
      saveNote,
      handleSearch,
      handleSearchSelect,
      handleAIGenerateTitle,
      handleAIPolishText,
      handleAIContinueText,
      handleAISummarizeText,
      handleAIGenerateTags,
      handleSaveSettings,
      openSettings,
      closeSettings
    }
  }
}
</script>