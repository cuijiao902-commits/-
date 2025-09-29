<template>
  <div class="relative">
    <!-- 搜索输入框 -->
    <div class="relative">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="搜索笔记..."
        class="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        @focus="showResults = true"
        @blur="handleBlur"
        @keydown.escape="clearSearch"
        @keydown.enter="selectFirstResult"
      />
      <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
        </svg>
      </div>
      <!-- 清除按钮 -->
      <button
        v-if="searchQuery"
        @click="clearSearch"
        class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
    </div>

    <!-- 搜索结果下拉框 -->
    <div
      v-if="showResults && searchQuery"
      class="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
    >
      <!-- 搜索结果 -->
      <div v-if="searchResults.length > 0" class="p-2">
        <div class="text-xs text-gray-500 px-2 py-1 mb-2">
          找到 {{ searchResults.length }} 条结果
        </div>
        <SearchResultItem
          v-for="(result, index) in searchResults"
          :key="result.note.id"
          :result="result"
          :isHighlighted="index === highlightedIndex"
          @select="selectResult(result)"
        />
      </div>

      <!-- 无结果 -->
      <div v-else class="p-4 text-center">
        <div class="text-gray-400 mb-2">
          <svg class="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
        </div>
        <p class="text-gray-500 text-sm">未找到相关笔记</p>
        <p class="text-gray-400 text-xs mt-1">尝试使用不同的关键词</p>
      </div>

      <!-- 搜索提示 -->
      <div class="border-t border-gray-100 p-2 bg-gray-50">
        <div class="text-xs text-gray-500 flex items-center justify-between">
          <span>按 Enter 选择第一个结果</span>
          <span>按 Esc 关闭搜索</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, inject } from 'vue'
import SearchResultItem from './SearchResultItem.vue'

export default {
  name: 'SearchBar',
  components: {
    SearchResultItem
  },
  setup() {
    const searchQuery = ref('')
    const showResults = ref(false)
    const highlightedIndex = ref(0)

    // 注入全局数据（从App.vue）
    const notes = inject('notes', [])
    const selectNote = inject('selectNote', () => {})

    const searchResults = computed(() => {
      if (!searchQuery.value.trim()) return []

      const query = searchQuery.value.toLowerCase().trim()
      const results = []

      notes.value.forEach(note => {
        const matches = []
        
        // 搜索标题
        if (note.title && note.title.toLowerCase().includes(query)) {
          matches.push({
            type: 'title',
            text: note.title,
            highlighted: highlightText(note.title, query)
          })
        }

        // 搜索内容
        if (note.content && note.content.toLowerCase().includes(query)) {
          const contentMatch = extractContentMatch(note.content, query)
          matches.push({
            type: 'content',
            text: contentMatch,
            highlighted: highlightText(contentMatch, query)
          })
        }

        // 搜索标签
        if (note.tags) {
          note.tags.forEach(tag => {
            if (tag.toLowerCase().includes(query)) {
              matches.push({
                type: 'tag',
                text: tag,
                highlighted: highlightText(tag, query)
              })
            }
          })
        }

        if (matches.length > 0) {
          results.push({
            note,
            matches,
            relevance: calculateRelevance(note, query, matches)
          })
        }
      })

      // 按相关性排序
      return results.sort((a, b) => b.relevance - a.relevance)
    })

    const highlightText = (text, query) => {
      if (!text || !query) return text
      
      const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi')
      return text.replace(regex, '<mark class="bg-yellow-200">$1</mark>')
    }

    const extractContentMatch = (content, query) => {
      const index = content.toLowerCase().indexOf(query.toLowerCase())
      if (index === -1) return content.substring(0, 100)
      
      const start = Math.max(0, index - 30)
      const end = Math.min(content.length, index + query.length + 30)
      let excerpt = content.substring(start, end)
      
      if (start > 0) excerpt = '...' + excerpt
      if (end < content.length) excerpt = excerpt + '...'
      
      return excerpt
    }

    const calculateRelevance = (note, query, matches) => {
      let score = 0
      
      matches.forEach(match => {
        switch (match.type) {
          case 'title':
            score += 10 // 标题匹配权重最高
            break
          case 'content':
            score += 5
            break
          case 'tag':
            score += 3
            break
        }
      })
      
      // 考虑笔记的新旧程度
      const daysSinceCreated = (Date.now() - new Date(note.createdAt)) / (1000 * 60 * 60 * 24)
      score += Math.max(0, 5 - daysSinceCreated * 0.1) // 新笔记加分
      
      return score
    }

    const escapeRegExp = (string) => {
      return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }

    const selectResult = (result) => {
      selectNote(result.note)
      clearSearch()
    }

    const selectFirstResult = () => {
      if (searchResults.value.length > 0) {
        selectResult(searchResults.value[0])
      }
    }

    const clearSearch = () => {
      searchQuery.value = ''
      showResults.value = false
      highlightedIndex.value = 0
    }

    const handleBlur = () => {
      // 延迟隐藏结果，以便点击结果项能够正常工作
      setTimeout(() => {
        showResults.value = false
      }, 200)
    }

    // 监听搜索查询变化
    watch(searchQuery, () => {
      highlightedIndex.value = 0
      if (searchQuery.value.trim()) {
        showResults.value = true
      }
    })

    return {
      searchQuery,
      showResults,
      highlightedIndex,
      searchResults,
      selectResult,
      selectFirstResult,
      clearSearch,
      handleBlur
    }
  }
}
</script>