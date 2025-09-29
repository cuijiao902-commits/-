<template>
  <div class="flex flex-col h-full">
    <!-- 编辑器头部 -->
    <div class="p-4 border-b border-gray-200 bg-white">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-semibold text-gray-800">
          {{ isEditing ? '编辑笔记' : '新建笔记' }}
        </h2>
        <div class="flex items-center space-x-2">
          <button
            v-if="isEditing"
            @click="$emit('cancel-edit')"
            class="btn-secondary text-sm"
          >
            取消
          </button>
          <button
            @click="handleSave"
            :disabled="!canSave"
            :class="[
              'btn-primary text-sm',
              !canSave && 'opacity-50 cursor-not-allowed'
            ]"
          >
            {{ isEditing ? '更新' : '保存' }}
          </button>
        </div>
      </div>

      <!-- 笔记属性设置 -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">分类</label>
          <select v-model="formData.category" class="input-field">
            <option value="work">💼 工作</option>
            <option value="study">📚 学习</option>
            <option value="life">🏠 生活</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">紧急程度</label>
          <select v-model="formData.urgency" class="input-field">
            <option value="low">🟢 低</option>
            <option value="medium">🟡 中</option>
            <option value="high">🔴 高</option>
          </select>
        </div>
      </div>
    </div>

    <!-- 编辑器主体 -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- 标题输入 -->
      <div class="p-4 border-b border-gray-200">
        <div class="flex items-center space-x-2">
          <input
            v-model="formData.title"
            type="text"
            placeholder="输入笔记标题（留空可自动生成）"
            class="flex-1 text-xl font-semibold border-none outline-none bg-transparent placeholder-gray-400"
            @keydown.enter="$refs.contentTextarea.focus()"
          />
          <button
            v-if="formData.content && !formData.title"
            @click="handleAIGenerateTitle"
            :disabled="isAIProcessing"
            class="btn-secondary text-sm flex items-center space-x-1"
            title="AI生成标题"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
            <span>{{ isAIProcessing ? '生成中...' : 'AI标题' }}</span>
          </button>
        </div>
      </div>

      <!-- 内容编辑区 -->
      <div class="flex-1 p-4 overflow-hidden">
        <div class="h-full flex flex-col">
          <div class="flex items-center justify-between mb-2">
            <label class="text-sm font-medium text-gray-700">笔记内容</label>
            <div class="flex items-center space-x-2">
              <button
                v-if="formData.content"
                @click="handleAIPolish"
                :disabled="isAIProcessing"
                class="btn-secondary text-xs flex items-center space-x-1"
                title="AI润色文本"
              >
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                </svg>
                <span>润色</span>
              </button>
              <button
                v-if="formData.content"
                @click="handleAIContinue"
                :disabled="isAIProcessing"
                class="btn-secondary text-xs flex items-center space-x-1"
                title="AI续写内容"
              >
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
                <span>续写</span>
              </button>
            </div>
          </div>
          <textarea
            ref="contentTextarea"
            v-model="formData.content"
            placeholder="开始写下你的想法..."
            class="flex-1 w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          ></textarea>
        </div>
      </div>

      <!-- 标签输入 -->
      <div class="p-4 border-t border-gray-200">
        <label class="block text-sm font-medium text-gray-700 mb-2">标签</label>
        <div class="flex flex-wrap items-center gap-2 mb-2">
          <span
            v-for="(tag, index) in formData.tags"
            :key="index"
            class="inline-flex items-center px-2 py-1 bg-primary-100 text-primary-800 text-sm rounded-full"
          >
            #{{ tag }}
            <button
              @click="removeTag(index)"
              class="ml-1 text-primary-600 hover:text-primary-800"
            >
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </span>
        </div>
        <div class="flex items-center space-x-2">
          <input
            v-model="newTag"
            type="text"
            placeholder="添加标签"
            class="flex-1 input-field text-sm"
            @keydown.enter="addTag"
            @keydown.space="addTag"
          />
          <button
            @click="addTag"
            :disabled="!newTag.trim()"
            class="btn-secondary text-sm"
          >
            添加
          </button>
        </div>
      </div>
    </div>

    <!-- AI处理状态提示 -->
    <div v-if="isAIProcessing" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 flex items-center space-x-3">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
        <span class="text-gray-700">AI正在处理中，请稍候...</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, nextTick } from 'vue'

