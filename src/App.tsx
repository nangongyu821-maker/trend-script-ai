import { useMemo, useState } from "react";
import {
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  RefreshCw,
  Save,
  Sparkles,
} from "lucide-react";
import { defaultInput, generateScript, type Scene, type ScriptInput, type ScriptOutput } from "./lib/generator";

type Feedback = {
  id: string;
  action: "采用" | "一键替换" | "局部重写";
  scene: Scene;
  productName: string;
  score: number;
  createdAt: string;
};

const scenes: Scene[] = ["好物分享", "剧情植入", "直播切片"];
const toneOptions = ["真实测评", "轻松口语", "强场景", "专业可信", "反差开头", "陪伴感"];
const feedbackKey = "trend-script-ai-feedback";

export default function App() {
  const [input, setInput] = useState<ScriptInput>(() => defaultInput());
  const [output, setOutput] = useState<ScriptOutput>(() => generateScript(defaultInput()));
  const [feedback, setFeedback] = useState<Feedback[]>(() => readFeedback());
  const [activeTab, setActiveTab] = useState<"脚本" | "评测" | "方案">("脚本");

  const feedbackStats = useMemo(() => {
    const adopted = feedback.filter((item) => item.action === "采用").length;
    const rewrite = feedback.filter((item) => item.action !== "采用").length;
    return {
      total: feedback.length,
      adopted,
      rewrite,
      adoptionRate: feedback.length ? Math.round((adopted / feedback.length) * 100) : 0,
    };
  }, [feedback]);

  function update<K extends keyof ScriptInput>(key: K, value: ScriptInput[K]) {
    setInput((current) => ({ ...current, [key]: value }));
  }

  function toggleTone(tone: string) {
    setInput((current) => ({
      ...current,
      tone: current.tone.includes(tone) ? current.tone.filter((item) => item !== tone) : [...current.tone, tone],
    }));
  }

  function runGenerate() {
    setOutput(generateScript(input));
    setActiveTab("脚本");
  }

  function record(action: Feedback["action"]) {
    const next: Feedback = {
      id: crypto.randomUUID(),
      action,
      scene: input.scene,
      productName: input.productName,
      score: output.scores.overall,
      createdAt: new Date().toLocaleString("zh-CN"),
    };
    const nextFeedback = [next, ...feedback].slice(0, 12);
    setFeedback(nextFeedback);
    localStorage.setItem(feedbackKey, JSON.stringify(nextFeedback));
  }

  function exportBrief() {
    const text = [
      output.title,
      "",
      `Hook: ${output.hook}`,
      "",
      "脚本:",
      ...output.script.map((line) => `- ${line}`),
      "",
      "镜头:",
      ...output.shotList.map((line) => `- ${line}`),
      "",
      `评测分: ${output.scores.overall}`,
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "trend-script-ai-output.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <p className="eyebrow">AI 应用产品经理作品集项目</p>
          <h1>TrendScript AI 达人爆款脚本工作台</h1>
        </div>
        <div className="topbarMetrics">
          <Metric label="内容可用率" value={`${output.scores.overall}%`} />
          <Metric label="反馈样本" value={`${feedbackStats.total}`} />
          <Metric label="采用率" value={`${feedbackStats.adoptionRate}%`} />
        </div>
      </header>

      <section className="workspace">
        <aside className="panel inputPanel">
          <div className="panelTitle">
            <ClipboardList size={18} />
            <span>需求参数</span>
          </div>

          <label>
            场景
            <div className="segmented">
              {scenes.map((scene) => (
                <button
                  key={scene}
                  className={input.scene === scene ? "active" : ""}
                  onClick={() => update("scene", scene)}
                  type="button"
                >
                  {scene}
                </button>
              ))}
            </div>
          </label>

          <label>
            商品
            <input value={input.productName} onChange={(event) => update("productName", event.target.value)} />
          </label>

          <label>
            目标用户
            <textarea value={input.audience} onChange={(event) => update("audience", event.target.value)} rows={3} />
          </label>

          <label>
            商品卖点
            <textarea
              value={input.sellingPoints}
              onChange={(event) => update("sellingPoints", event.target.value)}
              rows={4}
            />
          </label>

          <label>
            对标账号/达人风格
            <textarea
              value={input.referenceAccount}
              onChange={(event) => update("referenceAccount", event.target.value)}
              rows={3}
            />
          </label>

          <label>
            风格标签
            <div className="chips">
              {toneOptions.map((tone) => (
                <button
                  key={tone}
                  className={input.tone.includes(tone) ? "chip selected" : "chip"}
                  onClick={() => toggleTone(tone)}
                  type="button"
                >
                  {tone}
                </button>
              ))}
            </div>
          </label>

          <div className="twoCols">
            <label>
              时长
              <input
                type="number"
                min={15}
                max={120}
                value={input.duration}
                onChange={(event) => update("duration", Number(event.target.value))}
              />
            </label>
            <label>
              转化目标
              <input value={input.conversionGoal} onChange={(event) => update("conversionGoal", event.target.value)} />
            </label>
          </div>

          <label>
            品牌知识库片段
            <textarea
              value={input.brandKnowledge}
              onChange={(event) => update("brandKnowledge", event.target.value)}
              rows={4}
            />
          </label>

          <button className="primary" onClick={runGenerate} type="button">
            <Sparkles size={18} />
            生成脚本
          </button>
        </aside>

        <section className="mainPanel">
          <nav className="tabs" aria-label="结果视图">
            {(["脚本", "评测", "方案"] as const).map((tab) => (
              <button key={tab} className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>
                {tab}
              </button>
            ))}
          </nav>

          {activeTab === "脚本" && (
            <div className="resultGrid">
              <article className="panel resultPanel">
                <div className="panelTitle">
                  <FileText size={18} />
                  <span>{output.title}</span>
                </div>
                <p className="hook">{output.hook}</p>
                <ol className="scriptList">
                  {output.script.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ol>
                <div className="actions">
                  <button onClick={() => record("采用")} type="button">
                    <CheckCircle2 size={17} />
                    采用
                  </button>
                  <button onClick={() => record("一键替换")} type="button">
                    <RefreshCw size={17} />
                    一键替换
                  </button>
                  <button onClick={() => record("局部重写")} type="button">
                    <Save size={17} />
                    局部重写
                  </button>
                  <button onClick={exportBrief} type="button">
                    <Download size={17} />
                    导出
                  </button>
                </div>
              </article>

              <aside className="sideStack">
                <article className="panel">
                  <div className="panelTitle">
                    <BookOpenCheck size={18} />
                    <span>RAG 命中知识</span>
                  </div>
                  <div className="docList">
                    {output.retrievedDocs.map((doc) => (
                      <div className="docItem" key={doc.id}>
                        <strong>{doc.title}</strong>
                        <p>{doc.content}</p>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="panel">
                  <div className="panelTitle">
                    <BarChart3 size={18} />
                    <span>镜头与字幕</span>
                  </div>
                  <div className="miniList">
                    {output.shotList.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </article>
              </aside>
            </div>
          )}

          {activeTab === "评测" && (
            <div className="analytics">
              <article className="panel scorePanel">
                <div className="scoreHero">
                  <span>{output.scores.overall}</span>
                  <p>综合可用率</p>
                </div>
                <Score label="卖点清晰" value={output.scores.clarity} />
                <Score label="人设一致" value={output.scores.personaFit} />
                <Score label="转化密度" value={output.scores.conversion} />
                <Score label="合规安全" value={output.scores.risk} />
              </article>

              <article className="panel">
                <div className="panelTitle">
                  <CheckCircle2 size={18} />
                  <span>风险与反馈闭环</span>
                </div>
                <div className="riskBox">{output.risks[0]}</div>
                <div className="feedbackRows">
                  {feedback.length === 0 ? (
                    <p className="empty">暂无反馈。点击“采用 / 替换 / 重写”后，这里会形成可讲述的数据闭环。</p>
                  ) : (
                    feedback.map((item) => (
                      <div className="feedbackRow" key={item.id}>
                        <span>{item.action}</span>
                        <strong>{item.productName}</strong>
                        <em>{item.score}分</em>
                        <time>{item.createdAt}</time>
                      </div>
                    ))
                  )}
                </div>
              </article>
            </div>
          )}

          {activeTab === "方案" && (
            <article className="panel planPanel">
              <div className="panelTitle">
                <Sparkles size={18} />
                <span>产品化方案</span>
              </div>
              <div className="pipeline">
                <Step index="1" title="需求结构化" text="把达人、商品、场景、转化目标拆成模型可理解的参数，减少泛泛生成。" />
                <Step index="2" title="RAG 检索增强" text="命中平台玩法、达人风格、品牌知识、合规规则，作为生成约束。" />
                <Step index="3" title="多维评测" text="用可用率、人设一致性、卖点覆盖、转化密度、风险分做离线评估。" />
                <Step index="4" title="反馈反哺" text="把采用、替换、局部重写沉淀成正负样本，后续用于 Prompt 优化或微调。" />
              </div>
              <div className="resumeBlock">
                <h2>简历写法</h2>
                <p>
                  独立设计并实现 TrendScript AI 达人短视频脚本生成器 MVP，面向电商达人营销场景，完成需求拆解、RAG
                  知识库、脚本生成、质量评测和用户反馈闭环。通过场景化 Prompt 和规则评测，将脚本可用率、人设一致性、合规风险等指标产品化展示。
                </p>
              </div>
            </article>
          )}
        </section>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Score({ label, value }: { label: string; value: number }) {
  return (
    <div className="scoreRow">
      <span>{label}</span>
      <div className="bar">
        <i style={{ width: `${value}%` }} />
      </div>
      <strong>{value}</strong>
    </div>
  );
}

function Step({ index, title, text }: { index: string; title: string; text: string }) {
  return (
    <div className="step">
      <span>{index}</span>
      <div>
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
    </div>
  );
}

function readFeedback(): Feedback[] {
  try {
    return JSON.parse(localStorage.getItem(feedbackKey) ?? "[]") as Feedback[];
  } catch {
    return [];
  }
}
