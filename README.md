# 智能市场调研与报告生成系统 MVP

## 项目概述

这是一套**基于多 Agent 协作的智能市场调研与报告生成系统**，采用长链推理和多 Agent 协作架构，自动完成市场信息收集、数据分析和报告生成的全流程。

### 核心创新点

- **三 Agent 协作架构**：信息检索 Agent → 数据分析 Agent → 报告生成 Agent
- **长链推理能力**：自动串联多个推理步骤，完成复杂的市场分析任务
- **完整的数据持久化**：所有原始数据、分析结果、报告内容均保存到数据库
- **Agent 执行可视化**：实时展示每个 Agent 的执行过程和结果

---

## 系统架构

### 三个核心 Agent

#### 1. 信息检索 Agent（Retrieval Agent）
- **职责**：从多个数据源收集市场信息
- **输入**：研究关键词、数据源列表
- **输出**：收集到的原始数据、数据统计
- **流程**：
  - 根据关键词生成检索策略
  - 从配置的数据源抓取信息
  - 返回收集的数据统计

#### 2. 数据分析 Agent（Analysis Agent）
- **职责**：对收集到的数据进行深度分析
- **输入**：原始数据
- **输出**：分析结果（情感分析、趋势分析、关键词提取、竞争分析）
- **流程**：
  - 对原始数据进行清洗和分类
  - 执行多维度分析（情感、趋势、关键词、竞争）
  - 生成结构化的分析结果

#### 3. 报告生成 Agent（Report Generation Agent）
- **职责**：基于分析结果生成专业的市场调研报告
- **输入**：分析结果
- **输出**：完整的市场调研报告
- **流程**：
  - 组织分析数据
  - 生成报告各个章节（执行摘要、市场概览、竞争分析、趋势洞察、建议）
  - 生成可视化图表数据

### Agent 协调器（Coordinator）
- 协调三个 Agent 的执行流程
- 管理 Agent 间的数据传递
- 记录完整的协调日志
- 处理错误和异常

---

## 数据库设计

### 核心表结构

| 表名 | 用途 | 关键字段 |
|------|------|--------|
| **research_projects** | 研究项目 | id, userId, title, status, progress |
| **data_sources** | 数据源配置 | id, projectId, type, sourceUrl, status |
| **raw_data** | 原始数据 | id, projectId, sourceId, content, metadata |
| **analysis_results** | 分析结果 | id, projectId, analysisType, result, confidence |
| **reports** | 最终报告 | id, projectId, title, sections, status |
| **agent_logs** | Agent 执行日志 | id, projectId, agentType, status, input, output |
| **agent_coordination_logs** | Agent 协调日志 | id, projectId, coordinationId, status, result |

---

## 功能特性

### 1. 项目管理
- ✅ 创建新的研究项目
- ✅ 设置项目标题、描述、行业、关键词
- ✅ 查看项目列表和详情
- ✅ 跟踪项目执行进度

### 2. 多 Agent 协作
- ✅ 信息检索 Agent：自动收集市场数据
- ✅ 数据分析 Agent：执行深度分析
- ✅ 报告生成 Agent：生成专业报告
- ✅ Agent 协调器：管理执行流程

### 3. 数据分析
- ✅ 情感分析：市场舆情分析
- ✅ 趋势分析：市场趋势识别
- ✅ 关键词提取：重要信息提取
- ✅ 竞争分析：竞争对手分析

### 4. 报告生成
- ✅ 执行摘要：关键发现总结
- ✅ 市场概览：市场规模和特点
- ✅ 竞争分析：竞争格局分析
- ✅ 趋势洞察：市场趋势和机会
- ✅ 战略建议：可行性建议

### 5. 可视化
- ✅ Agent 执行过程展示
- ✅ 项目进度跟踪
- ✅ 报告内容展示
- ✅ 数据图表展示

---

## API 端点

### 项目管理

```typescript
// 创建项目
POST /api/trpc/research.createProject
{
  title: string,
  description?: string,
  industry?: string,
  keywords?: string[]
}

// 获取用户项目列表
GET /api/trpc/research.listProjects

// 获取项目详情
GET /api/trpc/research.getProject
{ projectId: number }

// 获取项目进度
GET /api/trpc/research.getProgress
{ projectId: number }
```

