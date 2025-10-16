// 游戏数据配置
export interface Scene {
  id: string
  name: string
  description: string
  objects: GameObject[]
  npcs: NPC[]
  clues: string[]
}

export interface GameObject {
  id: string
  name: string
  type: 'door' | 'container' | 'item' | 'clue'
  description: string
  interaction: string
  requiredItem?: string
  result: string
  givesItem?: string
}

export interface NPC {
  id: string
  name: string
  description: string
  dialogues: Dialogue[]
  clues: string[]
}

export interface Dialogue {
  id: string
  text: string
  nextDialogue?: string
  givesItem?: string
  givesClue?: string
}

// 游戏场景数据 - 连贯的故事线
export const gameScenes: Scene[] = [
  {
    id: 'corridor_1f',
    name: '教学楼 - 一楼走廊',
    description: '深夜的教学楼走廊，月光透过窗户洒在地面上，空气中弥漫着霉味和消毒水的气息...',
    objects: [
      {
        id: 'classroom_door',
        name: '101教室门',
        type: 'door',
        description: '一扇紧闭的教室门，上面有锈迹斑斑的锁',
        interaction: '尝试打开教室门',
        requiredItem: 'old_key',
        result: '门打开了！教室里传来纸张翻动的声音...'
      },
      {
        id: 'locker_area',
        name: '储物柜区',
        type: 'container',
        description: '一排排的储物柜，编号从1到50，不知道哪个柜子里有线索',
        interaction: '检查储物柜区',
        result: '这么多储物柜，不知道从何找起...也许可以问问老校工'
      },
      {
        id: 'notice_board',
        name: '公告栏',
        type: 'clue',
        description: '学校的公告栏，贴满了各种通知和寻人启事',
        interaction: '阅读公告',
        result: '公告上写着：最近有3名学生神秘失踪，请各位同学注意安全'
      },
      {
        id: 'stairs_to_library',
        name: '通往图书馆的楼梯',
        type: 'door',
        description: '通往二楼的楼梯，上面布满了灰尘，但似乎有人刚走过',
        interaction: '上楼',
        result: '楼梯发出吱呀声，上面似乎有什么东西在动...'
      }
    ],
    npcs: [
      {
        id: 'janitor',
        name: '老校工',
        description: '一个看起来疲惫的老校工，正在打扫卫生，似乎知道些什么',
        dialogues: [
          {
            id: 'dialogue_1',
            text: '这么晚了还在学校？最近不太平，已经有3个学生失踪了...',
            nextDialogue: 'dialogue_2',
            givesClue: '校工提到最近有3名学生失踪'
          },
          {
            id: 'dialogue_2',
            text: '我听说13号储物柜里有些奇怪的东西，但我不敢去看...',
            givesItem: '储物柜钥匙提示'
          },
          {
            id: 'dialogue_3',
            text: '图书馆的管理员很可疑，他总是半夜还在图书馆...',
            givesClue: '图书管理员行为可疑'
          }
        ],
        clues: ['校工似乎知道失踪事件的细节']
      }
    ],
    clues: [
      '走廊的监控摄像头似乎被人为破坏',
      '墙上有一道奇怪的划痕，像是挣扎的痕迹',
      '空气中弥漫着淡淡的消毒水味道，掩盖着什么'
    ]
  },
  {
    id: 'classroom_1f',
    name: '101教室',
    description: '空荡荡的教室，桌椅摆放整齐，但总觉得有人在暗处看着你...黑板上写着未完成的数学公式',
    objects: [
      {
        id: 'teacher_desk',
        name: '讲台',
        type: 'container',
        description: '老师的讲台，上面放着粉笔和教案，教案上有些奇怪的标记',
        interaction: '检查讲台',
        result: '在教案中发现了一张奇怪的照片，照片上的人影模糊不清',
        givesItem: 'mysterious_photo'
      },
      {
        id: 'student_desk_13',
        name: '13号课桌',
        type: 'container',
        description: '一张普通的课桌，上面刻着"救命"两个字',
        interaction: '检查课桌',
        result: '在抽屉里发现了一本日记，记录了失踪前的异常现象',
        givesItem: 'student_diary'
      },
      {
        id: 'blackboard',
        name: '黑板',
        type: 'clue',
        description: '黑板上写着未擦干净的数学公式，下面似乎有隐藏的文字',
        interaction: '查看黑板',
        result: '公式下面写着"图书馆禁书区有答案"'
      },
      {
        id: 'window',
        name: '窗户',
        type: 'clue',
        description: '窗户外面可以看到图书馆的方向',
        interaction: '看向窗外',
        result: '看到图书馆二楼有微弱的灯光在闪烁'
      }
    ],
    npcs: [],
    clues: [
      '教室的时钟停在午夜12点，正是失踪事件发生的时间',
      '窗户外面似乎有人影闪过，向图书馆方向移动',
      '听到远处传来的脚步声，越来越近...'
    ]
  },
  {
    id: 'library',
    name: '图书馆',
    description: '寂静的图书馆，书架上的书散发着陈旧的气息，空气中飘着淡淡的墨香和...血腥味？',
    objects: [
      {
        id: 'ancient_books',
        name: '古籍区',
        type: 'clue',
        description: '存放着古老的书籍，有些书页已经发黄，记录着学校的历史',
        interaction: '查阅古籍',
        result: '在一本古籍中发现了一张神秘的地图，标记着校长办公室的秘密通道',
        givesItem: 'secret_map'
      },
      {
        id: 'study_table_13',
        name: '13号学习桌',
        type: 'container',
        description: '一张布满灰尘的学习桌，桌上放着一本打开的笔记本',
        interaction: '检查学习桌',
        result: '在笔记本里找到了保险柜密码的前三位数字',
        givesItem: 'safe_code_part1'
      },
      {
        id: 'restricted_section',
        name: '禁书区',
        type: 'door',
        description: '被锁住的禁书区，门上贴着"禁止入内"的标识',
        interaction: '尝试进入禁书区',
        requiredItem: '管理员钥匙',
        result: '禁书区里发现了学校的秘密档案和失踪学生的记录'
      },
      {
        id: 'librarian_desk',
        name: '管理员办公桌',
        type: 'container',
        description: '图书管理员的办公桌，抽屉上了锁',
        interaction: '搜查办公桌',
        requiredItem: '管理员钥匙',
        result: '找到了管理员钥匙和保险柜密码的后三位数字',
        givesItem: 'admin_key'
      }
    ],
    npcs: [
      {
        id: 'librarian',
        name: '图书管理员',
        description: '一位严肃的图书管理员，眼神闪烁，似乎在隐瞒什么',
        dialogues: [
          {
            id: 'lib_dialogue_1',
            text: '这里不欢迎外人，请立即离开！这些书不是你能看的...',
            nextDialogue: 'lib_dialogue_2',
            givesClue: '管理员态度异常强硬，似乎在保护什么'
          },
          {
            id: 'lib_dialogue_2',
            text: '除非你有校长的许可...不过校长已经很久没来学校了',
            givesClue: '校长很久没来学校，这很可疑'
          },
          {
            id: 'lib_dialogue_3',
            text: '我什么都不知道！不要再问了！',
            givesItem: 'suspicious_note'
          }
        ],
        clues: ['管理员的行为十分可疑，似乎在隐瞒重要信息']
      }
    ],
    clues: [
      '图书馆的监控摄像头被故意遮挡，有人不想被拍到',
      '某些书籍被标记为"失踪"，与失踪学生名单对应',
      '闻到一股奇怪的香味，掩盖着淡淡的血腥味'
    ]
  },
  {
    id: 'principal_office',
    name: '校长办公室',
    description: '豪华的办公室，墙上挂着历任校长的照片，但现任校长的照片被取下了...办公桌上堆满了文件',
    objects: [
      {
        id: 'principal_desk',
        name: '校长办公桌',
        type: 'container',
        description: '校长的办公桌，上面放着各种文件和一台笔记本电脑',
        interaction: '搜查办公桌',
        result: '发现了一份关于学生失踪的机密文件和保险柜密码的最后两位数字',
        givesItem: 'safe_code_part2'
      },
      {
        id: 'safe',
        name: '保险柜',
        type: 'container',
        description: '一个老式保险柜，需要6位密码才能打开',
        interaction: '尝试打开保险柜',
        requiredItem: '完整保险柜密码',
        result: '保险柜打开了！里面藏着最终的真相——校长与失踪事件的关联证据',
        givesItem: 'final_evidence'
      },
      {
        id: 'photo_wall',
        name: '照片墙',
        type: 'clue',
        description: '墙上挂着学校的历史照片，但有几张照片被刻意取下',
        interaction: '查看照片墙',
        result: '发现被取下的照片位置有血迹，墙上刻着"为什么是我"'
      },
      {
        id: 'computer',
        name: '电脑',
        type: 'clue',
        description: '校长的电脑，屏幕还亮着，显示着未发送的邮件',
        interaction: '查看电脑',
        result: '邮件内容："我必须停止这一切，但已经太晚了..."'
      }
    ],
    npcs: [],
    clues: [
      '办公室的窗户被木板封死，似乎有人被囚禁在这里',
      '闻到浓重的消毒水味道，试图掩盖什么',
      '听到奇怪的敲击声，来自墙壁后面...'
    ]
  }
]

