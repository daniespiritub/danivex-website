"""Cartoon-style clips for the chibi: natural rest pose, anticipation, overshoot,
squash & stretch, snappy timing and held poses. Replaces the earlier actions."""
import bpy, math, sys
from mathutils import Quaternion, Vector

SRC = 'D:/DaniVexChibi/work/c3_lids.blend'
OUT = 'D:/DaniVexChibi/work/c5_cartoon.blend'
bpy.ops.wm.open_mainfile(filepath=SRC)
arm = bpy.data.objects['ChibiRig']
PB = arm.pose.bones
FPS = 30
for a in list(bpy.data.actions):
    bpy.data.actions.remove(a)

# ---------------------------------------------------------------- easing
def e_io(x): return x * x * (3 - 2 * x)
def e_out(x): return 1 - (1 - x) ** 3
def e_in(x): return x ** 3
def e_snap(x): return 1 - (1 - x) ** 5
def e_lin(x): return x
def e_back(x, s=1.9):
    x -= 1
    return x * x * ((s + 1) * x + s) + 1
EASE = {'io': e_io, 'out': e_out, 'in': e_in, 'snap': e_snap, 'lin': e_lin, 'back': e_back}

# ---------------------------------------------------------------- natural rest (relative to the A-pose mesh)
REST = {
    'armL': -0.62, 'armR': -0.62, 'armLf': 0.10, 'armRf': 0.10,
    'foreLb': 0.30, 'foreRb': 0.30, 'handLb': 0.10, 'handRb': 0.10,
    'legInL': 0.035, 'legInR': 0.035,
}

# channel -> (bone, axis, sign, side-mirrored?)
import re
LIMB = {('arm', ''): ('UpperArm', 'Y', 'raise'), ('arm', 'f'): ('UpperArm', 'X', -1),
        ('fore', ''): ('Forearm', 'Y', 'raise'), ('fore', 'b'): ('Forearm', 'X', -1),
        ('hand', ''): ('Hand', 'Y', 'raise'), ('hand', 'b'): ('Hand', 'X', -1),
        ('thigh', ''): ('Thigh', 'X', -1), ('shin', ''): ('Shin', 'X', 1), ('foot', ''): ('Foot', 'X', 1),
        ('legIn', ''): ('Thigh', 'Y', 'in'), ('shoulder', ''): ('Shoulder', 'Y', 'raise')}
SPINE = {'chestP': ('Chest', 'X', 1), 'chestR': ('Chest', 'Y', 1), 'chestY': ('Chest', 'Z', 1),
         'spineP': ('Spine', 'X', 1), 'hipsR': ('Hips', 'Y', 1), 'hipsY': ('Hips', 'Z', 1), 'hipsP': ('Hips', 'X', 1),
         'neckP': ('Neck', 'X', 1), 'headP': ('DEF-Head', 'X', 1), 'headR': ('DEF-Head', 'Y', 1), 'headY': ('DEF-Head', 'Z', 1)}


def bone_terms(ch, v):
    """Yield (bone, armature-space axis, angle) for a channel value."""
    m = re.match(r'^(arm|fore|hand|thigh|shin|foot|legIn|shoulder)([LR])([fb]?)$', ch)
    if m:
        part, s, mod = m.groups()
        bone, axis, sign = LIMB[(part, mod)]
        if sign == 'raise':
            sg = -1 if s == 'L' else 1
        elif sign == 'in':
            sg = 1 if s == 'L' else -1
        else:
            sg = sign
        yield (f'{bone}.{s}', axis, sg * v)
    elif ch in SPINE:
        bone, axis, sg = SPINE[ch]
        yield (bone, axis, sg * v)


AX = {'X': Vector((1, 0, 0)), 'Y': Vector((0, 1, 0)), 'Z': Vector((0, 0, 1))}


