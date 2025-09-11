// /pages/campaigns/[id].tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/router";
import AppointmentModal from "@/components/ui/AppointmentModal";
import { toast } from "sonner";
import Head from "next/head";

export default function CampaignDetailPage({ campaign }: { campaign: any }) {
  const router = useRouter();
  const { id } = router.query;

  const [showModal, setShowModal] = useState(false);

  // Step 1: 预约提交
  const handleConfirm = async (name: string, phone: string) => {
    if (!id || typeof id !== "string") {
      toast.error("❌ 活动 ID 无效，无法预约！");
      return;
    }

    setShowModal(false);

    try {
      const res = await fetch("/api/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          campaignId: id,
          createdAt: new Date().toISOString(),
        }),
      });

      const result = await res.json();
      if (result.success) {
        toast.success("✅ 预约成功！");
      } else {
        toast.error("❌ 预约失败：" + result.error);
      }
    } catch (err) {
      toast.error("❌ 网络错误");
    }
  };

  // Step 2: 判空
  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl text-red-600">
        ❌ 活动不存在
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{campaign.campaign_title || "营销活动"}</title>
        <meta name="description" content={campaign.description || "快来参加我们的活动吧！"} />

        {/* Open Graph / 微信抓取用 */}
        <meta property="og:title" content={campaign.campaign_title || "营销活动"} />
        <meta
          property="og:description"
          content={campaign.description || "快来参加我们的活动吧！"}
        />
        <meta property="og:image" content={campaign.cover_url || "/default-cover.png"} />
        <meta
          property="og:url"
          content={`https://marketing.xiysh.com/campaigns/${campaign.id}`}
        />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      {/* 活动 HTML 页面 */}
      <div dangerouslySetInnerHTML={{ __html: campaign.html || "" }} />

      {/* 预约按钮（你生成 HTML 时需要给按钮加上 id="book-now-btn"） */}
      <button
        id="book-now-btn"
        className="fixed bottom-6 right-6 bg-blue-600 text-white px-6 py-3 rounded-full shadow-lg"
        onClick={() => setShowModal(true)}
      >
        立即预约
      </button>

      {/* 预约弹窗 */}
      <AppointmentModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirm}
      />
    </>
  );
}

// ✅ 服务端渲染，确保微信爬虫能看到 meta 标签
export async function getServerSideProps(context: any) {
  const { id } = context.params;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/getCampaign?id=${id}`
    );
    const data = await res.json();

    if (!data.success) {
      return { props: { campaign: null } };
    }

    return { props: { campaign: data } };
  } catch (err) {
    return { props: { campaign: null } };
  }
}
