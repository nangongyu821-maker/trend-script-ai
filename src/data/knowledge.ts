export type KnowledgeDoc = {
  id: string;
  title: string;
  source: "platform" | "creator" | "product" | "risk";
  tags: string[];
  content: string;
};

export const knowledgeBase: KnowledgeDoc[] = [
  {
    id: "platform-good-share",
    title: "抖音好物分享脚本结构",
    source: "platform",
    tags: ["好物分享", "种草", "转化", "短视频"],
    content:
      "前3秒先给痛点或反常识结论，中段用1个真实使用场景验证卖点，结尾给低门槛行动指令。避免堆参数，优先把参数翻译成用户收益。",
  },
  {
    id: "creator-persona",
    title: "达人风格约束",
    source: "creator",
    tags: ["达人", "人设", "粉丝", "个性化"],
    content:
      "脚本要保留达人的口头禅、镜头节奏和粉丝关系。强人设达人适合第一人称经验表达，专业型达人适合测试对比表达，陪伴型达人适合日常场景表达。",
  },
  {
    id: "live-slice",
    title: "直播切片高转化要素",
    source: "platform",
    tags: ["直播切片", "带货", "转化"],
    content:
      "直播切片需要保留即时感，优先截取问题、试用、价格锚点、库存提醒四类片段。脚本应给出字幕重点和剪辑节奏，而不是只输出口播稿。",
  },
  {
    id: "plot-placement",
    title: "剧情植入脚本要点",
    source: "creator",
    tags: ["剧情植入", "反转", "短剧"],
    content:
      "剧情植入适合先建立冲突，再让商品成为解决冲突的道具。植入点要自然，避免角色突然讲解商品参数，结尾用反转或情绪释放增强记忆点。",
  },
  {
    id: "risk-claims",
    title: "营销合规风险",
    source: "risk",
    tags: ["合规", "风险", "广告法", "夸张"],
    content:
      "生成内容需要规避绝对化承诺，如全网第一、永久有效、100%治愈、必瘦、无副作用等。涉及食品、医美、金融、母婴品类时需要更严格的证据和免责声明。",
  },
  {
    id: "evaluation",
    title: "脚本质量评测维度",
    source: "product",
    tags: ["评测", "A/B", "指标", "模型效果"],
    content:
      "离线评测看内容可用率、人设一致性、卖点覆盖率、合规风险和人工修改率；线上评测看生成到发布转化率、脚本采用率、3秒留存、完播率和成交转化。",
  },
];
