"""Fill colors for surfaces the front drawing cannot see, by harmonic diffusion over the mesh."""
import json, numpy as np, scipy.sparse as sp
from scipy.sparse.linalg import cg
from PIL import Image

W = 'D:/DaniVexChibi/work/'
g = np.load(W + 'b2_geo.npz')
co, nor, edges, vis = g['co'], g['nor'], g['edges'], g['vis'].astype(bool)
al = json.load(open(W + 'a2_align.json'))
img = np.asarray(Image.open(W + 'concept_dilated.png').convert('RGB')).astype(np.float32) / 255
h, w, _ = img.shape
u = np.clip(((co[:, 0] - al['ox']) / al['k']).astype(int), 0, w - 1)
v = np.clip(((al['oz'] - co[:, 2]) / al['k']).astype(int), 0, h - 1)
proj = img[v, u]
facing = -nor[:, 1]
known = vis & (facing > 0.3)
n = len(co)
A = sp.coo_matrix((np.ones(len(edges) * 2), (np.r_[edges[:, 0], edges[:, 1]], np.r_[edges[:, 1], edges[:, 0]])), shape=(n, n)).tocsr()
deg = np.asarray(A.sum(1)).ravel()
L = sp.diags(deg) - A
ui = np.where(~known)[0]; ki = np.where(known)[0]
Luu = L[ui][:, ui].tocsr(); Luk = L[ui][:, ki].tocsr()
# cluster front colors (Lab-ish), propagate cluster labels, color hidden areas by cluster mean
from scipy.cluster.vq import kmeans2
def to_lab(rgb):
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = lin @ M.T / np.array([0.9505, 1.0, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], 1)
K = 14
lab = to_lab(proj[ki])
np.random.seed(3)
cent, lbl = kmeans2(lab, K, minit='++', iter=30, seed=3)
means = np.array([np.median(proj[ki][lbl == c], axis=0) if np.any(lbl == c) else np.zeros(3) for c in range(K)])
# merge color clusters into semantic classes by their mean color
def classify(c):
    r, g_, b_ = c
    if r > 0.9 and g_ > 0.65 and b_ < 0.3: return 'yellow'
    if r > 0.55 and g_ < 0.25 and b_ < 0.25: return 'red'
    if b_ > r * 0.95 and b_ > g_ * 1.3 and r > 0.15: return 'purple'
    if min(r, g_, b_) > 0.7: return 'white'
    if max(r, g_, b_) < 0.24: return 'black'
    if r > 0.85 and g_ > 0.5: return 'skin'
    return 'hair'
CLASSES = ['black', 'hair', 'skin', 'white', 'purple', 'red', 'yellow']
cls_of = np.array([CLASSES.index(classify(m)) for m in means])
print('cluster classes', [CLASSES[c] for c in cls_of])
klass = cls_of[lbl]
rep = {}
for ci, name in enumerate(CLASSES):
    members = [c for c in range(K) if cls_of[c] == ci]
    if members:
        biggest = max(members, key=lambda c: (lbl == c).sum())
        rep[ci] = means[biggest]
score = np.zeros((len(ui), len(CLASSES)), np.float32)
for ci in range(len(CLASSES)):
    onehot = (klass == ci).astype(np.float64)
    if onehot.sum() == 0:
        score[:, ci] = -1; continue
    b = -Luk @ onehot
    x, info = cg(Luu, b, x0=np.full(len(ui), onehot.mean()), rtol=1e-5, maxiter=3000)
    score[:, ci] = x
    print('class', CLASSES[ci], info, onehot.sum())
z = co[ui, 2]; ax = np.abs(co[ui, 0])
big = 10.0
head = z > 1.12
C = {nm: CLASSES.index(nm) for nm in CLASSES}
for nm in ['white', 'purple', 'red', 'yellow']:
    score[head, C[nm]] -= big
score[head & (z > 1.62), :] -= big; score[head & (z > 1.62), C['black']] += big
score[head & (z > 1.25) & (z < 1.45), C['black']] -= big
yy = co[ui, 1]
score[head & (z > 1.25) & (ax < 0.27) & (yy > 0.02), C['skin']] -= big
torso = (z > 0.55) & (z <= 1.12) & (ax < 0.36)
score[torso, C['skin']] -= big
score[z < 0.55, C['skin']] -= big
nz = nor[ui, 2]
chin = (z > 1.04) & (z < 1.26) & (yy < -0.02) & (ax < 0.24) & (nz < -0.25)
score[chin, :] -= big; score[chin, C['skin']] += 2 * big
hl = score.argmax(1)
rep[C['hair']] = np.array([0.47, 0.27, 0.16])
col = proj.copy()
col[ui] = np.array([rep[c] for c in hl])
lab_all = np.full(n, -1); lab_all[ki] = klass; lab_all[ui] = hl
np.save(W + 'b3_labels.npy', lab_all)
# front blend weight: smoothstep on facing, only for visible, then smoothed
wgt = np.clip((facing - 0.3) / 0.3, 0, 1); wgt = wgt * wgt * (3 - 2 * wgt); wgt[~vis] = 0
Dinv = sp.diags(1 / np.maximum(deg, 1))
for _ in range(6):
    wgt = 0.5 * wgt + 0.5 * (Dinv @ (A @ wgt))
# jaw underside: the drawing shows the dark collar right below the chin outline.
# For dark, downward-facing chin vertices, fetch the skin color from slightly higher in the drawing.
za, ya, xa, nza = co[:, 2], co[:, 1], np.abs(co[:, 0]), nor[:, 2]
jaw = (za > 1.06) & (za < 1.17) & (ya < 0.02) & (xa < 0.24) & (nza < -0.35) & (proj.max(1) < 0.5)
for dz in (0.03, 0.05, 0.07):
    vv = np.clip(((al['oz'] - (co[:, 2] + dz)) / al['k']).astype(int), 0, h - 1)
    up = img[vv, u]
    ok = jaw & (up.max(1) > 0.6)
    col[ok] = up[ok]; jaw = jaw & ~ok
    wgt[ok] = 0
jaw_all = (za > 1.06) & (za < 1.17) & (ya < 0.02) & (xa < 0.24) & (nza < -0.35)
chin_skin = np.array([0.90, 0.64, 0.50])
col[jaw_all] = chin_skin; wgt[jaw_all] = 0
# blend the patch edges by smoothing colors in a 3-ring band around it
band = jaw_all.astype(np.float64)
for _ in range(3):
    band = np.maximum(band, (A @ band > 0).astype(np.float64))
bi = np.where(band > 0)[0]
for _ in range(10):
    avg = (Dinv @ (A @ col))
    col[bi] = 0.5 * col[bi] + 0.5 * avg[bi]
    wgt[bi] = 0.5 * wgt[bi] + 0.5 * (Dinv @ (A @ wgt))[bi]
# skin-colored specks on the jacket collar -> jacket black
lum = col.max(1)
collar = (za < 1.07) & (za > 0.9) & (xa > 0.07) & (xa < 0.3) & (col[:, 0] > 0.6) & (col[:, 1] > 0.4) & (col[:, 2] < col[:, 0] * 0.8)
col[collar] = rep[C['black']]; wgt[collar] = 0
print('jaw', jaw_all.sum(), 'collar specks', collar.sum())
np.savez(W + 'b3_colors.npz', col=np.clip(col, 0, 1).astype(np.float32), wgt=wgt.astype(np.float32))
print('done unknown', len(ui), 'known', len(ki))
