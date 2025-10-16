import React, { useState, useEffect } from 'react'
import { gameScenes, gameItems } from './data/gameData'
import { soundManager } from './utils/soundManager'
import './App.css'

// 调试：检查导入是否成功
console.log('App.tsx 开始执行')
console.log('gameScenes:', gameScenes)
console.log('gameItems:', gameItems)
console.log('soundManager:', soundManager)

interface GameState {
  currentSceneId: string
  inventory: string[]
  clues: string[]
  currentDialogue: string | null
  isGameStarted: boolean
  achievements: string[]
  playTime: number
  horrorEvents: string[]
  gameCompleted: boolean
  activeInteraction: string | null
  safeCode: string[]
  npcDialogue: {
    npcId: string
    currentDialogueIndex: number
    dialogueOptions: string[]
    hasTalked: boolean
  } | null
}

function App() {
  console.log('App组件渲染开始')
  
  const [gameState, setGameState] = useState<GameState>({
    currentSceneId: 'home',
    inventory: [],
    clues: [],
    currentDialogue: null,
    isGameStarted: false,
    achievements: [],
    playTime: 0,
    horrorEvents: [],
    gameCompleted: false,
    activeInteraction: null,
    safeCode: [],
    npcDialogue: null
  })

  console.log('gameState:', gameState)

  const [isMuted, setIsMuted] = useState(false)
  const [showHorrorEvent, setShowHorrorEvent] = useState(false)
  const [currentHorrorEvent, setCurrentHorrorEvent] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [showAchievements, setShowAchievements] = useState(false)
  const [showStory, setShowStory] = useState(false)
  const [safeInput, setSafeInput] = useState(['', '', '', '', '', ''])
  const [currentInputIndex, setCurrentInputIndex] = useState(0)

  useEffect(() => {
    // 初始化音效系统
    soundManager.preloadSounds()
    
    // 游戏计时器
    const timer = setInterval(() => {
      if (gameState.isGameStarted && !gameState.gameCompleted) {
        setGameState(prev => ({ ...prev, playTime: prev.playTime + 1 }))
      }
    }, 60000) // 每分钟更新一次

    // 随机恐怖事件
    const horrorTimer = setInterval(() => {
      if (gameState.isGameStarted && !gameState.gameCompleted && Math.random() < 0.3) {
        const events = [
          '你听到远处传来脚步声...',
          '灯光突然闪烁了一下...',
          '感觉有人在背后看着你...',
          '听到微弱的哭泣声...',
          '温度突然下降了...',
          '看到墙上有影子闪过...'
        ]
        const event = events[Math.floor(Math.random() * events.length)]
        setCurrentHorrorEvent(event)
        setShowHorrorEvent(true)
        setTimeout(() => setShowHorrorEvent(false), 3000)
        
        setGameState(prev => ({
          ...prev,
          horrorEvents: [...prev.horrorEvents, event]
        }))
      }
    }, 30000) // 每30秒可能触发一次

    return () => {
      clearInterval(timer)
      clearInterval(horrorTimer)
    }
  }, [gameState.isGameStarted, gameState.gameCompleted])

  const startGame = () => {
    setGameState(prev => ({
      ...prev,
      currentSceneId: 'corridor_1f',
      isGameStarted: true
    }))
    soundManager.playSound('click')
    // 在用户交互后启动背景音乐
    soundManager.playBackgroundMusic(0.3)
  }

  const backToHome = () => {
    setGameState({
      currentSceneId: 'home',
      inventory: [],
      clues: [],
      currentDialogue: null,
      isGameStarted: false,
      achievements: [],
      playTime: 0,
      horrorEvents: [],
      gameCompleted: false,
      activeInteraction: null,
      safeCode: [],
      npcDialogue: null
    })
    soundManager.playSound('click')
    // 在用户交互后启动背景音乐
    soundManager.playBackgroundMusic(0.3)
  }

  const addToInventory = (itemId: string) => {
    console.log('添加物品到库存:', itemId)
    const item = gameItems[itemId as keyof typeof gameItems]
    if (item) {
      // 检查是否已经拥有该物品
      const itemName = item.name
      if (!gameState.inventory.includes(itemName)) {
        setGameState(prev => {
          const newInventory = [...prev.inventory, itemName]
          
          // 检查成就
          if (prev.inventory.length === 0) {
            addAchievement('first_clue')
          }
          if (newInventory.filter(i => i.includes('钥匙')).length >= 2) {
            addAchievement('key_finder')
          }
          
          return {
            ...prev,
            inventory: newInventory
          }
        })
        soundManager.playSound('discover', 0.7)
        addClue(`获得了物品: ${itemName}`)
        
        // 特殊物品触发事件
        if (itemId === 'final_evidence') {
          completeGame()
        }
        
        // 检查保险柜密码组合
        if (itemId === 'safe_code_part1' || itemId === 'safe_code_part2') {
          const hasPart1 = gameState.inventory.includes('保险柜密码(前三位)')
          const hasPart2 = gameState.inventory.includes('保险柜密码(后三位)')
          if (hasPart1 && hasPart2) {
            // 添加完整的保险柜密码
            const completeCode = {
              name: '完整保险柜密码',
              description: '258369 - 可以打开校长办公室的保险柜',
              usage: '打开保险柜'
            }
            setGameState(prev => ({
              ...prev,
              inventory: [...prev.inventory, completeCode.name]
            }))
            addClue('组合了完整的保险柜密码: 258369')
          }
        }
      }
    } else {
      console.warn('物品不存在:', itemId)
    }
  }

  const addAchievement = (achievementId: string) => {
    if (!gameState.achievements.includes(achievementId)) {
      setGameState(prev => ({
        ...prev,
        achievements: [...prev.achievements, achievementId]
      }))
      soundManager.playSound('discover', 1.0)
    }
  }

  const addClue = (clue: string) => {
    if (!gameState.clues.includes(clue)) {
      setGameState(prev => {
        const newClues = [...prev.clues, clue]
        
        // 检查游戏完成条件 - 连贯故事线
        const hasFinalEvidence = prev.inventory.includes('最终证据')
        const hasEnoughClues = newClues.length >= 10  // 减少到10条线索
        
        if (hasFinalEvidence && hasEnoughClues) {
          setTimeout(() => completeGame(), 500)
        }
        
        return {
          ...prev,
          clues: newClues
        }
      })
      soundManager.playSound('discover', 0.5)
      
      // 检查成就
      if (gameState.clues.length === 0) {
        addAchievement('first_clue')
      }
      if (gameState.clues.length >= 8) {
        addAchievement('truth_seeker')
      }
    }
  }

  const completeGame = () => {
    setGameState(prev => ({
      ...prev,
      gameCompleted: true
    }))
    soundManager.playSound('discover', 1.0)
  }

  const interactWithObject = (object: any) => {
    console.log('与对象交互:', object.id)
    soundManager.playSound('click')
    
    // 特殊交互：公告栏需要单独页面
    if (object.id === 'notice_board') {
      openNoticeBoard()
      return
    }
    
    // 特殊交互：保险柜需要密码输入界面
    if (object.id === 'safe') {
      setGameState(prev => ({
        ...prev,
        activeInteraction: 'safe'
      }))
      return
    }
    
    // 特殊交互：禁书区需要钥匙确认
    if (object.id === 'restricted_section') {
      if (gameState.inventory.includes('管理员钥匙')) {
        setGameState(prev => ({
          ...prev,
          activeInteraction: 'restricted_section'
        }))
      } else {
        addClue('禁书区被锁住了，需要管理员钥匙才能进入...')
      }
      return
    }
    
    // 特殊交互：储物柜区选择界面
    if (object.id === 'locker_area') {
      setGameState(prev => ({
        ...prev,
        activeInteraction: 'locker_area'
      }))
      return
    }
    
    // 特殊交互：101教室门钥匙确认
    if (object.id === 'classroom_door') {
      const hasOldKey = gameState.inventory.includes('旧钥匙')
      if (hasOldKey) {
        setGameState(prev => ({
          ...prev,
          activeInteraction: 'classroom_door'
        }))
      } else {
        addClue('教室门被锁住了，需要找到旧钥匙才能进入...')
      }
      return
    }
    
    if (object.requiredItem) {
      const hasItem = gameState.inventory.includes(object.requiredItem)
      if (hasItem) {
        addClue(object.result)
        if (object.givesItem) {
          addToInventory(object.givesItem)
        }
        
        // 特殊场景切换逻辑 - 连贯故事线
        if (object.id === 'stairs_to_library' && hasItem) {
          setTimeout(() => {
            changeScene('library')
            addClue('来到了图书馆，空气中弥漫着陈旧书籍的气息...')
          }, 1000)
        }
      } else {
        addClue(`${object.description} - 需要${object.requiredItem}`)
      }
    } else {
      addClue(object.result)
      if (object.givesItem) {
        addToInventory(object.givesItem)
      }
      
      // 特殊交互 - 连贯故事线
      if (object.id === 'teacher_desk') {
        addClue('在讲台发现了一张神秘照片，照片上的人影模糊不清...')
      }
      if (object.id === 'student_desk_13') {
        addClue('在13号课桌发现了日记，记录了学生失踪前的恐惧...')
      }
      if (object.id === 'ancient_books') {
        addClue('在古籍中发现了一张标记着秘密通道的地图...')
      }
      if (object.id === 'study_table_13') {
        addClue('在学习桌找到了保险柜密码的前三位数字...')
      }
      if (object.id === 'librarian_desk') {
        addClue('在管理员办公桌找到了钥匙和密码线索...')
      }
      if (object.id === 'principal_desk') {
        addClue('在校长办公桌发现了机密文件和密码的后两位数字...')
      }
    }
  }

  const changeScene = (sceneId: string) => {
    console.log('=== 开始场景切换 ===')
    console.log('目标场景ID:', sceneId)
    console.log('当前场景ID:', gameState.currentSceneId)
    
    // 检查场景是否存在
    const targetScene = gameScenes.find(scene => scene.id === sceneId)
    console.log('找到的目标场景:', targetScene)
    console.log('所有可用场景ID:', gameScenes.map(s => s.id))
    
    if (!targetScene) {
      console.error('❌ 场景不存在:', sceneId)
      addClue(`无法进入场景: ${sceneId}`)
      return
    }
    
    // 场景访问限制：教室场景必须使用钥匙开门后才能进入
    if (sceneId === 'classroom_1f') {
      const hasOldKey = gameState.inventory.includes('旧钥匙')
      const hasOpenedDoor = gameState.clues.some(clue => clue.includes('使用旧钥匙成功打开了101教室门'))
      
      if (!hasOldKey || !hasOpenedDoor) {
        addClue('教室门被锁住了，需要找到旧钥匙并开门后才能进入...')
        soundManager.playSound('error')
        return
      }
    }
    
    // 播放音效
    soundManager.playSound('door_open')
    
    // 使用函数式更新确保状态正确更新
    setGameState(prevState => {
      console.log('更新前的状态:', prevState.currentSceneId)
      const newState = {
        ...prevState,
        currentSceneId: sceneId
      }
      console.log('更新后的状态:', newState.currentSceneId)
      return newState
    })
    
    // 添加场景切换线索
    addClue(`进入了${targetScene.name}...`)
    console.log('✅ 场景切换完成:', sceneId)
  }

  const saveGame = () => {
    const saveData = {
      ...gameState,
      timestamp: new Date().toISOString()
    }
    localStorage.setItem('scary_campus_save', JSON.stringify(saveData))
    addClue('游戏已保存')
    soundManager.playSound('discover')
  }

  const loadGame = () => {
    const saveData = localStorage.getItem('scary_campus_save')
    if (saveData) {
      const loadedState = JSON.parse(saveData)
      setGameState(loadedState)
      addClue('游戏已加载')
      soundManager.playSound('discover')
    } else {
      addClue('没有找到保存的游戏')
    }
  }

  const toggleMute = () => {
    const muted = soundManager.toggleMute()
    setIsMuted(muted)
    soundManager.playSound('click')
  }

  const toggleSettings = () => {
    setShowSettings(!showSettings)
    soundManager.playSound('click')
  }

  const toggleAchievements = () => {
    setShowAchievements(!showAchievements)
    soundManager.playSound('click')
  }

  const toggleStory = () => {
    setShowStory(!showStory)
    soundManager.playSound('click')
  }

  // 保险柜密码输入功能
  const handleSafeInput = (digit: string) => {
    const newInput = [...safeInput]
    newInput[currentInputIndex] = digit
    setSafeInput(newInput)
    
    if (currentInputIndex < 5) {
      setCurrentInputIndex(currentInputIndex + 1)
    } else {
      // 检查密码是否正确
      const enteredCode = newInput.join('')
      if (enteredCode === '258369') {
        addClue('保险柜密码正确！保险柜打开了...')
        addToInventory('final_evidence')
        setGameState(prev => ({
          ...prev,
          activeInteraction: null
        }))
        setSafeInput(['', '', '', '', '', ''])
        setCurrentInputIndex(0)
      } else {
        addClue('密码错误！保险柜发出警告声...')
        soundManager.playSound('error')
        setSafeInput(['', '', '', '', '', ''])
        setCurrentInputIndex(0)
      }
    }
  }

  const clearSafeInput = () => {
    setSafeInput(['', '', '', '', '', ''])
    setCurrentInputIndex(0)
  }

  const closeSafeInterface = () => {
    setGameState(prev => ({
      ...prev,
      activeInteraction: null
    }))
    setSafeInput(['', '', '', '', '', ''])
    setCurrentInputIndex(0)
  }

  const confirmRestrictedSection = () => {
    addClue('使用管理员钥匙打开了禁书区...')
    addToInventory('safe_code_part2')
    setGameState(prev => ({
      ...prev,
      activeInteraction: null
    }))
  }

  const cancelRestrictedSection = () => {
    addClue('放弃了进入禁书区...')
    setGameState(prev => ({
      ...prev,
      activeInteraction: null
    }))
  }

  // 储物柜区选择界面
  const selectLocker = (lockerNumber: number) => {
    if (lockerNumber === 13) {
      addToInventory('old_key')
      addClue('在一个储物柜里找到了一把旧钥匙！这把钥匙看起来很古老，上面刻着"101"的字样...')
      setGameState(prev => ({
        ...prev,
        activeInteraction: null
      }))
    } else {
      addClue(`检查了${lockerNumber}号储物柜，里面只有些杂物...`)
      soundManager.playSound('error')
    }
  }

  const closeLockerArea = () => {
    addClue('离开了储物柜区...')
    setGameState(prev => ({
      ...prev,
      activeInteraction: null
    }))
  }

  // 储物柜内部场景 - 拾取旧钥匙
  const pickupOldKey = () => {
    addToInventory('old_key')
    addClue('拾取了旧钥匙，这把钥匙看起来很古老...')
    setGameState(prev => ({
      ...prev,
      activeInteraction: null
    }))
  }

  const closeLockerInterface = () => {
    addClue('关闭了储物柜...')
    setGameState(prev => ({
      ...prev,
      activeInteraction: null
    }))
  }

  // 教室门确认界面
  const confirmClassroomDoor = () => {
    addClue('使用旧钥匙成功打开了101教室门！')
    setTimeout(() => {
      changeScene('classroom_1f')
      addClue('进入了101教室，发现了一些奇怪的痕迹...')
    }, 1000)
    setGameState(prev => ({
      ...prev,
      activeInteraction: null
    }))
  }

  const cancelClassroomDoor = () => {
    addClue('暂时不进入教室...')
    setGameState(prev => ({
      ...prev,
      activeInteraction: null
    }))
  }

  // 公告栏页面功能
  const openNoticeBoard = () => {
    setGameState(prev => ({
      ...prev,
      activeInteraction: 'notice_board'
    }))
  }

  const closeNoticeBoard = () => {
    setGameState(prev => ({
      ...prev,
      activeInteraction: null
    }))
  }

  // 老校工对话系统 - Galgame风格
  const startNpcDialogue = (npcId: string) => {
    const npcDialogueData = {
      npcId: npcId,
      currentDialogueIndex: 0,
      dialogueOptions: [],
      hasTalked: false,
      currentResponse: "",
      showOptions: true
    }

    // 根据NPC ID设置不同的对话选项
    if (npcId === 'janitor') {
      npcDialogueData.dialogueOptions = [
        "询问最近学生失踪的事情",
        "了解这所学校的历史",
        "打听图书馆禁书区的情况",
        "询问校长办公室的线索",
        "寻找101教室的钥匙"
      ]
      npcDialogueData.currentResponse = "年轻人，这么晚了还在学校做什么？这里最近不太平啊..."
    } else if (npcId === 'librarian') {
      npcDialogueData.dialogueOptions = [
        "询问禁书区的情况",
        "打听失踪学生的线索",
        "了解图书馆的历史",
        "询问管理员钥匙的下落",
        "了解校长的行踪"
      ]
      npcDialogueData.currentResponse = "这里不欢迎外人，请立即离开！这些书不是你能看的..."
    }

    setGameState(prev => ({
      ...prev,
      npcDialogue: npcDialogueData,
      activeInteraction: 'npc_dialogue'
    }))
  }

  const handleNpcDialogueOption = (optionIndex: number) => {
    if (!gameState.npcDialogue) return

    const npcId = gameState.npcDialogue.npcId
    const option = gameState.npcDialogue.dialogueOptions[optionIndex]
    
    let response = ""
    let givesItem = ""
    let givesClue = ""
    let showContinue = true

    // 老校工的不同对话分支
    if (npcId === 'janitor') {
      switch (optionIndex) {
        case 0: // 询问失踪学生
          response = "唉...那些孩子啊。我劝你别打听太多，有些事情知道得太多不好。不过...我听说他们最后都去过图书馆的禁书区。"
          givesClue = "老校工暗示失踪学生与图书馆禁书区有关"
          break
        case 1: // 学校历史
          response = "这所学校有百年历史了，发生过很多事。特别是十年前那场大火之后...有些东西就变得不一样了。"
          givesClue = "老校工提到十年前的大火事件"
          break
        case 2: // 禁书区
          response = "禁书区？那里确实有些奇怪的书。不过需要管理员钥匙才能进去，钥匙在图书馆管理员那里。"
          givesClue = "禁书区需要管理员钥匙，钥匙在图书馆管理员处"
          break
        case 3: // 校长办公室
          response = "校长办公室？那里有个保险柜，据说放着重要文件。密码嘛...我听说跟学生学号有关。"
          givesClue = "保险柜密码可能与学生学号有关"
          break
        case 4: // 101教室钥匙
          response = "101教室的钥匙？我记得有个学生把旧钥匙藏在储物柜区了，具体哪个柜子我记不清了...好像是跟失踪学生学号有关的数字。"
          givesClue = "旧钥匙藏在储物柜区，可能与失踪学生学号有关"
          break
      }
    } else if (npcId === 'librarian') {
      switch (optionIndex) {
        case 0: // 询问禁书区
          response = "禁书区？那里都是些古老的书籍，没什么好看的。而且...那里很危险，我劝你不要去。"
          givesClue = "图书管理员对禁书区讳莫如深，似乎在隐瞒什么"
          break
        case 1: // 失踪学生线索
          response = "我不知道什么失踪学生！那些孩子只是...转学了。对，他们转学了！"
          givesClue = "图书管理员对失踪学生事件反应激烈，明显在说谎"
          break
        case 2: // 图书馆历史
          response = "图书馆的历史？这里确实有些古老的传说...特别是关于十年前那场大火，据说有些书被烧毁了，但真相被掩盖了。"
          givesClue = "图书馆与十年前的大火有关，真相被掩盖"
          break
        case 3: // 管理员钥匙
          response = "管理员钥匙？我...我不知道你在说什么。钥匙在校长那里，对，在校长那里！"
          givesClue = "图书管理员对管理员钥匙很紧张，可能在说谎"
          break
        case 4: // 校长行踪
          response = "校长？他已经很久没来学校了。有人说他...不，我什么都不知道！请你离开！"
          givesItem = "suspicious_note"
          givesClue = "图书管理员提到校长很久没来学校，似乎知道内情"
          break
      }
    }

    // 添加对话结果到线索
    addClue(`与${npcId === 'janitor' ? '老校工' : 'NPC'}对话: ${option}`)
    addClue(`${npcId === 'janitor' ? '老校工' : 'NPC'}回应: ${response}`)
    
    if (givesItem) {
      addToInventory(givesItem)
    }
    if (givesClue) {
      addClue(givesClue)
    }

    // 更新对话状态 - 不立即关闭，显示回应和继续选项
    setGameState(prev => ({
      ...prev,
      npcDialogue: prev.npcDialogue ? {
        ...prev.npcDialogue,
        currentDialogueIndex: optionIndex,
        currentResponse: response,
        showOptions: false,
        hasTalked: true
      } : null
    }))
  }

  const continueNpcDialogue = () => {
    setGameState(prev => ({
      ...prev,
      npcDialogue: prev.npcDialogue ? {
        ...prev.npcDialogue,
        currentResponse: "",
        showOptions: true
      } : null
    }))
  }

  const closeNpcDialogue = () => {
    setGameState(prev => ({
      ...prev,
      activeInteraction: null,
      npcDialogue: prev.npcDialogue ? {
        ...prev.npcDialogue,
        hasTalked: true
      } : null
    }))
  }

  const achievements = [
    { id: 'first_clue', name: '第一滴血', description: '找到第一条线索', unlocked: gameState.clues.length > 0 },
    { id: 'collector', name: '收藏家', description: '收集5件物品', unlocked: gameState.inventory.length >= 5 },
    { id: 'explorer', name: '探索者', description: '访问所有场景', unlocked: false },
    { id: 'detective', name: '侦探', description: '找到10条线索', unlocked: gameState.clues.length >= 10 }
  ]

  const currentScene = gameScenes.find(scene => scene.id === gameState.currentSceneId)

  // 调试信息
  console.log('=== 组件渲染调试信息 ===')
  console.log('当前场景ID:', gameState.currentSceneId)
  console.log('找到的场景:', currentScene)
  console.log('所有场景ID:', gameScenes.map(s => s.id))
  console.log('当前场景对象:', currentScene)
  console.log('=== 调试信息结束 ===')

  // 主菜单界面
  if (gameState.currentSceneId === 'home') {
    console.log('显示主菜单')
    return (
      <div className="app" style={{ minHeight: '100vh', overflow: 'auto' }}>
        <div className="terror-bg" style={{ minHeight: '100vh', padding: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
          <div className="main-menu flicker" style={{ 
            background: 'rgba(0, 0, 0, 0.9)', 
            padding: '2rem', 
            borderRadius: '15px', 
            border: '2px solid #8b0000', 
            textAlign: 'center',
            maxWidth: '600px',
            width: '90%',
            margin: '3rem auto 2rem auto',
            overflow: 'visible'
          }}>
            <h1 className="game-title terror-text" style={{ color: '#8b0000', fontSize: '2.5rem', marginBottom: '0.5rem', marginTop: '0' }}>恐怖校园</h1>
            <p className="game-description" style={{ color: '#ccc', fontSize: '1.1rem', marginBottom: '1.5rem', marginTop: '0' }}>探索真相，揭开校园的秘密...</p>
            
            <div className="menu-buttons" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
              <button className="menu-button terror-button" onClick={startGame} style={{ padding: '1rem 2rem', background: 'linear-gradient(45deg, #8b0000, #dc143c)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '1.2rem' }}>
                🎮 开始游戏
              </button>
              <button className="menu-button terror-button" onClick={loadGame} style={{ padding: '1rem 2rem', background: 'linear-gradient(45deg, #8b0000, #dc143c)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '1.2rem' }}>
                🔄 继续游戏
              </button>
              <button className="menu-button terror-button" onClick={toggleSettings} style={{ padding: '1rem 2rem', background: 'linear-gradient(45deg, #8b0000, #dc143c)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '1.2rem' }}>
                ⚙️ 游戏设置
              </button>
              <button className="menu-button terror-button" onClick={toggleAchievements} style={{ padding: '1rem 2rem', background: 'linear-gradient(45deg, #8b0000, #dc143c)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '1.2rem' }}>
                🏆 成就系统
              </button>
              <button className="menu-button terror-button" onClick={toggleStory} style={{ padding: '1rem 2rem', background: 'linear-gradient(45deg, #8b0000, #dc143c)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '1.2rem' }}>
                📖 故事背景
              </button>
              <button className="menu-button terror-button" onClick={toggleMute} style={{ padding: '1rem 2rem', background: 'linear-gradient(45deg, #8b0000, #dc143c)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '1.2rem' }}>
                {isMuted ? '🔇 取消静音' : '🔊 静音'}
              </button>
              <button className="menu-button terror-button" onClick={saveGame} style={{ padding: '1rem 2rem', background: 'linear-gradient(45deg, #8b0000, #dc143c)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '1.2rem' }}>
                💾 保存游戏
              </button>
            </div>
            
            <div className="game-info" style={{ textAlign: 'left', maxWidth: '400px', margin: '0 auto' }}>
              <h3 style={{ color: '#8b0000', marginBottom: '1rem', borderBottom: '1px solid #8b0000', paddingBottom: '0.5rem' }}>游戏特点:</h3>
              <ul style={{ listStyle: 'none', padding: '0' }}>
                <li style={{ padding: '0.5rem 0', color: '#ccc', fontSize: '1rem' }}>🔍 探索式解谜玩法</li>
                <li style={{ padding: '0.5rem 0', color: '#ccc', fontSize: '1rem' }}>🎭 剧本杀式剧情推进</li>
                <li style={{ padding: '0.5rem 0', color: '#ccc', fontSize: '1rem' }}>🎵 沉浸式音效体验</li>
                <li style={{ padding: '0.5rem 0', color: '#ccc', fontSize: '1rem' }}>📖 丰富的故事线索</li>
                <li style={{ padding: '0.5rem 0', color: '#ccc', fontSize: '1rem' }}>👻 恐怖氛围营造</li>
                <li style={{ padding: '0.5rem 0', color: '#ccc', fontSize: '1rem' }}>🎮 多结局系统</li>
              </ul>
            </div>

            {/* 设置模态窗口 */}
            {showSettings && (
              <div className="modal-overlay" onClick={toggleSettings}>
                <div className="modal-content" onClick={e => e.stopPropagation()}>
                  <h3>⚙️ 游戏设置</h3>
                  <div className="setting-item">
                    <label>音效音量</label>
                    <input type="range" min="0" max="100" defaultValue="80" />
                  </div>
                  <div className="setting-item">
                    <label>恐怖效果强度</label>
                    <input type="range" min="0" max="100" defaultValue="60" />
                  </div>
                  <div className="setting-item">
                    <label>自动保存</label>
                    <input type="checkbox" defaultChecked />
                  </div>
                  <button className="modal-close" onClick={toggleSettings}>关闭</button>
                </div>
              </div>
            )}

            {/* 成就模态窗口 */}
            {showAchievements && (
              <div className="modal-overlay" onClick={toggleAchievements}>
                <div className="modal-content" onClick={e => e.stopPropagation()}>
                  <h3>🏆 成就系统</h3>
                  <div className="achievements-list">
                    {achievements.map(achievement => (
                      <div key={achievement.id} className={`achievement ${achievement.unlocked ? 'unlocked' : 'locked'}`}>
                        <span className="achievement-icon">
                          {achievement.unlocked ? '✅' : '🔒'}
                        </span>
                        <div className="achievement-info">
                          <h4>{achievement.name}</h4>
                          <p>{achievement.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="modal-close" onClick={toggleAchievements}>关闭</button>
                </div>
              </div>
            )}

            {/* 故事背景模态窗口 */}
            {showStory && (
              <div className="modal-overlay" onClick={toggleStory}>
                <div className="modal-content" onClick={e => e.stopPropagation()}>
                  <h3>📖 故事背景</h3>
                  <div className="story-content">
                    <p>深夜的校园，月光透过窗户洒在空荡的走廊上...</p>
                    <p>十年前，这所学校发生了一起神秘的失踪案件。据说每到午夜，走廊里就会传来脚步声...</p>
                    <p>作为转校生的你，意外发现了这个秘密。现在，你必须揭开真相，否则...</p>
                    <p>探索校园的每个角落，收集线索，解开谜题，找到最终的答案。</p>
                  </div>
                  <button className="modal-close" onClick={toggleStory}>关闭</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // 游戏场景界面
  if (currentScene) {
    return (
      <div className="app">
        <div className="game-scene terror-bg">
          <div className="game-header">
            <div className="header-left">
              <button className="back-button" onClick={backToHome}>返回主菜单</button>
              <button className="save-button" onClick={saveGame}>💾 保存</button>
            </div>
            <h2 className="scene-title">{currentScene.name}</h2>
            <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button 
                className="mute-button" 
                onClick={toggleMute}
                style={{ 
                  background: '#333', 
                  border: '1px solid #8b0000', 
                  padding: '8px 12px', 
                  borderRadius: '4px', 
                  color: 'white', 
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                {isMuted ? '🔇' : '🔊'}
              </button>
              
              {/* 场景导航按钮组 */}
              <div className="scene-nav" style={{ 
                display: 'flex', 
                gap: '8px', 
                alignItems: 'center',
                background: 'rgba(0, 0, 0, 0.7)',
                padding: '8px',
                borderRadius: '8px',
                border: '1px solid #8b0000'
              }}>
                <SceneNavButton 
                  sceneId="corridor_1f"
                  currentSceneId={gameState.currentSceneId}
                  label="🚪 走廊"
                  onClick={changeScene}
                />
                <SceneNavButton 
                  sceneId="classroom_1f"
                  currentSceneId={gameState.currentSceneId}
                  label="🏫 教室"
                  onClick={changeScene}
                />
                <SceneNavButton 
                  sceneId="library"
                  currentSceneId={gameState.currentSceneId}
                  label="📚 图书馆"
                  onClick={changeScene}
                />
                <SceneNavButton 
                  sceneId="principal_office"
                  currentSceneId={gameState.currentSceneId}
                  label="🏢 校长室"
                  onClick={changeScene}
                />
              </div>
            </div>
          </div>
          
          <div className="game-content">
            <div className="game-area">
              <div className="scene-description">
                <p>{currentScene.description}</p>
              </div>
              
              <div className="interactive-objects">
                {currentScene.objects.map((object, index) => (
                  <div 
                    key={object.id}
                    className={`object ${object.type}`}
                    onClick={() => interactWithObject(object)}
                  >
                    <span>{object.name}</span>
                    <div className="object-tooltip">{object.description}</div>
                  </div>
                ))}
                
                {currentScene.npcs.map((npc, index) => (
                  <div 
                    key={npc.id}
                    className="object npc"
                    onClick={() => {
                      soundManager.playSound('click')
                      
                      // 特殊处理老校工和图书管理员的对话系统
                      if (npc.id === 'janitor' || npc.id === 'librarian') {
                        startNpcDialogue(npc.id)
                      } else {
                        // 其他NPC使用原有对话系统
                        const firstDialogue = npc.dialogues[0]
                        addClue(`与${npc.name}对话: ${firstDialogue.text}`)
                        
                        // 处理对话结果
                        if (firstDialogue.givesItem) {
                          addToInventory(firstDialogue.givesItem)
                        }
                        if (firstDialogue.givesClue) {
                          addClue(firstDialogue.givesClue)
                        }
                      }
                    }}
                  >
                    <span>{npc.name}</span>
                    <div className="object-tooltip">{npc.description}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="game-ui">
              <div className="inventory-panel">
                <h3>📦 物品栏</h3>
                <div className="inventory-items">
                  {gameState.inventory.map((item, index) => (
                    <div key={index} className="inventory-item">
                      {item}
                    </div>
                  ))}
                  {gameState.inventory.length === 0 && (
                    <div className="empty-inventory">暂无物品</div>
                  )}
                </div>
              </div>
              
              <div className="clues-panel">
                <h3>🔍 线索 ({gameState.clues.length}/15)</h3>
                <div className="clues-list">
                  {gameState.clues.map((clue, index) => (
                    <div key={index} className="clue-item">
                      {clue}
                    </div>
                  ))}
                  {gameState.clues.length === 0 && (
                    <div className="empty-clues">暂无线索</div>
                  )}
                </div>
              </div>
              
              <div className="progress-panel">
                <h3>📊 游戏进度</h3>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${(gameState.clues.length / 15) * 100}%` }}
                  ></div>
                </div>
                <div className="progress-stats">
                  <span>线索: {gameState.clues.length}/15</span>
                  <span>物品: {gameState.inventory.length}</span>
                  <span>时间: {Math.floor(gameState.playTime / 60)}小时{gameState.playTime % 60}分钟</span>
                </div>
              </div>
            </div>
          </div>

          {showHorrorEvent && (
            <div className="horror-event-notification">
              <span>{currentHorrorEvent}</span>
            </div>
          )}

          {gameState.gameCompleted && (
            <div className="game-completed-overlay">
              <div className="game-completed-content">
                <h2>🎉 游戏完成！</h2>
                <p>恭喜你揭开了校园的秘密！</p>
                <div className="completion-stats">
                  <p>总游戏时间: {Math.floor(gameState.playTime / 60)}小时{gameState.playTime % 60}分钟</p>
                  <p>收集线索: {gameState.clues.length}条</p>
                  <p>获得物品: {gameState.inventory.length}件</p>
                  <p>解锁成就: {gameState.achievements.length}个</p>
                </div>
                <button className="back-to-menu-button" onClick={backToHome}>
                  返回主菜单
                </button>
              </div>
            </div>
          )}

          {/* 保险柜密码输入界面 */}
          {gameState.activeInteraction === 'safe' && (
            <div className="modal-overlay" style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000
            }}>
              <div className="safe-interface" style={{
                background: 'rgba(40, 0, 0, 0.95)',
                padding: '2rem',
                borderRadius: '15px',
                border: '2px solid #8b0000',
                textAlign: 'center',
                maxWidth: '400px',
                width: '90%'
              }}>
                <h3 style={{ color: '#8b0000', marginBottom: '1rem' }}>🔒 保险柜密码输入</h3>
                <p style={{ color: '#ccc', marginBottom: '1.5rem' }}>请输入6位数字密码：</p>
                <div className="safe-display" style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '10px',
                  marginBottom: '1.5rem'
                }}>
                  {safeInput.map((digit, index) => (
                    <span key={index} className={`safe-digit ${digit ? 'filled' : ''}`} style={{
                      width: '40px',
                      height: '50px',
                      border: '2px solid #8b0000',
                      borderRadius: '5px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.5rem',
                      color: digit ? '#fff' : '#666',
                      background: digit ? '#8b0000' : 'transparent'
                    }}>
                      {digit || '_'}
                    </span>
                  ))}
                </div>
                <div className="safe-keypad" style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '10px',
                  marginBottom: '1.5rem'
                }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(num => (
                    <button 
                      key={num}
                      className="safe-key"
                      onClick={() => handleSafeInput(num.toString())}
                      disabled={currentInputIndex >= 6}
                      style={{
                        padding: '1rem',
                        background: '#333',
                        border: '1px solid #8b0000',
                        borderRadius: '5px',
                        color: 'white',
                        cursor: currentInputIndex < 6 ? 'pointer' : 'not-allowed',
                        fontSize: '1.2rem',
                        opacity: currentInputIndex < 6 ? 1 : 0.5
                      }}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <div className="safe-controls" style={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center'
                }}>
                  <button className="safe-btn clear" onClick={clearSafeInput} style={{
                    padding: '0.5rem 1rem',
                    background: '#dc143c',
                    border: 'none',
                    borderRadius: '5px',
                    color: 'white',
                    cursor: 'pointer'
                  }}>清除</button>
                  <button className="safe-btn cancel" onClick={closeSafeInterface} style={{
                    padding: '0.5rem 1rem',
                    background: '#666',
                    border: 'none',
                    borderRadius: '5px',
                    color: 'white',
                    cursor: 'pointer'
                  }}>取消</button>
                </div>
              </div>
            </div>
          )}

          {/* 禁书区确认界面 */}
          {gameState.activeInteraction === 'restricted_section' && (
            <div className="modal-overlay" style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000
            }}>
              <div className="confirmation-dialog" style={{
                background: 'rgba(40, 0, 0, 0.95)',
                padding: '2rem',
                borderRadius: '15px',
                border: '2px solid #8b0000',
                textAlign: 'center',
                maxWidth: '400px',
                width: '90%'
              }}>
                <h3 style={{ color: '#8b0000', marginBottom: '1rem' }}>🚫 禁书区入口</h3>
                <p style={{ color: '#ccc', marginBottom: '1.5rem' }}>使用管理员钥匙打开禁书区吗？</p>
                <div className="dialog-buttons" style={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center'
                }}>
                  <button className="confirm-btn" onClick={confirmRestrictedSection} style={{
                    padding: '0.5rem 1rem',
                    background: '#8b0000',
                    border: 'none',
                    borderRadius: '5px',
                    color: 'white',
                    cursor: 'pointer'
                  }}>确认打开</button>
                  <button className="cancel-btn" onClick={cancelRestrictedSection} style={{
                    padding: '0.5rem 1rem',
                    background: '#666',
                    border: 'none',
                    borderRadius: '5px',
                    color: 'white',
                    cursor: 'pointer'
                  }}>取消</button>
                </div>
              </div>
            </div>
          )}

          {/* 储物柜内部场景 */}
          {gameState.activeInteraction === 'locker_13' && (
            <div className="modal-overlay" style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000
            }}>
              <div className="locker-interface" style={{
                background: 'rgba(40, 0, 0, 0.95)',
                padding: '2rem',
                borderRadius: '15px',
                border: '2px solid #8b0000',
                textAlign: 'center',
                maxWidth: '500px',
                width: '90%'
              }}>
                <h3 style={{ color: '#8b0000', marginBottom: '1rem' }}>🔒 13号储物柜内部</h3>
                <div style={{ 
                  background: 'rgba(60, 0, 0, 0.7)', 
                  padding: '1.5rem', 
                  borderRadius: '10px',
                  marginBottom: '1.5rem',
                  border: '1px solid #8b0000'
                }}>
                  <p style={{ color: '#ccc', marginBottom: '1rem' }}>储物柜内部有些杂乱，角落里放着一把生锈的旧钥匙...</p>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    gap: '10px',
                    marginBottom: '1rem'
                  }}>
                    <span style={{ fontSize: '2rem' }}>🗝️</span>
                    <span style={{ color: '#ffd700', fontSize: '1.2rem' }}>旧钥匙</span>
                  </div>
                  <p style={{ color: '#aaa', fontSize: '0.9rem' }}>这把钥匙看起来很古老，上面刻着"101"的字样</p>
                </div>
                <div className="locker-controls" style={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center'
                }}>
                  <button className="pickup-btn" onClick={pickupOldKey} style={{
                    padding: '0.5rem 1rem',
                    background: '#8b0000',
                    border: 'none',
                    borderRadius: '5px',
                    color: 'white',
                    cursor: 'pointer'
                  }}>拾取旧钥匙</button>
                  <button className="close-btn" onClick={closeLockerInterface} style={{
                    padding: '0.5rem 1rem',
                    background: '#666',
                    border: 'none',
                    borderRadius: '5px',
                    color: 'white',
                    cursor: 'pointer'
                  }}>关闭储物柜</button>
                </div>
              </div>
            </div>
          )}

          {/* 教室门确认界面 */}
          {gameState.activeInteraction === 'classroom_door' && (
            <div className="modal-overlay" style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000
            }}>
              <div className="door-confirmation-dialog" style={{
                background: 'rgba(40, 0, 0, 0.95)',
                padding: '2rem',
                borderRadius: '15px',
                border: '2px solid #8b0000',
                textAlign: 'center',
                maxWidth: '400px',
                width: '90%'
              }}>
                <h3 style={{ color: '#8b0000', marginBottom: '1rem' }}>🚪 101教室门</h3>
                <p style={{ color: '#ccc', marginBottom: '1.5rem' }}>你有一把旧钥匙，是否尝试开启101教室门？</p>
                <div className="door-controls" style={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center'
                }}>
                  <button className="confirm-btn" onClick={confirmClassroomDoor} style={{
                    padding: '0.5rem 1rem',
                    background: '#8b0000',
                    border: 'none',
                    borderRadius: '5px',
                    color: 'white',
                    cursor: 'pointer'
                  }}>确认开启</button>
                  <button className="cancel-btn" onClick={cancelClassroomDoor} style={{
                    padding: '0.5rem 1rem',
                    background: '#666',
                    border: 'none',
                    borderRadius: '5px',
                    color: 'white',
                    cursor: 'pointer'
                  }}>取消</button>
                </div>
              </div>
            </div>
          )}

          {/* 储物柜区选择界面 */}
          {gameState.activeInteraction === 'locker_area' && (
            <div className="modal-overlay" style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.9)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000
            }}>
              <div className="locker-area-interface" style={{
                background: 'rgba(20, 0, 0, 0.95)',
                padding: '2rem',
                borderRadius: '15px',
                border: '3px solid #8b0000',
                textAlign: 'center',
                maxWidth: '600px',
                width: '90%',
                maxHeight: '80vh',
                overflow: 'auto'
              }}>
                <h3 style={{ color: '#8b0000', marginBottom: '1.5rem', borderBottom: '2px solid #8b0000', paddingBottom: '0.5rem' }}>
                  🔒 储物柜区
                </h3>
                
                <div style={{ 
                  background: 'rgba(40, 0, 0, 0.7)', 
                  padding: '1.5rem', 
                  borderRadius: '10px',
                  marginBottom: '1.5rem',
                  border: '1px solid #8b0000',
                  textAlign: 'left'
                }}>
                  <p style={{ color: '#ccc', marginBottom: '1rem' }}>
                    一排排的储物柜，编号从1到50。这么多柜子，不知道从何找起...
                  </p>
                  <p style={{ color: '#ffd700', fontWeight: 'bold' }}>
                    你想检查哪个储物柜？
                  </p>
                </div>
                
                <div className="locker-grid" style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: '10px',
                  marginBottom: '1.5rem'
                }}>
                  {Array.from({length: 50}, (_, i) => i + 1).map(num => (
                    <button 
                      key={num}
                      className="locker-button"
                      onClick={() => selectLocker(num)}
                      style={{
                        padding: '0.8rem',
                        background: 'rgba(139, 0, 0, 0.3)',
                        border: '2px solid #8b0000',
                        borderRadius: '5px',
                        color: '#fff',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(139, 0, 0, 0.6)'
                        e.currentTarget.style.transform = 'scale(1.05)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(139, 0, 0, 0.3)'
                        e.currentTarget.style.transform = 'scale(1)'
                      }}
                    >
                      {num}号
                    </button>
                  ))}
                </div>
                
                <button className="close-locker-btn" onClick={closeLockerArea} style={{
                  padding: '0.8rem 2rem',
                  background: '#666',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '1.1rem'
                }}>
                  离开储物柜区
                </button>
              </div>
            </div>
          )}

          {/* 老校工对话界面 - Galgame风格 */}
          {gameState.activeInteraction === 'npc_dialogue' && gameState.npcDialogue && (
            <div className="modal-overlay" style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.9)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000
            }}>
              <div className="npc-dialogue-interface" style={{
                background: 'rgba(20, 0, 0, 0.95)',
                padding: '2rem',
                borderRadius: '15px',
                border: '3px solid #8b0000',
                textAlign: 'center',
                maxWidth: '600px',
                width: '90%',
                maxHeight: '80vh',
                overflow: 'auto'
              }}>
                <h3 style={{ color: '#8b0000', marginBottom: '1.5rem', borderBottom: '2px solid #8b0000', paddingBottom: '0.5rem' }}>
                  👴 与老校工对话
                </h3>
                
                {/* 对话内容显示区域 */}
                <div style={{ 
                  background: 'rgba(40, 0, 0, 0.7)', 
                  padding: '1.5rem', 
                  borderRadius: '10px',
                  marginBottom: '1.5rem',
                  border: '1px solid #8b0000',
                  textAlign: 'left',
                  minHeight: '150px'
                }}>
                  {gameState.npcDialogue.currentResponse ? (
                    <div>
                      <p style={{ color: '#ccc', fontStyle: 'italic', marginBottom: '1rem' }}>
                        "{gameState.npcDialogue.currentResponse}"
                      </p>
                      <button 
                        className="continue-btn"
                        onClick={continueNpcDialogue}
                        style={{
                          padding: '0.5rem 1rem',
                          background: '#8b0000',
                          border: 'none',
                          borderRadius: '5px',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '0.9rem'
                        }}
                      >
                        继续对话
                      </button>
                    </div>
                  ) : (
                    <div>
                      <p style={{ color: '#ccc', fontStyle: 'italic', marginBottom: '1rem' }}>
                        {gameState.npcDialogue.npcId === 'janitor' 
                          ? "年轻人，这么晚了还在学校做什么？这里最近不太平啊..."
                          : "这里不欢迎外人，请立即离开！这些书不是你能看的..."
                        }
                      </p>
                      <p style={{ color: '#ffd700', fontWeight: 'bold' }}>
                        你想询问{gameState.npcDialogue.npcId === 'janitor' ? '老校工' : '图书管理员'}什么？
                      </p>
                    </div>
                  )}
                </div>
                
                {/* 对话选项区域 */}
                {gameState.npcDialogue.showOptions && (
                  <div className="dialogue-options" style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    marginBottom: '1.5rem'
                  }}>
                    {gameState.npcDialogue.dialogueOptions.map((option, index) => (
                      <button 
                        key={index}
                        className="dialogue-option"
                        onClick={() => handleNpcDialogueOption(index)}
                        style={{
                          padding: '1rem',
                          background: 'rgba(139, 0, 0, 0.3)',
                          border: '2px solid #8b0000',
                          borderRadius: '8px',
                          color: '#fff',
                          cursor: 'pointer',
                          fontSize: '1rem',
                          textAlign: 'left',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(139, 0, 0, 0.6)'
                          e.currentTarget.style.transform = 'scale(1.02)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(139, 0, 0, 0.3)'
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}
                
                <button className="close-dialogue-btn" onClick={closeNpcDialogue} style={{
                  padding: '0.8rem 2rem',
                  background: '#666',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '1.1rem'
                }}>
                  结束对话
                </button>
              </div>
            </div>
          )}

          {/* 公告栏页面 */}
          {gameState.activeInteraction === 'notice_board' && (
            <div className="modal-overlay" style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.9)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000
            }}>
              <div className="notice-board-interface" style={{
                background: 'rgba(20, 0, 0, 0.95)',
                padding: '2rem',
                borderRadius: '15px',
                border: '3px solid #8b0000',
                textAlign: 'center',
                maxWidth: '600px',
                width: '90%',
                maxHeight: '80vh',
                overflow: 'auto'
              }}>
                <h3 style={{ color: '#8b0000', marginBottom: '1.5rem', borderBottom: '2px solid #8b0000', paddingBottom: '0.5rem' }}>📋 学校公告栏</h3>
                <div style={{ 
                  background: 'rgba(40, 0, 0, 0.7)', 
                  padding: '1.5rem', 
                  borderRadius: '10px',
                  marginBottom: '1.5rem',
                  border: '1px solid #8b0000',
                  textAlign: 'left'
                }}>
                  <h4 style={{ color: '#ff6b6b', marginBottom: '1rem' }}>📢 重要通知</h4>
                  <ul style={{ color: '#ccc', lineHeight: '1.6', paddingLeft: '1.5rem' }}>
                    <li style={{ marginBottom: '0.8rem' }}>⚠️ <strong>紧急通知：</strong>最近有3名学生神秘失踪，请各位同学注意安全，不要在夜间单独行动。</li>
                    <li style={{ marginBottom: '0.8rem' }}>🕒 <strong>门禁时间：</strong>即日起，教学楼晚上10点后禁止进入，请同学们遵守规定。</li>
                    <li style={{ marginBottom: '0.8rem' }}>🔒 <strong>安全提醒：</strong>请保管好个人物品，特别是教室和储物柜钥匙。</li>
                    <li style={{ marginBottom: '0.8rem' }}>📞 <strong>紧急联系人：</strong>如发现异常情况，请立即联系保安室（电话：123456）。</li>
                    <li style={{ marginBottom: '0.8rem' }}>👮 <strong>警方通告：</strong>警方正在调查失踪事件，如有线索请及时提供。</li>
                  </ul>
                </div>
                
                <div style={{ 
                  background: 'rgba(40, 0, 0, 0.7)', 
                  padding: '1.5rem', 
                  borderRadius: '10px',
                  marginBottom: '1.5rem',
                  border: '1px solid #8b0000',
                  textAlign: 'left'
                }}>
                  <h4 style={{ color: '#ff6b6b', marginBottom: '1rem' }}>🔍 寻人启事</h4>
                  <ul style={{ color: '#ccc', lineHeight: '1.6', paddingLeft: '1.5rem' }}>
                    <li style={{ marginBottom: '0.8rem' }}><strong>张三</strong> - 高三(2)班，最后一次出现在图书馆，身穿蓝色校服</li>
                    <li style={{ marginBottom: '0.8rem' }}><strong>李四</strong> - 高二(3)班，在101教室自习后失踪，戴眼镜</li>
                    <li style={{ marginBottom: '0.8rem' }}><strong>王五</strong> - 高一(1)班，晚上9点离开教学楼后失联</li>
                  </ul>
                </div>
                
                <div style={{ 
                  background: 'rgba(40, 0, 0, 0.7)', 
                  padding: '1.5rem', 
                  borderRadius: '10px',
                  marginBottom: '1.5rem',
                  border: '1px solid #8b0000',
                  textAlign: 'left'
                }}>
                  <h4 style={{ color: '#ff6b6b', marginBottom: '1rem' }}>📅 近期活动</h4>
                  <ul style={{ color: '#ccc', lineHeight: '1.6', paddingLeft: '1.5rem' }}>
                    <li style={{ marginBottom: '0.8rem' }}>📚 图书馆古籍展览 - 本周五下午2点</li>
                    <li style={{ marginBottom: '0.8rem' }}>🎭 校园安全讲座 - 下周一上午10点</li>
                    <li style={{ marginBottom: '0.8rem' }}>🔒 储物柜安全检查 - 正在进行中</li>
                  </ul>
                </div>
                
                <button className="close-notice-btn" onClick={closeNoticeBoard} style={{
                  padding: '0.8rem 2rem',
                  background: '#8b0000',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '1.1rem',
                  marginTop: '1rem'
                }}>关闭公告栏</button>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // 错误处理：如果currentSceneId既不是'home'也找不到对应的场景
  return (
    <div className="app">
      <div className="error-page terror-bg">
        <div className="error-content">
          <h1 className="error-title">❌ 场景错误</h1>
          <p>找不到场景: {gameState.currentSceneId}</p>
          <button className="error-button" onClick={backToHome}>
            返回主菜单
          </button>
        </div>
      </div>
    </div>
  )
}

// 场景导航按钮组件
interface SceneNavButtonProps {
  sceneId: string
  currentSceneId: string
  label: string
  onClick: (sceneId: string) => void
}

const SceneNavButton: React.FC<SceneNavButtonProps> = ({ 
  sceneId, 
  currentSceneId, 
  label, 
  onClick 
}) => {
  const isActive = currentSceneId === sceneId
  
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    console.log(`🔄 点击场景按钮: ${sceneId}`)
    console.log(`当前场景: ${currentSceneId}`)
    console.log(`目标场景: ${sceneId}`)
    console.log(`按钮是否激活: ${isActive}`)
    
    // 确保点击事件被正确处理
    setTimeout(() => {
      onClick(sceneId)
    }, 10)
  }
  
  return (
    <button 
      onClick={handleClick}
      className={`nav-button ${isActive ? 'active' : ''}`}
      style={{ 
        background: isActive ? '#8b0000' : '#333',
        border: '1px solid #8b0000',
        padding: '8px 12px',
        borderRadius: '4px',
        color: 'white',
        cursor: 'pointer',
        fontSize: '12px',
        minWidth: '70px',
        transition: 'all 0.3s ease',
        opacity: isActive ? 1 : 0.8,
        zIndex: 1000,
        position: 'relative'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1'
        e.currentTarget.style.transform = 'scale(1.05)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.opacity = isActive ? '1' : '0.8'
        e.currentTarget.style.transform = 'scale(1)'
      }}
    >
      {label}
    </button>
  )
}

export default App