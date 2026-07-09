import { knowledgeBase, type KnowledgeDoc } from "../data/knowledge";

export type Scene = "好物分享" | "剧情植入" | "直播切片";

export type ScriptInput = {
  scene: Scene;
  productName: string;
  audience: string;
  sellingPoints: string;
  referenceAccount: string;
  tone: string[];
  duration: number;
  conversionGoal: string;
  brandKnowledge: string;
};

export type ScriptOutput = {
  title: string;
  hook: string;
  script: string[];
  shotList: string[];
  captions: string[];
  hashtags: string[];
  retrievedDocs: KnowledgeDoc[];
  scores: {
    overall: number;
    clarity: number;
    personaFit: number;
    conversion: number;
    risk: number;
  };
  risks: string[];
};

const fallbackByScene: Record<Scene, string[]> = {
  好物分享: [
    "先说结论，这个东西不是让你多买一个选择，而是少踩一个坑。",
    "我试了一周，真正有变化的是这个使用场景。",
    "如果你也遇到同样的问题，可以先从这个低成本动作开始。",
  ],
  剧情植入: [
    "冲突先出现：主角因为一个小问题陷入尴尬。",
    "商品作为解决方案自然进入，不直接硬讲参数。",
    "最后用反转收束，让观众记住场景而不是广告感。",
  ],
  直播切片: [
    "开头保留直播间即时问答，制造正在发生的感觉。",
    "中段安排试用、对比或价格锚点，字幕突出关键利益点。",
    "结尾给明确下单理由，同时避免夸大承诺。",
  ],
};

const riskWords = ["全网第一", "100%", "永久", "治愈", "必瘦", "无副作用", "最强"];

export function defaultInput(): ScriptInput {
  return {
    scene: "好物分享",
    productName: "便携挂烫机",
    audience: "刚工作的一二线城市女生，重视通勤形象但不想花太多时间打理衣服",
    sellingPoints: "30秒出蒸汽；可折叠收纳；适合衬衫、连衣裙和西装外套；水箱可拆洗",
    referenceAccount: "参考小红书/抖音上的通勤穿搭达人，语气真实克制，有轻微吐槽感",
    tone: ["真实测评", "轻松口语", "强场景"],
    duration: 45,
    conversionGoal: "引导收藏并点击商品卡",
    brandKnowledge: "品牌主打小户型和租房党友好，价格带199-299元，强调省时、好收纳、颜值干净。",
  };
}

