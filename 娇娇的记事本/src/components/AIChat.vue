<template>
  <div class="ai-chat bg-white rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
    <!-- 聊天头部 -->
    <div class="flex items-center justify-between p-4 border-b border-gray-200">
      <div class="flex items-center space-x-3">
        <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-800">AI 助手</h3>
          <p class="text-sm text-gray-500">{{ isTyping ? '正在输入...' : '在线' }}</p>
        </div>
      </div>
      
      <div class="flex items-center space-x-2">
        <button
          @click="clearChat"
          class="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          title="清空聊天记录"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
        
        <button
          @click="toggleSettings"
          class="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          title="设置"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>
    </div>

    <!-- 设置面板 -->
    <div v-if="showSettings" class="p-4 bg-gray-50 border-b border-gray-200">
      <h4 class="text-sm font-medium text-gray-700 mb-3">AI 设置</h4>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-medium text-gray-600 mb-1">模型选择</label>
          <select
            v-model="aiSettings.model"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
            <option value="gpt-4">GPT-4</option>
            <option value="claude-3">Claude-3</option>
          </select>
        </div>
        
        <div>
          <label class="block text-xs font-medium text-gray-600 mb-1">创造性 ({{ aiSettings.temperature }})</label>
          <input
            v-model.number="aiSettings.temperature"
            type="range"
            min="0"
            max="1"
            step="0.1"
            class="w-full"
          />
        </div>
        
        <div class="md:col-span-2">
          <label class="block text-xs font-medium text-gray-600 mb-1">系统提示词</label>
          <textarea
            v-model="aiSettings.systemPrompt"
            rows="2"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="设置AI的角色和行为..."
          ></textarea>
        </div>
      </div>
    </div>

    <!-- 聊天消息区域 -->
    <div ref="messagesContainer" class="flex-1 overflow-y-auto p-4 space-y-4">
      <div v-if="messages.length === 0" class="text-center text-gray-500 mt-8">
        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <p class="text-lg font-medium mb-2">开始与AI对话</p>
        <p class="text-sm">问我任何问题，我会尽力帮助你！</p>
      </div>
      
      <div
        v-for="message in messages"
        :key="message.id"
        :class="[
          'flex',
          message.role === 'user' ? 'justify-end' : 'justify-start'
        ]"
      >
        <div
          :class="[
            'max-w-xs lg:max-w-md px-4 py-2 rounded-lg',
            message.role === 'user'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-800'
          ]"
        >
          <div class="whitespace-pre-wrap text-sm">{{ message.content }}</div>
          <div
            :class="[
              'text-xs mt-1',
              message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
            ]"
          >
            {{ formatTime(message.timestamp) }}
          </div>
        </div>
      </div>
      
      <!-- 正在输入指示器 -->
      <div v-if="isTyping" class="flex justify-start">
        <div class="bg-gray-100 text-gray-800 max-w-xs lg:max-w-md px-4 py-2 rounded-lg">
          <div class="flex items-center space-x-1">
            <div class="flex space-x-1">
              <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
              <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
            </div>
            <span class="text-xs text-gray-500 ml-2">AI正在思考...</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="p-4 border-t border-gray-200">
      <div class="flex space-x-2">
        <div class="flex-1 relative">
          <textarea
            ref="messageInput"
            v-model="newMessage"
            @keydown.enter.prevent="handleEnterKey"
            @input="adjustTextareaHeight"
            rows="1"
            class="w-full px-4 py-2 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="输入消息..."
            :disabled="isTyping"
          ></textarea>
          
          <button
            @click="sendMessage"
            :disabled="!newMessage.trim() || isTyping"
            class="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-blue-500 hover:text-blue-600 disabled:text-gray-300 disabled:cursor-not-allowed"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
      
      <!-- 快捷操作 -->
      <div class="flex flex-wrap gap-2 mt-2">
        <button
          v-for="suggestion in quickSuggestions"
          :key="suggestion"
          @click="sendQuickMessage(suggestion)"
          class="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors"
          :disabled="isTyping"
        >
          {{ suggestion }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import { generateAIResponse } from '../utils/aiService'

export default {
  name: 'AIChat',
  setup() {
    // 响应式数据
    const messages = ref([])
    const newMessage = ref('')
    const isTyping = ref(false)
    const showSettings = ref(false)
    const messagesContainer = ref(null)
    const messageInput = ref(null)

    // AI设置
    const aiSettings = ref({
      model: 'gpt-3.5-turbo',
      temperature: 0.7,
      systemPrompt: '你是一个友善、有帮助的AI助手。请用简洁明了的方式回答用户的问题。'
    })

    // 快捷建议
    const quickSuggestions = ref([
      '你好！',
      '帮我总结一下',
      '给我一些建议',
      '解释一下这个概念',
      '写一个计划',
      '今天天气怎么样？'
    ])

    // 方法
    const formatTime = (timestamp) => {
      return new Date(timestamp).toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const scrollToBottom = () => {
      nextTick(() => {
        if (messagesContainer.value) {
          messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
        }
      })
    }

    const adjustTextareaHeight = () => {
      nextTick(() => {
        if (messageInput.value) {
          messageInput.value.style.height = 'auto'
          messageInput.value.style.height = Math.min(messageInput.value.scrollHeight, 120) + 'px'
        }
      })
    }

    const addMessage = (role, content) => {
      const message = {
        id: Date.now() + Math.random(),
        role,
        content,
        timestamp: Date.now()
      }
      messages.value.push(message)
      scrollToBottom()
      return message
    }

    const sendMessage = async () => {
      if (!newMessage.value.trim() || isTyping.value) return

      const userMessage = newMessage.value.trim()
      newMessage.value = ''
      adjustTextareaHeight()

      // 添加用户消息
      addMessage('user', userMessage)

      // 显示AI正在输入
      isTyping.value = true

      try {
        // 调用AI服务
        const aiResponse = await generateAIResponse(userMessage, {
          messages: messages.value.slice(-10), // 只发送最近10条消息作为上下文
          settings: aiSettings.value
        })

        // 添加AI回复
        addMessage('assistant', aiResponse)
      } catch (error) {
        console.error('AI响应错误:', error)
        addMessage('assistant', '抱歉，我现在无法回复。请稍后再试。')
      } finally {
        isTyping.value = false
      }
    }

    const sendQuickMessage = (message) => {
      if (isTyping.value) return
      newMessage.value = message
      sendMessage()
    }

    const handleEnterKey = (event) => {
      if (event.shiftKey) {
        // Shift+Enter 换行
        return
      }
      // Enter 发送消息
      sendMessage()
    }

    const clearChat = () => {
      if (confirm('确定要清空所有聊天记录吗？')) {
        messages.value = []
        saveMessages()
      }
    }

    const toggleSettings = () => {
      showSettings.value = !showSettings.value
    }

    const loadMessages = () => {
      const saved = localStorage.getItem('ai-chat-messages')
      if (saved) {
        try {
          messages.value = JSON.parse(saved)
        } catch (error) {
          console.error('加载聊天记录失败:', error)
        }
      }
    }

    const saveMessages = () => {
      try {
        localStorage.setItem('ai-chat-messages', JSON.stringify(messages.value))
      } catch (error) {
        console.error('保存聊天记录失败:', error)
      }
    }

    const loadSettings = () => {
      const saved = localStorage.getItem('ai-chat-settings')
      if (saved) {
        try {
          Object.assign(aiSettings.value, JSON.parse(saved))
        } catch (error) {
          console.error('加载AI设置失败:', error)
        }
      }
    }

    const saveSettings = () => {
      try {
        localStorage.setItem('ai-chat-settings', JSON.stringify(aiSettings.value))
      } catch (error) {
        console.error('保存AI设置失败:', error)
      }
    }

    // 监听消息变化，自动保存
    watch(messages, saveMessages, { deep: true })

    // 监听设置变化，自动保存
    watch(aiSettings, saveSettings, { deep: true })

    // 生命周期
    onMounted(() => {
      loadMessages()
      loadSettings()
      scrollToBottom()
    })

    return {
      messages,
      newMessage,
      isTyping,
      showSettings,
      messagesContainer,
      messageInput,
      aiSettings,
      quickSuggestions,
      formatTime,
      sendMessage,
      sendQuickMessage,
      handleEnterKey,
      clearChat,
      toggleSettings,
      adjustTextareaHeight
    }
  }
}
</script>

<style scoped>
.ai-chat {
  height: calc(100vh - 120px);
  min-height: 600px;
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-6px);
  }
}

.animate-bounce {
  animation: bounce 1s infinite;
}
</style>