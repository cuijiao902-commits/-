// 本地存储管理工具

// 存储键名常量
const STORAGE_KEYS = {
  NOTES: 'ai-notepad-notes',
  SETTINGS: 'ai-notepad-settings'
}

// 默认设置
const DEFAULT_SETTINGS = {
  openaiApiKey: '',
  aiModel: 'gpt-3.5-turbo',
  apiBaseUrl: 'https://api.openai.com/v1',
  autoSave: true,
  autoGenerateTitle: true
}

/**
 * 生成唯一ID
 * @returns {string} 唯一标识符
 */
export function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9)
}

/**
 * 获取当前时间的ISO字符串
 * @returns {string} ISO时间字符串
 */
export function getCurrentTime() {
  return new Date().toISOString()
}

/**
 * 创建新笔记对象
 * @param {Object} noteData 笔记数据
 * @returns {Object} 完整的笔记对象
 */
export function createNote(noteData = {}) {
  const now = getCurrentTime()
  return {
    id: generateId(),
    title: noteData.title || '',
    content: noteData.content || '',
    category: noteData.category || 'life',
    urgency: noteData.urgency || 'medium',
    tags: noteData.tags || [],
    createdAt: now,
    updatedAt: now,
    ...noteData
  }
}

/**
 * 从localStorage加载笔记
 * @returns {Array} 笔记数组
 */
export function loadNotes() {
  try {
    const notesJson = localStorage.getItem(STORAGE_KEYS.NOTES)
    if (!notesJson) return []
    
    const notes = JSON.parse(notesJson)
    return Array.isArray(notes) ? notes : []
  } catch (error) {
    console.error('加载笔记失败:', error)
    return []
  }
}

/**
 * 保存笔记到localStorage
 * @param {Array} notes 笔记数组
 * @returns {boolean} 是否保存成功
 */
export function saveNotes(notes) {
  try {
    if (!Array.isArray(notes)) {
      throw new Error('笔记数据必须是数组格式')
    }
    
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes))
    return true
  } catch (error) {
    console.error('保存笔记失败:', error)
    return false
  }
}

/**
 * 添加新笔记
 * @param {Object} noteData 笔记数据
 * @returns {Object|null} 创建的笔记对象或null
 */
export function addNote(noteData) {
  try {
    const notes = loadNotes()
    const newNote = createNote(noteData)
    notes.unshift(newNote) // 添加到数组开头，最新的在前面
    
    if (saveNotes(notes)) {
      return newNote
    }
    return null
  } catch (error) {
    console.error('添加笔记失败:', error)
    return null
  }
}

/**
 * 更新笔记
 * @param {string} noteId 笔记ID
 * @param {Object} updateData 更新的数据
 * @returns {Object|null} 更新后的笔记对象或null
 */
export function updateNote(noteId, updateData) {
  try {
    const notes = loadNotes()
    const noteIndex = notes.findIndex(note => note.id === noteId)
    
    if (noteIndex === -1) {
      throw new Error('未找到指定笔记')
    }
    
    // 更新笔记数据
    notes[noteIndex] = {
      ...notes[noteIndex],
      ...updateData,
      updatedAt: getCurrentTime()
    }
    
    if (saveNotes(notes)) {
      return notes[noteIndex]
    }
    return null
  } catch (error) {
    console.error('更新笔记失败:', error)
    return null
  }
}

/**
 * 删除笔记
 * @param {string} noteId 笔记ID
 * @returns {boolean} 是否删除成功
 */
export function deleteNote(noteId) {
  try {
    const notes = loadNotes()
    const filteredNotes = notes.filter(note => note.id !== noteId)
    
    if (filteredNotes.length === notes.length) {
      throw new Error('未找到指定笔记')
    }
    
    return saveNotes(filteredNotes)
  } catch (error) {
    console.error('删除笔记失败:', error)
    return false
  }
}

/**
 * 根据ID获取笔记
 * @param {string} noteId 笔记ID
 * @returns {Object|null} 笔记对象或null
 */
export function getNoteById(noteId) {
  try {
    const notes = loadNotes()
    return notes.find(note => note.id === noteId) || null
  } catch (error) {
    console.error('获取笔记失败:', error)
    return null
  }
}

/**
 * 搜索笔记
 * @param {string} query 搜索关键词
 * @param {Object} options 搜索选项
 * @returns {Array} 匹配的笔记数组
 */
