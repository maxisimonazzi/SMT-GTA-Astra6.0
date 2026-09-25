import Clipper from 'clipper-lib';

// Integer coordinates avoid unstable intersections between nearly collinear OSM
// segments. The generated mesh retains one tenth of a millimetre precision.
const scale = 10000;
function paths(geometry) {
  if (!geometry.length) return [];
  const polygons = typeof geometry[0][0][0] === 'number' ? [geometry] : geometry;
  return polygons.flatMap(polygon => polygon.map((ring, i) => {
    const path = ring.map(([x, z]) => ({X: Math.round(x * scale), Y: Math.round(z * scale)}));
    if (Clipper.Clipper.Orientation(path) !== (i === 0)) path.reverse();
    return path;
  }));
}
function operation(type, subject, clips = []) {
  const engine = new Clipper.Clipper();
  engine.StrictlySimple = true;
  engine.AddPaths(subject.flatMap(paths), Clipper.PolyType.ptSubject, true);
  engine.AddPaths(clips.flatMap(paths), Clipper.PolyType.ptClip, true);
  const tree = new Clipper.PolyTree();
  engine.Execute(type, tree, Clipper.PolyFillType.pftNonZero, Clipper.PolyFillType.pftNonZero);
  return Clipper.JS.PolyTreeToExPolygons(tree).map(p => [p.outer, ...p.holes].map(ring => ring.map(v => [v.X / scale, v.Y / scale])));
}
export default {
  union: (...polygons) => operation(Clipper.ClipType.ctUnion, polygons),
  intersection: (a, b) => operation(Clipper.ClipType.ctIntersection, [a], [b]),
  difference: (a, ...b) => operation(Clipper.ClipType.ctDifference, [a], b)
};
