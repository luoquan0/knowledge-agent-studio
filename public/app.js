const qaForm = document.getElementById("qaForm");
const proposalForm = document.getElementById("proposalForm");
const resultText = document.getElementById("resultText");
const traceList = document.getElementById("traceList");
const sourceList = document.getElementById("sourceList");
const kbGrid = document.getElementById("kbGrid");
const kbCount = document.getElementById("kbCount");

function renderTrace(trace) {
  traceList.innerHTML = trace
    .map(
      (item) => `
        <article class="trace-item">
          <div class="trace-meta">${item.agent}</div>
          <h3>${item.input}</h3>
          <p>${Array.isArray(item.output) ? item.output.join("、") : item.output}</p>
        </article>
      `
    )
    .join("");
}

function renderSources(sources) {
  sourceList.innerHTML = sources
    .map(
      (doc) => `
        <article class="source-card">
          <div class="source-meta">${doc.type} · score ${doc.score}</div>
          <h3>${doc.title}</h3>
          <p>${doc.content}</p>
        </article>
      `
    )
    .join("");
}

async function postJSON(url, payload) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Request failed");
  }

  return response.json();
}

qaForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  resultText.textContent = "正在生成问答结果...";

  try {
    const data = await postJSON("/api/ask", {
      question: qaForm.question.value
    });

    resultText.textContent = data.answer;
    renderTrace(data.trace);
    renderSources(data.sources);
  } catch (error) {
    resultText.textContent = `请求失败：${error.message}`;
  }
});

proposalForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  resultText.textContent = "正在生成售前方案...";

  try {
    const data = await postJSON("/api/proposal", {
      customerName: proposalForm.customerName.value,
      industry: proposalForm.industry.value,
      requirements: proposalForm.requirements.value,
      constraints: proposalForm.constraints.value
    });

    resultText.textContent = data.markdown;
    renderTrace(data.trace);
    renderSources(data.sources);
  } catch (error) {
    resultText.textContent = `请求失败：${error.message}`;
  }
});

document.querySelectorAll(".tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((tab) => tab.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((pane) => pane.classList.remove("active"));

    button.classList.add("active");
    document.getElementById(button.dataset.tab).classList.add("active");
  });
});

async function loadKnowledgeBase() {
  const response = await fetch("/api/knowledge-base");
  const data = await response.json();

  kbCount.textContent = data.items.length;
  kbGrid.innerHTML = data.items
    .map(
      (doc) => `
        <article class="kb-card">
          <div class="source-meta">${doc.type}</div>
          <h3>${doc.title}</h3>
          <p>${doc.content}</p>
        </article>
      `
    )
    .join("");
}

loadKnowledgeBase();
