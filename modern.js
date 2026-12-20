/* ==========================================================================
   今人签方库 · 可组合的现代生活解签数据库
   --------------------------------------------------------------------------
   · 20 支签各有 3 段现代切入（cores），只提供“性格标签”，不绑定具体处方。
   · 10 个生活类别、80 条生活签方、40 条避坑提醒，由固定种子加权组合。
   · 心念（事业/财运/姻缘/健康）与抽签时辰只参与匹配，不改变签诗吉凶。
   · 所有素材均有正面心理暗示，不宣扬迷信，不替代医疗、法律或投资建议。
   ========================================================================== */

const MODERN_DB = Object.freeze({
  version: '1.0.0',
  label: '今人签方库',
  categories: {
    food:    { label: '烟火', glyph: '食' },
    body:    { label: '动养', glyph: '动' },
    mind:    { label: '静心', glyph: '静' },
    social:  { label: '人情', glyph: '聚' },
    home:    { label: '起居', glyph: '居' },
    delight: { label: '小确幸', glyph: '趣' },
    growth:  { label: '生长', glyph: '学' },
    release: { label: '清减', glyph: '舍' },
    style:   { label: '仪容', glyph: '美' },
    money:   { label: '财商', glyph: '财' }
  },
  levelTones: {
    '上上签': 'boost',
    '上吉签': 'boost',
    '中吉签': 'steady',
    '中平签': 'steady',
    '下下签': 'soothe'
  },
  toneLabels: { boost: '乘势', steady: '稳行', soothe: '缓养' },
  timeSlots: {
    morning:   { label: '晨光', range: '05:00–11:00' },
    afternoon: { label: '午后', range: '11:00–17:00' },
    evening:   { label: '入夜', range: '17:00–22:00' },
    night:     { label: '深夜', range: '22:00–05:00' }
  },
  /* 非随缘心念的“落点句”：从 cores 之后再补一句，让今解贴近此刻的关切。 */
  focusLenses: {
    career: [
      '落在事业上：先完成那件最不想碰、十分钟却能推进的事，比硬撑一整天有用。',
      '落在工作上：把“我要做好所有事”改成“我先做好这一件”，今天会顺很多。',
      '落在事业上：别急着证明自己，先把话说明白、把下一步写清楚。',
      '落在工作上：完成比完美重要，先把第一版交出去，再慢慢打磨。'
    ],
    wealth: [
      '落在财运上：先看一眼订阅和账单，再决定怎么花；清醒地花，比省到委屈更招财。',
      '落在钱上：给冲动购物设一个二十四小时冷静期，真正需要的再买。',
      '落在财运上：今天适合把一笔小钱放进“未来基金”，金额不重要，开始最重要。',
      '落在钱上：把注意力放回已经拥有的东西，丰盛感会先于数字到来。'
    ],
    love: [
      '落在感情上：把“你应该懂我”换成一句具体的需要，关系会松一口气。',
      '落在姻缘上：先把自己的情绪安顿好，再决定要不要发那条消息。',
      '落在感情上：别猜对方的心思，问一句；也别委屈自己，说一句。',
      '落在感情上：先把自己哄开心，好的关系会喜欢一个松弛的你。'
    ],
    health: [
      '落在健康上：今天最灵的一签，是按时吃饭、多喝几口水、早点放下手机。',
      '落在身心上：别用透支换效率，起身走一走，肩颈会谢谢你。',
      '落在健康上：今晚不用做满分的人，先做一个好好睡觉的人。',
      '落在健康上：先把水杯续满，再把呼吸放慢；身体安顿了，心才有力气。'
    ]
  },
  /* 每支签：主题标签（只用于检索） + 3 段现代切入。 */
  profiles: {
    1: {
      themes: ['破雾', '行动', '表达', '出发'],
      cores: [
        '你等的不是好运，是一个开始的理由。今天先做那件五分钟能开头的小事，雾会跟着散开。',
        '困住你的多半不是难题，而是反复想却不动。把待办写成三步，第一步小到不可能失败。',
        '天光是一点点亮起来的，答案也是。别催自己立刻看清全程，先迈出眼前这一步。'
      ]
    },
    2: {
      themes: ['行动', '向外', '合作', '分享'],
      cores: [
        '最近的水流站在你这边：该发的消息就发，该约的人就约。很多机会不是等来的，是顺口提一句提来的。',
        '状态对了，小事也会推着你往前走。今天挑一件拖了很久的事收个尾，让好势头有地方落脚。',
        '别把力气花在逆流硬划上。看看哪件事已经有人递来梯子，接住它，就算顺势。'
      ]
    },
    3: {
      themes: ['丰盛', '共享', '收获', '财富'],
      cores: [
        '丰盛不只是账户数字，也是你终于肯承认自己值得。今天可以奖励自己一顿好的，也记得把喜悦分给帮过你的人。',
        '之前种下的努力正在结账。该收的成果别客气，该谈的回报也别羞于开口。',
        '真正的“满”不是一直加码，而是拥有之后还能从容分享。请自己吃顿好的，也给生活留一点余裕。'
      ]
    },
    4: {
      themes: ['长期', '积累', '踏实', '节奏'],
      cores: [
        '你正在走的是一条会慢慢显优势的路。别拿别人的进度条催自己，今天把根扎深一点就好。',
        '真正的底气来自可持续的节奏。把目标拆成一个今天能完成的小动作，然后准时收工。',
        '不必天天都有好消息。能好好吃饭、按计划推进、晚上睡个安稳觉，本身就很了不起。'
      ]
    },
    5: {
      themes: ['自爱', '新机', '自信', '仪容'],
      cores: [
        '好气色会先于好消息抵达。今天穿一件喜欢的衣服，把头发梳顺，给自己一点“我准备好了”的仪式。',
        '新的机会正在靠近，不必缩着肩膀去接。你一路攒下的本事，配得上被看见。',
        '别总等别人来夸。先认真欣赏自己一次：今天哪里做得不错，就大方记一功。'
      ]
    },
    6: {
      themes: ['庆祝', '自信', '分享', '行动'],
      cores: [
        '最近的努力终于对上了顺风。别忙着谦虚，先允许自己开心一下，再带着这份底气往下走。',
        '好消息适合分享，快乐会因此翻倍。给陪你熬过那段日子的人发句谢谢，也给自己买束花。',
        '得意时可以笑出声，但别把油门踩到底。趁状态好，把重要的事往前推一步，再把余下的时间留给生活。'
      ]
    },
    7: {
      themes: ['人缘', '联络', '好消息', '社交'],
      cores: [
        '今天的信号在“人”身上。回一条久违的消息，约一顿简单的饭，可能比独自琢磨更有用。',
        '别小看一句具体的夸奖：它可能是别人今天收到的最好的礼物，也会替你招来好人缘。',
        '如果有好消息还在路上，先把自己收拾成接得住它的样子。笑一笑，门铃也许就响了。'
      ]
    },
    8: {
      themes: ['突破', '生长', '行动', '自信'],
      cores: [
        '你想跳的那道门，不需要等准备到一百分。把简历再改一版、把提议说出口，先跳一次试试看。',
        '别把“稳妥”当成留在原地的理由。今天往前多走半步，视野就会不一样。',
        '跃过去之前，先好好蓄力。睡够、吃好、把要说的练三遍，然后大方上场。'
      ]
    },
    9: {
      themes: ['专注', '安静', '沉淀', '踏实'],
      cores: [
        '外面再热闹，也不急着跟。今天关掉几个提醒，把心放回一件事上，效率会回来找你。',
        '你不需要用很大声来证明什么。慢慢做、持续做，懂的人自然看得见。',
        '越是不想被落下的日子，越要按自己的节奏来。喝口温水，把手机倒扣，先安静十分钟。'
      ]
    },
    10: {
      themes: ['独处', '清醒', '审美', '安静'],
      cores: [
        '今晚适合从人群里退半步。把灯光调暖，听首歌，写三行心里话，你会更清楚自己要去哪。',
        '分清哪些声音是你的，哪些只是外面的回声。真正要紧的事，安静下来才听得见。',
        '一个人不等于被落下。给自己留一段不被安排的时间，看月亮也好，发呆也好。'
      ]
    },
    11: {
      themes: ['日常', '积累', '节奏', '踏实'],
      cores: [
        '别小看今天这一点点。读十页书、存一笔小钱、认真吃顿早饭，长期主义就是这样长出来的。',
        '真正拉开差距的，往往是没人鼓掌时你仍愿意做的小事。做完就休息，明天继续。',
        '把目标降到手够得着的高度吧。能持续的小动作，比三天打鱼两天晒网的大决心靠谱得多。'
      ]
    },
    12: {
      themes: ['耐心', '滋养', '自爱', '安静'],
      cores: [
        '有些事急不来，就像花不会因为被多看两眼就提前开。先浇水、晒太阳，剩下的交给时间。',
        '别拿别人的春天来判自己的冬天。你现在做的每一次积累，都在为花期存力气。',
        '等待不是干等。把自己照顾好一点：早睡半小时，吃一顿有颜色的饭，给心情松松土。'
      ]
    },
    13: {
      themes: ['平安', '踏实', '日常', '整理'],
      cores: [
        '今天最贵的好消息是“一切如常”。给家里打个电话，查一下该办的小事，平安就是稳稳的福气。',
        '不必惊天动地。把房间收拾好，把药箱补一补，把明天的早餐准备好，这就是对生活的照应。',
        '心里安稳，事才做得顺。先把节奏放慢半拍，确认门窗、也确认自己的电量。'
      ]
    },
    14: {
      themes: ['出发', '向外', '新机', '行动'],
      cores: [
        '生活不只有眼前这张待办清单。给周末留个小计划吧，去公园、去山里、或只是换条路回家。',
        '有些约定值得兑现，尤其是和自己约好的那一个。别让“等有空”变成永远没空。',
        '去看一片更宽的天，很多纠结会自己变小。不用走远，出了小区门就算出发。'
      ]
    },
    15: {
      themes: ['放松', '休息', '留白', '安静'],
      cores: [
        '这签的解药是“松一点”。今天不必班班满分，能放下的就先放下，允许自己当一会儿闲云。',
        '效率不是一直绷紧，而是知道什么时候该停。泡杯茶、发会儿呆，这不是偷懒，是给心充电。',
        '你不必对每件事都有反应。关掉消息半小时，去楼下吹吹风，世界不会因此停转。'
      ]
    },
    16: {
      themes: ['耐心', '长期', '踏实', '积累'],
      cores: [
        '眼下像卡在半山腰：上不去也下不来。别急着否定前面的路，先照顾好今天，再坚持一小段。',
        '有些云就是会多停一会儿。你能做的不是驱云，而是把伞撑稳、把鞋穿好，继续走。',
        '还没等到结果，不代表努力作废。给自己记一次小小的“已坚持”，然后今晚早点睡。'
      ]
    },
    17: {
      themes: ['断舍离', '重启', '整理', '释放', '边界'],
      cores: [
        '这签不是判你倒霉，而是提醒你：有些旧东西该清出去了。先删掉一个不再需要的群，或把过期情绪写下来撕掉。',
        '此刻的松动不好受，却也腾出了地方。把耗电的关系、过期的计划和穿不上的衣服，轻轻放下一样。',
        '今天别急着把一切粘回原样。先收拾一个抽屉，或认真说一次“不”，你会发现自己还能重新开始。'
      ]
    },
    18: {
      themes: ['求助', '清醒', '清理', '破雾', '放下'],
      cores: [
        '雾大的时候别硬开快车。今天适合承认“我有点乱”，然后找一个靠谱的人聊十分钟。',
        '你不需要一个人想通所有问题。换一个问法、找一个人商量、先睡一觉，路可能就露出来了。',
        '迷失不等于失败，只是旧地图不够用了。先把下一步缩小到“今天能问谁”，别急着定终身。'
      ]
    },
    19: {
      themes: ['回甘', '慰劳', '甜', '恢复', '休息'],
      cores: [
        '你最近吃的苦已经够多了。今天先不解决问题，先犒劳自己：吃口甜的，泡个热水澡，早点休息。',
        '回甘需要一点时间。别在刚熬完的时候逼自己感恩，先承认“我真的累了”，再慢慢补回来。',
        '苦过之后，别忘了把生活调回一点甜。给自己煮碗热汤面、买盒喜欢的水果，苦难不必成为勋章。'
      ]
    },
    20: {
      themes: ['留白', '放下', '放松', '边界', '休息'],
      cores: [
        '退一步不是认输，是给心腾个位置。今天能推掉的应酬就推掉，能明天做的事别硬塞进今晚。',
        '把“必须赢”改成“先别把自己逼太紧”。少看一眼让你焦虑的对比，多吃一口热饭，海就会宽一点。',
        '有些仗不值得亲自打。关掉争论、放下手机，去洗把脸，把力气留给真正重要的事。'
      ]
    }
  },
  prescriptions: [
    /* ---------- 烟火 · food ---------- */
    { id: 'hotpot', cat: 'food', title: '涮一顿热乎火锅', short: '吃顿火锅', text: '约上让你松弛的人，点一锅热气腾腾的火锅。把今天的晦气当作涮菜，七上八下之后，只留一身暖意。', tags: ['破雾', '共享', '回甘', '释放', '丰盛', '慰劳', '社交'], focus: ['career', 'wealth', 'love'], times: ['afternoon', 'evening', 'night'], tones: ['boost', 'steady', 'soothe'] },
    { id: 'warm-breakfast', cat: 'food', title: '认真吃一顿早餐', short: '好好吃早饭', text: '别用一杯咖啡糊弄胃。热豆浆、鸡蛋、热包子，哪怕只认真吃十分钟，也是在告诉身体：今天我会照顾你。', tags: ['日常', '踏实', '滋养', '恢复', '饮食'], focus: ['health'], times: ['morning'], tones: ['steady', 'soothe'] },
    { id: 'hot-noodles', cat: 'food', title: '煮一碗热汤面', short: '煮碗热汤面', text: '水开、下面、加个蛋，看热气慢慢升起来。日子再乱，一碗热汤面也能把胃和心一起安顿好。', tags: ['回甘', '慰劳', '恢复', '饮食', '慰劳'], focus: ['health'], times: ['afternoon', 'evening', 'night'], tones: ['soothe', 'steady'] },
    { id: 'seasonal-fruit', cat: 'food', title: '买一盒当季水果', short: '吃盒当季水果', text: '挑一盒颜色漂亮的水果，洗干净慢慢吃。把维生素补上，也把“对自己好一点”落到具体的一口甜里。', tags: ['甜', '滋养', '恢复', '饮食'], focus: ['health'], times: ['morning', 'afternoon'], tones: ['boost', 'steady', 'soothe'] },
    { id: 'meals-without-phone', cat: 'food', title: '放下手机吃顿饭', short: '专心吃饭', text: '这顿饭不刷视频、不回消息，只尝味道。你会发现，好好吃饭比想象中更能回血。', tags: ['专注', '日常', '滋养', '断舍离', '饮食'], focus: ['health'], times: ['morning', 'afternoon', 'evening'], tones: ['steady', 'soothe'] },
    { id: 'good-tea', cat: 'food', title: '给自己泡杯好茶', short: '慢慢喝杯茶', text: '别站在工位上一口闷。给自己十分钟，认真喝一杯热茶或咖啡，让香气先把眉头舒展开。', tags: ['安静', '日常', '舒缓', '节奏'], focus: ['career', 'general'], times: ['morning', 'afternoon'], tones: ['steady', 'boost', 'soothe'] },
    { id: 'new-dish', cat: 'food', title: '做一道没做过的小菜', short: '做道新小菜', text: '照着教程做一道简单的新菜。切菜、翻炒、装盘，专注在手上，烦恼就暂时没了座位。', tags: ['生长', '专注', '新机', '自信', '饮食'], focus: ['general'], times: ['afternoon', 'evening'], tones: ['boost', 'steady'] },
    { id: 'new-snack', cat: 'food', title: '尝一口当季的小吃', short: '尝鲜一口', text: '下班路上买一样没吃过的小吃。今天的任务很小：让新鲜感重新上线。', tags: ['新机', '甜', '向外'], focus: ['general'], times: ['afternoon', 'evening'], tones: ['boost', 'steady'] },

    /* ---------- 动养 · body ---------- */
    { id: 'walk-20', cat: 'body', title: '出门走二十分钟', short: '出门走走', text: '不用装备、不用配速，下楼走二十分钟。风从耳边过，步子会把乱糟糟的念头踩回地面。', tags: ['行动', '释放', '恢复', '向外', '放松'], focus: ['health', 'career'], times: ['morning', 'afternoon', 'evening'], tones: ['boost', 'steady', 'soothe'] },
    { id: 'big-stretch', cat: 'body', title: '伸一个认真的懒腰', short: '伸个大懒腰', text: '放下手机，站起来，把手臂举过头顶，慢慢吸气再呼气。肩颈松一寸，心里的结也会松一点。', tags: ['放松', '恢复', '滋养', '专注'], focus: ['health'], times: ['any'], tones: ['steady', 'soothe'] },
    { id: 'sun-10', cat: 'body', title: '晒十分钟太阳', short: '晒十分钟太阳', text: '去阳台或楼下站一会儿，让阳光落在脸上。很多说不清的闷，晒一晒就有了出口。', tags: ['行动', '恢复', '日常', '向外'], focus: ['health'], times: ['morning', 'afternoon'], tones: ['boost', 'steady', 'soothe'] },
    { id: 'hot-shower', cat: 'body', title: '认真洗个热水澡', short: '洗个热水澡', text: '把水温调得刚刚好，把今天的委屈冲掉。出来换身干净衣服，又是新的开始。', tags: ['重启', '释放', '恢复', '自爱'], focus: ['health', 'love'], times: ['evening', 'night'], tones: ['soothe', 'steady'] },
    { id: 'dance-5', cat: 'body', title: '跟着歌蹦跶五分钟', short: '跟歌蹦跶', text: '关上门，放一首喜欢的歌，想怎么跳就怎么跳。不用标准动作，开心和出汗就是唯二指标。', tags: ['释放', '庆祝', '自信', '行动', '放松'], focus: ['health'], times: ['afternoon', 'evening'], tones: ['boost', 'steady'] },
    { id: 'neck-stretch', cat: 'body', title: '做一组肩颈拉伸', short: '拉伸肩颈', text: '电脑关了，肩颈还没下班？花五分钟做组拉伸，把缩起来的肩膀放下，也给脑袋补点氧。', tags: ['恢复', '专注', '日常', '节奏'], focus: ['health', 'career'], times: ['afternoon', 'evening'], tones: ['steady', 'soothe'] },
    { id: 'one-stop-early', cat: 'body', title: '早一站下车走回去', short: '早一站下车', text: '把通勤路延长一站，让脚步先于脑袋到家。顺路看看街边的小店和晚霞，会有种白捡了时间的快乐。', tags: ['向外', '行动', '放松', '新机'], focus: ['health'], times: ['evening'], tones: ['steady', 'boost'] },
    { id: 'bed-stretch', cat: 'body', title: '睡前在床上拉伸', short: '睡前拉伸', text: '把腿靠在墙上，或者慢慢做个猫式伸展。不需要练出什么，只让身体知道：可以放松了。', tags: ['放松', '休息', '恢复', '安静', '自爱'], focus: ['health'], times: ['evening', 'night'], tones: ['soothe', 'steady'] },

    /* ---------- 静心 · mind ---------- */
    { id: 'three-songs', cat: 'mind', title: '听三首喜欢的歌', short: '听三首喜欢的歌', text: '戴上耳机，不处理消息，只听三首最爱的歌。让旋律替你把心里的毛边一点点揉顺。', tags: ['放松', '独处', '恢复', '审美', '安静', '慰劳'], focus: ['general', 'love'], times: ['afternoon', 'evening', 'night'], tones: ['boost', 'steady', 'soothe'] },
    { id: 'breathe-1min', cat: 'mind', title: '闭眼呼吸一分钟', short: '闭眼深呼吸', text: '只做一件事：吸气四秒，停一停，呼气六秒。一分钟不长，但能让情绪从自动驾驶切回你手里。', tags: ['安静', '清醒', '专注', '放松', '恢复'], focus: ['health', 'career'], times: ['any'], tones: ['steady', 'soothe'] },
    { id: 'three-lines', cat: 'mind', title: '写三行心里话', short: '写三行心里话', text: '不发给任何人。把最乱的那三个念头写下来，写完可以撕掉。情绪被看见以后，就不会一直敲桌子了。', tags: ['表达', '清醒', '独处', '整理', '释放'], focus: ['general', 'love'], times: ['evening', 'night'], tones: ['steady', 'soothe'] },
    { id: 'three-todos', cat: 'mind', title: '把待办写成三件', short: '写下三件待办', text: '别在脑子里开一百个标签页。挑今天最重要的三件事写下来，其余的明天再说。', tags: ['行动', '专注', '踏实', '节奏', '清醒'], focus: ['career'], times: ['morning', 'afternoon'], tones: ['boost', 'steady'] },
    { id: 'idle-10', cat: 'mind', title: '发呆十分钟', short: '发呆十分钟', text: '什么都不做，不带耳机，也不刷手机。看云、看树、看窗外都可以，让大脑从“随时待命”里下班。', tags: ['放松', '留白', '独处', '安静'], focus: ['general'], times: ['afternoon', 'evening'], tones: ['steady', 'soothe'] },
    { id: 'bed-meditate', cat: 'mind', title: '睡前冥想五分钟', short: '睡前冥想', text: '打开一段引导音频，或者只是听自己的呼吸。念头飘走就轻轻拉回来，今晚不用把人生想明白。', tags: ['安静', '休息', '专注', '恢复', '放松'], focus: ['health'], times: ['evening', 'night'], tones: ['soothe', 'steady'] },
    { id: 'name-the-worry', cat: 'mind', title: '把焦虑写成一个问题', short: '把焦虑写成问题', text: '把“我好烦”改写成“我现在最担心哪一件具体的事？”一旦问题变具体，答案就有了入口。', tags: ['清醒', '破雾', '专注', '表达'], focus: ['career', 'general'], times: ['morning', 'afternoon'], tones: ['steady', 'boost'] },
    { id: 'read-pages', cat: 'mind', title: '给自己读几页书', short: '读几页书', text: '不用立读书 flag，读五页也算数。挑一本轻松的书，让别人的句子带你离开自己的牛角尖一会儿。', tags: ['专注', '安静', '生长', '沉淀', '积累'], focus: ['general', 'career'], times: ['afternoon', 'evening', 'night'], tones: ['boost', 'steady', 'soothe'] },

    /* ---------- 人情 · social ---------- */
    { id: 'hello-old-friend', cat: 'social', title: '给久违的朋友发消息', short: '问候老朋友', text: '不需要想一个完美的开场白，就发一句“刚刚突然想到你”。很多关系不是淡了，只是缺一个先开口的人。', tags: ['联络', '人缘', '温暖', '分享', '社交'], focus: ['love', 'general'], times: ['afternoon', 'evening'], tones: ['boost', 'steady'] },
    { id: 'meal-friend', cat: 'social', title: '约一个让你放松的人吃饭', short: '约饭搭子', text: '找那个不用你找话题的人，吃一顿不看手机的饭。被理解的感觉，比任何转运物都管用。', tags: ['社交', '共享', '温暖', '恢复', '合作', '分享'], focus: ['love', 'general', 'career'], times: ['afternoon', 'evening'], tones: ['boost', 'steady', 'soothe'] },
    { id: 'call-home', cat: 'social', title: '给家里打个电话', short: '给家里打电话', text: '不用等有大事才联系。问问今天吃了什么、天气怎么样，听听熟悉的声音，心会稳下来。', tags: ['平安', '踏实', '人缘', '温暖', '联络'], focus: ['love', 'general'], times: ['morning', 'afternoon', 'evening'], tones: ['steady', 'soothe'] },
    { id: 'praise-someone', cat: 'social', title: '认真夸一个人', short: '夸夸一个人', text: '夸得具体一点：“你刚才那个总结好清楚。”真诚的赞美会同时照亮两个人，也会替你攒下好人缘。', tags: ['人缘', '好消息', '分享', '表达', '社交', '合作'], focus: ['love', 'career'], times: ['morning', 'afternoon', 'evening'], tones: ['boost', 'steady'] },
    { id: 'talk-it-out', cat: 'social', title: '和一个靠谱的人聊聊困惑', short: '找靠谱的人聊聊', text: '别一个人硬扛。找那位不急着评判你的朋友，把乱麻说出来，也许对方一句话就能帮你找到线头。', tags: ['求助', '破雾', '人缘', '温暖', '放下'], focus: ['career', 'love', 'general'], times: ['any'], tones: ['soothe', 'steady'] },
    { id: 'say-thanks', cat: 'social', title: '给帮你的人说声谢谢', short: '认真说声谢谢', text: '别只在心里记着。把感谢说出口，最好再说清楚对方帮了你什么；好关系就是这样被好好接住的。', tags: ['共享', '人缘', '温暖', '联络', '合作', '分享'], focus: ['love', 'career'], times: ['any'], tones: ['boost', 'steady'] },
    { id: 'smile-stranger', cat: 'social', title: '给陌生人多一个微笑', short: '多一个微笑', text: '对店员、保安或送餐员说一句“辛苦了”。不求回报的小小善意，会悄悄改变你今天的底色。', tags: ['人缘', '温暖', '新机', '分享', '社交'], focus: ['love', 'general'], times: ['any'], tones: ['steady', 'boost'] },
    { id: 'play-with-pet', cat: 'social', title: '和宠物玩十分钟', short: '陪宠物发呆', text: '如果有猫狗室友，放下手机陪它玩十分钟。它不会问你 KPI，只会认真地和你待在一起。', tags: ['陪伴', '放松', '温暖', '恢复', '治愈'], focus: ['health', 'love'], times: ['any'], tones: ['boost', 'steady', 'soothe'] },

    /* ---------- 起居 · home ---------- */
    { id: 'clear-desk', cat: 'home', title: '把桌面收拾干净', short: '清空桌面', text: '只清一块地方：键盘旁、餐桌或床头。把杂物归位，给眼睛留一点空白，脑子也会跟着清爽。', tags: ['整理', '专注', '踏实', '日常', '秩序'], focus: ['career', 'general'], times: ['any'], tones: ['steady', 'boost'] },
    { id: 'buy-flowers', cat: 'home', title: '换一束花回家', short: '买束花回家', text: '不必等纪念日，也不用等谁送。挑一束顺眼的花，给房间换一口气，也告诉自己：我值得被好好安放。', tags: ['丰盛', '自爱', '滋养', '审美', '悦己'], focus: ['love', 'general'], times: ['morning', 'afternoon', 'evening'], tones: ['boost', 'steady', 'soothe'] },
    { id: 'fresh-sheets', cat: 'home', title: '给床换一套干净床单', short: '换套干净床单', text: '今晚要睡的地方，值得清清爽爽。把旧床单丢进洗衣机，铺平新的一套，也是给心情换个新页面。', tags: ['重启', '日常', '踏实', '恢复', '自爱'], focus: ['health'], times: ['afternoon', 'evening'], tones: ['steady', 'soothe'] },
    { id: 'open-window', cat: 'home', title: '开窗通风十分钟', short: '开窗通风', text: '让空气流动起来。顺手整理窗台，看看今天的天空，小小的新鲜感会顺着风一起进来。', tags: ['新机', '整理', '日常', '安静', '清醒'], focus: ['health'], times: ['morning', 'afternoon'], tones: ['steady', 'boost'] },
    { id: 'one-drawer', cat: 'home', title: '收拾一个抽屉', short: '收拾一个抽屉', text: '只收拾一个，不用一次搞定整个家。把过期的、坏掉的、让你皱眉的丢掉，掌控感会回来一点点。', tags: ['断舍离', '整理', '重启', '踏实', '释放'], focus: ['general'], times: ['afternoon', 'evening'], tones: ['soothe', 'steady', 'boost'] },
    { id: 'warm-light', cat: 'home', title: '点一盏暖灯或香薰', short: '点一盏暖灯', text: '把顶灯关掉，换一盏暖黄的小灯。房间的温度变了，情绪的纹理也会跟着柔和下来。', tags: ['放松', '审美', '安静', '滋养', '独处'], focus: ['health', 'love'], times: ['evening', 'night'], tones: ['soothe', 'steady'] },
    { id: 'tomorrow-outfit', cat: 'home', title: '把明天要穿的衣服备好', short: '备好明日衣', text: '睡前花三分钟选好明天的衣服，把皱巴巴的焦虑留在今晚。第二天醒来，你会感谢现在这个自己。', tags: ['日常', '踏实', '节奏', '整理', '秩序'], focus: ['career', 'health'], times: ['evening', 'night'], tones: ['steady', 'boost'] },
    { id: 'water-plants', cat: 'home', title: '给绿植浇水擦叶', short: '照看绿植', text: '擦掉叶片上的灰，给它浇点水。你照顾着一件小东西慢慢长大，自己也会被悄悄治愈。', tags: ['滋养', '生长', '耐心', '安静', '自爱'], focus: ['health', 'general'], times: ['morning', 'afternoon', 'evening'], tones: ['steady', 'soothe'] },

    /* ---------- 小确幸 · delight ---------- */
    { id: 'little-dessert', cat: 'delight', title: '买一小块喜欢的甜点', short: '吃口小甜点', text: '不为了庆祝什么，只因为今天已经够努力。慢慢吃一小块蛋糕或巧克力，让甜味替今天收个温柔的尾。', tags: ['甜', '慰劳', '回甘', '自爱', '悦己'], focus: ['general', 'health'], times: ['afternoon', 'evening'], tones: ['soothe', 'steady', 'boost'] },
    { id: 'sunset', cat: 'delight', title: '看一场落日或晚霞', short: '去看一场落日', text: '抬头，出门，找个看得见天的地方。晚霞不会替你解决问题，但会提醒你：今天到此为止也可以。', tags: ['审美', '放松', '向外', '留白', '出发'], focus: ['general', 'love'], times: ['evening'], tones: ['boost', 'steady', 'soothe'] },
    { id: 'window-seat', cat: 'delight', title: '在喜欢的小店坐十分钟', short: '去小店坐坐', text: '点一杯喜欢的饮料，坐在靠窗的位置发会儿呆。不为了社交，也不为了打卡，只是享受一段自己的时间。', tags: ['独处', '审美', '留白', '悦己', '安静'], focus: ['general'], times: ['afternoon', 'evening'], tones: ['soothe', 'steady'] },
    { id: 'full-album', cat: 'delight', title: '听一张完整的专辑', short: '听完整专辑', text: '不切歌，不刷评论，按顺序听完一张老专辑。让音乐带你走完一段完整的情绪，而不是一直停在副歌。', tags: ['审美', '安静', '独处', '专注', '放松'], focus: ['general'], times: ['afternoon', 'evening', 'night'], tones: ['steady', 'soothe'] },
    { id: 'movie-night', cat: 'delight', title: '看一部想看的电影', short: '看部喜欢的电影', text: '把“等有空”改成今晚。关掉弹幕，抱个抱枕，允许自己沉浸在一个好故事里两小时。', tags: ['放松', '审美', '休息', '留白', '慰劳'], focus: ['general'], times: ['evening', 'night'], tones: ['soothe', 'steady'] },
    { id: 'paper-book', cat: 'delight', title: '买一本纸质书或杂志', short: '买本纸质书', text: '去书店转一圈，挑一本封面顺眼的。不一定要马上读完，拥有一个想读的下午，本身就很快乐。', tags: ['生长', '审美', '新机', '安静', '积累'], focus: ['general', 'career'], times: ['afternoon', 'evening'], tones: ['boost', 'steady'] },
    { id: 'new-way-home', cat: 'delight', title: '换一条没走过的路回家', short: '换条路回家', text: '今天绕一点路。拐进那条一直好奇的小巷，去发现一家新店、一棵好看的树，给日常加一点彩蛋。', tags: ['新机', '向外', '出发', '行动', '审美'], focus: ['general'], times: ['afternoon', 'evening'], tones: ['boost', 'steady'] },
    { id: 'selfie', cat: 'delight', title: '给自己拍一张好看的照片', short: '给自己拍张照', text: '不修图也没关系。拍下此刻的你、今天的云或桌上的花，给平凡的一天留一个“我来过”的证据。', tags: ['自爱', '审美', '庆祝', '自信', '记录'], focus: ['love', 'general'], times: ['any'], tones: ['boost', 'steady'] },

    /* ---------- 生长 · growth ---------- */
    { id: 'ten-pages', cat: 'growth', title: '读十页书', short: '读十页书', text: '只要十页，不贪多。把手机调成静音，读完后写一句自己的话，让输入变成一点点输出。', tags: ['沉淀', '专注', '生长', '日常', '长期', '积累'], focus: ['career', 'general'], times: ['morning', 'afternoon', 'evening', 'night'], tones: ['boost', 'steady', 'soothe'] },
    { id: 'new-trick', cat: 'growth', title: '学一个新词或新技能', short: '学个小新知', text: '花十分钟学一个小知识点或软件技巧吧。今天的你，比昨天多会了一点点，就已经在往龙门那边游了。', tags: ['生长', '新机', '突破', '行动'], focus: ['career'], times: ['morning', 'afternoon'], tones: ['boost', 'steady'] },
    { id: 'three-wins', cat: 'growth', title: '记三件做得不错的事', short: '记三件小成就', text: '别只盯着没做好的。哪怕只是按时起床、好好说话、拒绝了不合理的要求，都值得写下来：今天我做到啦。', tags: ['自信', '庆祝', '表达', '踏实', '积累'], focus: ['career'], times: ['evening', 'night'], tones: ['boost', 'steady'] },
    { id: 'two-minute-task', cat: 'growth', title: '把一直拖着的小事做掉', short: '清掉一件小事', text: '挑一件两分钟能搞定、却拖了一周的事：回封邮件、预约体检、交个水电费。做完的那一刻，脑袋会轻二两。', tags: ['行动', '整理', '重启', '专注', '破雾'], focus: ['career', 'wealth'], times: ['morning', 'afternoon'], tones: ['boost', 'steady'] },
    { id: 'open-class', cat: 'growth', title: '看一节公开课', short: '听一节公开课', text: '打开收藏夹里落灰的课程，只看一节。别要求自己立刻变厉害，先让好奇心重新上线。', tags: ['生长', '新机', '专注', '行动'], focus: ['career'], times: ['afternoon', 'evening'], tones: ['boost', 'steady'] },
    { id: 'practice-writing', cat: 'growth', title: '练十分钟字或画画', short: '写一会儿字', text: '不为作品，只为把手和心放在同一件事上。线条歪一点没关系，专注本身就很解压。', tags: ['专注', '安静', '审美', '沉淀'], focus: ['general'], times: ['afternoon', 'evening'], tones: ['steady', 'soothe'] },
    { id: 'update-portfolio', cat: 'growth', title: '整理一份自己的作品或简历', short: '整理一份作品', text: '把做过的事放进一个文档里，你会看见自己原来已经走了很远。顺手更新一句，机会来时会感谢现在的你。', tags: ['积累', '踏实', '自信', '生长', '收获'], focus: ['career', 'wealth'], times: ['afternoon', 'evening'], tones: ['boost', 'steady'] },
    { id: 'clean-gallery', cat: 'growth', title: '把手机相册清一批', short: '清理手机相册', text: '删掉模糊的截图和重复的照片，只留让你真心喜欢的。回忆需要空间，手机也是。', tags: ['整理', '断舍离', '释放', '日常', '清理'], focus: ['general'], times: ['evening', 'night'], tones: ['steady', 'soothe'] },

    /* ---------- 清减 · release ---------- */
    { id: 'leave-muted-groups', cat: 'release', title: '退出一个不看的群', short: '退掉闲置群', text: '那些每天响个不停、你从不说话也不想看的群，退掉吧。你的注意力很贵，别免费送给每个红点。', tags: ['断舍离', '边界', '释放', '整理', '清理'], focus: ['career', 'general'], times: ['any'], tones: ['soothe', 'steady', 'boost'] },
    { id: 'phone-away-30', cat: 'release', title: '关掉手机半小时', short: '关掉手机半小时', text: '把通知静音，或者把手机放到另一个房间。半小时后你会惊讶：原来世界没炸，心却静了。', tags: ['断舍离', '专注', '安静', '边界', '放松'], focus: ['health', 'general'], times: ['afternoon', 'evening', 'night'], tones: ['steady', 'soothe'] },
    { id: 'unfollow-anxiety', cat: 'release', title: '取关让你焦虑的账号', short: '取关焦虑源', text: '社交媒体是工具，不是裁判。取关那些总让你觉得自己不够好的人，把时间留给真实的生活。', tags: ['断舍离', '边界', '清醒', '自爱', '放下'], focus: ['health', 'general'], times: ['any'], tones: ['soothe', 'steady'] },
    { id: 'tear-worries', cat: 'release', title: '把烦恼写下来再撕掉', short: '撕掉一页烦恼', text: '把最烦的三件事写在纸上，用力撕成小块，丢进垃圾桶。不是解决问题，但能先把压在胸口的石头搬开一点。', tags: ['释放', '整理', '表达', '重启', '放下'], focus: ['general', 'love'], times: ['evening', 'night'], tones: ['soothe', 'steady'] },
    { id: 'cancel-subscription', cat: 'release', title: '清理一个用不上的订阅', short: '清理闲置订阅', text: '查查自动续费，把早就不用的会员停掉。省下的钱，给未来的自己买束花或存起来都更香。', tags: ['财富', '清理', '断舍离', '清醒'], focus: ['wealth'], times: ['afternoon', 'evening'], tones: ['boost', 'steady'] },
    { id: 'delay-reply', cat: 'release', title: '先不回复那条让你内耗的消息', short: '晚点再回复', text: '不是所有消息都值得秒回。把手机倒扣，等情绪落下去再回应；你可以有边界，也可以先照顾自己。', tags: ['边界', '留白', '清醒', '自爱', '放下'], focus: ['love', 'general'], times: ['afternoon', 'evening', 'night'], tones: ['soothe', 'steady'] },
    { id: 'try-first', cat: 'release', title: '把“我不行”改成“我试试”', short: '改一句口头禅', text: '留意今天冒出来的自我否定，把它改成“我先试一小步”。语言不是小事，它会悄悄替你铺路。', tags: ['自信', '重启', '突破', '表达', '行动'], focus: ['career'], times: ['morning', 'afternoon'], tones: ['boost', 'steady'] },
    { id: 'allow-imperfect', cat: 'release', title: '允许自己今天不完美', short: '允许不完美', text: '把标准从一百分调到七十分。衣服有点皱、消息晚回十分钟、晚饭简单一点，都不影响你是一个值得被爱的人。', tags: ['放下', '留白', '自爱', '放松', '边界'], focus: ['health', 'love'], times: ['evening', 'night'], tones: ['soothe', 'steady'] },

    /* ---------- 仪容 · style ---------- */
    { id: 'favorite-clothes', cat: 'style', title: '穿一件让你开心的衣服', short: '穿喜欢的衣服', text: '把那件总觉得“没场合穿”的衣服拿出来。悦己不需要理由，好气色是最好的开运物。', tags: ['自爱', '仪容', '自信', '庆祝', '悦己'], focus: ['love', 'career'], times: ['morning'], tones: ['boost', 'steady'] },
    { id: 'small-grooming', cat: 'style', title: '修一修指甲或眉毛', short: '打理小细节', text: '花五分钟修整一个小细节，照镜子时会更喜欢自己一点。精致不是给别人看的，是认真对待自己的方式。', tags: ['自爱', '仪容', '新机', '整理'], focus: ['love', 'general'], times: ['morning', 'evening'], tones: ['boost', 'steady'] },
    { id: 'wash-hair', cat: 'style', title: '洗头并换一身干净衣服', short: '洗头换身衣服', text: '水冲过头皮的那一刻，好像把昨天的乌云也洗掉一半。换身清爽的衣服，重新开机。', tags: ['重启', '仪容', '恢复', '自爱', '清爽'], focus: ['health', 'love'], times: ['morning', 'evening'], tones: ['soothe', 'steady', 'boost'] },
    { id: 'lip-color', cat: 'style', title: '涂一支喜欢的口红或润唇膏', short: '涂喜欢的唇色', text: '哪怕今天不出门，也可以让自己看起来有精神。颜色是情绪的开关，为自己涂一抹亮色吧。', tags: ['自爱', '仪容', '自信', '庆祝', '悦己'], focus: ['love'], times: ['morning', 'afternoon'], tones: ['boost', 'steady'] },
    { id: 'hand-cream', cat: 'style', title: '给自己认真涂护手霜', short: '涂护手霜', text: '手会替你完成很多事，也值得被好好对待。边涂边揉一揉指节，让护理变成两分钟的自我按摩。', tags: ['滋养', '仪容', '日常', '自爱', '放松'], focus: ['health', 'love'], times: ['any'], tones: ['steady', 'soothe'] },
    { id: 'new-scent', cat: 'style', title: '试一款新的香水小样', short: '换一款香气', text: '气味是最快的记忆开关。试一款新的香气，让今天的自己和昨天有一点点不一样。', tags: ['新机', '审美', '仪容', '悦己', '自信'], focus: ['love'], times: ['morning', 'afternoon', 'evening'], tones: ['boost', 'steady'] },
    { id: 'fix-hair', cat: 'style', title: '整理一下发型', short: '整理发型', text: '把遮住眼睛的头发别到耳后，或换一个顺手的扎法。露出额头，也露出一点神清气爽。', tags: ['仪容', '清爽', '整理', '自信', '新机'], focus: ['career'], times: ['morning'], tones: ['boost', 'steady'] },
    { id: 'cozy-pajamas', cat: 'style', title: '换一套干净舒服的睡衣', short: '换舒服睡衣', text: '贴身的东西最不该将就。选一套柔软干净的睡衣，今晚把自己当作最珍贵的客人来招待。', tags: ['自爱', '恢复', '滋养', '休息'], focus: ['health'], times: ['evening', 'night'], tones: ['soothe', 'steady'] },

    /* ---------- 财商 · money ---------- */
    { id: 'log-one-expense', cat: 'money', title: '记下一笔今天的开销', short: '记一笔账', text: '不用做完美账单，只写下今天的一笔开销，顺便问问自己：这笔钱花得开心吗？看见，就是掌控的开始。', tags: ['清醒', '踏实', '财富', '日常'], focus: ['wealth'], times: ['afternoon', 'evening'], tones: ['steady', 'boost'] },
    { id: 'trim-subscription', cat: 'money', title: '取消一个用不上的订阅', short: '退订闲置服务', text: '打开自动续费列表，把三个月没用过的服务停掉。省下的不是小钱，是对自己选择的掌控感。', tags: ['断舍离', '财富', '清理', '清醒'], focus: ['wealth'], times: ['any'], tones: ['steady', 'boost'] },
    { id: 'future-fund', cat: 'money', title: '往小金库放一笔钱', short: '存一笔小金库', text: '哪怕只是几十块，先转进一个单独的账户。看的不是金额，是你在告诉未来：我在为你打算。', tags: ['积累', '财富', '踏实', '长期', '丰盛'], focus: ['wealth'], times: ['morning', 'afternoon', 'evening'], tones: ['steady', 'boost'] },
    { id: 'cooling-off', cat: 'money', title: '给冲动购物设个冷静期', short: '购物先等等', text: '喜欢的东西先放购物车，明天再决定。真正想要的不会因为多等一晚就消失，冲动会。', tags: ['清醒', '财富', '留白', '边界', '放下'], focus: ['wealth'], times: ['afternoon', 'evening', 'night'], tones: ['steady', 'soothe'] },
    { id: 'treat-helper', cat: 'money', title: '给帮助过自己的人买杯饮料', short: '请人喝杯饮料', text: '小钱花在关系上，比花在凑单上值。请帮过你的同事或朋友喝杯咖啡，让善意流动起来。', tags: ['共享', '人缘', '财富', '丰盛', '合作'], focus: ['love', 'career', 'wealth'], times: ['morning', 'afternoon'], tones: ['boost', 'steady'] },
    { id: 'asset-list', cat: 'money', title: '列一张自己的资产清单', short: '列一张资产清单', text: '写下存款、固定支出和最近的一笔大开销。数字不会评判你，只会告诉你下一步该往哪走。', tags: ['清醒', '踏实', '财富', '整理'], focus: ['wealth'], times: ['evening'], tones: ['steady'] },
    { id: 'buy-experience', cat: 'money', title: '给未来的自己买点体验', short: '买一次小体验', text: '比起多一件闲置，不如买一张展览票、一次体验课或一趟短途车票。回忆往往比物件陪伴得更久。', tags: ['丰盛', '审美', '向外', '新机', '悦己'], focus: ['wealth', 'love'], times: ['afternoon', 'evening'], tones: ['boost', 'steady'] },
    { id: 'reward-yourself', cat: 'money', title: '用一顿好饭奖励省钱达标', short: '达标就吃顿好的', text: '如果坚持记账或存钱有一阵子了，记得给自己设个温柔的奖励。会省也会享受，钱才会越用越顺。', tags: ['丰盛', '慰劳', '共享', '回甘', '财富'], focus: ['wealth'], times: ['afternoon', 'evening'], tones: ['boost', 'steady'] }
  ],
  taboos: [
    { id: 'old-chat', text: '深夜翻看让你内耗的旧聊天记录', tags: ['清醒', '边界', '放下', '独处'], focus: ['love', 'general'], slots: ['evening', 'night'] },
    { id: 'doomscroll', text: '躺在床上无限刷短视频', tags: ['放松', '休息', '断舍离', '专注'], focus: ['health', 'general'], slots: ['night', 'evening'] },
    { id: 'comparison', text: '拿别人的高光时刻对比自己的日常', tags: ['自信', '清醒', '自爱'], focus: ['general'], slots: ['any'] },
    { id: 'yes-all', text: '为了显得好说话而答应所有请求', tags: ['边界', '自爱', '清醒', '合作'], focus: ['career', 'love'], slots: ['any'] },
    { id: 'skip-meal', text: '拿咖啡和外卖随便糊弄一顿', tags: ['恢复', '滋养', '踏实', '日常'], focus: ['health'], slots: ['morning', 'afternoon'] },
    { id: 'retail-therapy', text: '在情绪低落时报复性下单', tags: ['财富', '清醒', '留白', '边界'], focus: ['wealth'], slots: ['evening', 'night'] },
    { id: 'over-apologize', text: '把“对不起”当成每句话的开头', tags: ['自信', '表达', '自爱'], focus: ['career', 'love'], slots: ['any'] },
    { id: 'phone-in-bed', text: '明明困了还舍不得放下手机', tags: ['休息', '放松', '恢复', '节奏'], focus: ['health'], slots: ['night'] },
    { id: 'pretend-fine', text: '嘴上说没事，心里却一直硬扛', tags: ['求助', '表达', '释放', '自爱'], focus: ['general'], slots: ['any'] },
    { id: 'replay-past', text: '把已经发生的事在脑中倒带十遍', tags: ['放下', '清醒', '独处', '破雾'], focus: ['general'], slots: ['night'] },
    { id: 'skip-water', text: '忙到想不起来喝一口水', tags: ['日常', '滋养', '恢复', '踏实'], focus: ['health'], slots: ['morning', 'afternoon'] },
    { id: 'wait-message', text: '等一条消息时反复点亮屏幕', tags: ['边界', '清醒', '留白', '自爱'], focus: ['love'], slots: ['evening', 'night'] },
    { id: 'worst-case', text: '还没开始就先写一百个最坏结局', tags: ['行动', '破雾', '专注', '踏实'], focus: ['career'], slots: ['night'] },
    { id: 'overspend', text: '为了凑满减买一堆用不上的东西', tags: ['财富', '清醒', '断舍离', '丰盛'], focus: ['wealth'], slots: ['afternoon', 'evening'] },
    { id: 'skip-breakfast', text: '不喝水也不吃早饭就开始忙', tags: ['日常', '滋养', '节奏', '踏实'], focus: ['health'], slots: ['morning'] },
    { id: 'comment-war', text: '在评论区和不认识的人争论到半夜', tags: ['释放', '边界', '清醒', '行动'], focus: ['general'], slots: ['night'] },
    { id: 'carry-others', text: '把别人的课题背在自己身上', tags: ['边界', '放下', '清醒', '自爱'], focus: ['love', 'general'], slots: ['any'] },
    { id: 'maybe-later', text: '把“再看看”当成拖延的借口', tags: ['行动', '专注', '破雾', '节奏'], focus: ['career'], slots: ['any'] },
    { id: 'push-body', text: '肩颈硬得像石头还继续硬撑', tags: ['恢复', '休息', '放松', '节奏'], focus: ['health', 'career'], slots: ['afternoon', 'evening'] },
    { id: 'fomo-party', text: '怕错过而答应一场不想去的聚会', tags: ['边界', '自爱', '社交', '清醒'], focus: ['love'], slots: ['evening'] },
    { id: 'fake-belong', text: '为了合群硬挤进不合适的热闹', tags: ['独处', '边界', '自爱', '安静'], focus: ['love'], slots: ['any'] },
    { id: 'sunk-cost', text: '舍不得已经付出的，继续加码不喜欢的事', tags: ['放下', '断舍离', '清醒', '重启'], focus: ['career', 'wealth'], slots: ['any'] },
    { id: 'food-box-mountain', text: '让外卖盒和快递箱在桌上堆成山', tags: ['整理', '清理', '踏实', '日常'], focus: ['general'], slots: ['evening'] },
    { id: 'autoplay', text: '把整个晚上都交给无脑刷屏', tags: ['断舍离', '专注', '休息', '放松'], focus: ['general'], slots: ['evening', 'night'] },
    { id: 'dehydration', text: '忙起来就用冰饮代替喝水', tags: ['滋养', '健康', '日常', '踏实'], focus: ['health'], slots: ['any'] },
    { id: 'hide-need', text: '想要帮忙却死活不肯开口', tags: ['求助', '表达', '人缘', '温暖'], focus: ['general'], slots: ['any'] },
    { id: 'self-attack', text: '对自己说“你怎么这么没用”', tags: ['自爱', '自信', '表达', '清醒'], focus: ['general'], slots: ['any'] },
    { id: 'ex-profile', text: '心情不好时点开前任的主页', tags: ['放下', '清醒', '边界', '独处'], focus: ['love'], slots: ['night'] },
    { id: 'auto-renew', text: '让自动续费偷偷扣走你的小金库', tags: ['财富', '清醒', '清理', '断舍离'], focus: ['wealth'], slots: ['any'] },
    { id: 'get-rich-quick', text: '把翻身寄托在一夜暴富的幻想上', tags: ['财富', '踏实', '长期', '清醒'], focus: ['wealth'], slots: ['any'] },
    { id: 'angry-send', text: '情绪上头时立刻发送投诉或辞职信', tags: ['专注', '表达', '留白', '边界'], focus: ['career'], slots: ['any'] },
    { id: 'glorify-burnout', text: '把熬夜当努力，把透支当上进', tags: ['休息', '节奏', '边界', '长期'], focus: ['career', 'health'], slots: ['night'] },
    { id: 'snack-meal', text: '用零食代替正餐，用甜食堵住情绪', tags: ['滋养', '回甘', '甜', '日常'], focus: ['health'], slots: ['afternoon', 'night'] },
    { id: 'red-dot', text: '每隔两分钟就点开一次红点', tags: ['专注', '断舍离', '节奏', '安静'], focus: ['career'], slots: ['any'] },
    { id: 'guilty-rest', text: '休息时满怀愧疚，结果也没休息好', tags: ['放松', '留白', '休息', '自爱'], focus: ['health'], slots: ['evening', 'night'] },
    { id: 'compare-partner', text: '拿伴侣的短处去比别人的长处', tags: ['清醒', '表达', '自爱', '边界'], focus: ['love'], slots: ['any'] },
    { id: 'read-mind', text: '让喜欢的人靠猜来读懂你的心', tags: ['表达', '人缘', '联络', '清醒'], focus: ['love'], slots: ['any'] },
    { id: 'no-sunlight', text: '一整天把自己关在房间里不见光', tags: ['恢复', '行动', '向外', '日常'], focus: ['health'], slots: ['afternoon'] },
    { id: 'bite-nails', text: '一紧张就咬指甲或抠手皮', tags: ['放松', '恢复', '节奏', '滋养'], focus: ['health'], slots: ['any'] },
    { id: 'move-todos', text: '把今天的待办原封不动挪到明天', tags: ['行动', '专注', '节奏', '踏实'], focus: ['career'], slots: ['evening', 'night'] }
  ]
});