export function retrieveDocs(input: ScriptInput): KnowledgeDoc[] {
  const query = [
    input.scene,
    input.productName,
    input.audience,
    input.sellingPoints,
    input.referenceAccount,
    input.tone.join(" "),
    input.conversionGoal,
    input.brandKnowledge,
  ].join(" ");

  return knowledgeBase
    .map((doc) => {
      const tagScore = doc.tags.reduce((sum, tag) => sum + (query.includes(tag) ? 3 : 0), 0);
      const titleScore = query.includes(doc.title.slice(0, 4)) ? 2 : 0;
      const sceneScore = doc.tags.includes(input.scene) ? 5 : 0;
      const sourceScore = doc.source === "risk" || doc.source === "product" ? 1 : 0;
      return { doc, score: tagScore + titleScore + sceneScore + sourceScore };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.doc);
}

export function generateScript(input: ScriptInput): ScriptOutput {
  const docs = retrieveDocs(input);
  const points = splitPoints(input.sellingPoints);
  const firstPoint = points[0] ?? "核心卖点";
  const secondPoint = points[1] ?? "降低使用成本";
  const tone = input.tone.length ? input.tone.join("、") : "自然口语";
  const sceneLines = fallbackByScene[input.scene];

  const hook =
    input.scene === "剧情植入"
      ? `如果${input.audience.slice(0, 18)}也会遇到这个尴尬，${input.productName}就不是广告道具，而是剧情转折点。`
      : `别再只看参数了，${input.productName}真正有用的是：${firstPoint}。`;

  const script = buildScript(input, points, sceneLines, tone);
  const risks = detectRisks(input, script);
  const scores = scoreOutput(input, points, risks);

  return {
    title: `${input.scene}｜${input.productName} ${input.duration}秒脚本`,
    hook,
    script,
    shotList: buildShotList(input, points),
    captions: [
      `痛点：${input.audience}`,
      `卖点：${firstPoint}`,
      `证据：${secondPoint}`,
      `行动：${input.conversionGoal}`,
    ],
    hashtags: ["#好物分享", "#短视频脚本", `#${input.productName.replace(/\s/g, "")}`, "#种草文案"],
    retrievedDocs: docs,
    scores,
    risks,
  };
}

function splitPoints(value: string): string[] {
  return value
    .split(/[；;，,\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 5);
}

function buildScript(input: ScriptInput, points: string[], sceneLines: string[], tone: string): string[] {
  if (input.scene === "直播切片") {
    return [
      `0-3s 主播提问式开场：“刚才有人问${input.productName}到底值不值，我直接给你看最常用的一步。”`,
      `4-18s 展示真实使用：围绕“${points[0] ?? "核心卖点"}”做现场演示，字幕只保留用户能感知的结果。`,
      `19-32s 补充对比：用“以前/现在”的方式讲清楚${points[1] ?? "节省成本"}，降低理解成本。`,
      `33-${input.duration}s 收口转化：结合${input.conversionGoal}，提示适合的人群和不适合的人群，增强可信度。`,
    ];
  }

  if (input.scene === "剧情植入") {
    return [
      `0-5s 冲突：主角准备出门却被一个小问题卡住，台词保持${tone}。`,
      `6-18s 转折：朋友递出${input.productName}，不要讲参数，先让它解决“${points[0] ?? "眼前问题"}”。`,
      `19-34s 证据：用一个近景动作证明${points[1] ?? "使用门槛低"}，让商品成为剧情的一部分。`,
      `35-${input.duration}s 反转：主角发现真正省下的是时间/情绪成本，结尾自然引到${input.conversionGoal}。`,
    ];
  }

  return [
    `0-3s ${sceneLines[0]} 镜头对准痛点：“我以前以为${input.productName}只是锦上添花，直到我遇到这个场景。”`,
    `4-15s 展示场景：把${input.audience}的高频烦恼说具体，再引出${points[0] ?? "核心卖点"}。`,
    `16-30s 真实测评：用一组前后对比证明${points[1] ?? "体验提升"}，避免只念商品详情页。`,
    `31-${input.duration}s 行动引导：告诉用户什么情况下适合买，什么情况下不用买，最后${input.conversionGoal}。`,
  ];
}

function buildShotList(input: ScriptInput, points: string[]): string[] {
  return [
    `痛点近景：${input.audience.slice(0, 24)}`,
    `产品进入：${input.productName}和使用前状态同框`,
    `证据镜头：${points.slice(0, 2).join(" / ") || "核心卖点演示"}`,
    `转化镜头：商品卡、收藏提示或直播间口播`,
  ];
}

function detectRisks(input: ScriptInput, script: string[]): string[] {
  const text = [input.sellingPoints, input.brandKnowledge, ...script].join(" ");
  const found = riskWords.filter((word) => text.includes(word));
  if (found.length) {
    return [`存在疑似绝对化表达：${found.join("、")}，建议替换成可验证描述。`];
  }
  if (/医美|金融|母婴|保健|药/.test(text)) {
    return ["品类涉及高敏感领域，建议增加证据来源、适用边界和合规复核。"];
  }
  return ["未发现高危绝对化表达，仍建议上线前做人工抽检。"];
}

function scoreOutput(input: ScriptInput, points: string[], risks: string[]) {
  const clarity = clamp(68 + points.length * 6 + (input.productName ? 6 : 0));
  const personaFit = clamp(62 + input.referenceAccount.length / 5 + input.tone.length * 4);
  const conversion = clamp(64 + (input.conversionGoal ? 12 : 0) + points.length * 3);
  const risk = risks[0]?.startsWith("未发现") ? 92 : 66;
  const overall = Math.round(clarity * 0.28 + personaFit * 0.24 + conversion * 0.28 + risk * 0.2);
  return { overall, clarity: Math.round(clarity), personaFit: Math.round(personaFit), conversion: Math.round(conversion), risk };
}

function clamp(value: number) {
  return Math.max(0, Math.min(98, Math.round(value)));
}
