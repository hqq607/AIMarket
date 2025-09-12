// /pages/campaigns/[id].tsx
import { GetServerSideProps } from "next";
import Head from "next/head";
import AppointmentModal from "@/components/ui/AppointmentModal";
import { useState, useEffect } from "react";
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

  useEffect(() => {
    const btn = document.getElementById("book-now-btn");
    if (!btn) return;
    const handler = () => setShowModal(true);
    btn.addEventListener("click", handler);
    return () => btn.removeEventListener("click", handler);
  }, [campaign]);

  const handleConfirm = async (name: string, phone: string) => {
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
      if (result.success) toast.success("✅ 预约成功！");
      else toast.error("❌ 预约失败：" + result.error);
    } catch {
      toast.error("❌ 网络错误");
    }
  };

  if (!campaign) {
    return <div className="text-center text-red-600 py-20">❌ 活动不存在</div>;
  }

  return (
    <>
      <Head>
        <title>{campaign.campaign_title}</title>
        <meta name="description" content={campaign.description || "快来参加我们的活动吧！"} />

        {/* ✅ 这些 meta 将直接写在 HTML 源码，微信能抓到 */}
        <meta property="og:title" content={campaign.campaign_title} />
        <meta property="og:description" content={campaign.description || "快来参加我们的活动吧！"} />
        <meta property="og:image" content={campaign.cover_url || "https://marketing.xiysh.com/default-cover.png"} />
        <meta property="og:url" content={`https://marketing.xiysh.com/campaigns/${campaign.id}`} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <div dangerouslySetInnerHTML={{ __html: campaign.html || "" }} />

      <AppointmentModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirm}
      />
    </>
  );
}

// ✅ SSR 获取活动数据
export const getServerSideProps: GetServerSideProps = async (context) => {
  const id = context.params?.id as string;
  if (!id) return { notFound: true };

  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://marketing.xiysh.com";
    const res = await fetch(`${baseUrl}/api/getCampaign?id=${id}`);
    const data = await res.json();

    if (!data.success) return { notFound: true };

    return { props: { campaign: data } };
  } catch {
    return { notFound: true };
  }
};
