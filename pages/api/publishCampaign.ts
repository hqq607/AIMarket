// /pages/api/publishCampaign.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";
import { renderCampaignHtml, type CampaignJson } from "@/lib/renderCampaignHtml";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // 必须是 Service Role
);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  try {
    // 兼容两种入参：
    // 1) 旧版：直接传 html
    // 2) 新版：传 data(JSON)，由服务端渲染
    const body = req.body || {};
    let html: string | undefined = body.html;

    // 新架构：从 data 渲染
    if (!html && body.data) {
      const data = body.data as CampaignJson;

      // 兜底：把收集的原始字段并入 JSON（防止前端忘并）
      const merged: CampaignJson = {
        heroTitle: data.heroTitle,
        slogan: data.slogan,
        highlightCards: data.highlightCards || [],
        footer: data.footer,
        companyName: data.companyName,
        campaignTitle: data.campaignTitle,
        startDate: data.startDate,
        endDate: data.endDate,
        discount: data.discount,
        address: data.address,
        industry: data.industry,
        style: data.style,
        coverImage: data.coverImage,
      };

      html = renderCampaignHtml(merged);
      // 同时把 merged 持久化，便于二次编辑（可选）
      body._json = merged;
    }

    if (!html) {
      return res.status(400).json({ success: false, error: "HTML 内容缺失（请传 html 或 data）" });
    }

    // 生成 ID
    const campaignId = crypto.randomUUID();

    // —— 抽第一张图片并上传到 Supabase Storage（用作微信分享封面）——
    let coverUrl: string | null = null;
    const m = html.match(/<img[^>]+src="([^">]+)"/i);
    if (m?.[1]) {
      try {
        const resp = await fetch(m[1]);
        if (!resp.ok) throw new Error(`下载图片失败：${resp.status}`);
        const arrayBuf = await resp.arrayBuffer();
        const buffer = Buffer.from(arrayBuf);

        const { error: uploadError } = await supabase
          .storage.from("covers")
          .upload(`${campaignId}.jpg`, buffer, {
            upsert: true,
            contentType: resp.headers.get("content-type") || "image/jpeg",
            cacheControl: "31536000",
          });
        if (uploadError) throw uploadError;

        const { data: pub } = supabase.storage.from("covers").getPublicUrl(`${campaignId}.jpg`);
        coverUrl = pub.publicUrl;
      } catch (e) {
        console.error("封面图保存失败：", e);
      }
    }
    if (!coverUrl) {
      coverUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/covers/default.jpg`;
    }

    // —— 入库 ——（字段名按你的表结构来）
    const { data, error } = await supabase
      .from("campaigns")
      .insert([
        {
          id: campaignId,
          html,
          company_name: body.companyName ?? body.data?.companyName ?? null,
          campaign_title: body.campaignTitle ?? body.data?.campaignTitle ?? null,
          start_date: body.startDate ?? body.data?.startDate ?? null,
          end_date: body.endDate ?? body.data?.endDate ?? null,
          discount: body.discount ?? body.data?.discount ?? null,
          address: body.address ?? body.data?.address ?? null,
          description: body.describe ?? body.data?.slogan ?? null,
          industry: body.industry ?? body.data?.industry ?? null,
          style: body.style ?? body.data?.style ?? null,
          cover_url: coverUrl,
         
        },
      ])
      .select("id")
      .single();

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    return res.status(200).json({ success: true, id: data.id });
  } catch (e: any) {
    return res.status(500).json({ success: false, error: e?.message || "服务器错误" });
  }
}
