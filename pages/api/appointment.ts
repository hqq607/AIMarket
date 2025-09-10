// /pages/api/submitAppointment.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const { name, phone, campaignId, createdAt } = req.body;

  if (!name || !phone || !campaignId) {
    return res.status(400).json({ success: false, error: "缺少必要参数" });
  }

  const { error } = await supabase.from("appointments").insert([
    {
      name,
      phone,
      campaign_id: campaignId,
      created_at: createdAt,
    },
  ]);

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  return res.status(200).json({ success: true });
}