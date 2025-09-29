<template>
  <div class="ai-chat-view min-h-screen bg-transparent py-6">
    <div class="max-w-6xl mx-auto px-4">
      <!-- 页面标题 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">🤖 AI 助手</h1>
        <p class="text-gray-600">智能对话，随时为你提供帮助和建议</p>
      </div>

      <!-- 主要内容区域 -->
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <!-- AI对话组件 -->
        <div class="lg:col-span-3">
          <AIChat />
        </div>

        <!-- 侧边栏 -->
        <div class="space-y-6">
          <!-- AI状态卡片 -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <div class="w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse"></div>
              AI 状态
            </h3>
            
            <div class="space-y-3">
              <div class="flex justify-between items-center text-sm">
                <span class="text-gray-600">连接状态</span>
                <span class="text-green-600 font-medium">在线</span>
              </div>
              <div class="flex justify-between items-center text-sm">
                <span class="text-gray-600">响应时间</span>
                <span class="text-gray-800 font-medium">{{ responseTime }}ms</span>
              </div>
              <div class="flex justify-between items-center text-sm">
                <span class="text-gray-600">今日对话</span>
                <span class="text-gray-800 font-medium">{{ todayChats }} 次</span>
              </div>
              <div class="flex justify-between items-center text-sm">
                <span class="text-gray-600">使用模型</span>
                <span class="text-blue-600 font-medium">GPT-3.5</span>
              </div>
            </div>
          </div>

          <!-- 快速操作 -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <svg class="w-5 h-5 text-blue-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              快速操作
            </h3>
            
            <div class="space-y-2">
              <button
                v-for="action in quickActions"
                :key="action.title"
                @click="executeQuickAction(action)"
                class="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors group"
              >
                <div class="flex items-center space-x-3">
                  <div class="text-2xl">{{ action.icon }}</div>
                  <div class="flex-1">
                    <div class="font-medium text-gray-800 group-hover:text-blue-700">{{ action.title }}</div>
                    <div class="text-xs text-gray-500">{{ action.description }}</div>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <!-- 对话模板 -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <svg class="w-5 h-5 text-purple-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              对话模板
            </h3>
            
            <div class="space-y-2">
              <button
                v-for="template in chatTemplates"
                :key="template.title"
                @click="useTemplate(template)"
                class="w-full text-left p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div class="font-medium text-gray-800 text-sm mb-1">{{ template.title }}</div>
                <div class="text-xs text-gray-600 line-clamp-2">{{ template.prompt }}</div>
              </button>
            </div>
          </div>

          <!-- 使用技巧 -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <svg class="w-5 h-5 text-yellow-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              使用技巧
            </h3>
            
            <div class="space-y-3 text-sm text-gray-600">
              <div class="flex items-start space-x-2">
                <span class="text-blue-500 font-bold">💡</span>
                <span>提供具体的上下文信息，获得更准确的回答</span>
              </div>
              <div class="flex items-start space-x-2">
                <span class="text-green-500 font-bold">📝</span>
                <span>可以要求AI帮你写作、总结、翻译等</span>
              </div>
              <div class="flex items-start space-x-2">
                <span class="text-purple-500 font-bold">🔍</span>
                <span>询问概念解释、学习建议等知识问题</span>
              </div>
              <div class="flex items-start space-x-2">
                <span class="text-red-500 font-bold">⚡</span>
                <span>使用"继续"让AI接着上一个回答</span>
              </div>
            </div>
          </div>

          <!-- API设置 -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <svg class="w-5 h-5 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              API 配置
            </h3>
            
            <div class="space-y-3">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">API 密钥</label>
                <div class="flex space-x-2">
                  <input
                    v-model="apiKey"
                    :type="showApiKey ? 'text' : 'password'"
                    placeholder="输入你的 OpenAI API 密钥"
                    class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    @click="showApiKey = !showApiKey"
                    class="px-3 py-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <svg v-if="showApiKey" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                    </svg>
                    <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <button
                @click="saveApiKey"
                :disabled="!apiKey.trim()"
                class="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm"
              >
                保存配置
              </button>
              
              <div class="text-xs text-gray-500">
                <p>💡 API密钥仅保存在本地，不会上传到服务器</p>
                <p>🔗 获取API密钥：<a href="https://platform.openai.com/api-keys" target="_blank" class="text-blue-500 hover:underline">OpenAI官网</a></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import AIChat from '../components/AIChat.vue'

