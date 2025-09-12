"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AppointmentModal from "@/components/ui/AppointmentModal";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiFetch } from "@/lib/fetcher";

export default function PreviewPage() {
  const [html, setHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [pendingData, setPendingData] = useState<any>(null);
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const router = useRouter();

  // Step1：加载页面 + 生成 HTML
  useEffect(() => {
    const payload = localStorage.getItem("pendingData");
    if (!payload) {
      router.replace("/");
      return;
    }

    const parsed = JSON.parse(payload);
    setPendingData(parsed);

    const generate = async () => {
      try {
        const res = await apiFetch("/api/generateReport", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        });

        const data = await res.json();
        if (data.success) {
          setHtml(data.html);
        } else {
          setHtml(`<div class="text-red-600 text-center py-20">生成失败：${data.error}</div>`);
        }
      } catch (err) {
        setHtml(`<div class="text-red-600 text-center py-20">请求失败，请稍后再试。</div>`);
      } finally {
        setLoading(false);
      }
    };

    generate();
  }, []);

  // Step2：延迟绑定预约按钮
  useEffect(() => {
    if (!loading && html) {
      const timer = setTimeout(() => {
        const handler = (e: any) => {
          const btn = document.getElementById("book-now-btn");
          if (btn && btn.contains(e.target)) {
            if (!campaignId) {
              toast.warning("请先点击下方【发布活动页】，发布后才能预约！");
              return;
            }
            setShowModal(true);
          }
        };

        document.addEventListener("click", handler);
        return () => document.removeEventListener("click", handler);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [html, loading, campaignId]);

  // Step3：提交预约
  const handleConfirm = async (name: string, phone: string) => {
    if (!campaignId) {
      toast.error("活动尚未发布，无法预约！");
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
          campaignId,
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

  // Step4：发布活动
  const handlePublish = async () => {
    if (!pendingData || !html) return toast.error("数据缺失，无法发布");

    setPublishing(true);
    try {
      const res = await fetch("/api/publishCampaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...pendingData,
          html,
        }),
      });

      const result = await res.json();
      if (result.success) {
        setCampaignId(result.id);
        toast.success("✅ 活动发布成功！正在跳转...");
        setTimeout(() => {
          localStorage.removeItem("pendingData");
          router.push(`/campaigns/${result.id}`);
        }, 1500);
      } else {
        toast.error("❌ 发布失败：" + result.error);
      }
    } catch (err) {
      toast.error("❌ 网络错误");
    } finally {
      setPublishing(false);
    }
  };

  // Step5：加载中页面
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl text-gray-700">
        ⏳ 正在生成页面，请稍等...
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* 活动 HTML 页面 */}
      <div dangerouslySetInnerHTML={{ __html: html || "" }} />

      {/* 发布按钮 */}
      <div className="mt-10 flex justify-center">
        <Button
          className="bg-blue-600 text-white text-lg px-8 py-3 rounded-full"
          onClick={handlePublish}
          disabled={publishing}
        >
          {publishing ? "🚀 正在发布..." : "📢 发布活动页"}
        </Button>
      </div>

      {/* 弹窗预约 */}
      <AppointmentModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