export function searchNotes(query, options = {}) {
  try {
    if (!query || typeof query !== 'string') {
      return []
    }
    
    const notes = loadNotes()
    const searchQuery = query.toLowerCase().trim()
    
    return notes.filter(note => {
      // 搜索标题
      if (note.title && note.title.toLowerCase().includes(searchQuery)) {
        return true
      }
      
      // 搜索内容
      if (note.content && note.content.toLowerCase().includes(searchQuery)) {
        return true
      }
      
      // 搜索标签
      if (note.tags && Array.isArray(note.tags)) {
        return note.tags.some(tag => 
          tag.toLowerCase().includes(searchQuery)
        )
      }
      
      return false
    }).map(note => {
      // 计算相关性评分
      let relevance = 0
      const titleMatch = note.title && note.title.toLowerCase().includes(searchQuery)
      const contentMatch = note.content && note.content.toLowerCase().includes(searchQuery)
      const tagMatch = note.tags && note.tags.some(tag => 
        tag.toLowerCase().includes(searchQuery)
      )
      
      if (titleMatch) relevance += 3
      if (contentMatch) relevance += 2
      if (tagMatch) relevance += 1
      
      return {
        ...note,
        relevance,
        matchType: titleMatch ? 'title' : (contentMatch ? 'content' : 'tag')
      }
    }).sort((a, b) => {
      // 按相关性和时间排序
      if (a.relevance !== b.relevance) {
        return b.relevance - a.relevance
      }
      return new Date(b.updatedAt) - new Date(a.updatedAt)
    })
  } catch (error) {
    console.error('搜索笔记失败:', error)
    return []
  }
}

/**
 * 按分类筛选笔记
 * @param {string} category 分类
 * @returns {Array} 筛选后的笔记数组
 */
export function filterNotesByCategory(category) {
  try {
    if (!category || category === 'all') {
      return loadNotes()
    }
    
    const notes = loadNotes()
    return notes.filter(note => note.category === category)
  } catch (error) {
    console.error('筛选笔记失败:', error)
    return []
  }
}

/**
 * 获取今日笔记
 * @returns {Array} 今日创建的笔记数组
 */
export function getTodayNotes() {
  try {
    const notes = loadNotes()
    const today = new Date().toDateString()
    
    return notes.filter(note => {
      const noteDate = new Date(note.createdAt).toDateString()
      return noteDate === today
    })
  } catch (error) {
    console.error('获取今日笔记失败:', error)
    return []
  }
}

/**
 * 按时间分组笔记
 * @param {Array} notes 笔记数组
 * @returns {Object} 分组后的笔记对象
 */
export function groupNotesByTime(notes = []) {
  try {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const thisWeekStart = new Date(today)
    thisWeekStart.setDate(today.getDate() - today.getDay())
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    
    const groups = {
      today: [],
      thisWeek: [],
      thisMonth: [],
      earlier: []
    }
    
    notes.forEach(note => {
      const noteDate = new Date(note.createdAt)
      
      if (noteDate >= today) {
        groups.today.push(note)
      } else if (noteDate >= thisWeekStart) {
        groups.thisWeek.push(note)
      } else if (noteDate >= thisMonthStart) {
        groups.thisMonth.push(note)
      } else {
        groups.earlier.push(note)
      }
    })
    
    return groups
  } catch (error) {
    console.error('分组笔记失败:', error)
    return {
      today: [],
      thisWeek: [],
      thisMonth: [],
      earlier: []
    }
  }
}

/**
 * 加载设置
 * @returns {Object} 设置对象
 */
export function loadSettings() {
  try {
    const settingsJson = localStorage.getItem(STORAGE_KEYS.SETTINGS)
    if (!settingsJson) return { ...DEFAULT_SETTINGS }
    
    const settings = JSON.parse(settingsJson)
    return { ...DEFAULT_SETTINGS, ...settings }
  } catch (error) {
    console.error('加载设置失败:', error)
    return { ...DEFAULT_SETTINGS }
  }
}

/**
 * 保存设置
 * @param {Object} settings 设置对象
 * @returns {boolean} 是否保存成功
 */
export function saveSettings(settings) {
  try {
    const mergedSettings = { ...DEFAULT_SETTINGS, ...settings }
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(mergedSettings))
    return true
  } catch (error) {
    console.error('保存设置失败:', error)
    return false
  }
}

/**
 * 清除所有数据
 * @returns {boolean} 是否清除成功
 */
export function clearAllData() {
  try {
    localStorage.removeItem(STORAGE_KEYS.NOTES)
    localStorage.removeItem(STORAGE_KEYS.SETTINGS)
    return true
  } catch (error) {
    console.error('清除数据失败:', error)
    return false
  }
}

/**
 * 导出所有数据
 * @returns {Object} 导出的数据对象
 */
export function exportAllData() {
  try {
    return {
      notes: loadNotes(),
      settings: loadSettings(),
      exportDate: getCurrentTime(),
      version: '1.0'
    }
  } catch (error) {
    console.error('导出数据失败:', error)
    return null
  }
}

/**
 * 导入数据
 * @param {Object} data 导入的数据对象
 * @returns {boolean} 是否导入成功
 */
export function importData(data) {
  try {
    if (!data || typeof data !== 'object') {
      throw new Error('无效的数据格式')
    }
    
    if (data.notes && Array.isArray(data.notes)) {
      saveNotes(data.notes)
    }
    
    if (data.settings && typeof data.settings === 'object') {
      saveSettings(data.settings)
    }
    
    return true
  } catch (error) {
    console.error('导入数据失败:', error)
    return false
  }
}