export default {
  name: 'NoteEditor',
  props: {
    note: {
      type: Object,
      default: null
    },
    isEditing: {
      type: Boolean,
      default: false
    }
  },
  emits: [
    'save-note', 
    'cancel-edit', 
    'ai-generate-title', 
    'ai-polish-text', 
    'ai-continue-writing'
  ],
  setup(props, { emit }) {
    const contentTextarea = ref(null)
    const isAIProcessing = ref(false)
    const newTag = ref('')

    const formData = ref({
      title: '',
      content: '',
      category: 'work',
      urgency: 'medium',
      tags: []
    })

    const canSave = computed(() => {
      return formData.value.content.trim() || formData.value.title.trim()
    })

    // 监听note变化，更新表单数据
    watch(() => props.note, (newNote) => {
      if (newNote) {
        formData.value = {
          title: newNote.title || '',
          content: newNote.content || '',
          category: newNote.category || 'work',
          urgency: newNote.urgency || 'medium',
          tags: newNote.tags ? [...newNote.tags] : []
        }
      } else {
        // 重置表单
        formData.value = {
          title: '',
          content: '',
          category: 'work',
          urgency: 'medium',
          tags: []
        }
      }
    }, { immediate: true })

    const handleSave = async () => {
      if (!canSave.value) return

      let noteData = { ...formData.value }

      // 如果没有标题但有内容，尝试AI生成标题
      if (!noteData.title && noteData.content) {
        try {
          isAIProcessing.value = true
          const generatedTitle = await emit('ai-generate-title', noteData.content)
          if (generatedTitle) {
            noteData.title = generatedTitle
            formData.value.title = generatedTitle
          }
        } catch (error) {
          console.error('AI生成标题失败:', error)
        } finally {
          isAIProcessing.value = false
        }
      }

      emit('save-note', noteData)
    }

    const handleAIGenerateTitle = async () => {
      if (!formData.value.content) return

      try {
        isAIProcessing.value = true
        const generatedTitle = await emit('ai-generate-title', formData.value.content)
        if (generatedTitle) {
          formData.value.title = generatedTitle
        }
      } catch (error) {
        console.error('AI生成标题失败:', error)
        alert('AI生成标题失败，请检查网络连接和API设置')
      } finally {
        isAIProcessing.value = false
      }
    }

    const handleAIPolish = async () => {
      if (!formData.value.content) return

      try {
        isAIProcessing.value = true
        const polishedText = await emit('ai-polish-text', formData.value.content)
        if (polishedText) {
          formData.value.content = polishedText
        }
      } catch (error) {
        console.error('AI润色失败:', error)
        alert('AI润色失败，请检查网络连接和API设置')
      } finally {
        isAIProcessing.value = false
      }
    }

    const handleAIContinue = async () => {
      if (!formData.value.content) return

      try {
        isAIProcessing.value = true
        const continuedText = await emit('ai-continue-writing', formData.value.content)
        if (continuedText) {
          formData.value.content += '\n\n' + continuedText
        }
      } catch (error) {
        console.error('AI续写失败:', error)
        alert('AI续写失败，请检查网络连接和API设置')
      } finally {
        isAIProcessing.value = false
      }
    }

    const addTag = () => {
      const tag = newTag.value.trim().replace(/^#/, '')
      if (tag && !formData.value.tags.includes(tag)) {
        formData.value.tags.push(tag)
        newTag.value = ''
      }
    }

    const removeTag = (index) => {
      formData.value.tags.splice(index, 1)
    }

    return {
      contentTextarea,
      isAIProcessing,
      newTag,
      formData,
      canSave,
      handleSave,
      handleAIGenerateTitle,
      handleAIPolish,
      handleAIContinue,
      addTag,
      removeTag
    }
  }
}
</script>