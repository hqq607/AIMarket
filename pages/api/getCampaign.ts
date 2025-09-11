// /pages/api/getCampaign.ts
import { createClient } from "@supabase/supabase-js";
import type { NextApiRequest, NextApiResponse } from "next";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || typeof id !== "string") {
    return res.status(400).json({ success: false, error: "缺少或非法 ID" });
  }

  const { data, error } = await supabase
    .from("campaigns")
    .select("id, campaign_title, description, cover_url, html")
    .eq("id", id)
    .single();

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  if (!data) {
    return res.status(404).json({ success: false, error: "活动不存在" });
  }

  return res.status(200).json({ success: true, ...data });
}
