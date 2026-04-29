# Knowledge Agent Studio

一个可运行的“知识库问答 + 售前材料生成 Agent”代表性项目，适合用来展示多 Agent 协作、RAG 检索和售前内容自动生成能力。

## 项目亮点

- 内置知识库问答：输入客户问题，自动返回结构化回答。
- 内置售前方案生成：输入客户名称、行业、需求和约束，生成方案初稿。
- 多 Agent 流程可视化：展示 `retrieval-agent`、`reasoning-agent`、`validation-agent` 三段执行轨迹。
- 自带示例知识库：包括产品能力、案例、实施方法论、ROI 口径和行业合规摘要。
- 前端即开即用：适合作为作品集 demo、比赛展示或 GitHub 项目首页。

## 技术栈

- Node.js
- Express
- 原生 HTML / CSS / JavaScript

## 快速开始

```bash
npm install
npm start
```

启动后访问 [http://localhost:3000](http://localhost:3000)。

## API

### `POST /api/ask`

请求体：

```json
{
  "question": "我们想给制造业售前团队做一个 AI 知识助手，能解决什么问题？"
}
```

### `POST /api/proposal`

请求体：

```json
{
  "customerName": "华东智造集团",
  "industry": "制造业",
  "requirements": "希望整合历史方案、产品资料和 FAQ，提升客户咨询响应速度，并自动生成售前方案摘要。",
  "constraints": "要求 8 周内完成一期上线，保留人工审核流程，并优先复用现有文档资产。"
}
```

## Agent 设计

### 1. Retrieval Agent

从知识库中根据问题或客户需求召回最相关的文档、案例和实施方法论。

### 2. Reasoning Agent

基于召回知识对任务进行拆解，生成问答回复或售前方案初稿。

### 3. Validation Agent

检查是否存在可引用来源、术语是否统一，以及输出是否符合交付口径。

## 适合写进申请 / 评审材料的表述

我构建了一个面向售前与运营团队的知识库问答和方案生成 Agent。系统整合产品文档、FAQ、历史方案和案例库，通过检索 Agent、推理 Agent 与校验 Agent 的多阶段协作，实现客户问题的快速回答与售前材料的自动生成。相较于人工从分散资料中检索和拼装内容，该方案显著缩短了问答响应时间与方案初稿产出周期，同时提升了内容一致性和知识复用率。
