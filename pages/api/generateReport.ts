// /pages/api/generateReport.ts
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
你是一位营销文案专家，请严格输出 JSON，不要写 HTML。字段如下：
{
  "heroTitle": "页面主标题",
  "slogan": "一句吸引人的宣传语",
  "highlightCards": [
    {"icon": "🌟", "title": "亮点1", "desc": "一句简短描述"},
    {"icon": "🎯", "title": "亮点2", "desc": "一句简短描述"},
    {"icon": "💖", "title": "亮点3", "desc": "一句简短描述"}
  ],
  "footer": "一句结尾口号"
}

约束：
- 不得生成 JSON 以外的内容
- 优惠力度必须使用 ${discount}，不能编造
- 活动信息：${companyName}, ${campaignTitle}, ${startDate} 至 ${endDate}, 地址：${address}, 描述：${describe}
- 行业类别：${industry}
- 视觉风格：${style}
`;

  try {
    const response = await fetch("https://ark.cn-beijing.volces.com/api/v3/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.DOUBAO_API_KEY}`,
      },
      body: JSON.stringify({
        model: "ep-20250915100945-vkrq5",
        messages: [
          { role: "system", content: "你是一个营销文案 JSON 生成器" },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
        max_tokens: 1024,
      }),
    });

    const raw = await response.text();
    console.log("🔥 豆包原始返回：", raw.slice(0, 200));

    let data;
    try {
      data = JSON.parse(raw);
    } catch (err) {
      return res.status(500).json({ success: false, error: "解析 JSON 失败: " + raw.slice(0, 80) });
    }

    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      return res.status(500).json({ success: false, error: "豆包未返回内容" });
    }

    let jsonData;
    try {
      jsonData = JSON.parse(content);
    } catch (e) {
      return res.status(500).json({ success: false, error: "返回内容不是有效 JSON: " + content });
    }

    return res.status(200).json({ success: true, data: jsonData });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "请求失败" });
  }
}
