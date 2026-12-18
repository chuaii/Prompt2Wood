import { atStep, blank, clamp, openings, type Board, type Size, type Vec } from "./furniture";
import { grain } from "./grain";
import type { WoodType } from "@/types";

type Point = [number, number];
type Projection = (p: Vec) => Point;
type Ctx = CanvasRenderingContext2D;
export type Camera = { yaw: number; pitch: number; zoom: number };
export const home: Camera = { yaw: .60, pitch: .35, zoom: 1 };
type Placed = Board & { index: number; pos: Vec };
export type Hit = { path: Path2D; index: number };
const axes = [0, 1, 2] as const;
function move(v: Vec, axis: number, length: number): Vec {
    const p: Vec = [...v];
    p[axis] += length;
    return p;
}
function center(b: Placed): Vec {
    return b.pos.map((x, i) => x + b.span[i] / 2) as Vec;
}

// For non-intersecting axis-aligned panels, a separating plane determines
// which panel is behind the other. Conflicting orders imply no visible overlap.
function paintOrder(parts: Placed[], eye: Vec) {
    const remaining = [...parts];
    const sorted: Placed[] = [];
    function behind(a: Placed, b: Placed) {
        return axes.some(i => eye[i] >= 0 ? a.pos[i] + a.span[i] <= b.pos[i] : b.pos[i] + b.span[i] <= a.pos[i]);
    }
    while (remaining.length) {
        const index = remaining.findIndex(b => !remaining.some(a => behind(a, b) && !behind(b, a)));
        sorted.push(...remaining.splice(Math.max(0, index), 1));
    }
    return sorted;
}

function line(ctx: Ctx, a: Point, b: Point) {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.stroke();
}

function shadow(ctx: Ctx, board: Placed, project: Projection, scale: number) {
    const { pos, span } = board;
    const points = [pos, move(pos, 0, span[0]), move(move(pos, 0, span[0]), 2, span[2]), move(pos, 2, span[2])];
    ctx.save();
    ctx.beginPath();
    points.forEach(p => ctx.lineTo(...project(p)));
    ctx.closePath();
    ctx.fillStyle = "#513a21";
    for (const [blur, y, alpha] of [[46, 14, .20], [15, 6, .24], [4, 2, .33]]) {
        ctx.shadowColor = "rgba(60,42,19," + alpha + ")";
        ctx.shadowBlur = blur * scale;
        ctx.shadowOffsetY = y * scale;
        ctx.fill();
    }
    ctx.restore();
}

