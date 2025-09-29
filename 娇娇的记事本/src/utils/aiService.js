// AI服务工具 - 与OpenAI API交互

import { loadSettings } from './storage.js'

/**
 * 调用OpenAI API
 * @param {Array} messages 消息数组
 * @param {Object} options 选项
 * @returns {Promise<string>} AI响应文本
 */
async function callOpenAI(messages, options = {}) {
  const settings = loadSettings()
  
  if (!settings.openaiApiKey) {
    throw new Error('请先在设置中配置OpenAI API密钥')
  }
  
  const requestBody = {
    model: settings.aiModel || 'gpt-3.5-turbo',
    messages: messages,
    max_tokens: options.maxTokens || 1000,
    temperature: options.temperature || 0.7,
    top_p: options.topP || 1,
    frequency_penalty: options.frequencyPenalty || 0,
    presence_penalty: options.presencePenalty || 0
  }
  
  try {
    const response = await fetch(`${settings.apiBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.openaiApiKey}`
      },
      body: JSON.stringify(requestBody)
    })
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(`API请求失败: ${response.status} ${response.statusText}${errorData.error?.message ? ' - ' + errorData.error.message : ''}`)
    }
    
    const data = await response.json()
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('API响应格式异常')
    }
    
    return data.choices[0].message.content.trim()
  } catch (error) {
    console.error('OpenAI API调用失败:', error)
    throw error
  }
}

/**
 * 生成笔记标题
 * @param {string} content 笔记内容
 * @returns {Promise<string>} 生成的标题
 */
