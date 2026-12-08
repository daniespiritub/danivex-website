import { AnimationMixer, Box3, Group, LoopOnce, LoopRepeat, MathUtils, Quaternion, Vector3 } from 'three'

const xAxis = new Vector3(1, 0, 0)
const yAxis = new Vector3(0, 1, 0)
const looping = new Set(['IDLE', 'WAITING', 'THINKING', 'BORED', 'SLEEPY', 'MOVE_SIDE'])

// Facial expression per action (morph target weights). Missing targets are simply ignored.
export const faces = {
  INTRO: { MouthWide: .8, BrowUp: .7 },
  WAVE: { BrowUp: .7, Smile: .35, MouthWide: .45 },
  LOOK: { BrowUp: .45, MouthSmallO: .4 },
  CURIOUS: { BrowSkeptic: 1, MouthSmirk: .9, Curious: .65 },
  THINKING: { BrowSkeptic: .7, MouthSmallO: .75, Relaxed: .3 },
  HAPPY: { MouthWide: 1, BrowUp: .8, Smile: .55 },
  CELEBRATE: { MouthWide: 1, BrowUp: 1, Smile: .45 },
  SURPRISED: { MouthO: 1, BrowUp: 1 },
  BORED: { MouthFrown: .6, BrowSad: .6, Relaxed: .8, Sleepy: .2 },
  SLEEPY: { MouthSmallO: .45, BrowSad: .3, Sleepy: .95 },
  RETURN: { MouthWide: .6, BrowUp: .7 },
  POINT_LEFT: { BrowUp: .5, MouthSmirk: .3 },
  POINT_RIGHT: { BrowUp: .5, MouthSmirk: .3 },
  MOVE_SIDE: { MouthSmirk: .4 },
}
// Seconds of lip movement at the start of an action (the speech bubble shows the words).
export const talkTime = { WAVE: 1.3, RETURN: .8, POINT_LEFT: .9, POINT_RIGHT: .9, HAPPY: .7, CELEBRATE: .8, CURIOUS: .5, SURPRISED: .3 }
const visemes = ['MouthOpen', 'MouthE', 'MouthO', 'MouthOpen', 'MouthWide', 'MouthE', null, 'MouthOpen']
const mouthNames = ['MouthOpen', 'MouthO', 'MouthWide', 'MouthE', 'MouthFrown', 'MouthSmirk', 'MouthSmallO']
const faceNames = ['Blink', 'Smile', 'Curious', 'Sleepy', 'Relaxed', 'BrowUp', 'BrowSad', 'BrowAngry', 'BrowSkeptic', ...mouthNames]

export function disposeCharacter(root) {
  const geometries = new Set()
  const materials = new Set()
  const textures = new Set()
  const skeletons = new Set()
  const bitmaps = new Set()
  root.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry)
    if (object.skeleton) skeletons.add(object.skeleton)
    for (const material of [object.material].flat().filter(Boolean)) {
      materials.add(material)
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value)
    }
  })
  for (const texture of textures) {
    if (texture.image?.close) bitmaps.add(texture.image)
    texture.dispose()
  }
  for (const bitmap of bitmaps) bitmap.close()
  for (const geometry of geometries) geometry.dispose()
  for (const material of materials) material.dispose()
  for (const skeleton of skeletons) skeleton.dispose()
}

