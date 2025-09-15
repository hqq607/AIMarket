// pages/share-test.tsx
import Head from "next/head";

type ShareProps = {
  title: string;
  desc: string;
  image: string;
  url: string;
};

// 服务端渲染：让微信爬虫能直接看到完整 meta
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
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={image} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <main style={{ padding: "40px", textAlign: "center" }}>
        <h1>{title}</h1>
        <p>{desc}</p>
        <img src={image} alt="分享封面图" width="300" />
      </main>
    </>
  );
}
