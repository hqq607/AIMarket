// /pages/campaigns/[id].tsx
import { GetServerSideProps } from "next";
import Head from "next/head";
import AppointmentModal from "@/components/ui/AppointmentModal";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { createClient } from "@supabase/supabase-js";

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
        {/* ✅ 先写 OG 标签，确保微信第一时间抓到 */}
        <meta property="og:title" content={campaign.campaign_title} />
        <meta
          property="og:description"
          content={campaign.description || "快来参加我们的活动吧！"}
        />
        <meta
          property="og:image"
          content={campaign.cover_url || "https://marketing.xiysh.com/covers/default.jpg"}
        />
        <meta
          property="og:url"
          content={`https://marketing.xiysh.com/campaigns/${campaign.id}`}
        />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />

        {/* 常规 SEO */}
        <title>{campaign.campaign_title}</title>
        <meta
          name="description"
          content={campaign.description || "快来参加我们的活动吧！"}
        />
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

// ✅ SSR 获取活动数据，直接连 Supabase
export const getServerSideProps: GetServerSideProps = async (context) => {
  const id = context.params?.id as string;
  if (!id) return { notFound: true };

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data, error } = await supabase
    .from("campaigns")
    .select("id, campaign_title, description, cover_url, html")
    .eq("id", id)
    .single();

  if (error || !data) {
    return { notFound: true };
  }

  return { props: { campaign: data } };
};