export async function generateTitle(content) {
  if (!content || typeof content !== 'string') {
    throw new Error('笔记内容不能为空')
  }
  
  const contentPreview = content.length > 500 ? content.substring(0, 500) + '...' : content
  
  const messages = [
    {
      role: 'system',
      content: '你是一个专业的笔记助手。请根据用户提供的笔记内容，生成一个简洁、准确、有吸引力的标题。标题应该：1. 不超过20个字符 2. 准确概括内容主题 3. 简洁明了 4. 避免使用标点符号 5. 直接返回标题文本，不要添加引号或其他格式'
    },
    {
      role: 'user',
      content: `请为以下笔记内容生成一个合适的标题：\n\n${contentPreview}`
    }
  ]
  
  try {
    const title = await callOpenAI(messages, {
      maxTokens: 50,
      temperature: 0.7
    })
    
    // 清理标题，移除可能的引号和多余空格
    return title.replace(/^["'`]|["'`]$/g, '').trim()
  } catch (error) {
    console.error('生成标题失败:', error)
    throw new Error(`生成标题失败: ${error.message}`)
  }
}

/**
 * 润色文本
 * @param {string} text 原始文本
 * @param {string} style 润色风格 (formal, casual, academic, creative)
 * @returns {Promise<string>} 润色后的文本
 */
export async function polishText(text, style = 'formal') {
  if (!text || typeof text !== 'string') {
    throw new Error('文本内容不能为空')
  }
  
  const stylePrompts = {
    formal: '请将文本润色为正式、专业的风格，保持原意不变，提升表达的准确性和专业性',
    casual: '请将文本润色为轻松、自然的风格，保持原意不变，让表达更加亲切和易懂',
    academic: '请将文本润色为学术、严谨的风格，保持原意不变，提升逻辑性和学术性',
    creative: '请将文本润色为富有创意、生动的风格，保持原意不变，让表达更加有趣和吸引人'
  }
  
  const prompt = stylePrompts[style] || stylePrompts.formal
  
  const messages = [
    {
      role: 'system',
      content: `你是一个专业的文本编辑助手。${prompt}。请直接返回润色后的文本，不要添加任何解释或说明。`
    },
    {
      role: 'user',
      content: `请润色以下文本：\n\n${text}`
    }
  ]
  
  try {
    return await callOpenAI(messages, {
      maxTokens: Math.max(text.length * 2, 500),
      temperature: 0.5
    })
  } catch (error) {
    console.error('润色文本失败:', error)
    throw new Error(`润色文本失败: ${error.message}`)
  }
}

/**
 * 续写文本
 * @param {string} text 原始文本
 * @param {number} length 续写长度 (short, medium, long)
 * @returns {Promise<string>} 续写的文本
 */
export async function continueText(text, length = 'medium') {
  if (!text || typeof text !== 'string') {
    throw new Error('文本内容不能为空')
  }
  
  const lengthSettings = {
    short: { maxTokens: 200, description: '简短续写（1-2段）' },
    medium: { maxTokens: 500, description: '中等续写（2-4段）' },
    long: { maxTokens: 1000, description: '长篇续写（4-8段）' }
  }
  
  const setting = lengthSettings[length] || lengthSettings.medium
  
  const messages = [
    {
      role: 'system',
      content: `你是一个专业的写作助手。请根据用户提供的文本内容，进行${setting.description}的自然续写。续写应该：1. 与原文风格保持一致 2. 逻辑连贯，内容相关 3. 自然流畅，不突兀 4. 直接返回续写内容，不要添加任何解释`
    },
    {
      role: 'user',
      content: `请为以下文本进行续写：\n\n${text}`
    }
  ]
  
  try {
    return await callOpenAI(messages, {
      maxTokens: setting.maxTokens,
      temperature: 0.8
    })
  } catch (error) {
    console.error('续写文本失败:', error)
    throw new Error(`续写文本失败: ${error.message}`)
  }
}

/**
 * 总结文本
 * @param {string} text 原始文本
 * @param {string} type 总结类型 (brief, detailed, bullet)
 * @returns {Promise<string>} 总结文本
 */
export async function summarizeText(text, type = 'brief') {
  if (!text || typeof text !== 'string') {
    throw new Error('文本内容不能为空')
  }
  
  const typePrompts = {
    brief: '请提供一个简洁的总结，控制在100字以内',
    detailed: '请提供一个详细的总结，包含主要观点和关键信息',
    bullet: '请以要点形式总结，使用项目符号列出主要内容'
  }
  
  const prompt = typePrompts[type] || typePrompts.brief
  
  const messages = [
    {
      role: 'system',
      content: `你是一个专业的文本总结助手。${prompt}。请直接返回总结内容，不要添加任何解释或说明。`
    },
    {
      role: 'user',
      content: `请总结以下文本：\n\n${text}`
    }
  ]
  
  try {
    return await callOpenAI(messages, {
      maxTokens: type === 'detailed' ? 800 : 300,
      temperature: 0.3
    })
  } catch (error) {
    console.error('总结文本失败:', error)
    throw new Error(`总结文本失败: ${error.message}`)
  }
}

/**
 * 生成标签
 * @param {string} content 笔记内容
 * @param {number} maxTags 最大标签数量
 * @returns {Promise<Array>} 生成的标签数组
 */
export async function generateTags(content, maxTags = 5) {
  if (!content || typeof content !== 'string') {
    throw new Error('笔记内容不能为空')
  }
  
  const contentPreview = content.length > 800 ? content.substring(0, 800) + '...' : content
  
  const messages = [
    {
      role: 'system',
      content: `你是一个专业的标签生成助手。请根据用户提供的笔记内容，生成${maxTags}个以内的相关标签。标签应该：1. 简洁明了，每个标签不超过6个字符 2. 准确反映内容主题 3. 避免重复和冗余 4. 以JSON数组格式返回，例如：["标签1", "标签2", "标签3"]`
    },
    {
      role: 'user',
      content: `请为以下笔记内容生成标签：\n\n${contentPreview}`
    }
  ]
  
  try {
    const response = await callOpenAI(messages, {
      maxTokens: 100,
      temperature: 0.5
    })
    
    // 尝试解析JSON响应
    try {
      const tags = JSON.parse(response)
      if (Array.isArray(tags)) {
        return tags.slice(0, maxTags).map(tag => String(tag).trim())
      }
    } catch (parseError) {
      // 如果JSON解析失败，尝试从文本中提取标签
      const tagMatches = response.match(/["']([^"']+)["']/g)
      if (tagMatches) {
        return tagMatches
          .map(match => match.replace(/["']/g, '').trim())
          .slice(0, maxTags)
      }
    }
    
    // 如果都失败了，返回空数组
    return []
  } catch (error) {
    console.error('生成标签失败:', error)
    throw new Error(`生成标签失败: ${error.message}`)
  }
}

/**
 * 翻译文本
 * @param {string} text 原始文本
 * @param {string} targetLang 目标语言
 * @returns {Promise<string>} 翻译后的文本
 */
export async function translateText(text, targetLang = 'en') {
  if (!text || typeof text !== 'string') {
    throw new Error('文本内容不能为空')
  }
  
  const langNames = {
    'en': '英语',
    'zh': '中文',
    'ja': '日语',
    'ko': '韩语',
    'fr': '法语',
    'de': '德语',
    'es': '西班牙语',
    'ru': '俄语'
  }
  
  const targetLangName = langNames[targetLang] || targetLang
  
  const messages = [
    {
      role: 'system',
      content: `你是一个专业的翻译助手。请将用户提供的文本翻译为${targetLangName}。翻译应该：1. 准确传达原文意思 2. 符合目标语言的表达习惯 3. 保持原文的语气和风格 4. 直接返回翻译结果，不要添加任何解释`
    },
    {
      role: 'user',
      content: `请翻译以下文本：\n\n${text}`
    }
  ]
  
  try {
    return await callOpenAI(messages, {
      maxTokens: Math.max(text.length * 2, 500),
      temperature: 0.3
    })
  } catch (error) {
    console.error('翻译文本失败:', error)
    throw new Error(`翻译文本失败: ${error.message}`)
  }
}

/**
 * 检查API密钥是否有效
 * @returns {Promise<boolean>} 是否有效
 */
export async function validateApiKey() {
  try {
    const messages = [
      {
        role: 'user',
        content: 'Hello'
      }
    ]
    
    await callOpenAI(messages, {
      maxTokens: 10,
      temperature: 0
    })
    
    return true
  } catch (error) {
    console.error('API密钥验证失败:', error)
    return false
  }
}

/**
 * 获取AI功能状态
 * @returns {Object} AI功能状态信息
 */
export function getAIStatus() {
  const settings = loadSettings()
  return {
    hasApiKey: !!settings.openaiApiKey,
    model: settings.aiModel || 'gpt-3.5-turbo',
    baseUrl: settings.apiBaseUrl || 'https://api.openai.com/v1'
  }
}

/**
 * 生成AI对话响应
 * @param {string} message - 用户消息
 * @param {Object} options - 配置选项
 * @param {Array} options.messages - 消息历史
 * @param {Object} options.settings - AI设置
 * @returns {Promise<string>} AI响应
 */
export async function generateAIResponse(message, options = {}) {
  const { messages = [], settings = {} } = options
  
  // 默认设置
  const defaultSettings = {
    model: 'gpt-3.5-turbo',
    temperature: 0.7,
    systemPrompt: '你是一个友善、有帮助的AI助手。请用简洁明了的方式回答用户的问题。'
  }
  
  const aiSettings = { ...defaultSettings, ...settings }
  
  try {
    // 构建消息历史
    const conversationMessages = buildConversationMessages(messages, message, aiSettings.systemPrompt)
    
    // 调用OpenAI API
    return await callOpenAI(conversationMessages, {
      temperature: aiSettings.temperature,
      maxTokens: 1000
    })
  } catch (error) {
    console.error('AI对话服务错误:', error)
    
    // 如果API调用失败，返回模拟响应
    return await simulateAIResponse(message)
  }
}

/**
 * 构建对话消息格式
 */
function buildConversationMessages(messages, currentMessage, systemPrompt) {
  const conversationMessages = []
  
  // 添加系统提示
  if (systemPrompt) {
    conversationMessages.push({
      role: 'system',
      content: systemPrompt
    })
  }
  
  // 添加历史消息（最近的几条）
  const recentMessages = messages.slice(-8) // 只保留最近8条消息
  recentMessages.forEach(msg => {
    if (msg.role === 'user' || msg.role === 'assistant') {
      conversationMessages.push({
        role: msg.role,
        content: msg.content
      })
    }
  })
  
  // 添加当前消息
  conversationMessages.push({
    role: 'user',
    content: currentMessage
  })
  
  return conversationMessages
}

/**
 * 模拟AI响应（用于演示或API不可用时）
 */
async function simulateAIResponse(message) {
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))
  
  const responses = {
    // 问候语
    '你好': '你好！我是你的AI助手，有什么可以帮助你的吗？',
    'hello': 'Hello! How can I help you today?',
    '早上好': '早上好！希望你今天过得愉快！',
    
    // 功能相关
    '帮我总结一下': '我可以帮你总结文档、文章或任何文本内容。请提供你想要总结的材料。',
    '给我一些建议': '我很乐意给你建议！请告诉我你需要什么方面的建议，比如学习、工作、生活等。',
    '写一个计划': '我可以帮你制定各种计划。请告诉我你想要制定什么类型的计划，比如学习计划、工作计划或项目计划。',
    
    // 解释类
    '解释一下这个概念': '请告诉我你想了解哪个概念，我会用简单易懂的方式为你解释。',
    
    // 天气（模拟）
    '今天天气怎么样': '抱歉，我无法获取实时天气信息。建议你查看天气应用或网站获取准确的天气预报。',
    
    // 时间相关
    '现在几点': `现在是 ${new Date().toLocaleTimeString('zh-CN')}`,
    '今天是几号': `今天是 ${new Date().toLocaleDateString('zh-CN')}`
  }
  
  // 检查是否有直接匹配的响应
  const lowerMessage = message.toLowerCase().trim()
  for (const [key, response] of Object.entries(responses)) {
    if (lowerMessage.includes(key.toLowerCase())) {
      return response
    }
  }
  
  // 智能响应生成
  if (lowerMessage.includes('什么') || lowerMessage.includes('如何') || lowerMessage.includes('怎么')) {
    return `关于"${message}"，这是一个很好的问题。我建议你可以从以下几个方面来思考：\n\n1. 首先明确你的目标\n2. 收集相关信息和资源\n3. 制定具体的行动计划\n4. 开始实施并持续改进\n\n如果你需要更具体的建议，请提供更多详细信息。`
  }
  
  if (lowerMessage.includes('为什么') || lowerMessage.includes('原因')) {
    return `你问的"${message}"涉及多个方面的原因。通常这类问题可能与以下因素有关：\n\n• 历史背景和发展过程\n• 相关的科学原理或逻辑\n• 社会、经济或文化因素\n• 个人或群体的需求和动机\n\n如果你能提供更多上下文，我可以给出更准确的分析。`
  }
  
  if (lowerMessage.includes('推荐') || lowerMessage.includes('建议')) {
    return `基于你的问题"${message}"，我有以下推荐：\n\n✓ 首先评估你的具体需求和条件\n✓ 考虑你的预算和时间限制\n✓ 查看相关的评价和反馈\n✓ 选择最适合你情况的选项\n\n如果你能告诉我更多具体要求，我可以提供更精准的推荐。`
  }
  
  // 默认响应
  const defaultResponses = [
    `我理解你想了解"${message}"。这确实是一个值得探讨的话题。你能告诉我更多相关的背景信息吗？这样我可以给你更有针对性的回答。`,
    `关于"${message}"，我需要更多信息才能给你准确的回答。你能具体说说你想了解哪个方面吗？`,
    `"${message}"是一个很有趣的问题。为了给你最好的帮助，你能提供一些更多的细节或上下文吗？`,
    `我注意到你提到了"${message}"。这个话题有很多可以讨论的角度，你最关心哪个方面呢？`
  ]
  
  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)]
 }