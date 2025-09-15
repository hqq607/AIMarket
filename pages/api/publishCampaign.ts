// /pages/api/publishCampaign.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";

// 生产环境 Node 18+ 自带 fetch，如需兼容旧环境再引入 node-fetch
// import fetch from "node-fetch";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // ✅ 必须用 Service Role Key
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

  const campaignId = crypto.randomUUID();

  // 1) 提取第一张 <img>
  let coverUrl: string | null = null;
  const m = html.match(/<img[^>]+src="([^">]+)"/i);

  if (m && m[1]) {
    try {
      const imgUrl = m[1];

      // 建议为微信卡片做个尺寸控制：1200×630（可选裁剪/压缩）
      // 这里直接拿源图
      const resp = await fetch(imgUrl);
      if (!resp.ok) throw new Error(`下载图片失败：${resp.status}`);

      const arrayBuf = await resp.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);

      // 2) 上传到 Supabase Storage
      // 文件名：{campaignId}.jpg（若源不是 jpg 也没关系，微信不挑扩展名，关键是 Content-Type）
      const { error: uploadError } = await supabase.storage
        .from("covers")
        .upload(`${campaignId}.jpg`, buffer, {
          upsert: true,
          contentType: resp.headers.get("content-type") || "image/jpeg",
          cacheControl: "31536000", // 浏览器缓存一年（微信会强缓存；更新建议换文件名或加查询串）
        });

      if (uploadError) throw uploadError;

      // 3) 公开 URL
      const { data: pub } = supabase.storage
        .from("covers")
        .getPublicUrl(`${campaignId}.jpg`);

      coverUrl = pub.publicUrl;
    } catch (e) {
      console.error("封面图保存失败：", e);
    }
  }

  // 没拿到图 → 默认图
  if (!coverUrl) {
    coverUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/covers/default.jpg`;
  }

  // 4) 写入数据库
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
        cover_url: coverUrl, // ✅ 稳定公网直链，供微信卡片抓取
      },
    ])
    .select("id")
    .single();

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  return res.status(200).json({ success: true, id: data.id });
}