export default {
  name: 'AIChatView',
  components: {
    AIChat
  },
  setup() {
    // 响应式数据
    const responseTime = ref(1200)
    const todayChats = ref(0)
    const apiKey = ref('')
    const showApiKey = ref(false)

    // 快速操作
    const quickActions = ref([
      {
        icon: '📝',
        title: '写作助手',
        description: '帮你写文章、邮件、报告',
        action: 'writing'
      },
      {
        icon: '📚',
        title: '学习辅导',
        description: '解答问题、解释概念',
        action: 'learning'
      },
      {
        icon: '💡',
        title: '创意灵感',
        description: '头脑风暴、创意想法',
        action: 'creative'
      },
      {
        icon: '🔍',
        title: '信息查询',
        description: '搜索资料、事实核查',
        action: 'research'
      },
      {
        icon: '🌐',
        title: '翻译助手',
        description: '多语言翻译服务',
        action: 'translate'
      },
      {
        icon: '📊',
        title: '数据分析',
        description: '分析数据、制作图表',
        action: 'analysis'
      }
    ])

    // 对话模板
    const chatTemplates = ref([
      {
        title: '工作邮件',
        prompt: '帮我写一封专业的工作邮件，主题是...'
      },
      {
        title: '学习计划',
        prompt: '帮我制定一个关于...的学习计划，时间为...'
      },
      {
        title: '代码解释',
        prompt: '请解释这段代码的功能和工作原理：...'
      },
      {
        title: '文章总结',
        prompt: '请帮我总结这篇文章的主要内容：...'
      },
      {
        title: '问题解答',
        prompt: '我有一个关于...的问题，请详细解答'
      },
      {
        title: '创意建议',
        prompt: '我需要一些关于...的创意想法和建议'
      }
    ])

    // 方法
    const executeQuickAction = (action) => {
      const prompts = {
        writing: '你好！我是你的写作助手。我可以帮你写各种类型的文档，包括文章、邮件、报告等。请告诉我你想要写什么？',
        learning: '你好！我是你的学习辅导助手。我可以解答各种学科的问题，解释复杂概念，提供学习建议。你想学习什么？',
        creative: '你好！我是你的创意助手。我可以帮你进行头脑风暴，提供创新想法和解决方案。你需要什么方面的创意？',
        research: '你好！我是你的研究助手。我可以帮你查找信息，核实事实，整理资料。你想了解什么？',
        translate: '你好！我是你的翻译助手。我可以在多种语言之间进行翻译。请提供你想要翻译的文本和目标语言。',
        analysis: '你好！我是你的数据分析助手。我可以帮你分析数据，解释趋势，提供洞察。请分享你的数据或问题。'
      }
      
      // 这里可以触发AI聊天组件发送消息
      console.log('执行快速操作:', action.action)
      console.log('提示语:', prompts[action.action])
    }

    const useTemplate = (template) => {
      // 这里可以将模板内容填入聊天输入框
      console.log('使用模板:', template.title)
      console.log('提示语:', template.prompt)
    }

    const saveApiKey = () => {
      if (apiKey.value.trim()) {
        localStorage.setItem('ai-api-key', apiKey.value.trim())
        alert('API密钥已保存！')
      }
    }

    const loadApiKey = () => {
      const saved = localStorage.getItem('ai-api-key')
      if (saved) {
        apiKey.value = saved
      }
    }

    const updateStats = () => {
      // 模拟更新统计数据
      responseTime.value = 800 + Math.random() * 800
      todayChats.value = Math.floor(Math.random() * 50)
    }

    // 生命周期
    onMounted(() => {
      loadApiKey()
      updateStats()
      
      // 定期更新响应时间
      setInterval(() => {
        responseTime.value = 800 + Math.random() * 800
      }, 10000)
    })

    return {
      responseTime,
      todayChats,
      apiKey,
      showApiKey,
      quickActions,
      chatTemplates,
      executeQuickAction,
      useTemplate,
      saveApiKey
    }
  }
}
</script>

<style scoped>
.ai-chat-view {
  min-height: calc(100vh - 64px);
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>