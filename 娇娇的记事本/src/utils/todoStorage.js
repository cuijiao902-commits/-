// 待办清单本地存储管理工具

// 存储键名常量
const STORAGE_KEY = 'ai-notepad-todos'

/**
 * 生成唯一ID
 * @returns {string} 唯一标识符
 */
export function generateTodoId() {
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
 * 创建新待办事项对象
 * @param {Object} todoData 待办事项数据
 * @returns {Object} 完整的待办事项对象
 */
export function createTodo(todoData = {}) {
  const now = getCurrentTime()
  return {
    id: generateTodoId(),
    text: todoData.text || '',
    completed: todoData.completed || false,
    createdAt: now,
    ...todoData
  }
}

/**
 * 从本地存储加载所有待办事项
 * @returns {Array} 待办事项数组
 */
export function loadTodos() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('加载待办事项失败:', error)
  }
  return []
}

/**
 * 保存待办事项到本地存储
 * @param {Array} todos 待办事项数组
 * @returns {boolean} 是否保存成功
 */
export function saveTodos(todos) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    return true
  } catch (error) {
    console.error('保存待办事项失败:', error)
    return false
  }
}

/**
 * 添加新的待办事项
 * @param {Object} todoData 待办事项数据
 * @returns {Object|null} 新创建的待办事项或null
 */
export function addTodo(todoData) {
  try {
    const todos = loadTodos()
    const newTodo = createTodo(todoData)
    todos.unshift(newTodo) // 添加到数组开头
    
    if (saveTodos(todos)) {
      return newTodo
    }
  } catch (error) {
    console.error('添加待办事项失败:', error)
  }
  return null
}

/**
 * 更新待办事项
 * @param {string} todoId 待办事项ID
 * @param {Object} updateData 更新数据
 * @returns {Object|null} 更新后的待办事项或null
 */
export function updateTodo(todoId, updateData) {
  try {
    const todos = loadTodos()
    const todoIndex = todos.findIndex(todo => todo.id === todoId)
    
    if (todoIndex !== -1) {
      const updatedTodo = {
        ...todos[todoIndex],
        ...updateData,
        updatedAt: getCurrentTime()
      }
      
      todos[todoIndex] = updatedTodo
      
      if (saveTodos(todos)) {
        return updatedTodo
      }
    }
  } catch (error) {
    console.error('更新待办事项失败:', error)
  }
  return null
}

/**
 * 删除待办事项
 * @param {string} todoId 待办事项ID
 * @returns {boolean} 是否删除成功
 */
export function deleteTodo(todoId) {
  try {
    const todos = loadTodos()
    const filteredTodos = todos.filter(todo => todo.id !== todoId)
    
    if (filteredTodos.length !== todos.length) {
      return saveTodos(filteredTodos)
    }
  } catch (error) {
    console.error('删除待办事项失败:', error)
  }
  return false
}

/**
 * 切换待办事项完成状态
 * @param {string} todoId 待办事项ID
 * @returns {Object|null} 更新后的待办事项或null
 */
export function toggleTodoComplete(todoId) {
  try {
    const todos = loadTodos()
    const todo = todos.find(t => t.id === todoId)
    
    if (todo) {
      return updateTodo(todoId, { completed: !todo.completed })
    }
  } catch (error) {
    console.error('切换待办事项状态失败:', error)
  }
  return null
}

/**
 * 根据ID获取待办事项
 * @param {string} todoId 待办事项ID
 * @returns {Object|null} 待办事项或null
 */
export function getTodoById(todoId) {
  try {
    const todos = loadTodos()
    return todos.find(todo => todo.id === todoId) || null
  } catch (error) {
    console.error('获取待办事项失败:', error)
    return null
  }
}

/**
 * 根据完成状态筛选待办事项
 * @param {string} filter 筛选条件: 'all', 'active', 'completed'
 * @returns {Array} 筛选后的待办事项数组
 */
export function filterTodos(filter = 'all') {
  try {
    const todos = loadTodos()
    
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed)
      case 'completed':
        return todos.filter(todo => todo.completed)
      case 'all':
      default:
        return todos
    }
  } catch (error) {
    console.error('筛选待办事项失败:', error)
    return []
  }
}

/**
 * 获取待办事项统计信息
 * @returns {Object} 统计信息
 */
export function getTodoStats() {
  try {
    const todos = loadTodos()
    const total = todos.length
    const completed = todos.filter(todo => todo.completed).length
    const active = total - completed
    
    return {
      total,
      completed,
      active,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    }
  } catch (error) {
    console.error('获取统计信息失败:', error)
    return {
      total: 0,
      completed: 0,
      active: 0,
      completionRate: 0
    }
  }
}

/**
 * 清空所有待办事项
 * @returns {boolean} 是否清空成功
 */
export function clearAllTodos() {
  try {
    return saveTodos([])
  } catch (error) {
    console.error('清空待办事项失败:', error)
    return false
  }
}

/**
 * 清空已完成的待办事项
 * @returns {boolean} 是否清空成功
 */
export function clearCompletedTodos() {
  try {
    const todos = loadTodos()
    const activeTodos = todos.filter(todo => !todo.completed)
    return saveTodos(activeTodos)
  } catch (error) {
    console.error('清空已完成待办事项失败:', error)
    return false
  }
}