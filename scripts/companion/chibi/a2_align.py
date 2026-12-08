"""Fit the concept image onto the mesh front silhouette (scale + offset), report IoU."""
import json, numpy as np
from PIL import Image
from scipy import ndimage

W = 'D:/DaniVexChibi/work/'
cam = json.load(open(W + 'a1_cam.json'))
concept = np.asarray(Image.open(r'C:/Users/D/frontend/assets/companion/concepts/danivex-chibi-2026-09-16.png').convert('RGB')).astype(np.float32)
h, w, _ = concept.shape
corners = np.concatenate([concept[:20, :20].reshape(-1, 3), concept[:20, -20:].reshape(-1, 3)])
bg = np.median(corners, axis=0)
diff = np.abs(concept - bg).max(axis=2)
cmask = diff > 18
cmask = ndimage.binary_opening(cmask, iterations=2)
lab, n = ndimage.label(cmask)
sizes = ndimage.sum(cmask, lab, range(1, n + 1))
cmask = lab == (np.argmax(sizes) + 1)
cmask = ndimage.binary_fill_holes(cmask)
Image.fromarray((cmask * 255).astype(np.uint8)).save(W + 'a2_concept_mask.png')

mmask = np.asarray(Image.open(W + 'a1_front_mask.png').convert('L')) > 127
R, S, cx, cz = cam['res'], cam['S'], cam['cx'], cam['cz']

def bbox(m):
    ys, xs = np.where(m)
    return xs.min(), xs.max(), ys.min(), ys.max()

# mesh mask pixel -> world
def m2w(px, py):
    return cx + (px / R - .5) * S, cz - (py / R - .5) * S

cx0, cx1, cy0, cy1 = bbox(cmask)
mx0, mx1, my0, my1 = bbox(mmask)
wx0, wz1 = m2w(mx0, my0); wx1, wz0 = m2w(mx1 + 1, my1 + 1)
# concept pixel -> world: x = ox + k*u ; z = oz - k*v
k = (wz1 - wz0) / (cy1 + 1 - cy0)
ox = (wx0 + wx1) / 2 - k * (cx0 + cx1 + 1) / 2
oz = wz1 + k * cy0

def iou(k, ox, oz):
    # render concept mask into mesh-mask pixel grid
    py, px = np.mgrid[0:R, 0:R]
    wx, wz = m2w(px + .5, py + .5)
    u = ((wx - ox) / k).astype(int); v = ((oz - wz) / k).astype(int)
    inside = (u >= 0) & (u < w) & (v >= 0) & (v < h)
    cm = np.zeros((R, R), bool)
    cm[inside] = cmask[v[inside], u[inside]]
    inter = (cm & mmask).sum(); uni = (cm | mmask).sum()
    return inter / uni, cm

best = (iou(k, ox, oz)[0], k, ox, oz)
print('bbox fit IoU', best[0])
for it in range(3):
    step = [0.01, 0.004, 0.0015][it]
    improved = True
    while improved:
        improved = False
        for dk in (-1, 0, 1):
            for dx in (-1, 0, 1):
                for dz in (-1, 0, 1):
                    kk = best[1] * (1 + dk * step); xx = best[2] + dx * step * .5; zz = best[3] + dz * step * .5
                    s = iou(kk, xx, zz)[0]
                    if s > best[0] + 1e-5:
                        best = (s, kk, xx, zz); improved = True
    print('refined', it, best)
s, kk, xx, zz = best
_, cm = iou(kk, xx, zz)
vis = np.zeros((R, R, 3), np.uint8); vis[..., 0] = mmask * 255; vis[..., 1] = cm * 255
Image.fromarray(vis).save(W + 'a2_overlay.png')
json.dump({'k': kk, 'ox': xx, 'oz': zz, 'iou': s, 'img_w': w, 'img_h': h}, open(W + 'a2_align.json', 'w'))
print('FINAL', best)
