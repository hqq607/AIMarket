// /lib/renderCampaignHtml.ts
type Highlight = { icon: string; title: string; desc: string };

export type CampaignJson = {
  heroTitle: string;
  slogan: string;
  highlightCards: Highlight[];
  footer: string;
  // 原始收集字段（用于渲染）
  companyName: string;
  campaignTitle: string;
  startDate: string;
  endDate: string;
  discount: string;
  address: string;
  industry?: string;
  style?: string; // “极简风/科技未来/可爱卡通/...” 可选
  coverImage?: string; // 若前端已挑好封面，可传入覆盖
};

const HERO_IMAGES: Record<string, string[]> = {
  "汽车运输": [
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200",
    "https://images.unsplash.com/photo-1483721310020-03333e577078?q=80&w=1200",
  ],
  "餐饮小吃": [
    "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200",
  ],
  "IT科技": [
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200",
    "https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1200",
  ],
  "医疗健康": [
    "https://images.unsplash.com/photo-1581594549595-35f6f9e3f9f1?q=80&w=1200",
    "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?q=80&w=1200",
  ],
  "__default": [
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200",
    "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?q=80&w=1200",
  ],
};

function pickHeroImage(industry?: string, coverImage?: string) {
  if (coverImage) return coverImage;
  const list = HERO_IMAGES[industry || ""] || HERO_IMAGES.__default;
  return list[Math.floor(Math.random() * list.length)];
}

function cssByStyle(style?: string) {
  switch (style) {
    case "极简风":
      return `
      body{background:#ffffff;color:#333;font-family:ui-sans-serif,system-ui;}
      .btn{background:#000;color:#fff;border-radius:9999px;padding:10px 18px;font-weight:600;}
      `;
    case "科技未来":
      return `
      body{background:#0f172a;color:#60a5fa;font-family:Orbitron,ui-sans-serif;}
      .card{background:#0b1220;border:1px solid #1f2a44;}
      .btn{background:linear-gradient(90deg,#3b82f6,#06b6d4);color:#fff;border-radius:9999px;padding:10px 18px;font-weight:700;}
      `;
    case "可爱卡通":
      return `
      body{background:#fff0f6;color:#ec4899;font-family:"Chalkboard SE",ui-sans-serif;}
      .btn{background:#f472b6;color:#fff;border-radius:9999px;padding:10px 18px;font-weight:700;}
      `;
    case "商务正式":
      return `
      body{background:#f1f5f9;color:#1e293b;font-family:Inter,ui-sans-serif;}
      .card{background:#fff;border:1px solid #cbd5e1;}
      .btn{background:#1e293b;color:#fff;border-radius:8px;padding:10px 18px;font-weight:600;}
      `;
    default:
      return `
      body{background:#ecfdf5;color:#065f46;font-family:"Noto Sans",ui-sans-serif;}
      .card{background:#ffffff;border:1px solid #e2e8f0;}
      .btn{background:#10b981;color:#fff;border-radius:9999px;padding:10px 18px;font-weight:700;}
      `;
  }
}

export function renderCampaignHtml(data: CampaignJson) {
  const hero = pickHeroImage(data.industry, data.coverImage);
  const css = cssByStyle(data.style);
  const cardsHtml = (data.highlightCards || []).slice(0, 3).map(c => `
    <div class="card rounded-xl shadow p-6 text-center">
      <div style="font-size:28px">${c.icon || "✨"}</div>
      <h3 style="margin-top:8px;font-weight:600">${c.title || ""}</h3>
      <p style="margin-top:6px;color:#64748b;font-size:14px">${c.desc || ""}</p>
    </div>
  `).join("");

  return `<!DOCTYPE html>
  <html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${data.heroTitle || data.campaignTitle || "营销活动"}</title>
    <style>
      *{box-sizing:border-box}
      img{max-width:100%;display:block}
      .container{max-width:960px;margin:0 auto;padding:16px}
      .shadow{box-shadow:0 10px 30px rgba(0,0,0,.12)}
      .rounded-xl{border-radius:16px}
      ${css}
    </style>
  </head>
  <body>
    <main class="container">
      <!-- Hero -->
      <div class="relative rounded-xl shadow" style="position:relative;overflow:hidden;margin-bottom:24px">
        <img src="${hero}" alt="cover"/>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;background:rgba(0,0,0,.35);padding:16px;">
          <div style="font-weight:600;text-shadow:0 1px 2px rgba(0,0,0,.6)">${data.companyName}</div>
          <div style="font-size:28px;font-weight:800;margin-top:8px;text-shadow:0 1px 3px rgba(0,0,0,.65)">🔥 ${data.campaignTitle}</div>
          <div style="font-size:20px;margin-top:6px;font-weight:800;text-shadow:0 1px 3px rgba(0,0,0,.65)">🎁 ${data.discount}</div>
        </div>
      </div>

      <!-- 活动信息 -->
      <section class="card rounded-xl shadow" style="padding:20px;margin-bottom:24px">
        <h2 style="font-size:18px;font-weight:800;margin:0 0 12px">📅 活动信息</h2>
        <ul style="list-style:none;padding:0;margin:0;color:#334155">
          <li style="margin:6px 0">🕒 时间：${data.startDate} 至 ${data.endDate}</li>
          <li style="margin:6px 0">📍 地址：${data.address}</li>
          <li style="margin:6px 0">💡 描述：${data.slogan}</li>
        </ul>
      </section>

      <!-- 亮点 -->
      <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:28px">
        ${cardsHtml}
      </section>

      <!-- 预约按钮（供外层监听） -->
      <div style="text-align:center;margin-top:28px">
        <button id="book-now-btn" class="btn">🐾 点击立即预约</button>
      </div>

      <!-- 页脚 -->
      <footer style="text-align:center;color:#64748b;font-size:12px;margin-top:28px">
        ${data.footer || "爆文小智 · 用 AI 成就你的营销创意"}
      </footer>
    </main>
  </body>
  </html>`;
}
