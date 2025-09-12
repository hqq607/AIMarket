// /pages/api/publishCampaign.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import fetch from "node-fetch"; // 确保安装 node-fetch

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const {
    html,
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

  if (!html) {
    return res.status(400).json({ success: false, error: "HTML 内容缺失" });
  }

  // ✅ 生成活动 ID（作为图片文件名）
  const campaignId = crypto.randomUUID();

  // ✅ 提取第一张图片
  let coverUrl: string | null = null;
  const match = html.match(/<img[^>]+src="([^">]+)"/i);
  if (match && match[1]) {
    try {
      const imgUrl = match[1];
      const response = await fetch(imgUrl);
      if (!response.ok) throw new Error("下载图片失败");

      const buffer = Buffer.from(await response.arrayBuffer());
      const saveDir = path.join(process.cwd(), "public", "covers");

      // 确保目录存在
      if (!fs.existsSync(saveDir)) {
        fs.mkdirSync(saveDir, { recursive: true });
      }

      const filePath = path.join(saveDir, `${campaignId}.jpg`);
      fs.writeFileSync(filePath, buffer);

      // 存储为线上可访问的 URL
      coverUrl = `https://marketing.xiysh.com/covers/${campaignId}.jpg`;
    } catch (err) {
      console.error("⚠️ 封面图保存失败：", err);
    }
  }

  // ✅ 存数据库
  const { data, error } = await supabase
    .from("campaigns")
    .insert([
      {
        id: campaignId,
        html,
        company_name: companyName || null,
        campaign_title: campaignTitle || null,
        start_date: startDate || null,
        end_date: endDate || null,
        discount: discount || null,
        address: address || null,
        description: describe || null,
        industry: industry || null,
        style: style || null,
        cover_url: coverUrl, // 用我们保存的静态图 URL
      },
    ])
    .select("id")
    .single();

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  return res.status(200).json({ success: true, id: data.id });
}