def apply_pose(pose):
    vals = dict(REST)
    for k, v in pose.items():
        vals[k] = vals.get(k, 0.0) + v
    rots = {}
    for ch, v in vals.items():
        for bone, axis, ang in bone_terms(ch, v):
            rots.setdefault(bone, {}).setdefault(axis, 0.0)
            rots[bone][axis] += ang
    for b in PB:
        b.rotation_mode = 'QUATERNION'
        b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
    for bone, axes in rots.items():
        q = Quaternion((1, 0, 0, 0))
        for axis in ('X', 'Y', 'Z'):
            if axes.get(axis):
                q = Quaternion(AX[axis], axes[axis]) @ q
        basis = PB[bone].bone.matrix_local.to_quaternion()
        PB[bone].rotation_quaternion = basis.inverted() @ q @ basis
    # root: lift / forward / side / yaw / uniform scale / squash
    root = PB['Root']
    basis = root.bone.matrix_local.to_quaternion()
    root.location = basis.inverted() @ Vector((vals.get('side', 0), -vals.get('fwd', 0), vals.get('lift', 0)))
    if vals.get('yaw'):
        root.rotation_quaternion = basis.inverted() @ Quaternion(AX['Z'], vals['yaw']) @ basis
    scl = 1.0 + vals.get('scl', 0.0)
    sq = 1.0 + vals.get('sq', 0.0)
    root.scale = (scl / math.sqrt(sq), scl * sq, scl / math.sqrt(sq))
    hsq = 1.0 + vals.get('hsq', 0.0)
    PB['DEF-Head'].scale = (1 / math.sqrt(hsq), hsq, 1 / math.sqrt(hsq))


def sample_keys(keys, t):
    """keys: [(time, {ch: v}, ease)], unspecified channels are 0 (= natural rest)."""
    chans = set()
    for _, p, _ in keys:
        chans |= set(p)
    if t <= keys[0][0]:
        return dict(keys[0][1])
    for i in range(len(keys) - 1):
        t0, p0, _ = keys[i]; t1, p1, ease = keys[i + 1]
        if t0 <= t <= t1:
            x = (t - t0) / max(1e-6, t1 - t0)
            e = EASE[ease](x)
            return {c: p0.get(c, 0.0) + (p1.get(c, 0.0) - p0.get(c, 0.0)) * e for c in chans}
    return dict(keys[-1][1])


def add(a, b):
    out = dict(a)
    for k, v in b.items():
        out[k] = out.get(k, 0.0) + v
    return out


def P(**kw):
    return kw

# ---------------------------------------------------------------- clips
S = math.sin
TAU = math.tau


def idle(t, d=4.0):
    br = S(t / d * TAU * 2)            # two breaths per loop
    sw = S(t / d * TAU)                # one weight shift per loop
    return P(chestP=-0.018 * br, sq=0.008 * br, hipsR=0.03 * sw, chestR=-0.035 * sw,
             headR=0.045 * S(t / d * TAU + 0.8), headY=0.03 * S(t / d * TAU * 0.5 * 2 + 2),
             armL=0.03 * br + 0.02 * sw, armR=0.03 * br - 0.02 * sw, lift=0.0)


INTRO = [  # pop in from nothing, stretch, squash, settle (0.65 s)
    (0.00, P(scl=-0.99, sq=0.0, armL=0.2, armR=0.2), 'lin'),
    (0.16, P(scl=0.10, sq=0.16, hsq=0.06, lift=0.05, armL=0.55, armR=0.55, foreLb=-0.2, foreRb=-0.2), 'snap'),
    (0.30, P(scl=-0.03, sq=-0.13, hsq=-0.05, armL=-0.08, armR=-0.08), 'io'),
    (0.44, P(scl=0.015, sq=0.05, hsq=0.02, armL=0.05, armR=0.05), 'io'),
    (0.65, P(), 'io'),
]

WAVE = [  # natural greeting with the right hand beside the face (2.2 s)
    (0.00, P(), 'io'),
    (0.16, P(sq=-0.035, armR=-0.08, armRf=-0.12, chestR=0.03, headR=0.03, headP=0.03), 'in'),
    (0.40, P(sq=0.03, lift=0.012, armR=1.05, armRf=0.30, foreR=1.25, foreRb=-0.2, handR=-0.25, chestR=0.06, headR=-0.14, headY=-0.06), 'back'),
]
for i in range(5):  # wrist + forearm waves
    t = 0.58 + i * 0.19
    s = 1 if i % 2 == 0 else -1
    WAVE.append((t, P(sq=0.012 * s, armR=1.05, armRf=0.30, foreR=1.25 + 0.16 * s, foreRb=-0.2, handR=0.38 * s,
                      chestR=0.06 - 0.015 * s, headR=-0.14 + 0.03 * s, headY=-0.06), 'io'))
