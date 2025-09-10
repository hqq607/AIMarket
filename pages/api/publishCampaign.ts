// /pages/api/publishCampaign.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";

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

  // ✅ 提取第一张图片作为封面图
  let coverUrl: string | null = null;
  const match = html.match(/<img[^>]+src="([^">]+)"/i);
  if (match && match[1]) {
    coverUrl = match[1];
  }

  const { data, error } = await supabase
    .from("campaigns")
    .insert([
      {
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
        cover_url: coverUrl, // ✅ 存储封面图
      },
    ])
    .select("id")
    .single();

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  return res.status(200).json({ success: true, id: data.id });
}