/* ---------- 轻量确定性组合工具：同一种子一定得到同一份签方 ---------- */

function modernHash(text) {
  let hash = 2166136261;
  const value = String(text);
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function modernRandom(seedText) {
  let value = modernHash(seedText) >>> 0;
  return function () {
    value = (value + 0x6D2B79F5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function modernTimeSlot(drawnAt, explicitSlot) {
  if (explicitSlot && MODERN_DB.timeSlots[explicitSlot]) return explicitSlot;
  const date = drawnAt ? new Date(drawnAt) : new Date();
  const hour = Number.isNaN(date.getTime()) ? 12 : date.getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
}

function modernOverlap(itemTags, profileThemes) {
  let count = 0;
  (itemTags || []).forEach(function (tag) {
    if (profileThemes.indexOf(tag) >= 0) count += 1;
  });
  return count;
}

/**
 * 组合一份“今人签方”。
 * @param {object} fortune  - FORTUNES 中的一支签
 * @param {object} options  - { seed, focus, drawnAt, timeSlot, mode, variant }
 *                            seed 通常是服务端 128-bit 签理种子；离线时由记录内容兜底
 * 返回值只依赖 fortune + options，历史回看和海报重绘能复现同一份内容。
 */
function buildModernGuide(fortune, options) {
  const opts = options || {};
  const focus = ['general', 'career', 'wealth', 'love', 'health'].indexOf(opts.focus) >= 0 ? opts.focus : 'general';
  const seed = String(opts.seed || ((opts.drawnAt || '') + '|' + (opts.mode || 'daily') + '|' + focus + '|' + fortune.id));
  const rng = modernRandom('qianwen-modern-v1|' + fortune.id + '|' + seed);
  const profile = MODERN_DB.profiles[fortune.id];
  if (!profile) throw new Error('今人签方缺少第 ' + fortune.id + ' 签的档案');
  const tone = MODERN_DB.levelTones[fortune.level] || 'steady';
  const slot = modernTimeSlot(opts.drawnAt, opts.timeSlot);
  const slotLabel = MODERN_DB.timeSlots[slot].label;

  const take = function (list) { return list[Math.floor(rng() * list.length) % list.length]; };

  const core = take(profile.cores);
  let lens = '';
  if (focus !== 'general' && MODERN_DB.focusLenses[focus]) lens = take(MODERN_DB.focusLenses[focus]);
  const reading = lens ? core + ' ' + lens : core;

  const scored = MODERN_DB.prescriptions.map(function (item) {
    const overlap = modernOverlap(item.tags, profile.themes);
    let score = overlap * 3.0 + rng() * 8.5;
    if (focus !== 'general' && Array.isArray(item.focus) && item.focus.indexOf(focus) >= 0) score += 4.4;
    if (tone && Array.isArray(item.tones) && item.tones.indexOf(tone) >= 0) score += 2.8;
    const times = item.times || ['any'];
    if (times.indexOf('any') >= 0) score += 0.8;
    else if (times.indexOf(slot) >= 0) score += 2.5;
    else score -= 1.8;
    return { item: item, score: score };
  }).sort(function (a, b) { return b.score - a.score; });

  const picked = [];
  const usedCats = [];
  let cursor = 0;
  while (picked.length < 2 && cursor < scored.length) {
    const candidate = scored[cursor].item;
    cursor += 1;
    if (picked.some(function (row) { return row.id === candidate.id; })) continue;
    if (picked.length === 1 && candidate.cat === picked[0].cat) continue;
    picked.push(candidate);
    usedCats.push(candidate.cat);
  }
  if (picked.length < 2) {
    // 理论上素材充足不会走到这里；保留兜底避免 UI 崩坏。
    MODERN_DB.prescriptions.forEach(function (item) {
      if (picked.length < 2 && !picked.some(function (row) { return row.id === item.id; })) picked.push(item);
    });
  }

  const tabooScored = MODERN_DB.taboos.map(function (item) {
    let score = modernOverlap(item.tags, profile.themes) * 2.0 + rng() * 7.5;
    if (focus !== 'general' && Array.isArray(item.focus) && item.focus.indexOf(focus) >= 0) score += 2.8;
    if (Array.isArray(item.slots) && item.slots.indexOf(slot) >= 0) score += 2.1;
    if (Array.isArray(item.slots) && item.slots.indexOf('any') >= 0) score += 0.4;
    return { item: item, score: score };
  }).sort(function (a, b) { return b.score - a.score; });
  const taboo = tabooScored[0].item;

  const yi = [fortune.yi[0], picked[0].short, picked[1].short]
    .filter(function (value, index, list) { return value && list.indexOf(value) === index; });
  const ji = [fortune.ji[0], taboo.text]
    .filter(function (value, index, list) { return value && list.indexOf(value) === index; });

  const signature = [
    'v' + MODERN_DB.version,
    'f' + fortune.id,
    focus,
    slot,
    tone,
    picked.map(function (item) { return item.id; }).join('+'),
    taboo.id
  ].join('|');

  return {
    version: MODERN_DB.version,
    fortuneId: fortune.id,
    seed: seed,
    focus: focus,
    focusLabel: { general: '随缘', career: '事业', wealth: '财运', love: '姻缘', health: '健康' }[focus],
    slot: slot,
    slotLabel: slotLabel,
    tone: tone,
    toneLabel: MODERN_DB.toneLabels[tone],
    core: core,
    lens: lens,
    reading: reading,
    prescriptions: picked.map(function (item) {
      return Object.assign({ categoryLabel: MODERN_DB.categories[item.cat].label, categoryGlyph: MODERN_DB.categories[item.cat].glyph }, item);
    }),
    taboo: taboo,
    yi: yi,
    ji: ji,
    signature: signature,
    matchedThemes: profile.themes.filter(function (theme) {
      return picked.some(function (item) { return item.tags.indexOf(theme) >= 0; });
    })
  };
}

function modernDatabaseStats() {
  var categoryUsage = {};
  Object.keys(MODERN_DB.categories).forEach(function (key) { categoryUsage[key] = 0; });
  MODERN_DB.prescriptions.forEach(function (item) { categoryUsage[item.cat] += 1; });
  return {
    version: MODERN_DB.version,
    fortunes: Object.keys(MODERN_DB.profiles).length,
    coreReadings: Object.keys(MODERN_DB.profiles).reduce(function (sum, key) { return sum + MODERN_DB.profiles[key].cores.length; }, 0),
    focusLenses: Object.keys(MODERN_DB.focusLenses).reduce(function (sum, key) { return sum + MODERN_DB.focusLenses[key].length; }, 0),
    categories: Object.keys(MODERN_DB.categories).length,
    prescriptions: MODERN_DB.prescriptions.length,
    taboos: MODERN_DB.taboos.length,
    categoryUsage: categoryUsage
  };
}
