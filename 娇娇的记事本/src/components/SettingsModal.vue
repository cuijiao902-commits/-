<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
      <!-- 头部 -->
      <div class="flex items-center justify-between p-6 border-b border-gray-200">
        <h2 class="text-xl font-semibold text-gray-800">设置</h2>
        <button
          @click="$emit('close')"
          class="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <!-- 内容 -->
      <div class="p-6 space-y-6">
        <!-- OpenAI API 设置 -->
        <div>
          <h3 class="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <svg class="w-5 h-5 mr-2 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
            AI 功能配置
          </h3>
          
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                OpenAI API 密钥
              </label>
              <div class="relative">
                <input
                  v-model="settings.openaiApiKey"
                  :type="showApiKey ? 'text' : 'password'"
                  placeholder="sk-..."
                  class="input-field pr-10"
                />
                <button
                  @click="showApiKey = !showApiKey"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  <svg v-if="showApiKey" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                  </svg>
                  <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path>
                  </svg>
                </button>
              </div>
              <p class="text-xs text-gray-500 mt-1">
                用于AI功能（自动生成标题、文本润色等）。密钥仅保存在本地浏览器中。
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                AI 模型
              </label>
              <select v-model="settings.aiModel" class="input-field">
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo（推荐）</option>
                <option value="gpt-4">GPT-4（更强但更贵）</option>
                <option value="gpt-4-turbo-preview">GPT-4 Turbo</option>
              </select>
              <p class="text-xs text-gray-500 mt-1">
                不同模型的效果和费用不同，GPT-3.5 Turbo 性价比最高。
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                API 基础URL（可选）
              </label>
              <input
                v-model="settings.apiBaseUrl"
                type="url"
                placeholder="https://api.openai.com/v1"
                class="input-field"
              />
              <p class="text-xs text-gray-500 mt-1">
                如果使用代理或其他兼容服务，可以修改此URL。
              </p>
            </div>
          </div>
        </div>

        <!-- 应用设置 -->
        <div class="border-t border-gray-200 pt-6">
          <h3 class="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <svg class="w-5 h-5 mr-2 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"></path>
            </svg>
            应用设置
          </h3>
          
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <label class="text-sm font-medium text-gray-700">自动保存</label>
                <p class="text-xs text-gray-500">编辑时自动保存笔记</p>
              </div>
              <button
                @click="settings.autoSave = !settings.autoSave"
                :class="[
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                  settings.autoSave ? 'bg-primary-500' : 'bg-gray-200'
                ]"
              >
                <span
                  :class="[
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    settings.autoSave ? 'translate-x-6' : 'translate-x-1'
                  ]"
                ></span>
              </button>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <label class="text-sm font-medium text-gray-700">AI 自动生成标题</label>
                <p class="text-xs text-gray-500">保存时自动为无标题笔记生成标题</p>
              </div>
              <button
                @click="settings.autoGenerateTitle = !settings.autoGenerateTitle"
                :class="[
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                  settings.autoGenerateTitle ? 'bg-primary-500' : 'bg-gray-200'
                ]"
              >
                <span
                  :class="[
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    settings.autoGenerateTitle ? 'translate-x-6' : 'translate-x-1'
                  ]"
                ></span>
              </button>
            </div>
          </div>
        </div>

        <!-- 数据管理 -->
        <div class="border-t border-gray-200 pt-6">
          <h3 class="text-lg font-medium text-gray-800 mb-4 flex items-center">
            <svg class="w-5 h-5 mr-2 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"></path>
            </svg>
            数据管理
          </h3>
          
          <div class="space-y-3">
            <button
              @click="exportData"
              class="w-full btn-secondary text-left flex items-center justify-between"
            >
              <span>导出所有数据</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
            </button>
            
            <div>
              <input
                ref="importInput"
                type="file"
                accept=".json"
                @change="importData"
                class="hidden"
              />
              <button
                @click="$refs.importInput.click()"
                class="w-full btn-secondary text-left flex items-center justify-between"
              >
                <span>导入数据</span>
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"></path>
                </svg>
              </button>
            </div>
            
            <button
              @click="clearAllData"
              class="w-full bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors text-left flex items-center justify-between"
            >
              <span>清除所有数据</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- 底部 -->
      <div class="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
        <p class="text-xs text-gray-500">
          所有设置和数据仅保存在本地浏览器中
        </p>
        <div class="flex space-x-3">
          <button
            @click="$emit('close')"
            class="btn-secondary"
          >
            取消
          </button>
          <button
            @click="saveSettings"
            class="btn-primary"
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'

export default {
  name: 'SettingsModal',
  emits: ['close', 'save-settings'],
  setup(props, { emit }) {
    const showApiKey = ref(false)
    const importInput = ref(null)
    
    const settings = ref({
      openaiApiKey: '',
      aiModel: 'gpt-3.5-turbo',
      apiBaseUrl: 'https://api.openai.com/v1',
      autoSave: true,
      autoGenerateTitle: true
    })

    const loadSettings = () => {
      const saved = localStorage.getItem('ai-notepad-settings')
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          settings.value = { ...settings.value, ...parsed }
        } catch (error) {
          console.error('加载设置失败:', error)
        }
      }
    }

    const saveSettings = () => {
      try {
        localStorage.setItem('ai-notepad-settings', JSON.stringify(settings.value))
        emit('save-settings', settings.value)
        alert('设置已保存')
      } catch (error) {
        console.error('保存设置失败:', error)
        alert('保存设置失败')
      }
    }

    const exportData = () => {
      try {
        const notes = JSON.parse(localStorage.getItem('ai-notepad-notes') || '[]')
        const exportData = {
          notes,
          settings: settings.value,
          exportDate: new Date().toISOString(),
          version: '1.0'
        }
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
          type: 'application/json'
        })
        
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `ai-notepad-backup-${new Date().toISOString().split('T')[0]}.json`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        
        alert('数据导出成功')
      } catch (error) {
        console.error('导出数据失败:', error)
        alert('导出数据失败')
      }
    }

    const importData = (event) => {
      const file = event.target.files[0]
      if (!file) return
      
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result)
          
          if (data.notes) {
            localStorage.setItem('ai-notepad-notes', JSON.stringify(data.notes))
          }
          
          if (data.settings) {
            settings.value = { ...settings.value, ...data.settings }
            localStorage.setItem('ai-notepad-settings', JSON.stringify(settings.value))
          }
          
          alert('数据导入成功，请刷新页面查看')
          location.reload()
        } catch (error) {
          console.error('导入数据失败:', error)
          alert('导入数据失败，请检查文件格式')
        }
      }
      
      reader.readAsText(file)
      event.target.value = '' // 清空文件输入
    }

    const clearAllData = () => {
      if (confirm('确定要清除所有数据吗？此操作不可恢复！')) {
        localStorage.removeItem('ai-notepad-notes')
        localStorage.removeItem('ai-notepad-settings')
        alert('所有数据已清除，页面将刷新')
        location.reload()
      }
    }

    onMounted(() => {
      loadSettings()
    })

    return {
      showApiKey,
      importInput,
      settings,
      saveSettings,
      exportData,
      importData,
      clearAllData
    }
  }
}
</script>