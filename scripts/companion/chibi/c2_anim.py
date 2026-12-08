"""Author the 14 companion clips as keyframed actions on the chibi rig."""
import bpy, math
from mathutils import Quaternion, Vector

bpy.ops.wm.open_mainfile(filepath='D:/DaniVexChibi/work/c1_rig.blend')
arm = bpy.data.objects['ChibiRig']
PB = arm.pose.bones
FPS = 30
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)


def env(t, dur, a=0.35, b=0.35):
    """Smooth in/out envelope."""
    def s(x):
        x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
    return s(t / a) * s((dur - t) / b)


def reset():
    for b in PB:
        b.rotation_mode = 'QUATERNION'
        b.rotation_quaternion = (1, 0, 0, 0)
        b.location = (0, 0, 0)


def rot(name, axis, ang):
    """Rotate bone about an armature-space axis (applied on top of current pose)."""
    if abs(ang) < 1e-6:
        return
    b = PB[name]
    basis = b.bone.matrix_local.to_quaternion()
    q = basis.inverted() @ Quaternion(Vector(axis), ang) @ basis
    b.rotation_quaternion = q @ b.rotation_quaternion


def lift(dz, dy=0.0):
    """Move the whole body (Root bone) in armature space."""
    b = PB['Root']
    basis = b.bone.matrix_local.to_quaternion()
    b.location = basis.inverted() @ Vector((0, dy, dz))


def raise_arm(side, a):
    rot(f'UpperArm.{side}', Y, -a if side == 'L' else a)


def raise_fore(side, a):
    rot(f'Forearm.{side}', Y, -a if side == 'L' else a)


def breathe(t, amp=1.0):
    p = math.sin(t * math.tau / 4.0)
    rot('Chest', X, -0.015 * p * amp)
    rot('DEF-Head', Y, 0.02 * math.sin(t * math.tau / 5.0) * amp)
    for s in 'LR':
        raise_arm(s, 0.025 * p * amp)
    lift(0.003 * (p + 1) * amp)


def clip_idle(t, d):
    breathe(t)


def clip_wave(t, d):
    e = env(t, d, 0.4, 0.45)
    breathe(t, 0.5)
    raise_arm('R', 1.0 * e)
    rot('UpperArm.R', X, -0.30 * e)
    raise_fore('R', 0.95 * e)
    rot('Hand.R', Y, 0.35 * e * math.sin(t * 11))
    rot('Forearm.R', Y, 0.12 * e * math.sin(t * 11 + 0.6))
    rot('DEF-Head', Y, -0.10 * e)
    rot('Chest', Y, -0.04 * e)


def clip_look(t, d):
    breathe(t, 0.6)
    e = env(t, d, 0.4, 0.4)
    yaw = math.sin(t / d * math.tau) * 0.38 * e
    rot('DEF-Head', Z, yaw)
    rot('Neck', Z, yaw * 0.3)
    rot('Chest', Z, yaw * 0.15)


def point(t, d, side):
    e = env(t, d, 0.35, 0.4)
    breathe(t, 0.5)
    sign = -1 if side == 'R' else 1
    raise_arm(side, 0.95 * e)
    rot(f'UpperArm.{side}', X, -0.25 * e)
    raise_fore(side, 0.15 * e)
    rot('DEF-Head', Z, 0.28 * sign * e)
    rot('Chest', Z, 0.10 * sign * e)
    rot('DEF-Head', Y, -0.05 * sign * e)


def clip_point_left(t, d):
    point(t, d, 'R')   # character's right arm points to the viewer's left


def clip_point_right(t, d):
    point(t, d, 'L')


def clip_happy(t, d):
    e = env(t, d, 0.3, 0.35)
    bounce = abs(math.sin(t * math.pi * 2.2))
    lift(0.045 * bounce * e)
    for s in 'LR':
        raise_arm(s, 0.45 * e + 0.1 * bounce * e)
        raise_fore(s, 0.3 * e)
    rot('DEF-Head', Y, 0.10 * math.sin(t * math.pi * 2.2) * e)
    rot('Chest', Y, 0.05 * math.sin(t * math.pi * 2.2) * e)


def clip_celebrate(t, d):
    e = env(t, d, 0.3, 0.4)
    jump = max(0.0, math.sin(t * math.pi * 2.0))
    lift(0.11 * jump * e)
    for s in 'LR':
        raise_arm(s, 1.25 * e)
        rot(f'UpperArm.{s}', X, -0.2 * e)
        raise_fore(s, 0.55 * e + 0.15 * math.sin(t * 12) * e)
    for s in 'LR':
        rot(f'Thigh.{s}', X, -0.25 * jump * e)
        rot(f'Shin.{s}', X, 0.45 * jump * e)
    rot('DEF-Head', X, -0.12 * e)


def clip_thinking(t, d):
    e = env(t, d, 0.5, 0.5)
    breathe(t, 0.6)
    rot('UpperArm.R', X, -1.2 * e)
    rot('UpperArm.R', Y, 0.9 * e)
    rot('Forearm.R', X, -1.0 * e)
    rot('Forearm.R', Y, -0.6 * e)
    rot('Hand.R', X, -0.3 * e)
    rot('DEF-Head', Y, 0.15 * e)
    rot('DEF-Head', X, 0.06 * e + 0.02 * math.sin(t * 2) * e)
    rot('DEF-Head', Z, -0.12 * e)


