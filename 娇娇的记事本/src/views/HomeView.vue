<template>
  <div class="h-full bg-transparent flex flex-col">
    <!-- 主页标题区域 -->
    <div class="text-center py-16">
      <h1 class="text-5xl font-bold text-white mb-4">Calla的小助手</h1>
      <p class="text-xl text-white/80">AI随时为您服务，一切问题不是个事~~~</p>
    </div>

    <!-- 功能卡片区域 -->
    <div class="flex-1 px-8 pb-16">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 max-w-7xl mx-auto">
        <!-- AI对话卡片 -->
        <div class="bg-white/95 backdrop-blur-lg rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
          <div class="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center mb-4">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-800 mb-2">AI 对话</h3>
          <p class="text-gray-600 text-sm mb-4">与多个AI模型进行智能对话，支持多种对话模式和智能回复</p>
          <ul class="text-sm text-gray-500 mb-6 space-y-1">
            <li>• 多模型支持</li>
            <li>• 语音识别</li>
            <li>• 智能回复模板</li>
            <li>• 对话历史</li>
          </ul>
          <button 
            @click="navigateTo('/ai-chat')"
            class="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 px-4 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center space-x-2"
          >
            <span>开始使用</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
            </svg>
          </button>
        </div>

        <!-- AI笔记卡片 -->
        <div class="bg-white/95 backdrop-blur-lg rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
          <div class="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center mb-4">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-800 mb-2">AI 笔记</h3>
          <p class="text-gray-600 text-sm mb-4">智能笔记应用，支持AI自动生成摘要和内容优化</p>
          <ul class="text-sm text-gray-500 mb-6 space-y-1">
            <li>• AI辅助写作</li>
            <li>• 智能标签</li>
            <li>• 内容优化</li>
            <li>• Markdown支持</li>
          </ul>
          <button 
            @click="navigateTo('/notepad')"
            class="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white py-2 px-4 rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all flex items-center justify-center space-x-2"
          >
            <span>开始使用</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
            </svg>
          </button>
        </div>

        <!-- 待办清单卡片 -->
        <div class="bg-white/95 backdrop-blur-lg rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
          <div class="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center mb-4">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-800 mb-2">待办清单</h3>
          <p class="text-gray-600 text-sm mb-4">智能待办事项管理，支持AI任务分解和优先级设置</p>
          <ul class="text-sm text-gray-500 mb-6 space-y-1">
            <li>• 任务分类</li>
            <li>• 智能排序</li>
            <li>• 进度跟踪</li>
            <li>• 提醒功能</li>
          </ul>
          <button 
            @click="navigateTo('/todo')"
            class="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-2 px-4 rounded-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center space-x-2"
          >
            <span>开始使用</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
            </svg>
          </button>
        </div>

        <!-- 番茄钟卡片 -->
        <div class="bg-white/95 backdrop-blur-lg rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
          <div class="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center mb-4">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-800 mb-2">番茄钟</h3>
          <p class="text-gray-600 text-sm mb-4">专注时间管理计时器，支持自定义时长和专注模式</p>
          <ul class="text-sm text-gray-500 mb-6 space-y-1">
            <li>• 25分钟专注</li>
            <li>• 休息切换</li>
            <li>• 动态背景</li>
            <li>• 音效提醒</li>
          </ul>
          <button 
            @click="navigateTo('/pomodoro')"
            class="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-2 px-4 rounded-lg hover:from-red-600 hover:to-red-700 transition-all flex items-center justify-center space-x-2"
          >
            <span>开始专注</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
            </svg>
          </button>
        </div>

        <!-- 项目管理卡片 -->
        <div class="bg-white/95 backdrop-blur-lg rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
          <div class="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center mb-4">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-800 mb-2">项目管理</h3>
          <p class="text-gray-600 text-sm mb-4">完整的项目管理解决方案，支持看板视图和统计分析</p>
          <ul class="text-sm text-gray-500 mb-6 space-y-1">
            <li>• 看板视图</li>
            <li>• 任务分配</li>
            <li>• 进度统计</li>
            <li>• 团队协作</li>
          </ul>
          <button 
            @click="navigateTo('/project')"
            class="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 text-white py-2 px-4 rounded-lg hover:from-indigo-600 hover:to-indigo-700 transition-all flex items-center justify-center space-x-2"
          >
            <span>开始使用</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomeView',
  methods: {
    navigateTo(path) {
      this.$router.push(path)
    }
  }
}
</script>

<style scoped>
/* 卡片悬停效果 */
.bg-white\/95:hover {
  background-color: rgba(255, 255, 255, 0.98);
}

/* 响应式调整 */
@media (max-width: 1024px) {
  .grid-cols-5 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .grid-cols-5 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .grid-cols-5 {
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }
}
</style>