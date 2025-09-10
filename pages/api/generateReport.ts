// pages/api/generateReport.ts

import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const {
    companyName,
    campaignTitle,
    startDate,
    endDate,
    discount,
    address,
    describe,
    industry,
    style,
  } = req.body;

const prompt = `
你是一位顶尖网页设计师，请为如下“营销活动信息”生成一段 ✨适合微信转发的高质量 HTML 页面代码 ✨，要求如下：

📌 页面结构：
- 使用卡片式布局 + 居中排版 + 层次清晰（Hero区 / 活动信息 / 亮点服务 / 页脚）
- 所有内容使用 Tailwind CSS 控制样式，具备圆角、阴影、动画、emoji 点缀、响应式
- 页面无需解释，仅返回完整 HTML 字符串（含 <html> 和 <style>）

📌 Hero 区域（重点）：
- 使用与【行业类别】和【活动项目】语义匹配的图（来自 picsum.photos，随机选择 id）
- 图片右边叠加：公司名称、活动项目、优惠力度（样式如海报，视觉吸引）
- 文字居中，白色描边 + 阴影以增强可读性
- 图片大小居右边
- 示例结构建议：

<div class="relative">
  <img src="https://picsum.photos/id/1024/900/400" class="w-full rounded-xl shadow" />
  <div class="absolute inset-0 flex flex-col items-center justify-center text-white text-center backdrop-blur-sm bg-black/30 px-4">
    <div class="text-lg font-semibold drop-shadow">🏢 ${companyName}</div>
    <div class="text-3xl font-bold mt-2 drop-shadow-lg">🔥 ${campaignTitle}</div>
    <div class="text-2xl text-red-300 mt-1 font-bold drop-shadow">🎁 ${discount}</div>
  </div>
</div>

📌 活动信息区：
- 展示活动时间 / 地址 / 行业 / 优惠，不允许生成其他无关优惠内容

📌 三张服务亮点卡片（服务介绍）：
- 3 张卡片布局，每张含图标、标题、描述，统一风格
- 示例：🌟 专业团队｜🎯 精准服务｜💖 顾客至上

📌 页脚：
- 展示一句口号 + 版权信息，注意风格统一

📌 请严格根据以下【视觉风格】字段为Hero页面设置背景、字体、按钮颜色等（务必加 <style> 标签）：

- 极简风：
  body { background: #ffffff; color: #333333; font-family: sans-serif; }
  .btn { background: #000000; color: #ffffff; }

- 创意手绘：
  body { background: #fff8dc; color: #0d47a1; font-family: "Comic Sans MS", cursive; }
  h1, h2 { font-style: italic; }

- 科技未来：
  body { background: #0f172a; color: #60a5fa; font-family: "Orbitron", sans-serif; }
  .btn { background: linear-gradient(to right, #3b82f6, #06b6d4); }

- 古典庄重：
  body { background: #fdf6ec; color: #a52a2a; font-family: "Georgia", serif; }
  h1 { color: #800000; }

- 年轻潮流：
  body { background: #fef08a; color: #111111; font-family: "Fredoka", sans-serif; }
  h1 { font-size: 2.5rem; font-weight: bold; }

- 商务正式：
  body { background: #f1f5f9; color: #1e293b; font-family: "Inter", sans-serif; }
  .card { background: #ffffff; border: 1px solid #cbd5e1; }

- 可爱卡通：
  body { background: #fff0f6; color: #ec4899; font-family: "Chalkboard SE", sans-serif; }
  .btn { background: #f472b6; color: white; border-radius: 9999px; }

- 自然清新：
  body { background: #ecfdf5; color: #065f46; font-family: "Noto Sans", sans-serif; }
  h1, h2 { color: #047857; }

📌 活动信息（请根据这些内容填充页面）：
- 公司名称：${companyName}
- 活动项目：${campaignTitle}
- 活动时间：${startDate} 至 ${endDate}
- 优惠力度：${discount}
- 地址：${address}
- 描述：${describe}
- 行业类别：${industry}
- 视觉风格：${style}

📌 严格要求：
- 所有优惠内容只能使用提供的【discount】，禁止自创或杜撰其他促销语
- 图片必须来自 picsum.photos，例如：https://picsum.photos/id/1033/800/400
- 不生成任何预约按钮，我们后端会自动注入
- 最终返回一段完整 HTML 字符串（无需说明）
`;



  try {
    const response = await fetch("https://ark.cn-beijing.volces.com/api/v3/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.DOUBAO_API_KEY}`, // 请在 .env.local 中设置
      },
      body: JSON.stringify({
        model: "ep-20250905110232-ztjf2", // 或 glm-3-turbo
        messages: [
          { role: "system", content: "你是一个会写 HTML 营销活动页的设计大师。" },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
        max_tokens: 8192, // 避免内容截断
        tpo_p:0.95,
        stop: ["</html>"],

      }),
    });

    const raw = await response.text(); // 防止非标准 JSON 崩溃
    console.log("🔥 豆包原始返回：", raw.slice(0, 300)); // 只打印前300字符避免日志爆炸

    let data;
    try {
      data = JSON.parse(raw);
    } catch (err) {
      return res.status(500).json({
        success: false,
        error: "豆包返回内容不是 JSON 格式：" + raw.slice(0, 100),
      });
    }

    let html = data?.choices?.[0]?.message?.content;

    if (!html) {
      return res.status(500).json({ success: false, error: "豆包未返回 HTML 内容" });
    }

    // ✅ 强制追加预约按钮（避免生成失败时缺失）
    const bookNowBtn = `
  <div style="text-align:center; margin-top: 40px;">
    <button id="book-now-btn"
      style="background: linear-gradient(to right, #4f46e5, #6366f1); color: white; font-weight: bold; font-size: 20px; padding: 12px 28px; border-radius: 9999px; box-shadow: 0 5px 20px rgba(0,0,0,0.2); cursor: pointer;">
      🐾 点击立即预约
    </button>
  </div>
`;

    html += bookNowBtn;

    return res.status(200).json({ success: true, html });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "请求失败" });
  }
}
