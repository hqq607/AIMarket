// /pages/api/wechat-signature.ts
import type { NextApiRequest, NextApiResponse } from "next";
import crypto from "crypto";

let cachedToken: { access_token: string; expires_at: number } | null = null;
let cachedTicket: { ticket: string; expires_at: number } | null = null;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { url } = req.query;
    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "缺少 url 参数" });
    }

    const appId = process.env.WECHAT_APP_ID!;
    const appSecret = process.env.WECHAT_APP_SECRET!;

    // 1. 获取 access_token
    if (!cachedToken || Date.now() > cachedToken.expires_at) {
      const tokenRes = await fetch(
        `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${appId}&secret=${appSecret}`
      );
      const tokenJson = await tokenRes.json();
      if (!tokenJson.access_token) {
        return res.status(500).json({ error: "获取 access_token 失败", detail: tokenJson });
      }
      cachedToken = {
        access_token: tokenJson.access_token,
        expires_at: Date.now() + (tokenJson.expires_in - 60) * 1000, // 提前60s过期
      };
    }

    // 2. 获取 jsapi_ticket
    if (!cachedTicket || Date.now() > cachedTicket.expires_at) {
      const ticketRes = await fetch(
        `https://api.weixin.qq.com/cgi-bin/ticket/getticket?access_token=${cachedToken.access_token}&type=jsapi`
      );
      const ticketJson = await ticketRes.json();
      if (!ticketJson.ticket) {
        return res.status(500).json({ error: "获取 jsapi_ticket 失败", detail: ticketJson });
      }
      cachedTicket = {
        ticket: ticketJson.ticket,
        expires_at: Date.now() + (ticketJson.expires_in - 60) * 1000,
      };
    }

    const jsapi_ticket = cachedTicket.ticket;

    // 3. 生成签名
    const nonceStr = Math.random().toString(36).substr(2, 15);
    const timestamp = Math.floor(Date.now() / 1000);

    const stringToSign = `jsapi_ticket=${jsapi_ticket}&noncestr=${nonceStr}&timestamp=${timestamp}&url=${url}`;
    const signature = crypto.createHash("sha1").update(stringToSign).digest("hex");

    return res.status(200).json({
      appId,
      timestamp,
      nonceStr,
      signature,
    });
  } catch (err) {
    console.error("生成微信签名失败", err);
    return res.status(500).json({ error: "服务器内部错误" });
  }
}
