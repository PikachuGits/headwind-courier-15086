import { Run, HZ } from './model.js'
import { courier } from './courier.js'
import { world, hud } from './view.js'
import { route } from './route.js'

class Chime {
  ctx?: AudioContext
  muted = false
  unlock() {
    if (!this.ctx && window.AudioContext) this.ctx = new AudioContext()
    if (this.ctx?.state === 'suspended') void this.ctx.resume()
  }
  sound(from: number, to: number, length: number) {
    if (this.muted || !this.ctx) return
    const c = this.ctx,
      t = c.currentTime,
      osc = c.createOscillator(),
      gain = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(from, t)
    osc.frequency.exponentialRampToValueAtTime(to, t + length)
    gain.gain.setValueAtTime(0.058, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
    osc.connect(gain)
    gain.connect(c.destination)
    osc.start()
    osc.stop(t + length)
  }
}

class Post extends Phaser.Scene {
  state = new Run()
  soundFx = new Chime()
  hero!: Phaser.GameObjects.Sprite
  bg!: Phaser.Textures.CanvasTexture
  overlay!: Phaser.Textures.CanvasTexture
  held = new Set<string>()
  command = ''
  jump = false
  last = 0
  debt = 0
  titleTick = 0
  create() {
    const layer = (name: string) => {
      const tex = this.textures.createCanvas(name, 1280, 720)!
      this.add.image(0, 0, name).setOrigin(0)
      tex.context.lineJoin = tex.context.lineCap = 'round'
      return tex
    }
    this.bg = layer('valley')
    const poses = ['idle', 'jump', 'glide', 'run']
    for (const pose of poses)
      for (let i = 0; i < 8; i++) {
        const z = pose === 'glide' ? 2 : 1
        const tex = this.textures.createCanvas(pose + i, 400 * z, 200 * z)!
        const c = tex.context
        c.lineJoin = c.lineCap = 'round'
        c.scale(z, z)
        c.translate(200, 173)
        courier(c, pose, (i * Math.PI) / 4)
        tex.refresh()
      }
    this.hero = this.add.sprite(0, 0, 'idle0').setOrigin(0.5, 173 / 200)
    this.overlay = layer('hud')
    const keyboard = this.input.keyboard!
    keyboard.addCapture('SPACE,LEFT,RIGHT,UP')
    // Phaser can revisit queued DOM events when several arrive before POST_STEP.
    const seen = new WeakSet<KeyboardEvent>()
    keyboard.on('keydown', (e: KeyboardEvent) => {
      if (seen.has(e) || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      seen.add(e)
      this.soundFx.unlock()
      this.held.add(e.code)
      switch (e.code) {
        case 'Space':
        case 'ArrowUp':
          this.jump = true
          break
        case 'KeyP':
        case 'Escape':
          this.command = 'pause'
          break
        case 'Enter':
          this.command = 'start'
          break
        case 'KeyR':
          this.command = 'reset'
          break
        case 'KeyM':
          this.soundFx.muted = !this.soundFx.muted
          break
      }
    })
    keyboard.on('keyup', (e: KeyboardEvent) => {
      if (seen.has(e)) return
      seen.add(e)
      this.held.delete(e.code)
    })
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.soundFx.unlock()
      const inside = (x: number, y: number) => Math.abs(x - p.x) < 125 && Math.abs(y - p.y) < 32
      if (this.state.mode === 'title' ? inside(228, 414) : inside(640, 490)) this.command = 'start'
    })
    this.game.events.on('blur', () => {
      this.held.clear()
      this.jump = false
      this.command = ''
      if (this.state.mode === 'fly') this.state.step({ axis: 0, command: 'pause' })
    })
    // A serialized copy for external QA, with no game object reference.
    Object.defineProperty(window, 'flightReport', {
      get: () => JSON.stringify({ ...this.state, wind: this.state.wind, muted: this.soundFx.muted }),
    })
    this.last = performance.now()
    this.paint()
  }
  advance() {
    const m = this.state,
      held = (...keys: string[]) => keys.some((k) => this.held.has(k))
    const before = m.mode,
      ground = m.floor,
      last = m.stage,
      open = m.open
    const axis = +held('KeyD', 'ArrowRight') - +held('KeyA', 'ArrowLeft')
    m.step({ axis, jump: this.jump, hold: held('Space', 'ArrowUp'), command: this.command })
    this.jump = false
    this.command = ''
    if (m.mode === 'title') this.titleTick++
    if (before === 'fly') {
      if (m.mode === 'lost' || m.mode === 'fall') this.soundFx.sound(350, 65, 0.52)
      else if (m.stage > last) this.soundFx.sound(520, 1550, 0.61)
      else if (m.floor < 0 && ground >= 0 && m.vy < 0) this.soundFx.sound(270, 690, 0.19)
      else if (m.open && !open) this.soundFx.sound(170, 470, 0.21)
      else if (m.floor >= 0 && ground < 0) this.soundFx.sound(165, 75, 0.14)
    } else if (m.mode === 'fly') this.soundFx.sound(470, 800, 0.24)
  }
  update() {
    const now = performance.now()
    this.debt += (Math.min(150, now - this.last) * HZ) / 1000
    this.last = now
    while (this.debt >= 1 - 1e-8) {
      this.advance()
      this.debt--
    }
    this.paint()
  }
  paint() {
    const m = this.state,
      title = m.mode === 'title',
      t = title ? this.titleTick : m.tick
    const cam = Phaser.Math.Clamp(m.x - 327, 0, route.at(-1)!.x - 760)
    world(this.bg.context, m, t, cam)
    const pose = title || m.open ? 'glide' : m.floor < 0 ? 'jump' : Math.abs(m.vx) > 18 ? 'run' : 'idle'
    const frame = Math.floor(t / (pose === 'run' ? 3 : 8)) % 8
    const y = m.y + (pose === 'idle' ? 1 : 0)
    this.hero
      .setTexture(pose + frame)
      .setFlipX(!title && m.facing < 0)
      .setPosition(title ? 798 : m.x - cam, title ? 431 + 10 * Math.sin(t / 32) : y)
      .setScale(title ? 0.745 : m.open ? 0.265 : 0.53)
      .setAngle(title ? -9 + 2 * Math.sin(t / 44) : 0)
      .setVisible(m.mode !== 'lost' && m.mode !== 'fall')
    hud(this.overlay.context, m, this.soundFx.muted, cam)
  }
}
new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game',
  width: 1280,
  height: 720,
  scene: Post,
  backgroundColor: '#315161',
  banner: false,
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
})
