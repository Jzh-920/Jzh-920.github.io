/* 站点数据：个人信息、学习记录、项目展示。修改这里即可更新全站内容。 */
window.SITE = {
  profile: {
    name: 'Jiaozh',
    githubUsername: 'Jzh-920', // 部署前改成你的 GitHub 用户名
    tagline: '前端出身，正在长成一个能扛住后端的 Agent 工程师',
    intro:
      '27 届在校生，求职方向是 LLM Agent / AI 应用工程。我从 Vue 前端起步，现在把两个真实的 Agent 工程项目当作后端教材：一边写代码，一边把踩过的坑写成可追溯的学习记录。相信「效果声明必须有证据」，也相信好的交互能让复杂系统变得可读。',
    facts: [
      { label: '身份', value: '27 届 · 在校' },
      { label: '方向', value: 'LLM Agent / AI 应用' },
      { label: '主力语言', value: 'TypeScript · Python' },
      { label: '工作方式', value: '验证先行 · 证据溯源' },
    ],
    skills: [
      {
        group: '前端',
        tone: 'cyan',
        items: ['Vue 3 / Pinia', 'React', 'TypeScript', 'Vite', 'SSE 流式渲染', 'AG-UI'],
      },
      {
        group: 'Agent / LLM',
        tone: 'green',
        items: ['MCP 工具协议', 'RAG 混合检索', 'AgentScope 2.x', 'Function Calling', '上下文压缩', 'Harness 评测'],
      },
      {
        group: '后端',
        tone: 'amber',
        items: ['Node.js / Express', 'FastAPI', 'JWT / scrypt 鉴权', 'MySQL / SQLite', 'Redis 限流缓存', 'Qdrant'],
      },
      {
        group: '工程化',
        tone: 'magenta',
        items: ['Docker Compose', 'Vitest / Playwright', 'Langfuse 追踪', '故障注入测试', 'Git 工作流', 'GitHub Pages'],
      },
    ],
  },

  logs: [
    {
      date: '2026-11-24',
      cat: 'agent',
      title: '高危操作确认的竞态问题：确认即打断',
      summary: '设备控制里「用户确认」和「模型继续输出」并发时会互相踩状态，把确认交互改成确认即打断当前生成。',
      detail: [
        '问题：确认弹窗出现时流式回答还在继续，用户点「执行」后上下文已经变了，执行的可能不是确认时看到的操作。',
        '方案对比：A. 后端加锁排队；B. 前端确认时立即打断生成，失败明示未执行，拒绝不打断。选 B，纯前端改动、语义更直白。',
        '收获：并发安全不一定要靠锁，把交互时序设计成「不可能并发」往往更简单。',
      ],
      tags: ['SSE', '并发', '交互设计'],
    },
    {
      date: '2026-11-22',
      cat: 'agent',
      title: '设备控制权从 MySQL 迁到 Bridge 进程',
      summary: '控制权的持有状态放在数据库里会和真实设备脱节，迁移到离设备最近的 bridge 进程本地文件。',
      detail: [
        '旧实现：控制权记录在 MySQL，bridge 重启或断网后数据库状态与设备真实状态不一致。',
        '新实现：状态文件放在设备电脑本地，网络中断、重启后必须读取设备状态并由用户确认核实才能重新接管。',
        '原则：状态无法查询时，写入保持关闭 —— fail-closed 而不是 fail-open。',
      ],
      tags: ['状态机', 'fail-closed', '跨进程'],
    },
    {
      date: '2026-11-18',
      cat: 'rag',
      title: 'BM25 + 向量混合检索与 RRF 融合',
      summary: '单一向量检索在专业术语上召回不稳，用 BM25 补关键词命中，RRF 融合后再 Rerank 精排。',
      detail: [
        'BM25 擅长精确术语（如光学器件型号），向量擅长语义改写，两者召回集合差异很大。',
        'RRF（Reciprocal Rank Fusion）不需要调分数量纲，只按排名融合，工程上最稳。',
        '验证方式：固定评测集跑前后对照，检索质量变化必须有证据，不跨口径宣称提升。',
      ],
      tags: ['BM25', 'RRF', 'Rerank'],
    },
    {
      date: '2026-11-12',
      cat: 'rag',
      title: '双栏论文解析与结构化分片',
      summary: '科研 PDF 双栏排版直接抽文本会串行，分片策略要按语义结构而不是固定字数切。',
      detail: [
        '双栏论文按栏读取再拼接，避免左右栏文字交错。',
        '分片保留标题层级作为上下文前缀，检索命中后引用能定位回原文位置。',
        '踩坑：固定 512 字切片会把公式和表格切碎，改成按段落 + 结构边界切分。',
      ],
      tags: ['PDF 解析', 'Chunking', '引用溯源'],
    },
    {
      date: '2026-11-05',
      cat: 'backend',
      title: 'JWT 鉴权与 scrypt 密码哈希',
      summary: '用 jose 实现 HS256 签发校验，密码用 Node 内置 scrypt 加盐哈希，不引第三方重依赖。',
      detail: [
        'scrypt 是内存困难型哈希，比 SHA 系列抗暴力破解；盐值随哈希一起存储。',
        'JWT 密钥从环境变量注入，AUTH_ENABLED 关闭时也不开放匿名访问 —— 开关不是后门。',
        '中间件分层：认证 → 管理员权限 → 知识库成员细粒度校验，每层只做一件事。',
      ],
      tags: ['jose', 'scrypt', '中间件'],
    },
    {
      date: '2026-10-28',
      cat: 'agent',
      title: 'MCP 工具协议：把设备能力暴露给模型',
      summary: '通过 @modelcontextprotocol/sdk 起 stdio 子进程，把工具转成 OpenAI function-calling 定义。',
      detail: [
        'MCP 子进程与主进程用 stdio 通信，工具发现、调用、结果回传都走协议，不自己发明 RPC。',
        '设备工具按确定性读写分类：读操作可重试，写操作必须走确认，非幂等操作不盲目重试。',
        '收获：工具合同（schema + 语义约束）比 prompt 里写「请不要乱调工具」可靠得多。',
      ],
      tags: ['MCP', 'stdio', 'Function Calling'],
    },
    {
      date: '2026-10-20',
      cat: 'agent',
      title: '对话上下文压缩：摘要不是删历史',
      summary: '长对话超出窗口时做结构化摘要压缩，保留决策与未完成任务，丢弃寒暄与重复。',
      detail: [
        '压缩前先分类：背景动机、明确需求、已完成动作、未完成项，只压前者的冗余。',
        '摘要要保留「可继续工作」的最小状态：当前目标、约束、关键结论及其来源。',
        '踩坑：把工具返回原文当摘要塞回去，token 没省反而引入了不可信指令面。',
      ],
      tags: ['上下文治理', '摘要', 'Token 预算'],
    },
    {
      date: '2026-10-12',
      cat: 'engineering',
      title: 'Harness 评测门禁：单测通过 ≠ 效果验收',
      summary: '给 Agent 工程建确定性安全契约 + 真实模型冒烟的两档评测，改动前后跑同数据集对照。',
      detail: [
        '48 个场景覆盖安全契约与真实任务；每次运行保留原始请求账本、失败样本和源码指纹。',
        '修改 Prompt / 工具合同 / 上下文治理必须跑评测，基线报告与候选报告用同一模型同一网关。',
        '原则：缺凭据、跳场景就标「未通过 / 诊断」，绝不把部分通过写成完整通过。',
      ],
      tags: ['评测', '基线对照', '证据链'],
    },
    {
      date: '2026-09-30',
      cat: 'backend',
      title: 'MySQL / Redis / SQLite 三存储各司其职',
      summary: '账号权限会话放 MySQL，检索数据放 SQLite，限流缓存放 Redis —— 按访问模式选存储。',
      detail: [
        'MySQL：强一致的业务元数据，migration 管理表结构演进。',
        'SQLite：单机检索库随知识库文件走，备份迁移就是拷文件。',
        'Redis：限流与缓存，故障时只在不影响正确性的路径上降级，核心写入失败必须报错。',
      ],
      tags: ['MySQL', 'Redis', 'SQLite'],
    },
    {
      date: '2026-09-18',
      cat: 'engineering',
      title: '验证先行：先建故障注入再改代码',
      summary: '失败路径和安全相关的改动，先写能复现问题的故障注入测试，red-green 之后再动手修。',
      detail: [
        '先让测试在旧代码上红（复现 bug），再改实现让它绿，有效性靠可执行的前后对照。',
        '区分「已达到目标状态」和真实异常，不吞错误实现伪幂等。',
        '这套习惯来自求职复盘：一面被问倒的场景，大多能用一个可复现的最小实验讲清楚。',
      ],
      tags: ['故障注入', 'red-green', '回归测试'],
    },
    {
      date: '2026-09-05',
      cat: 'frontend',
      title: 'SSE 流式聊天前端：停止、引用与重连',
      summary: 'Vue 3 里做流式回答渲染，手动停止要同时终止前端读取和后端生成，引用随流增量插入。',
      detail: [
        'EventSource 不支持自定义头，改用 fetch + ReadableStream 解析 SSE，鉴权走 Authorization 头。',
        '停止按钮触发 AbortController，后端监听断开信号终止模型调用，避免白烧 token。',
        '引用标记在流中是占位符，渲染层等引用元数据到齐再替换成可点击角标。',
      ],
      tags: ['SSE', 'Vue 3', 'AbortController'],
    },
    {
      date: '2026-08-22',
      cat: 'frontend',
      title: '原生 CSS 变量设计令牌',
      summary: '不引 UI 框架，用 CSS 自定义属性做设计令牌：颜色、间距、圆角、阴影统一管理。',
      detail: [
        '语义令牌（--surface / --accent / --danger）与原始色板分离，换主题只改一层映射。',
        '组件样式全部引用令牌，杜绝散落的魔法色值 —— 这个个人站本身就是这套做法。',
        '收获：设计系统的价值不在组件数量，而在「改一处、全站生效」的约束力。',
      ],
      tags: ['CSS Variables', '设计令牌', '主题'],
    },
  ],

  projects: [
    {
      id: 'heixiu',
      name: 'heiXiu-agent',
      subtitle: '面向科研课题组的光镊知识库 Agent',
      tone: 'cyan',
      status: '持续迭代',
      period: '2026.06 — 至今',
      role: '独立开发 · 全栈',
      overview:
        '给光学镊子实验室做的 Agent 助手：导入论文建立知识库，流式检索问答带引用溯源，并通过 MCP 接入真实光镊设备工具，高危设备操作走用户确认。',
      stack: ['Vue 3', 'TypeScript', 'Pinia', 'Node.js', 'Express', 'MCP SDK', 'Qwen', 'MySQL', 'SQLite', 'Redis', 'Docker'],
      highlights: [
        { title: '混合检索链路', text: '查询改写 → BM25 + 向量双路召回 → RRF 融合 → Rerank 精排，双栏论文解析与结构化分片，引用可定位回原文。' },
        { title: '设备安全设计', text: '控制权状态放在离设备最近的 bridge 进程；断网 / 重启后必须核实设备状态才能重新接管；状态不可查询时写入保持关闭。' },
        { title: '确认即打断', text: '高危操作确认时立即打断流式生成，保证用户确认的就是最终执行的；失败明示未执行，拒绝不打断对话。' },
        { title: '可观测与评测', text: 'Langfuse 追踪 + 阶段追踪文件，检索改动用固定评测集做前后对照，效果声明必须有证据。' },
      ],
      learnings: '这个项目是我的后端教材：鉴权、迁移、跨进程状态、并发竞态，每个知识点都来自一个真实要解决的问题。',
    },
    {
      id: 'globex',
      name: 'Globex',
      subtitle: '跨境电商选购 Agent · 带评测门禁的工程实战',
      tone: 'green',
      status: '课程实战',
      period: '2026.09 — 至今',
      role: '独立开发 · Agent 工程',
      overview:
        '买家用自然语言描述需求，Agent 调用商品检索、品类知识和交易工具，页面实时渲染回答、商品卡与确认单；带持久化、运行恢复、观测和 Harness 评测机制。',
      stack: ['AgentScope 2.x', 'FastAPI', 'Python', 'AG-UI', 'React', 'Qdrant', 'Redis', 'uv', 'Docker Compose'],
      highlights: [
        { title: 'AG-UI 实时渲染', text: '回答、商品卡、确认单随 Agent 事件流增量渲染，前端状态与服务端事件严格对齐。' },
        { title: 'Harness 评测门禁', text: '48 个场景的确定性安全契约 + 真实模型冒烟；改动前后保留同模型同数据集的基线对照报告与源码指纹。' },
        { title: '持久化与恢复', text: '会话与订单是本地业务账本，运行中断后可恢复；个人 Skill 与长期偏好可在页面直接编写保存。' },
        { title: '诚实的效果口径', text: '明确区分「启动成功 / 单测通过 / 效果验收通过」，未通过项如实标注，不用估算数字冒充收益。' },
      ],
      learnings: '最大的收获是评测思维：Prompt 和工具合同的每次改动都要有可追溯的前后对照，「感觉变好了」不算数。',
    },
    {
      id: 'site',
      name: 'personal-site',
      subtitle: '你正在看的这个网站',
      tone: 'amber',
      status: '已上线',
      period: '2026.11',
      role: '设计 + 开发',
      overview:
        '零依赖纯静态个人站：原生 HTML / CSS / JS，CSS 变量设计令牌，深浅双主题，学习记录支持分类筛选与全文搜索，项目详情抽屉，部署在 GitHub Pages。',
      stack: ['HTML', 'CSS Variables', 'Vanilla JS', 'IntersectionObserver', 'GitHub Pages'],
      highlights: [
        { title: '零构建部署', text: '没有打包器和依赖，push 到 GitHub 即发布，内容与逻辑分离在 data.js 一个文件里维护。' },
        { title: '光镊激光主题', text: '配色从光镊实验的激光光束取色：深空蓝底、激光青、束流绿、琥珀与品红，深浅主题共用一套语义令牌。' },
        { title: '交互细节', text: '滚动监听导航高亮、入场序列动画、卡片视差倾斜、自定义滚动条，全部原生实现。' },
      ],
      learnings: '约束催生风格：不引框架反而让每个交互都要想清楚再写，整站 JS 不到一千行。',
    },
  ],
};