def clip_surprised(t, d):
    e = env(t, d, 0.12, 0.5)
    rot('Chest', X, 0.16 * e)
    rot('DEF-Head', X, 0.10 * e)
    lift(0.05 * math.sin(min(1, t / 0.35) * math.pi) * (t < 0.35))
    for s in 'LR':
        raise_arm(s, 0.75 * e)
        raise_fore(s, 0.55 * e)
        rot(f'Forearm.{s}', X, -0.4 * e)


def clip_walk(t, d):
    ph = t / d * math.tau
    for s, sg in (('L', 1), ('R', -1)):
        sw = math.sin(ph) * sg
        rot(f'Thigh.{s}', X, -0.42 * sw)
        rot(f'Shin.{s}', X, 0.55 * max(0.0, -math.cos(ph) * sg) + 0.1)
        rot(f'Foot.{s}', X, 0.15 * sw)
        rot(f'UpperArm.{s}', X, 0.38 * sw)
        raise_arm(s, -0.05)
    lift(0.022 * abs(math.cos(ph)))
    rot('Hips', Z, 0.06 * math.sin(ph))
    rot('Chest', Z, -0.08 * math.sin(ph))
    rot('DEF-Head', Z, 0.03 * math.sin(ph))


def clip_hop(t, d):
    # crouch 0-0.25, jump 0.25-0.65, land 0.65-1.0
    if t < 0.25:
        c = math.sin(t / 0.25 * math.pi / 2); up = 0.0
    elif t < 0.65:
        c = 1 - math.sin((t - 0.25) / 0.15 * math.pi / 2) if t < 0.4 else 0.0
        up = math.sin((t - 0.25) / 0.4 * math.pi)
    else:
        k = (t - 0.65) / (d - 0.65)
        c = math.sin(k * math.pi) * 0.7; up = 0.0
    lift(0.16 * up - 0.06 * c)
    for s in 'LR':
        rot(f'Thigh.{s}', X, -0.55 * c - 0.2 * up)
        rot(f'Shin.{s}', X, 1.0 * c + 0.35 * up)
        rot(f'Foot.{s}', X, -0.45 * c)
        raise_arm(s, 0.9 * up - 0.15 * c)
    rot('Chest', X, 0.18 * c)


def clip_bored(t, d):
    ph = t / d * math.tau
    rot('Hips', Y, 0.05 * math.sin(ph))
    rot('Chest', Y, -0.06 * math.sin(ph))
    rot('Chest', X, 0.05 + 0.03 * math.sin(ph * 2))
    rot('DEF-Head', X, 0.14 + 0.03 * math.sin(ph))
    rot('DEF-Head', Y, 0.10 * math.sin(ph))
    for s in 'LR':
        raise_arm(s, -0.12 + 0.03 * math.sin(ph * 2))
    lift(0.003 * math.sin(ph * 2))


def clip_sleepy(t, d):
    ph = t / d * math.tau
    nod = 0.5 + 0.5 * math.sin(ph - math.pi / 2)
    rot('Chest', X, 0.08 + 0.04 * nod)
    rot('DEF-Head', X, 0.08 + 0.12 * nod)
    rot('DEF-Head', Y, 0.08 * math.sin(ph * 0.5))
    for s in 'LR':
        raise_arm(s, -0.15)
    lift(-0.004 * nod)


def clip_return(t, d):
    e = env(t, d, 0.2, 0.4)
    up = math.sin(min(1, t / 0.6) * math.pi)
    lift(0.06 * up)
    for s in 'LR':
        raise_arm(s, 0.35 * up)
    rot('DEF-Head', X, -0.06 * e)


CLIPS = [
    ('Idle', 4.0, clip_idle), ('Wave', 2.6, clip_wave), ('Look', 3.2, clip_look),
    ('PointLeft', 2.6, clip_point_left), ('PointRight', 2.6, clip_point_right),
    ('Happy', 2.2, clip_happy), ('Celebrate', 2.4, clip_celebrate), ('Thinking', 3.6, clip_thinking),
    ('Surprised', 1.6, clip_surprised), ('Walk', 1.0, clip_walk), ('Hop', 1.1, clip_hop),
    ('Bored', 4.0, clip_bored), ('Sleepy', 4.0, clip_sleepy), ('Return', 1.2, clip_return),
]

arm.animation_data_create()
for name, dur, fn in CLIPS:
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    arm.animation_data.action = act
    last = int(round(dur * FPS))
    for f in range(0, last + 1, 2):
        reset()
        fn(f / FPS, dur)
        for b in PB:
            b.keyframe_insert('rotation_quaternion', frame=f)
            b.keyframe_insert('location', frame=f)
    print('clip', name, last)
arm.animation_data.action = bpy.data.actions['Idle']
reset()
bpy.context.scene.render.fps = FPS
bpy.ops.wm.save_as_mainfile(filepath='D:/DaniVexChibi/work/c2_anim.blend')
print('SAVED')
