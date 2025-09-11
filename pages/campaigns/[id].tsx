// /pages/campaigns/[id].tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AppointmentModal from "@/components/ui/AppointmentModal";
import { toast } from "sonner";
import Head from "next/head";

export default function CampaignDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const [campaign, setCampaign] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Step 1: 获取活动数据
  useEffect(() => {
    if (!id) return;

    const fetchCampaign = async () => {
      try {
        const res = await fetch(`/api/getCampaign?id=${id}`);
        const data = await res.json();

        if (data.success) {
          setCampaign(data);
        } else {
          toast.error("加载失败：" + data.error);
        }
      } catch (err) {
        toast.error("网络错误，请稍后再试");
      } finally {
        setLoading(false);
      }
    };

    fetchCampaign();
  }, [id]);

  // Step 2: 绑定预约按钮点击
  useEffect(() => {
    if (!loading && campaign?.html) {
      const timer = setTimeout(() => {
        const handler = (e: any) => {
          const btn = document.getElementById("book-now-btn");
          if (btn && btn.contains(e.target)) {
            setShowModal(true);
          }
        };

        document.addEventListener("click", handler);
        return () => document.removeEventListener("click", handler);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [campaign, loading]);

  // Step 3: 提交预约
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

  // Step 4: 加载中
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl text-gray-700">
        ⏳ 正在加载活动页面...
      </div>
    );
  }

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

      {/* 预约弹窗 */}
      <AppointmentModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirm}
      />
    </>
  );
}
