/* Sơn Hà Đồ · camera thuần, chung một hệ tọa độ cho mọi kích thước màn hình. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const WIDTH = 1200, HEIGHT = 800;
  const finite = (value, fallback) => Number.isFinite(value) ? value : fallback;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const zoomValue = value => clamp(finite(value, 1), 1, 3);
  function dimensions(width, height) {
    const w = Math.max(1, finite(width, 1)), h = Math.max(1, finite(height, 1));
    return { width:w, height:h, fit:Math.max(w / WIDTH, h / HEIGHT) };
  }
  function constrain(view, width, height) {
    const d = dimensions(width, height), zoom = zoomValue(view?.zoom), scale = d.fit * zoom;
    const halfWidth = Math.min(WIDTH / 2, d.width / scale / 2);
    const halfHeight = Math.min(HEIGHT / 2, d.height / scale / 2);
    return { x:clamp(finite(view?.x, WIDTH / 2), halfWidth, WIDTH - halfWidth),
      y:clamp(finite(view?.y, HEIGHT / 2), halfHeight, HEIGHT - halfHeight), zoom };
  }
  function transform(view, width, height) {
    const d = dimensions(width, height), v = constrain(view, width, height), scale = d.fit * v.zoom;
    return { x:d.width / 2 - v.x * scale, y:d.height / 2 - v.y * scale, scale };
  }
  function project(view, point, width, height) {
    const t = transform(view, width, height);
    return { x:t.x + point.x * t.scale, y:t.y + point.y * t.scale };
  }
  function zoomAt(view, zoom, width, height, pointer) {
    const d = dimensions(width, height), t = transform(view, width, height), nextScale = d.fit * zoomValue(zoom);
    const px = finite(pointer?.x, d.width / 2), py = finite(pointer?.y, d.height / 2);
    return constrain({ x:(px - t.x) / t.scale - (px - d.width / 2) / nextScale,
      y:(py - t.y) / t.scale - (py - d.height / 2) / nextScale, zoom }, width, height);
  }
  function pan(view, dx, dy, width, height) {
    const v = constrain(view, width, height), t = transform(v, width, height);
    return constrain({ x:v.x - finite(dx,0) / t.scale, y:v.y - finite(dy,0) / t.scale, zoom:v.zoom }, width, height);
  }
  function focus(point, zoom, width, height) {
    return constrain({ x:point.x, y:point.y, zoom }, width, height);
  }
  const api = Object.freeze({ width:WIDTH, height:HEIGHT, constrain, transform, project, zoomAt, pan, focus,
    level: zoom => zoomValue(zoom) >= 2.55 ? 3 : zoomValue(zoom) >= 1.65 ? 2 : 1 });
  root.HU_ATLAS_CAMERA = api;
export default api;
export { api as 'module.exports' };