WAVE += [
    (1.62, P(armR=1.05, armRf=0.30, foreR=1.25, foreRb=-0.2, handR=0.0, chestR=0.05, headR=-0.10, headY=-0.04), 'io'),
    (1.98, P(armR=-0.07, armRf=-0.04, foreRb=0.08, sq=-0.02, headR=0.02), 'out'),
    (2.20, P(), 'io'),
]

LOOK = [  # snap the head to one side, hold, then the other (2.0 s)
    (0.00, P(), 'io'),
    (0.12, P(headY=0.07, chestY=0.02, sq=-0.015), 'in'),
    (0.30, P(headY=-0.44, chestY=-0.04, headR=0.06, sq=0.012), 'back'),
    (0.44, P(headY=-0.42, chestY=-0.11, headR=0.06, hipsY=-0.03), 'out'),
    (0.82, P(headY=-0.40, chestY=-0.11, headR=0.05, hipsY=-0.03), 'io'),
    (0.95, P(headY=-0.48, chestY=-0.09, sq=-0.015), 'in'),
    (1.14, P(headY=0.44, chestY=0.04, headR=-0.06, sq=0.012), 'back'),
    (1.28, P(headY=0.42, chestY=0.11, headR=-0.06, hipsY=0.03), 'out'),
    (1.62, P(headY=0.40, chestY=0.11, headR=-0.05, hipsY=0.03), 'io'),
    (2.00, P(), 'back'),
]

CURIOUS = [  # lean in, tilt the head "hmm?" (1.8 s)
    (0.00, P(), 'io'),
    (0.14, P(chestP=-0.05, headP=-0.04, sq=0.02), 'in'),
    (0.36, P(chestP=0.13, headP=0.02, headR=0.24, headY=0.05, sq=-0.03, fwd=0.02, armL=0.04, armR=0.04), 'back'),
    (0.60, P(chestP=0.12, headR=0.20, headY=0.05, sq=-0.025, fwd=0.02), 'io'),
    (0.80, P(chestP=0.12, headR=0.27, headY=0.07, sq=-0.025, fwd=0.02), 'io'),
    (1.05, P(chestP=0.12, headR=0.22, headY=0.05, sq=-0.025, fwd=0.02), 'io'),
    (1.45, P(chestP=0.04, headR=0.05, sq=0.0), 'out'),
    (1.80, P(), 'io'),
]


def point(side):
    sg = -1 if side == 'R' else 1   # R arm points to the viewer's left; body turns to -x
    a, f, fb, h = f'arm{side}', f'arm{side}f', f'fore{side}b', f'hand{side}b'
    pose = {a: 1.18, f: 0.55, fb: -0.25, h: -0.1, 'chestY': 0.16 * sg, 'headY': 0.32 * sg, 'headR': -0.06 * sg, 'side': 0.0}
    hold = dict(pose); hold[a] = 1.12
    return [
        (0.00, P(), 'io'),
        (0.16, {a: -0.12, f: -0.25, 'chestY': -0.08 * sg, 'headY': -0.05 * sg, 'sq': -0.03}, 'in'),
        (0.34, add(pose, {'sq': 0.03, 'lift': 0.01}), 'back'),
        (0.55, pose, 'out'),
        (0.80, add(pose, {f: 0.12, 'headR': 0.04 * sg}), 'io'),   # little "that one!" jab
        (0.95, pose, 'io'),
        (1.45, hold, 'io'),
        (1.78, {a: -0.06, 'chestY': -0.02 * sg, 'sq': -0.02}, 'out'),
        (2.00, P(), 'io'),
    ]


