// /components/CampaignTemplate.tsx
"use client";

import React from "react";

type CampaignData = {
  heroTitle: string;
  slogan: string;
  highlightCards: { icon: string; title: string; desc: string }[];
  footer: string;
  companyName: string;
  campaignTitle: string;
  startDate: string;
  endDate: string;
  discount: string;
  address: string;
};

export default function CampaignTemplate({ data }: { data: CampaignData }) {
  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Hero */}
      <div className="relative mb-8">
        <img
          src="https://picsum.photos/seed/marketing/900/400"
          className="w-full rounded-xl shadow"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center bg-black/40 px-4">
          <div className="text-lg font-semibold drop-shadow">{data.companyName}</div>
          <div className="text-3xl font-bold mt-2 drop-shadow-lg">🔥 {data.campaignTitle}</div>
          <div className="text-2xl text-red-300 mt-1 font-bold drop-shadow">🎁 {data.discount}</div>
        </div>
      </div>

      {/* 活动信息 */}
      <div className="bg-white shadow rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">📅 活动信息</h2>
        <ul className="space-y-2 text-gray-700">
          <li>🕒 时间：{data.startDate} 至 {data.endDate}</li>
          <li>📍 地址：{data.address}</li>
          <li>💡 描述：{data.slogan}</li>
        </ul>
      </div>

      {/* 亮点卡片 */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {data.highlightCards.map((card, i) => (
          <div key={i} className="bg-white rounded-xl shadow p-6 text-center">
            <div className="text-3xl">{card.icon}</div>
            <h3 className="font-semibold mt-2">{card.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* 页脚 */}
      <footer className="text-center text-sm text-gray-500">
        {data.footer} · Powered by 爆文小智
      </footer>
    </div>
  );
}
