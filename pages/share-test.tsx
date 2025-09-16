// pages/share-test.tsx
import { useEffect } from "react";
import Head from "next/head";

declare global {
  interface Window {
    wx: any;
  }
}

type ShareProps = {
  title: string;
  desc: string;
  image: string;
  url: string;
};

export async function getServerSideProps() {
  return {
    props: {
      title: "调试测试标题",
      desc: "这是微信分享卡片调试页面",
      image:
        "https://yrjfzxcdixpdhpyduzth.supabase.co/storage/v1/object/public/covers/59f69919-28b2-4ac1-80fc-f35e627a7486.jpg",
      url: "https://marketing.xiysh.com/share-test",
    },
  };
}

export default function ShareTest({ title, desc, image, url }: ShareProps) {
  useEffect(() => {
    async function initWeChat() {
      try {
        const res = await fetch("https://api.xiysh.com/wechat-signature", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: window.location.href.split("#")[0] }),
        });
        const data = await res.json();

        window.wx.config({
          debug: false,
          appId: data.appId,
          timestamp: data.timestamp,
          nonceStr: data.nonceStr,
          signature: data.signature,
          jsApiList: ["updateAppMessageShareData", "updateTimelineShareData"],
        });

        window.wx.ready(() => {
          window.wx.updateAppMessageShareData({
            title,
            desc,
            link: url,
            imgUrl: image,
          });
          window.wx.updateTimelineShareData({
            title,
            link: url,
            imgUrl: image,
          });
        });
      } catch (err) {
        console.error("JSSDK init failed", err);
      }
    }

    initWeChat();
  }, [title, desc, image, url]);

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={image} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
      </Head>

      <main style={{ padding: "40px", textAlign: "center" }}>
        <h1>{title}</h1>
        <p>{desc}</p>
        <img src={image} alt="分享封面图" width="300" />
      </main>

      {/* 引入微信 JSSDK */}
      <script src="https://res.wx.qq.com/open/js/jweixin-1.6.0.js"></script>
    </>
  );
}
