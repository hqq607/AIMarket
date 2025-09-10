"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AppointmentModal from "@/components/ui/AppointmentModal";
import { toast } from "sonner";

export default function CampaignDetailPage() {
  const router = useRouter();
  const { id } = router.query; // ✅ 活动 ID 来自 URL 参数

  const [html, setHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Step 1: 获取活动 HTML 页面内容
  useEffect(() => {
    if (!id) return;

    const fetchCampaign = async () => {
      try {
        const res = await fetch(`/api/getCampaign?id=${id}`);
        const data = await res.json();

        if (data.success) {
          setHtml(data.html);
        } else {
          setHtml(`<div class="text-red-600 text-center py-20">加载失败：${data.error}</div>`);
        }
      } catch (err) {
        setHtml(`<div class="text-red-600 text-center py-20">网络错误，请稍后再试。</div>`);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaign();
  }, [id]);

  // Step 2: 监听预约按钮点击
useEffect(() => {
  if (!loading && html) {
    const timer = setTimeout(() => {
      const handler = (e: any) => {
        const btn = document.getElementById("book-now-btn");
        if (btn && btn.contains(e.target)) {
          setShowModal(true); // ✅ 正式活动页才能预约
        }
      };

      document.addEventListener("click", handler);
      return () => document.removeEventListener("click", handler);
    }, 300);

    return () => clearTimeout(timer);
  }
}, [html, loading]);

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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          phone,
          campaignId: id, // ✅ 传递活动 ID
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

  // Step 4: 加载中状态
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl text-gray-700">
        ⏳ 正在加载活动页面...
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* 活动 HTML 页面 */}
      <div dangerouslySetInnerHTML={{ __html: html || "" }} />

      {/* 弹窗预约组件 */}
      <AppointmentModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