def happy(t, d=1.8):
    e = min(1, t / 0.15) * min(1, (d - t) / 0.25)
    e = e_io(max(0, min(1, e)))
    ph = t / 0.45 * TAU                    # four bounces
    b = abs(S(ph / 2))
    return P(lift=0.05 * b * e, sq=(0.07 * b - 0.05 * (1 - b)) * e,
             chestR=0.09 * S(ph / 2) * e, headR=-0.12 * S(ph / 2) * e, hipsR=-0.05 * S(ph / 2) * e,
             armL=(0.30 + 0.15 * S(ph / 2)) * e, armR=(0.30 - 0.15 * S(ph / 2)) * e,
             foreLb=0.9 * e, foreRb=0.9 * e, armLf=0.25 * e, armRf=0.25 * e, headP=-0.05 * e)


CELEBRATE = [
    (0.00, P(), 'io'),
    (0.22, P(sq=-0.16, lift=-0.035, thighL=0.35, thighR=0.35, shinL=0.7, shinR=0.7, footL=-0.35, footR=-0.35,
             chestP=0.16, headP=0.08, armL=-0.2, armR=-0.2, armLf=-0.4, armRf=-0.4), 'in'),
    (0.40, P(sq=0.17, lift=0.17, hsq=0.05, armL=2.10, armR=2.10, foreL=0.35, foreR=0.35, armLf=0.15, armRf=0.15,
             chestP=-0.12, headP=-0.12, thighL=-0.15, thighR=-0.15, shinL=0.3, shinR=0.3), 'snap'),
    (0.58, P(sq=0.04, lift=0.21, armL=2.15, armR=2.15, foreL=0.4, foreR=0.4, chestP=-0.08, headP=-0.10,
             thighL=-0.25, thighR=-0.25, shinL=0.55, shinR=0.55), 'out'),
    (0.76, P(sq=-0.17, lift=-0.02, hsq=-0.05, armL=1.80, armR=1.80, foreL=0.5, foreR=0.5,
             thighL=0.3, thighR=0.3, shinL=0.6, shinR=0.6, footL=-0.3, footR=-0.3, chestP=0.1), 'in'),
    (0.92, P(sq=0.05, lift=0.01, armL=2.00, armR=2.00, foreL=0.45, foreR=0.45, chestP=-0.05), 'out'),
]
for i, t in enumerate([1.12, 1.32, 1.52, 1.72]):   # fist pumps with head bobs
    up = i % 2 == 0
    CELEBRATE.append((t, P(sq=0.03 if up else -0.03, lift=0.02 if up else 0.0, armL=2.05 if up else 1.7, armR=2.05 if up else 1.7,
                           foreL=0.25 if up else 0.9, foreR=0.25 if up else 0.9, headP=-0.08 if up else 0.04,
                           chestR=0.05 if up else -0.05), 'back' if up else 'io'))
CELEBRATE += [
    (2.02, P(armL=-0.05, armR=-0.05, sq=-0.03), 'out'),
    (2.30, P(), 'io'),
]

SURPRISED = [  # the classic "take"
    (0.00, P(), 'io'),
    (0.09, P(sq=-0.10, hsq=-0.04, headP=0.10, chestP=0.06, armL=-0.1, armR=-0.1), 'in'),
    (0.22, P(sq=0.14, hsq=0.07, lift=0.05, headP=-0.16, chestP=-0.16, armL=0.85, armR=0.85,
             foreL=0.6, foreR=0.6, armLf=0.2, armRf=0.2, fwd=-0.02), 'snap'),
    (0.34, P(sq=0.09, hsq=0.05, lift=0.03, headP=-0.14, chestP=-0.14, armL=0.80, armR=0.80,
             foreL=0.65, foreR=0.65, armLf=0.2, armRf=0.2, fwd=-0.02), 'out'),
]
for i in range(4):  # tremble while holding the take
    t = 0.42 + i * 0.08
    s = 1 if i % 2 == 0 else -1
    SURPRISED.append((t, P(sq=0.09, hsq=0.05, lift=0.02, headP=-0.14, headY=0.035 * s, chestP=-0.14,
                           armL=0.80 + 0.04 * s, armR=0.80 - 0.04 * s, foreL=0.65, foreR=0.65, armLf=0.2, armRf=0.2, fwd=-0.02), 'io'))
