const express = require("express");
const path = require("path");
const { knowledgeBase, answerQuestion, generateProposal } = require("./lib/agent");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    app: "sales-kb-agent-demo",
    knowledgeDocuments: knowledgeBase.length
  });
});

app.get("/api/knowledge-base", (_req, res) => {
  res.json({ items: knowledgeBase });
});

app.post("/api/ask", (req, res) => {
  const { question } = req.body || {};

  if (!question) {
    return res.status(400).json({ error: "question is required" });
  }

  return res.json(answerQuestion(question));
});

app.post("/api/proposal", (req, res) => {
  const { customerName, industry, requirements, constraints } = req.body || {};

  if (!customerName || !industry || !requirements || !constraints) {
    return res.status(400).json({
      error: "customerName, industry, requirements and constraints are required"
    });
  }

  return res.json(
    generateProposal({
      customerName,
      industry,
      requirements,
      constraints
    })
  );
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
  console.log(`sales-kb-agent-demo listening on http://localhost:${port}`);
});
