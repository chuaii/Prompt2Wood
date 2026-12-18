import test from "node:test";
import assert from "node:assert/strict";
import { atStep, blank, boards, cutList, limits, openings, preset, shapes, thicknesses } from "../src/lib/furniture.ts";

for (const shape of Object.keys(shapes)) {
    test(`${shape} fits its envelope and panels stay separate throughout assembly`, () => {
        const cases = [preset("cat", shape), preset("dog", shape)];
        for (const width of limits.width)
            for (const depth of limits.depth)
                for (const height of limits.height) cases.push({width, depth, height});
        for (const {width, depth, height} of cases) {
            for (const thickness of thicknesses) {
                const parts = boards(shape, {width, depth, height, thickness});
                const envelope = [width, height, depth];
                for (let axis=0; axis<3; axis++) {
                    assert.equal(Math.min(...parts.map(p => p.origin[axis])), 0);
                    assert.equal(Math.max(...parts.map(p => p.origin[axis]+p.span[axis])), envelope[axis]);
                }
                parts.forEach((p,i) => {
                    assert.ok(p.span.every(n => n>0 && Number.isInteger(n)));
                    assert.equal(blank(p)[2], thickness);
                    assert.deepEqual(atStep(p, i, i+1), p.origin);
                    for (const o of openings(p)) {
                        assert.ok(o.x>=0 && o.y>=0 && o.width+o.x<=blank(p)[0] && o.y+o.height<=blank(p)[1]);
                    }
                });
                for (let tick=0; tick<=parts.length*10; tick++) {
                    const positions = parts.map((p,i) => atStep(p, i, tick/10));
                    parts.forEach((a,i) => {
                        for (let j=0; j<i; j++) {
                            const b=parts[j];
                            assert.ok(envelope.some((_,k) =>
                                positions[i][k]+a.span[k]<=positions[j][k] ||
                                positions[j][k]+b.span[k]<=positions[i][k]),
                                `${a.name} and ${b.name} intersect at step ${tick/10}`);
                        }
                    });
                }
            }
        }
    });
}

test("CSV preserves numbering, dimensions and openings for the default house", () => {
    const parts = boards("semi-enclosed", {...preset("cat","semi-enclosed"), thickness:18});
    const rows = cutList(parts, "oak").split("\r\n");
    assert.equal(rows.length,7);
    assert.equal(rows[1],"1,底板,橡木,600,450,18,1,");
    assert.match(rows[5],/前面板,橡木,578,384,18,1,底边拱门 284×303 R142 左距147 上距81/);
    assert.equal(rows[3].match(/圆头通风孔/g).length,3);
});