function paw(ctx: Ctx, w: number, h: number) {
    ctx.save();
    ctx.translate(w * .158, h * .24);
    const r = Math.min(w * .048, h * .076);
    ctx.scale(r, r);
    ctx.rotate(-.22);
    ctx.fillStyle = "rgba(72,35,12,.63)";
    ctx.beginPath();
    ctx.moveTo(0, -.14);
    ctx.bezierCurveTo(.36, -.14, 1, .75, .41, .8);
    ctx.bezierCurveTo(.14, .82, 0, .64, -.34, .8);
    ctx.bezierCurveTo(-1, .96, -.43, -.14, 0, -.14);
    ctx.fill();
    for (const i of [-1.5, -.5, .5, 1.5]) {
        ctx.beginPath();
        ctx.ellipse(i * .48, Math.abs(i) === .5 ? -.57 : -.2, .19, .30, i * .34, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

function face(ctx: Ctx, b: Placed, n: 0 | 1 | 2, eye: Vec, project: Projection, texture: HTMLCanvasElement,
    highlight: boolean, enclosure: number, hits: Hit[]) {
    const u = n === 0 ? 2 : 0, v = n === 1 ? 2 : 1;
    const w = b.span[u], h = b.span[v];
    const sign = eye[n] >= 0 ? 1 : -1;
    const p = move(b.pos, n, sign > 0 ? b.span[n] : 0);
    if (v === 1) p[1] += h;
    const start = project(p);
    const right = project(move(p, u, 1)), down = project(move(p, v, v === 1 ? -1 : 1));
    const mat = new DOMMatrix([right[0] - start[0], right[1] - start[1], down[0] - start[0], down[1] - start[1], ...start]);
    if (Math.abs(mat.a * mat.d - mat.b * mat.c) < .00001) return;
    const broad = n === b.normal;
    const path = new Path2D();
    if (!broad || b.cut !== "arch") path.rect(0, 0, w, h);
    const holes = new Path2D();
    if (broad) for (const o of openings(b)) {
        if (b.cut === "arch") {
            path.moveTo(0, 0);
            path.lineTo(0, h);
            path.lineTo(o.x, h);
            path.arc(o.x + o.radius, o.y + o.radius, o.radius, Math.PI, 2 * Math.PI);
            path.lineTo(o.x + o.width, h);
            path.lineTo(w, h);
            path.lineTo(w, 0);
            path.closePath();
            holes.moveTo(o.x, h * 5);
            holes.arc(o.x + o.radius, o.y + o.radius, o.radius, Math.PI, 2 * Math.PI);
            holes.lineTo(o.x + o.width, h * 5);
            holes.closePath();
        } else holes.roundRect(o.x, o.y, o.width, o.height, o.radius);
    }
    if (b.cut !== "arch") path.addPath(holes);
    const screen = new Path2D();
    screen.addPath(path, mat);
    hits.push({ path: screen, index: b.index });
    ctx.save();
    ctx.transform(mat.a, mat.b, mat.c, mat.d, mat.e, mat.f);
    if (broad && b.cut) {
        // The far rim is displaced by the physical board thickness.
        const far = project(move(p, n, -sign * b.span[n]));
        const offset = mat.inverse().transformPoint({ x: far[0], y: far[1] });
        const rim = new Path2D();
        rim.addPath(holes);
        rim.addPath(holes, new DOMMatrix().translate(offset.x, offset.y));
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.clip();
        ctx.clip(holes);
        const shade = ctx.createLinearGradient(0, 0, 0, h);
        shade.addColorStop(0, "#392414");
        shade.addColorStop(.48, "#704122");
        shade.addColorStop(1, "#bb8150");
        ctx.fillStyle = shade;
        ctx.fill(rim, "evenodd");
        ctx.restore();
    }
    ctx.save();
    ctx.clip(path, "evenodd");
    const shift = (b.index * 37) % 120;
    ctx.save();
    if (h > w && !broad) {
        ctx.translate(w, 0);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(texture, shift, 30, 820, 32, 0, 0, h, w);
    } else ctx.drawImage(texture, shift, shift * .6, 820, broad ? 560 : 32, 0, 0, w, h);
    ctx.restore();

    const shade = ctx.createLinearGradient(0, 0, w * .3, h);
    const dark = n === 0 ? .23 : n === 2 ? .015 : 0;
    shade.addColorStop(0, n === 1 ? "#fff9e859" : n === 2 ? "#fff8df27" : "#41200a47");
    shade.addColorStop(1, n === 1 ? "#fffbe222" : "rgba(57,28,9," + dark + ")");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
    const inside = broad && b.slide[n] * sign < 0;
    if (inside && enclosure > 0) {
        const ambient = ctx.createLinearGradient(0, 0, 0, h);
        ambient.addColorStop(0, `rgba(30,14,4,${.91 * enclosure})`);
        ambient.addColorStop(.67, `rgba(35,17,7,${.72 * enclosure})`);
        ambient.addColorStop(1, `rgba(48,27,9,${(n === 1 ? .34 : .86) * enclosure})`);
        ctx.fillStyle = ambient;
        ctx.fillRect(0, 0, w, h);
    }
    if (broad && n !== 1 && enclosure > 0) {
        const edge = ctx.createLinearGradient(0, 0, 0, Math.min(h / 2, 32));
        edge.addColorStop(0, `rgba(55,28,6,${.39 * enclosure})`);
        edge.addColorStop(.32, `rgba(55,28,6,${.1 * enclosure})`);
        edge.addColorStop(1, "#33160000");
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, w, h);
    }
    if (broad && b.cut === "arch" && sign > 0) paw(ctx, w, h);
    if (highlight) {
        ctx.fillStyle = "rgba(63,176,144,.23)";
        ctx.fillRect(0, 0, w, h);
    }
    ctx.strokeStyle = "rgba(255,248,213,.52)";
    ctx.lineWidth = 3;
    ctx.stroke(path);
    ctx.restore();
    ctx.restore();
    ctx.lineWidth = highlight ? 2 : .75;
    ctx.strokeStyle = highlight ? "#08775c" : "rgba(70,37,14,.58)";
    ctx.stroke(screen);
}

function dimension(ctx: Ctx, a: Point, b: Point, offset: Point, value: number, small: boolean) {
    const p: Point = [a[0] + offset[0], a[1] + offset[1]], q: Point = [b[0] + offset[0], b[1] + offset[1]];
    ctx.save();
    ctx.strokeStyle = "#667771";
    ctx.lineWidth = .85;
    line(ctx, p, q);
    for (const [start, end] of [[a, p], [b, q]]) {
        ctx.strokeStyle = "#92a19b";
        line(ctx, [start[0] + offset[0] * .18, start[1] + offset[1] * .18], [end[0] + offset[0] * .24, end[1] + offset[1] * .24]);
        ctx.fillStyle = "#62736c";
        ctx.beginPath();
        ctx.arc(...end, 2.3, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    const label = value + " mm";
    ctx.font = "600 " + (small ? 11 : 13) + "px Arial";
    const width = ctx.measureText(label).width + 14;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#d2d9d4";
    ctx.beginPath();
    ctx.roundRect(-width / 2, -12, width, 24, 5);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#394842";
    ctx.fillText(label, 0, 1);
    ctx.restore();
}

export function drawBoard(canvas: HTMLCanvasElement, board: Board, wood: WoodType, measures: boolean) {
    const ratio = Math.min(window.devicePixelRatio, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const [width, height, t] = blank(board);
    const small = w < 460;
    const scale = Math.max(.001, Math.min((w - (small ? 100 : 160)) / width, (h - 100) / height));
    const x = (w - width * scale) / 2 + 14, y = (h - height * scale) / 2 - 4;
    const flat: Placed = { ...board, normal: 2, pos: [0, 0, 0], span: [width, height, t], index: 0 };
    face(ctx, flat, 2, [0, 0, 1], ([u, v]) => [x + u * scale, y + (height - v) * scale], grain(wood), false, 0, []);
    if (!measures) return;
    const bottom = y + height * scale, right = x + width * scale;
    dimension(ctx, [x, y], [x, bottom], [-32, 0], height, small);
    dimension(ctx, [x, bottom], [right, bottom], [0, 32], width, small);
    const [hole] = openings(board);
    if (hole && board.cut === "arch" && hole.width * scale > 85 && hole.height * scale > 70) {
        const a = x + hole.x * scale;
        dimension(ctx, [a, bottom], [a + hole.width * scale, bottom], [0, -24], hole.width, small);
    }
}

export function render(canvas: HTMLCanvasElement, parts: Board[], size: Size, wood: WoodType,
    camera: Camera, step: number, selected: number, measures: boolean,
    mode: "stage" | "thumb" | "reference" = "stage") {
    const ctx = canvas.getContext("2d")!;
    const ratio = mode === "reference" ? 1 : Math.min(2, window.devicePixelRatio || 1);
    const width = mode === "reference" ? 900 : canvas.clientWidth, height = mode === "reference" ? 900 : canvas.clientHeight;
    if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
    if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (mode === "reference") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, width, height); }
    const thumb = mode === "thumb", small = width < 460;
    const { yaw, pitch, zoom } = camera;
    const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const eye: Vec = [s * cp, sp, c * cp];
    const raw: Projection = ([x, y, z]) => [c * x - s * z, sp * (s * x + c * z) - cp * y];
    const { width: w, height: h, depth: d } = size;
    const placed = parts.map((b, index) => ({ ...b, index, pos: atStep(b, index, step) }));
    const assembled: Point = raw([w / 2, h / 2, d / 2]);
    const spread = clamp(parts.length - step, 0, 1);
    const width3d = w * Math.abs(c) + d * Math.abs(s), height3d = h * cp + (w * Math.abs(s) + d * Math.abs(c)) * sp;
    let halfW = width3d / 2, halfH = height3d / 2;
    for (const b of placed) {
        const [x, y] = raw(center(b));
        const [bw, bh, bd] = b.span;
        halfW = Math.max(halfW, Math.abs(x - assembled[0]) + (bw * Math.abs(c) + bd * Math.abs(s)) / 2);
        halfH = Math.max(halfH, Math.abs(y - assembled[1]) + (bh * cp + (bw * Math.abs(s) + bd * Math.abs(c)) * sp) / 2);
    }
    const padX = thumb ? 3 : (small ? 63 : Math.max(76, width * .115)) * (1 - .46 * spread);
    const padY = thumb ? 3 : (small ? 37 : Math.max(48, height * .09)) * (1 - .4 * spread);
    const scale = Math.max(.001, Math.min((width / 2 - padX) / halfW, (height / 2 - padY) / halfH)) * zoom;
    const project: Projection = (p) => {
        const [x, y] = raw(p);
        return [width / 2 + (x - assembled[0]) * scale, height / 2 + (y - assembled[1]) * scale - (thumb ? 0 : 9 * (1 - spread))];
    };
    const hits: Hit[] = [];
    if (!thumb) shadow(ctx, placed[0], project, scale * ratio);
    if (spread && !thumb) {
        ctx.strokeStyle = "#899d95";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 5]);
        for (const b of placed) line(ctx, project(center(b)), project(center({ ...b, pos: b.origin })));
        ctx.setLineDash([]);
    }
    const texture = grain(wood);
    const enclosed = parts.some(b => b.cut === "arch");
    const enclosure = thumb ? 0 : clamp(step - parts.length + 2, 0, 1) * (enclosed ? 1 : .27);
    for (const b of paintOrder(placed, eye)) {
        for (const n of axes) face(ctx, b, n, eye, project, texture, selected === b.index, enclosure, hits);
    }
    if (mode !== "stage") return hits;
    if (measures && spread === 0) {
        const farX = s > 0 ? 0 : w, nearX = w - farX, nearZ = c > 0 ? d : 0;
        const leftZ = s > 0 ? d : 0, leftX = c > 0 ? 0 : w;
        const off = small ? 29 : 39;
        dimension(ctx, project([leftX, 0, leftZ]), project([leftX, h, leftZ]), [-off, 0], h, small);
        const corner = project([nearX, 0, nearZ]);
        if (Math.abs(c) > .13) dimension(ctx, project([farX, 0, nearZ]), corner, [0, off], w, small);
        if (Math.abs(s) > .13) dimension(ctx, corner, project([nearX, 0, d - nearZ]), [0, off], d, small);
    } else if (spread) {
        for (const b of placed) {
            if (b.index < Math.floor(step) && b.index !== selected) continue;
            const [x, y] = project(center(b));
            ctx.beginPath();
            ctx.arc(x, y, 11, 0, Math.PI * 2);
            ctx.fillStyle = selected === b.index ? "#11654f" : "#fff";
            ctx.fill();
            ctx.strokeStyle = "#80684877";
            ctx.stroke();
            ctx.font = "bold 12px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = selected === b.index ? "white" : "#4e463c";
            ctx.fillText(String(b.index + 1), x, y + .5);
            const path = new Path2D();
            path.arc(x, y, 12, 0, Math.PI * 2);
            hits.push({ path, index: b.index });
        }
    }
    return hits;
}
