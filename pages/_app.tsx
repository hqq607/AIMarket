import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { Toaster } from "sonner"; // ✅ 引入 toast

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Component {...pageProps} />
      <Toaster position="top-center" />
    </>
  );
}