export function createCharacterRuntime(gltf, asset) {
  const root = new Group()
  const model = gltf.scene
  const bounds = new Box3().setFromObject(model)
  const size = bounds.getSize(new Vector3())
  if (!Number.isFinite(size.y) || size.y <= 0) throw new Error('Invalid Companion geometry')
  const center = bounds.getCenter(new Vector3())
  const scale = asset.height / size.y
  model.scale.multiplyScalar(scale)
  model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale)
  root.add(model)
  root.rotation.y = asset.rotationY
  const mixer = new AnimationMixer(model)
  const clips = new Map(gltf.animations.map((clip) => [clip.name.toLowerCase(), clip]))
  const face = []
  const gaze = []
  const parentWorld = new Quaternion()
  const offset = new Quaternion()
  const pitch = new Quaternion()
  const yaw = new Quaternion()
  model.traverse((object) => {
    if (object.morphTargetDictionary) face.push(object)
    // Anime convention: eyebrows stay visible over the fringe.
    if (object.isMesh && /^Brow/.test(object.name)) {
      object.renderOrder = 10
      for (const material of [object.material].flat()) material.depthTest = false
    }
    if (object.isBone && /DEF-(Head|Eye[._]?[LR])$/.test(object.name)) {
      gaze.push({ bone: object, base: object.quaternion.clone() })
    }
  })
  let playing = null
  let currentAction = null
  let elapsed = 0
  let lookX = 0
  let lookY = 0
  let disposed = false
  let actionStart = 0
  let turn = 0
  let faceAction = null
  return {
    root,
    update({ delta, action, pointer = { x: 0, y: 0 }, motion, facing = 0, talking = false, talkLevel = null }) {
      if (disposed) return
      const dt = motion ? Math.min(Math.max(delta, 0), .1) : 0
      elapsed += dt
      for (const { bone, base } of gaze) bone.quaternion.copy(base)
      const names = asset.clips[action] || asset.clips.IDLE
      const clip = names.map((name) => clips.get(name.toLowerCase())).find(Boolean) || clips.get('idle')
      if (clip && (motion || !playing)) {
        const next = mixer.clipAction(clip)
        if (next !== playing || currentAction !== action) {
          if (next !== playing) playing?.fadeOut(.16)
          next.reset().setLoop(looping.has(action) ? LoopRepeat : LoopOnce, Infinity)
          next.clampWhenFinished = true
          next.fadeIn(playing ? .16 : 0).play()
          playing = next
          currentAction = action
        }
      }
      mixer.update(dt)
      const canLook = !['SLEEPY', 'THINKING', 'POINT_LEFT', 'POINT_RIGHT'].includes(action)
      lookX = MathUtils.damp(lookX, canLook ? MathUtils.clamp(pointer.x || 0, -1, 1) : 0, 4, dt)
      lookY = MathUtils.damp(lookY, canLook ? MathUtils.clamp(pointer.y || 0, -1, 1) : 0, 4, dt)
      root.updateMatrixWorld(true)
      for (const { bone, base } of gaze) {
        const eye = /Eye/.test(bone.name)
        base.copy(bone.quaternion)
        bone.parent.getWorldQuaternion(parentWorld)
        yaw.setFromAxisAngle(yAxis, lookX * (eye ? .055 : .12))
        pitch.setFromAxisAngle(xAxis, lookY * (eye ? .035 : .065))
        offset.copy(parentWorld).invert().multiply(yaw).multiply(pitch).multiply(parentWorld)
        bone.quaternion.premultiply(offset)
      }
      // Turn toward the running direction, back to the viewer otherwise.
      turn = MathUtils.damp(turn, action === 'MOVE_SIDE' ? MathUtils.clamp(facing, -1, 1) * 1.15 : 0, 9, dt)
      root.rotation.y = asset.rotationY + turn
      if (action !== faceAction) { faceAction = action; actionStart = elapsed }
      const cycle = elapsed % 5.7
      const blink = cycle > 4.45 && cycle < 4.65 ? Math.sin((cycle - 4.45) / .2 * Math.PI) : 0
      const targets = Object.fromEntries(faceNames.map((name) => [name, 0]))
      Object.assign(targets, faces[action] || {})
      targets.Blink = action === 'SLEEPY' ? 0 : blink
      const since = elapsed - actionStart
      if (talking || since < (talkTime[action] || 0)) {
        for (const name of mouthNames) targets[name] = 0
        const syllable = Math.floor((talking ? elapsed : since) / .11)
        const shape = visemes[(syllable * 5 + 3) % visemes.length]
        if (typeof talkLevel === 'number') {
          // Real voice: open with the loudness, close in the pauses between words.
          const open = MathUtils.clamp((talkLevel - .06) * 1.7, 0, .85)
          if (open > .05) targets[shape || 'MouthOpen'] = open
        } else if (shape) targets[shape] = .5 + .3 * ((syllable * 7) % 3) / 2
      }
      if (!motion) {
        // Paused / reduced motion: never freeze mid-word with the mouth open.
        for (const mesh of face) {
          for (const name of mouthNames) {
            const index = mesh.morphTargetDictionary[name]
            if (index !== undefined && mesh.morphTargetInfluences[index] > .001) mesh.morphTargetInfluences[index] = 0
          }
        }
      } else {
        for (const mesh of face) {
          for (const [name, target] of Object.entries(targets)) {
            const index = mesh.morphTargetDictionary[name]
            if (index === undefined) continue
            const rate = name === 'Blink' ? 36 : name.startsWith('Mouth') ? 28 : 10
            mesh.morphTargetInfluences[index] = MathUtils.damp(mesh.morphTargetInfluences[index], target, rate, dt)
          }
        }
      }
    },
    dispose() {
      if (disposed) return
      disposed = true
      mixer.stopAllAction()
      mixer.uncacheRoot(model)
      disposeCharacter(root)
    },
  }
}
