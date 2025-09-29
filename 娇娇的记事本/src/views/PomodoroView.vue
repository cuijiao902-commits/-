<template>
  <div class="pomodoro-view min-h-screen bg-transparent py-6">
    <div class="max-w-4xl mx-auto px-4">
      <!-- 页面标题 -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">🍅 番茄钟</h1>
        <p class="text-gray-600">专注工作，高效休息，提升生产力</p>
      </div>

      <!-- 主要内容区域 -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- 番茄钟组件 -->
        <div class="lg:col-span-2">
          <PomodoroTimer />
        </div>

        <!-- 侧边栏 -->
        <div class="space-y-6">
          <!-- 今日目标 -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <svg class="w-5 h-5 text-blue-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              今日目标
            </h3>
            
            <div class="space-y-3">
              <div
                v-for="(goal, index) in todayGoals"
                :key="index"
                class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
              >
                <input
                  v-model="goal.completed"
                  type="checkbox"
                  class="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span
                  :class="[
                    'flex-1 text-sm',
                    goal.completed ? 'line-through text-gray-500' : 'text-gray-800'
                  ]"
                >
                  {{ goal.text }}
                </span>
                <button
                  @click="removeGoal(index)"
                  class="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <!-- 添加新目标 -->
              <div class="flex space-x-2">
                <input
                  v-model="newGoal"
                  @keydown.enter="addGoal"
                  type="text"
                  placeholder="添加新目标..."
                  class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  @click="addGoal"
                  :disabled="!newGoal.trim()"
                  class="px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- 番茄钟技巧 -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              使用技巧
            </h3>
            
            <div class="space-y-3 text-sm text-gray-600">
              <div class="flex items-start space-x-2">
                <span class="text-red-500 font-bold">1.</span>
                <span>选择一个任务，设定25分钟专注时间</span>
              </div>
              <div class="flex items-start space-x-2">
                <span class="text-red-500 font-bold">2.</span>
                <span>专注工作，避免任何干扰</span>
              </div>
              <div class="flex items-start space-x-2">
                <span class="text-green-500 font-bold">3.</span>
                <span>休息5分钟，放松身心</span>
              </div>
              <div class="flex items-start space-x-2">
                <span class="text-blue-500 font-bold">4.</span>
                <span>每4个番茄钟后，休息15-30分钟</span>
              </div>
            </div>
          </div>

          <!-- 历史记录 -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <svg class="w-5 h-5 text-purple-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              本周统计
            </h3>
            
            <div class="space-y-4">
              <div class="grid grid-cols-7 gap-1">
                <div
                  v-for="(day, index) in weeklyStats"
                  :key="index"
                  class="text-center"
                >
                  <div class="text-xs text-gray-500 mb-1">{{ day.name }}</div>
                  <div
                    :class="[
                      'w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium',
                      day.count > 0 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-400'
                    ]"
                  >
                    {{ day.count }}
                  </div>
                </div>
              </div>
              
              <div class="pt-3 border-t border-gray-200">
                <div class="flex justify-between items-center text-sm">
                  <span class="text-gray-600">本周总计</span>
                  <span class="font-medium text-gray-800">{{ weeklyTotal }} 个番茄钟</span>
                </div>
                <div class="flex justify-between items-center text-sm mt-1">
                  <span class="text-gray-600">平均每天</span>
                  <span class="font-medium text-gray-800">{{ Math.round(weeklyTotal / 7 * 10) / 10 }} 个</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 专注音乐 -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <svg class="w-5 h-5 text-indigo-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
              </svg>
              专注音乐
            </h3>
            
            <div class="space-y-2">
              <button
                v-for="music in focusMusic"
                :key="music.name"
                @click="playMusic(music)"
                :class="[
                  'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                  currentMusic?.name === music.name
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'hover:bg-gray-100 text-gray-700'
                ]"
              >
                <div class="flex items-center justify-between">
                  <span>{{ music.name }}</span>
                  <svg
                    v-if="currentMusic?.name === music.name && isPlaying"
                    class="w-4 h-4 text-indigo-500"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                  </svg>
                  <svg
                    v-else
                    class="w-4 h-4 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import PomodoroTimer from '../components/PomodoroTimer.vue'

export default {
  name: 'PomodoroView',
  components: {
    PomodoroTimer
  },
  setup() {
    // 响应式数据
    const todayGoals = ref([])
    const newGoal = ref('')
    const weeklyStats = ref([])
    const currentMusic = ref(null)
    const isPlaying = ref(false)

    // 专注音乐列表
    const focusMusic = ref([
      { name: '雨声', type: 'nature', url: null },
      { name: '森林鸟鸣', type: 'nature', url: null },
      { name: '海浪声', type: 'nature', url: null },
      { name: '轻音乐', type: 'instrumental', url: null },
      { name: '白噪音', type: 'noise', url: null },
      { name: '咖啡厅环境音', type: 'ambient', url: null }
    ])

    // 计算属性
    const weeklyTotal = computed(() => {
      return weeklyStats.value.reduce((total, day) => total + day.count, 0)
    })

    // 方法
    const addGoal = () => {
      if (newGoal.value.trim()) {
        todayGoals.value.push({
          text: newGoal.value.trim(),
          completed: false,
          createdAt: Date.now()
        })
        newGoal.value = ''
        saveGoals()
      }
    }

    const removeGoal = (index) => {
      todayGoals.value.splice(index, 1)
      saveGoals()
    }

    const playMusic = (music) => {
      if (currentMusic.value?.name === music.name) {
        // 切换播放/暂停
        isPlaying.value = !isPlaying.value
      } else {
        // 播放新音乐
        currentMusic.value = music
        isPlaying.value = true
      }
      
      // 这里可以集成实际的音频播放功能
      console.log(`${isPlaying.value ? '播放' : '暂停'}: ${music.name}`)
    }

    const initWeeklyStats = () => {
      const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
      const today = new Date()
      const currentDay = today.getDay() === 0 ? 6 : today.getDay() - 1 // 转换为周一开始
      
      weeklyStats.value = days.map((name, index) => ({
        name,
        count: Math.floor(Math.random() * 8), // 模拟数据
        isToday: index === currentDay
      }))
    }

    const loadGoals = () => {
      const saved = localStorage.getItem('pomodoro-goals')
      if (saved) {
        try {
          const goals = JSON.parse(saved)
          // 只加载今天的目标
          const today = new Date().toDateString()
          todayGoals.value = goals.filter(goal => {
            const goalDate = new Date(goal.createdAt).toDateString()
            return goalDate === today
          })
        } catch (error) {
          console.error('加载目标失败:', error)
        }
      }
    }

    const saveGoals = () => {
      try {
        localStorage.setItem('pomodoro-goals', JSON.stringify(todayGoals.value))
      } catch (error) {
        console.error('保存目标失败:', error)
      }
    }

    // 监听目标变化
    watch(todayGoals, saveGoals, { deep: true })

    // 生命周期
    onMounted(() => {
      loadGoals()
      initWeeklyStats()
    })

    return {
      todayGoals,
      newGoal,
      weeklyStats,
      weeklyTotal,
      currentMusic,
      isPlaying,
      focusMusic,
      addGoal,
      removeGoal,
      playMusic
    }
  }
}
</script>

<style scoped>
.pomodoro-view {
  min-height: calc(100vh - 64px);
}
</style>