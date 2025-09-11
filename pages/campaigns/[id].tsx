// /pages/campaigns/[id].tsx
import { GetServerSideProps } from "next";
import Head from "next/head";
import { useState, useEffect } from "react";
import AppointmentModal from "@/components/ui/AppointmentModal";
import { toast } from "sonner";

type Campaign = {
  id: string;
  campaign_title?: string;
  description?: string;
  cover_url?: string;
  html?: string;
};

export default function CampaignDetailPage({ campaign }: { campaign: Campaign }) {
  const [showModal, setShowModal] = useState(false);

  // Step 1: 绑定预约按钮点击
  useEffect(() => {
    const btn = document.getElementById("book-now-btn");
    if (!btn) return;

    const handler = () => setShowModal(true);
    btn.addEventListener("click", handler);

    return () => btn.removeEventListener("click", handler);
  }, [campaign]);

  // Step 2: 提交预约
  const handleConfirm = async (name: string, phone: string) => {
    if (!campaign?.id) {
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
          campaignId: campaign.id,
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
        <meta
          name="description"
          content={campaign.description || "快来参加我们的活动吧！"}
        />

        {/* Open Graph / 微信分享用 */}
        <meta property="og:title" content={campaign.campaign_title || "营销活动"} />
        <meta
          property="og:description"
          content={campaign.description || "快来参加我们的活动吧！"}
        />
        <meta
          property="og:image"
          content={campaign.cover_url || "/default-cover.png"}
        />
        <meta
          property="og:url"
          content={`https://marketing.xiysh.com/campaigns/${campaign.id}`}
        />
        <meta property="og:type" content="website" />

        {/* Twitter 分享卡片 */}
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      {/* 活动 HTML 页面 */}
      <div dangerouslySetInnerHTML={{ __html: campaign.html || "" }} />

      {/* 预约弹窗 */}
      <AppointmentModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirm}
      />
    </>
  );
}

// ✅ 服务端渲染，保证微信爬虫能拿到 meta 信息
export const getServerSideProps: GetServerSideProps = async (context) => {
  const id = context.params?.id;

  if (!id || typeof id !== "string") {
    return { notFound: true };
  }

  try {
    // ✅ 区分本地和线上
    const baseUrl = process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}` // 线上环境
      : "http://localhost:3000";           // 本地环境

    const res = await fetch(`${baseUrl}/api/getCampaign?id=${id}`);
    const data = await res.json();

    if (!data.success) {
      return { notFound: true };
    }

    return { props: { campaign: data } };
  } catch (err) {
    return { notFound: true };
  }
};