SURPRISED += [
    (0.95, P(sq=-0.05, headP=0.04, chestP=0.03, armL=0.1, armR=0.1), 'out'),
    (1.15, P(sq=0.02), 'io'),
    (1.40, P(), 'io'),
]

# hands clasped behind the back, eyes up to the side: "hmm, let me think"
THINK_POSE = P(armL=-0.05, armR=-0.05, armLf=-0.55, armRf=-0.55, foreLb=0.75, foreRb=0.75, foreL=-0.25, foreR=-0.25,
               headP=-0.16, headY=0.22, headR=-0.10, chestP=-0.05, chestY=0.04)


def thinking(t, d=3.6):
    ph = t / d * TAU
    tap = S(t * TAU * 2.2)   # finger taps on the cheek
    rock = S(ph * 2)          # rocking heel-to-toe
    return add(THINK_POSE, P(fwd=0.012 * rock, chestP=0.03 * rock, footL=0.06 * max(0, rock), footR=0.06 * max(0, rock),
                             headR=0.06 * S(ph), headY=0.05 * S(ph + 1), sq=0.012 * S(ph * 4) * 0.5, hipsR=0.02 * S(ph)))


BORED = [  # sigh, slump, sway (loops)
    (0.00, P(chestP=0.10, headP=0.14, sq=-0.035, armL=-0.06, armR=-0.06, shoulderL=-0.05, shoulderR=-0.05), 'io'),
    (0.70, P(chestP=-0.06, headP=-0.06, sq=0.03, shoulderL=0.10, shoulderR=0.10, lift=0.005), 'io'),
    (1.00, P(chestP=-0.07, headP=-0.08, sq=0.035, shoulderL=0.12, shoulderR=0.12, lift=0.005), 'io'),
    (1.45, P(chestP=0.12, headP=0.16, sq=-0.045, armL=-0.07, armR=-0.07, shoulderL=-0.06, shoulderR=-0.06), 'out'),
    (2.20, P(chestP=0.10, headP=0.13, sq=-0.035, hipsR=0.05, chestR=-0.05, headR=0.10, armL=-0.06, armR=-0.06), 'io'),
    (2.90, P(chestP=0.10, headP=0.13, sq=-0.035, hipsR=-0.05, chestR=0.05, headR=-0.08, armL=-0.06, armR=-0.06), 'io'),
    (3.60, P(chestP=0.10, headP=0.14, sq=-0.035, armL=-0.06, armR=-0.06, shoulderL=-0.05, shoulderR=-0.05), 'io'),
]

SLEEPY = [  # slow nod off, jerk awake, nod again (loops)
    (0.00, P(headP=0.14, chestP=0.06, sq=-0.02, armL=-0.05, armR=-0.05), 'io'),
    (2.60, P(headP=0.36, chestP=0.11, sq=-0.035, headR=0.06, armL=-0.07, armR=-0.07), 'in'),
    (2.78, P(headP=-0.06, chestP=-0.03, sq=0.04, hsq=0.03, lift=0.01, headR=-0.03), 'snap'),
    (3.10, P(headP=0.02, chestP=0.02, sq=0.0, headR=0.0), 'out'),
    (5.00, P(headP=0.14, chestP=0.06, sq=-0.02, armL=-0.05, armR=-0.05), 'io'),
]


def walk(t, d=0.7):
    ph = t / d * TAU
    out = P()
    for s, sg in (('L', 1), ('R', -1)):
        sw = S(ph) * sg
        out[f'thigh{s}'] = 0.45 * sw
        out[f'shin{s}'] = 0.65 * max(0.0, -math.cos(ph) * sg) + 0.08
        out[f'foot{s}'] = -0.15 * sw
        out[f'arm{s}f'] = -0.40 * sw
        out[f'fore{s}b'] = 0.35
    b = abs(math.cos(ph))
    out.update(lift=0.03 * (1 - b), sq=0.04 * (1 - b) - 0.04 * b, hipsY=0.08 * S(ph), chestY=-0.10 * S(ph),
               headY=0.04 * S(ph), chestR=0.03 * math.cos(ph), headR=-0.03 * math.cos(ph), chestP=0.04)
    return out


