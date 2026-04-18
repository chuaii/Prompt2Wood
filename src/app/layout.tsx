import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Prompt2Wood - AI 定制宠物实木家具",
    description:
        "用 AI 为你的宠物设计独一无二的实木家具，支持猫窝、狗屋等多种形态",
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
