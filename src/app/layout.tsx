import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Prompt2Wood · 宠物家具设计台",
    description:
        "调整宠物家具尺寸与木材，查看单板、拼装动画和用料清单，生成 AI 效果图。",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="zh-CN">
            <body className="antialiased">{children}</body>
        </html>
    );
}
