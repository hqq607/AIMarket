"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import CampaignTemplate from "@/components/CampaignTemplate";
import { toast } from "sonner";
import { useRouter } from "next/router";

export default function PreviewPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const payload = localStorage.getItem("pendingData");
    if (!payload) {
      router.replace("/");
      return;
    }

    const generate = async () => {
      try {
        const res = await fetch("/api/generateReport", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
        });
        const result = await res.json();
        if (result.success) {
          setData({ ...JSON.parse(payload), ...result.data });
        } else {
          toast.error("生成失败：" + result.error);
        }
      } catch {
        toast.error("网络错误");
      } finally {
        setLoading(false);
      }
    };

    generate();
  }, []);

  if (loading) return <div className="text-center py-20">⏳ 正在生成...</div>;
  if (!data) return <div className="text-center py-20 text-red-500">❌ 数据缺失</div>;

  return (
    <div className="min-h-screen">
      <CampaignTemplate data={data} />

      <div className="flex justify-center mt-10">
  
        <Button
          className="bg-blue-600 text-white text-lg px-8 py-3 rounded-full"
          onClick={async () => {
            try {
              const res = await fetch("/api/publishCampaign", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                // 直接把 JSON 发给后端，后端渲染成 HTML
                body: JSON.stringify({ data }),
              });
              const result = await res.json();
              if (result.success) {
                toast.success("✅ 发布成功！");
                localStorage.removeItem("pendingData");
                router.push(`/campaigns/${result.id}`);
              } else {
                toast.error("发布失败：" + result.error);
              }
            } catch {
              toast.error("网络错误");
            }
          }}
        >
          📢 发布活动页
        </Button>


      </div>
    </div>
  );
}