// 游戏物品数据 - 连贯的故事线索
export const gameItems = {
  'old_key': {
    name: '旧钥匙',
    description: '一把生锈的旧钥匙，上面刻着数字13，与失踪学生有关',
    usage: '可以打开101教室门'
  },
  'mysterious_photo': {
    name: '神秘照片',
    description: '一张奇怪的照片，上面的人影模糊不清，似乎是失踪学生',
    usage: '重要证据，需要进一步调查'
  },
  'student_diary': {
    name: '学生日记',
    description: '一个学生的日记本，记录了失踪前的异常现象和恐惧',
    usage: '阅读可以获得重要线索'
  },
  'secret_map': {
    name: '秘密地图',
    description: '一张标记着学校秘密通道的地图，指向校长办公室',
    usage: '可以找到隐藏的通道'
  },
  'safe_code_part1': {
    name: '保险柜密码(前三位)',
    description: '从图书馆学习桌找到的密码片段：258',
    usage: '保险柜密码的一部分'
  },
  'safe_code_part2': {
    name: '保险柜密码(后三位)',
    description: '从校长办公桌找到的密码片段：369',
    usage: '保险柜密码的一部分'
  },
  'admin_key': {
    name: '管理员钥匙',
    description: '可以打开禁书区的钥匙，上面有图书馆的标志',
    usage: '进入图书馆禁书区'
  },
  'suspicious_note': {
    name: '可疑纸条',
    description: '图书管理员留下的纸条："校长知道一切"',
    usage: '指向校长的关键线索'
  },
  'final_evidence': {
    name: '最终证据',
    description: '保险柜中的文件，证明校长与失踪事件的关联',
    usage: '完成游戏的关键证据'
  }
}

// 游戏成就系统
export const achievements = [
  {
    id: 'first_clue',
    name: '第一滴血',
    description: '找到第一个线索',
    icon: '🔍'
  },
  {
    id: 'key_finder',
    name: '钥匙大师',
    description: '找到所有隐藏的钥匙',
    icon: '🔑'
  },
  {
    id: 'truth_seeker',
    name: '真相追寻者',
    description: '解开所有谜题',
    icon: '🎯'
  }
]