HOP = [
    (0.00, P(), 'io'),
    (0.20, P(sq=-0.15, lift=-0.03, thighL=0.35, thighR=0.35, shinL=0.7, shinR=0.7, footL=-0.35, footR=-0.35, chestP=0.14, armL=-0.15, armR=-0.15, armLf=-0.3, armRf=-0.3), 'in'),
    (0.36, P(sq=0.16, lift=0.16, armL=0.9, armR=0.9, armLf=0.2, armRf=0.2, chestP=-0.08, thighL=-0.2, thighR=-0.2, shinL=0.35, shinR=0.35), 'snap'),
    (0.52, P(sq=0.03, lift=0.19, armL=0.8, armR=0.8, thighL=-0.25, thighR=-0.25, shinL=0.5, shinR=0.5), 'out'),
    (0.70, P(sq=-0.16, lift=-0.02, thighL=0.3, thighR=0.3, shinL=0.6, shinR=0.6, footL=-0.3, footR=-0.3, chestP=0.1), 'in'),
    (0.86, P(sq=0.05, lift=0.01), 'out'),
    (1.10, P(), 'io'),
]

RETURN = [  # "I'm back!" (1.6 s)
    (0.00, P(headP=0.12, chestP=0.06, sq=-0.02), 'io'),
    (0.12, P(sq=-0.12, lift=-0.02, thighL=0.25, thighR=0.25, shinL=0.5, shinR=0.5, footL=-0.25, footR=-0.25, headP=0.10, chestP=0.12), 'in'),
    (0.28, P(sq=0.14, lift=0.10, hsq=0.04, armL=1.15, armR=1.15, foreL=0.4, foreR=0.4, headP=-0.10, chestP=-0.08), 'snap'),
    (0.46, P(sq=-0.12, lift=-0.01, armL=0.3, armR=0.3, thighL=0.2, thighR=0.2, shinL=0.4, shinR=0.4, footL=-0.2, footR=-0.2), 'in'),
    (0.60, P(sq=0.04, armL=0.15, armR=0.15), 'out'),
    (0.74, P(headY=0.20, sq=0.01), 'io'),
    (0.88, P(headY=-0.20), 'io'),
    (1.02, P(headY=0.12), 'io'),
    (1.18, P(headY=-0.05), 'io'),
    (1.60, P(), 'io'),
]

CLIPS = [
    ('Idle', 4.0, idle, True), ('Intro', 0.65, INTRO, False), ('Wave', 2.2, WAVE, False),
    ('Look', 2.0, LOOK, False), ('Curious', 1.8, CURIOUS, False),
    ('PointLeft', 2.0, point('R'), False), ('PointRight', 2.0, point('L'), False),
    ('Happy', 1.8, happy, False), ('Celebrate', 2.3, CELEBRATE, False), ('Thinking', 3.6, thinking, True),
    ('Surprised', 1.4, SURPRISED, False), ('Walk', 0.7, walk, True), ('Hop', 1.1, HOP, False),
    ('Bored', 3.6, BORED, True), ('Sleepy', 5.0, SLEEPY, True), ('Return', 1.6, RETURN, False),
]

arm.animation_data_create()
for name, dur, spec, loop in CLIPS:
    act = bpy.data.actions.new(name); act.use_fake_user = True
    arm.animation_data.action = act
    last = int(round(dur * FPS))
    for f in range(0, last + 1):
        t = f / FPS
        if loop and f == last:
            t = 0.0   # seamless loop: last frame equals the first
        pose = spec(t) if callable(spec) else sample_keys(spec, t)
        apply_pose(pose)
        for b in PB:
            b.keyframe_insert('rotation_quaternion', frame=f)
            b.keyframe_insert('location', frame=f)
            b.keyframe_insert('scale', frame=f)
    print('clip', name, last)
arm.animation_data.action = bpy.data.actions['Idle']
bpy.context.scene.frame_set(0)
bpy.context.scene.render.fps = FPS
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print('SAVED')