### 执行研究

```typescript
// 执行研究（触发 Agent 协作）
POST /api/trpc/research.executeResearch
{
  projectId: number,
  keywords: string[],
  dataSources?: number[]
}

// 获取 Agent 执行日志
GET /api/trpc/research.getAgentLogs
{ projectId: number }
```

### 报告管理

```typescript
// 获取项目报告
GET /api/trpc/research.getReports
{ projectId: number }

// 发布报告
POST /api/trpc/research.publishReport
{ reportId: number }
```

---

## 使用流程

### 1. 创建项目
```
首页 → 新建项目 → 填写项目信息 → 创建
```

### 2. 执行研究
```
项目列表 → 选择项目 → 开始研究 → Agent 自动执行
```

### 3. 查看报告
```
项目详情 → 查看报告 → 阅读分析结果 → 下载/分享
```

---

## 推理过程示例

### 示例：电商市场调研

**输入**：
- 项目标题：2024年电商市场趋势分析
- 关键词：["电商市场规模", "竞争对手", "用户行为", "新兴平台"]

**执行流程**：

```
┌─────────────────────────────────────────────────────────────┐
│ 信息检索 Agent                                               │
│ ├─ 生成检索策略                                              │
│ ├─ 确定搜索查询                                              │
│ ├─ 从多个数据源收集信息                                      │
│ └─ 返回：1000+ 条原始数据                                    │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│ 数据分析 Agent                                               │
│ ├─ 情感分析：正面 65%, 中立 25%, 负面 10%                   │
│ ├─ 趋势分析：发现 3 个主要趋势                               │
│ ├─ 关键词提取：提取 50+ 个关键词                             │
│ └─ 竞争分析：识别 5 个主要竞争对手                           │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│ 报告生成 Agent                                               │
│ ├─ 执行摘要：关键发现总结                                    │
│ ├─ 市场概览：市场规模 5000 亿元，增速 15%                   │
│ ├─ 竞争分析：详细的竞争对手对比                              │
│ ├─ 趋势洞察：新兴平台崛起、直播电商增长等                    │
│ └─ 战略建议：5 条可行性建议                                  │
└─────────────────────────────────────────────────────────────┘
                           ↓
                    完整的市场调研报告
```

---

## 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | React 19 + Tailwind CSS 4 + shadcn/ui |
| **后端** | Express.js + tRPC 11 + Node.js |
| **数据库** | MySQL + Drizzle ORM |
| **AI** | Manus 内置 LLM API |
| **认证** | Manus OAuth |

---

## 项目结构

```
market-research-agent-mvp/
├── client/
│   └── src/
│       ├── pages/
│       │   ├── ResearchProjects.tsx      # 项目列表页
│       │   └── ResearchReport.tsx        # 报告展示页
│       └── App.tsx
├── server/
│   ├── research-agents.ts               # 三个 Agent 的核心逻辑
│   ├── research-db.ts                   # 数据库查询辅助函数
│   └── routers.ts                       # tRPC 路由
├── drizzle/
│   └── schema.ts                        # 数据库 schema
└── package.json
```

---

## 快速开始

### 1. 安装依赖
```bash
pnpm install
```

### 2. 启动开发服务器
```bash
pnpm dev
```

### 3. 访问应用
```
http://localhost:3000
```

### 4. 创建项目并执行研究
- 登录系统
- 进入 `/research` 页面
- 创建新项目
- 点击"开始研究"执行 Agent 协作
- 查看生成的报告

---

## 后续优化方向

- [ ] 支持更多数据源类型（API、数据库、文件）
- [ ] 实现流式报告生成（实时展示 Agent 执行过程）
- [ ] 添加报告模板系统
- [ ] 支持自定义分析维度
- [ ] 实现报告对比功能
- [ ] 添加数据可视化图表
- [ ] 支持报告导出（PDF、Word、PPT）
- [ ] 实现团队协作功能
- [ ] 添加 Agent 性能监控和优化

---

## 许可证

MIT
