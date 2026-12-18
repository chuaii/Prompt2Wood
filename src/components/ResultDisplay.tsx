import { useEffect, useRef, useState } from "react";
import { Download, Sparkles, X } from "lucide-react";
import { extras as options, boards, woods } from "@/lib/furniture";
import { render, home } from "@/lib/renderer";
import type { Addon, GenerateResponse } from "@/types";
import type { Design } from "./PetFurnitureForm";
import SkeletonLoader from "./SkeletonLoader";

export default function ResultDisplay({ design, close }: { design: Design; close: () => void }) {
    const [addons, setAddons] = useState<Addon[]>([]);
    const [customPrompt, setPrompt] = useState("");
    const [result, setResult] = useState<GenerateResponse>();
    const [busy, setBusy] = useState(false);
    const request = useRef<AbortController | null>(null);
    useEffect(() => {
        setResult(undefined); setBusy(false);
        return () => {
            request.current?.abort();
            request.current = null;
        };
    }, [design, addons, customPrompt]);
    async function generate() {
        if (location.protocol === "file:") {
            setResult({ success: false, error: "离线版仅提供本地设计和拼装。请通过项目服务打开页面以生成 AI 效果图。" });
            return;
        }
        const controller = request.current = new AbortController();
        const timer = setTimeout(() => controller.abort(), 120000);
        setBusy(true); setResult(undefined);
        try {
            const { petType, baseShape, woodType, ...size } = design;
            const canvas = document.createElement("canvas");
            const parts = boards(baseShape, size);
            render(canvas, parts, size, woodType, home, parts.length, -1, false, "reference");
            const reference = canvas.toDataURL("image/jpeg", .92).split(",")[1];
            const response = await fetch("/api/generate-pet-furniture", {
                method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
                body: JSON.stringify({ petType, baseShape, woodType, size, customPrompt, addons, reference }),
            });
            const data = await response.json();
            if (!controller.signal.aborted) setResult(data);
        } catch {
            if (controller === request.current) setResult({ success: false, error: controller.signal.aborted ? "生成已中断或超时。" : "网络连接失败，请稍后再试。" });
        } finally {
            clearTimeout(timer);
            if (controller === request.current) setBusy(false);
        }
    }
    const url = result?.imageBase64 ? `data:${result.mimeType};base64,${result.imageBase64}` : "";
    return <>
        <h2><Sparkles />AI 效果图<button onClick={close} title="关闭"><X /></button></h2>
        <p>{woods[design.woodType][0]} · {design.width} × {design.depth} × {design.height} mm</p>
        <p>生成时会将成品预览和要求发送给 Gemini。附加设计仅用于效果图，不影响板件清单。</p>
        <fieldset disabled={busy}>
            {(Object.keys(options) as Addon[]).map(a => <label key={a}>
                <input type="checkbox" checked={addons.includes(a)}
                    onChange={() => setAddons(addons.includes(a) ? addons.filter(v => v !== a) : [...addons, a])} />{options[a]}
            </label>)}
        </fieldset>
        <textarea disabled={busy} maxLength={1200} rows={3} aria-label="补充要求" placeholder="例如，放在日式客厅窗边，搭配米白色坐垫…" value={customPrompt} onChange={e => setPrompt(e.target.value)} />
        {busy && <SkeletonLoader />}
        {result?.error && <p role="alert">{result.error}</p>}
        {url && <>
            <img src={url} alt="AI 家具效果图" />
            <details><summary>查看生成提示词</summary>{result?.optimizedPrompt}</details>
            <a href={url} download={"Prompt2Wood." + (result?.mimeType?.split("/")[1] || "png")}><Download />下载效果图</a>
        </>}
        <button className="primary" disabled={busy} onClick={generate}>{busy ? "生成中…" : result ? "重新生成" : "生成效果图"}</button>
    </>;
}
