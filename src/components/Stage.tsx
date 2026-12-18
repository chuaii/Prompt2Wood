import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Box, ChevronLeft, ChevronRight, PanelsTopLeft, Cuboid, Focus, Maximize, Minimize, Minus, Mouse, Pause, Play, Plus, Ruler, SkipBack, SkipForward } from "lucide-react";
import { blank, clamp, openings, type Board } from "@/lib/furniture";
import { drawBoard, home, render, type Hit } from "@/lib/renderer";
import type { Design } from "./PetFurnitureForm";

export default function Stage({ design, parts, step, seek, playing, play, selected, select, highlight, speed, setSpeed }: {
    design: Design; parts: Board[]; step: number; seek: (n: number) => void; playing: boolean; play: () => void;
    selected: number; select: (n: number) => void; highlight: number; speed: number; setSpeed: (n: number) => void;
}) {
    const [camera, setCamera] = useState(home);
    const [measures, setMeasures] = useState(true);
    const [solo, setSolo] = useState(false);
    const single = solo && selected >= 0 && !playing;
    const [expanded, setExpanded] = useState(false);
    const [hover, setHover] = useState(-1);
    const drag = useRef<{ x: number; y: number; moved: boolean; id: number } | null>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const hits = useRef<Hit[]>([]);
    const [revision, resize] = useState(0);
    const count = parts.length;
    const active = hover >= 0 ? hover : highlight >= 0 ? highlight : selected;
    const current = parts[Math.floor(step)];
    const hole = single && openings(parts[selected])[0];
    useEffect(() => { if (selected < 0 || playing) setSolo(false); }, [selected, playing]);
    useEffect(() => {
        const el = canvas.current!;
        if (single) drawBoard(el, parts[selected], design.woodType, measures);
        else hits.current = render(el, parts, design, design.woodType, camera, step, active, measures);
    }, [parts, design, camera, step, active, measures, single, selected, revision]);
    useEffect(() => {
        const observer = new ResizeObserver(() => resize(r => r + 1));
        observer.observe(canvas.current!);
        return () => observer.disconnect();
    }, []);
    useEffect(() => {
        const escape = (e: KeyboardEvent) => { if (e.key === "Escape") setExpanded(false) };
        window.addEventListener("keydown", escape);
        return () => window.removeEventListener("keydown", escape);
    }, []);
    function zoom(factor: number) {
        setCamera(c => ({ ...c, zoom: clamp(c.zoom * factor, .55, 2.6) }));
    }
    useEffect(() => {
        const el = canvas.current!;
        const wheel = (e: WheelEvent) => {
            if (e.ctrlKey || single) return;
            e.preventDefault();
            zoom(Math.exp(-e.deltaY * .001));
        };
        el.addEventListener("wheel", wheel, { passive: false });
        return () => el.removeEventListener("wheel", wheel);
    }, [single]);
    function pick(x: number, y: number) {
        const el = canvas.current!;
        const ctx = el.getContext("2d")!;
        const rect = el.getBoundingClientRect();
        ctx.save();
        ctx.resetTransform();
        const hit = [...hits.current].reverse().find(({ path }) => ctx.isPointInPath(path, x - rect.left, y - rect.top, "evenodd"));
        ctx.restore();
        return hit?.index ?? -1;
    }
    const rotate = (x: number, y: number) => setCamera(c => ({ ...c, yaw: c.yaw - x * .009, pitch: clamp(c.pitch + y * .008, .06, 1.49) }));
    return <section aria-label="三维预览" className={"stage" + (expanded ? " expanded" : "")}>
        <div className="view-bar">
            <div className="view-tabs">
                <button aria-pressed={!single && step === count} onClick={() => seek(count)}><Box />成品图</button>
                <button aria-pressed={!single && step < count} onClick={() => seek(0)}><Cuboid />分解图</button>
                <button aria-pressed={single} onClick={() => {
                    seek(step); select(Math.max(0, selected)); setSolo(true); setHover(-1);
                }}><PanelsTopLeft />单板图</button>
            </div>
            <div className="tools">
                <button disabled={!single && step < count} title="尺寸标注" aria-pressed={measures} onClick={() => setMeasures(!measures)}><Ruler /></button>
                <button title={expanded ? "退出全屏" : "全屏预览"} onClick={() => setExpanded(!expanded)}>{expanded ? <Minimize /> : <Maximize />}</button>
            </div>
        </div>
        <div className={single ? "viewport single" : "viewport"}>
            <canvas ref={canvas} tabIndex={0} aria-label={single ? parts[selected].name + "正视图" : "家具模型，拖动或使用方向键旋转，滚轮缩放"}
                onPointerDown={e => {
                    if (single || !e.isPrimary) return;
                    drag.current = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
                    e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={e => {
                    if (single) return;
                    const d = drag.current;
                    if (!d) { if (e.pointerType === "mouse") setHover(pick(e.clientX, e.clientY)); return; }
                    if (d.id !== e.pointerId) return;
                    const dx = e.clientX - d.x, dy = e.clientY - d.y;
                    if (!d.moved && Math.hypot(dx, dy) < 3) return;
                    d.moved = true;
                    d.x = e.clientX; d.y = e.clientY;
                    setHover(-1);
                    rotate(dx, dy);
                }}
                onPointerLeave={() => setHover(-1)}
                onPointerCancel={() => { drag.current = null; }}
                onPointerUp={e => {
                    if (drag.current?.id !== e.pointerId) return;
                    if (!drag.current.moved) {
                        const hit = pick(e.clientX, e.clientY);
                        select(hit === selected ? -1 : hit);
                    }
                    drag.current = null;
                }}
                onKeyDown={e => {
                    if (!e.key.startsWith("Arrow")) return;
                    e.preventDefault();
                    if (single) {
                        const dir = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
                        select((selected + dir + count) % count);
                        return;
                    }
                    rotate(e.key === "ArrowLeft" ? 20 : e.key === "ArrowRight" ? -20 : 0, e.key === "ArrowDown" ? 15 : e.key === "ArrowUp" ? -15 : 0);
                }} />
            {!single && <div className="camera tools">
                <button title="放大" onClick={() => zoom(1.15)}><Plus /></button>
                <button title="缩小" onClick={() => zoom(1 / 1.15)}><Minus /></button>
                <button title="恢复视角" onClick={() => setCamera(home)}><Focus /></button>
            </div>}
        </div>
        <div className="hint">
            {single ? <div className="flip">
                <button title="上一块" onClick={() => select((selected + count - 1) % count)}><ChevronLeft /></button>
                <span>{selected + 1} / {count}　{parts[selected].name} · {blank(parts[selected]).join(" × ")} mm
                    {hole && <small>{parts[selected].cut === "arch" ? "拱门" : "通风孔 × 3"}　{hole.width} × {hole.height} mm　R{hole.radius}</small>}</span>
                <button title="下一块" onClick={() => select((selected + 1) % count)}><ChevronRight /></button>
            </div> : parts[active] ? <>{parts[active].name} · {blank(parts[active]).join(" × ")} mm</> :
                current ? <>{playing ? "正在拼装" : "下一步"} · {current.name} · {blank(current).join(" × ")} mm</> :
                    <><Mouse />拖动旋转 <i /> <span className="wheel">滚轮缩放</span><i className="wheel" /> 点击查看板件</>}
        </div>
        <div className="transport">
            <button className="primary" onClick={play}>{playing ? <Pause /> : <Play />}{playing ? "暂停" : step > 0 && step < count ? "继续拼装" : "播放拼装"}</button>
            <button title="上一步" disabled={!step} onClick={() => seek(Math.ceil(step) - 1)}><SkipBack /></button>
            <div className="timeline" style={{ "--done": step / count * 100 + "%" } as CSSProperties}>
                {parts.map((b, i) => <i key={b.name} style={{ left: i / count * 100 + "%" }} />)}
                <input aria-label="拼装进度" type="range" min={0} max={count} step={.01} value={step} onChange={e => seek(+e.target.value)} />
            </div>
            <button title="下一步" disabled={step === count} onClick={() => seek(Math.floor(step) + 1)}><SkipForward /></button>
            <span>{Math.floor(step)} / {count}</span>
            <button className="speed" title="切换播放速度" onClick={() => setSpeed(speed === 1 ? 1.5 : speed === 1.5 ? 2 : speed === 2 ? .5 : 1)}>{speed}×</button>
        </div>
    </section>;
}
