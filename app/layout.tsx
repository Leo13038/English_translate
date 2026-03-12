import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI English Listening & Speaking",
  description: "输入视频或上传文件，自动生成字幕并进行跟读训练。"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-10 md:px-8">{children}</main>
      </body>
    </html>
  );
}
