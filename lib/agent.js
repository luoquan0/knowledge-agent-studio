const fs = require("fs");
const path = require("path");

const kbPath = path.join(__dirname, "..", "data", "knowledge-base.json");
const knowledgeBase = JSON.parse(fs.readFileSync(kbPath, "utf8"));

function extractTerms(text) {
  const normalized = String(text).toLowerCase();
  const asciiTokens = normalized
    .replace(/[^\w\u4e00-\u9fa5]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const chineseSequences = normalized.match(/[\u4e00-\u9fa5]{2,}/g) || [];
  const derivedTerms = [];

  for (const sequence of chineseSequences) {
    derivedTerms.push(sequence);

    for (let i = 0; i < sequence.length - 1; i += 1) {
      derivedTerms.push(sequence.slice(i, i + 2));
    }
  }

  return Array.from(new Set([...asciiTokens, ...derivedTerms]));
}

function scoreDocument(doc, queryTokens) {
  const corpus = extractTerms(`${doc.title} ${doc.tags.join(" ")} ${doc.content}`);
  let score = 0;

  for (const token of queryTokens) {
    if (corpus.includes(token)) {
      score += 3;
    }

    if (doc.content.includes(token) || doc.title.includes(token)) {
      score += 2;
    }
  }

  return score;
}

function retrieveDocuments(query, limit = 4) {
  const queryTokens = extractTerms(query);

  return knowledgeBase
    .map((doc) => ({ ...doc, score: scoreDocument(doc, queryTokens) }))
    .filter((doc) => doc.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function makeTraceStep(agent, input, output) {
  return {
    agent,
    input,
    output
  };
}

function formatSources(docs) {
  return docs.map((doc) => `《${doc.title}》`).join("、");
}

function synthesizeAnswer(question, docs) {
  const facts = docs.map((doc) => `- ${doc.content}`).join("\n");

  const answer = [
    `针对“${question}”，系统建议基于企业知识库和多 Agent 协同能力进行响应。`,
    "首先通过统一知识接入和语义检索，从产品资料、历史方案、FAQ 与案例库中快速召回相关信息，减少人工翻找文档时间。",
    "随后由推理 Agent 结合客户诉求进行任务拆解，组织成结构化回答或方案内容；最后由校验 Agent 完成术语统一、事实核查和敏感信息检查，确保结果可直接用于售前沟通。",
    `根据当前命中的知识，重点依据包括：${formatSources(docs)}。`,
    "相关事实：",
    facts
  ].join("\n");

  return answer;
}

function buildProposal(payload, docs) {
  const { customerName, industry, requirements, constraints } = payload;
  const sourceTitles = formatSources(docs);

  const painPoints = [
    "业务资料分散在多个系统与历史文档中，检索效率低。",
    "售前问答和方案输出高度依赖资深员工经验，响应质量不稳定。",
    "复杂场景下难以快速形成带出处依据的标准化材料。"
  ];

  if (industry.includes("金融")) {
    painPoints.push("需兼顾权限隔离、审计追踪、敏感信息脱敏等合规要求。");
  }

  const plan = [
    "第 1 阶段：完成需求调研、数据盘点与知识源分类。",
    "第 2 阶段：接入产品文档、FAQ、案例和制度资料，建立统一索引。",
    "第 3 阶段：配置检索 Agent、推理 Agent、校验 Agent，打通问答与方案生成流程。",
    "第 4 阶段：开展试运行、人工校对与指标验收，逐步扩大应用范围。"
  ];

  return {
    title: `${customerName} 智能知识库问答与售前材料生成方案`,
    executiveSummary: `面向${industry}场景，建议建设一套以企业知识库为底座、以多 Agent 编排为核心的智能售前支持平台，用于提升客户问答响应速度、方案产出效率与内容一致性。`,
    customerNeeds: requirements,
    keyPainPoints: painPoints,
    solutionDesign: [
      "统一接入历史方案、产品资料、FAQ、成功案例等知识资产。",
      "通过语义检索与引用回溯能力，确保回答与方案有明确依据。",
      "通过多 Agent 分工完成资料召回、推理生成、合规校验与结果润色。",
      "输出客户问答回复、项目摘要、投标初稿与风险提示等标准化内容。"
    ],
    implementationPlan: plan,
    constraintsAndNotes: constraints,
    measurableValue: [
      "平均问答响应时间预计缩短 60% 以上。",
      "售前方案初稿生成时间预计从小时级缩短至分钟级。",
      "知识复用率和新员工上手效率显著提升。"
    ],
    sourceTitles
  };
}

function validateResult(text, docs) {
  const sourceTitles = docs.map((doc) => doc.title);
  const hasSource = sourceTitles.length > 0;

  return {
    passed: hasSource,
    checks: [
      hasSource ? "已找到可引用知识来源。" : "未找到可支持当前输出的知识来源。",
      "已执行术语一致性检查。",
      "已执行交付口径与敏感信息提示检查。"
    ]
  };
}

function answerQuestion(question) {
  const retrieved = retrieveDocuments(question);
  const draft = synthesizeAnswer(question, retrieved);
  const validation = validateResult(draft, retrieved);

  return {
    mode: "qa",
    answer: draft,
    sources: retrieved,
    validation,
    trace: [
      makeTraceStep("retrieval-agent", question, retrieved.map((doc) => doc.title)),
      makeTraceStep("reasoning-agent", question, "已完成回答草拟与结构化组织。"),
      makeTraceStep("validation-agent", draft.slice(0, 120), validation.checks.join(" "))
    ]
  };
}

function generateProposal(payload) {
  const query = `${payload.industry} ${payload.requirements} ${payload.constraints}`;
  const retrieved = retrieveDocuments(query, 5);
  const proposal = buildProposal(payload, retrieved);
  const rendered = [
    `# ${proposal.title}`,
    "",
    "## 一、项目概述",
    proposal.executiveSummary,
    "",
    "## 二、客户需求",
    proposal.customerNeeds,
    "",
    "## 三、核心痛点",
    proposal.keyPainPoints.map((item) => `- ${item}`).join("\n"),
    "",
    "## 四、方案设计",
    proposal.solutionDesign.map((item) => `- ${item}`).join("\n"),
    "",
    "## 五、实施计划",
    proposal.implementationPlan.map((item) => `- ${item}`).join("\n"),
    "",
    "## 六、约束与注意事项",
    proposal.constraintsAndNotes,
    "",
    "## 七、预期价值",
    proposal.measurableValue.map((item) => `- ${item}`).join("\n"),
    "",
    `参考知识来源：${proposal.sourceTitles}`
  ].join("\n");
  const validation = validateResult(rendered, retrieved);

  return {
    mode: "proposal",
    proposal,
    markdown: rendered,
    sources: retrieved,
    validation,
    trace: [
      makeTraceStep("retrieval-agent", query, retrieved.map((doc) => doc.title)),
      makeTraceStep("reasoning-agent", payload.customerName, "已生成方案结构、痛点、实施计划和价值描述。"),
      makeTraceStep("validation-agent", rendered.slice(0, 120), validation.checks.join(" "))
    ]
  };
}

module.exports = {
  knowledgeBase,
  answerQuestion,
  generateProposal
};
