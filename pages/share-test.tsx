// pages/share-test.tsx
import Head from "next/head";

export default function ShareTest() {
  return (
    <>
      <Head>
        <title>分享调试页</title>
        <meta property="og:title" content="调试测试标题" />
        <meta
          property="og:description"
          content="这是微信分享卡片调试页面"
        />
        <meta
          property="og:image"
          content="https://yrjfzxcdixpdhpyduzth.supabase.co/storage/v1/object/public/covers/59f69919-28b2-4ac1-80fc-f35e627a7486.jpg"
        />
        <meta
          property="og:url"
          content="https://marketing.xiysh.com/share-test"
        />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <h1>分享调试页</h1>
    </>
  );
}
