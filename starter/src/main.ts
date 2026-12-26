import { sky, ridges, island } from './scenery.js'
import { courier } from './courier.js'
import { box, label } from './ink.js'
import { route, names } from './route.js'

// This is a movement sandbox. Keep the art and route, replace the horizontal
// clamp with the 60 Hz movement and landing system described in the brief.
class Workshop extends Phaser.Scene {
  hero!: Phaser.GameObjects.Sprite
  left!: Phaser.Input.Keyboard.Key
  right!: Phaser.Input.Keyboard.Key
  create() {
    const canvas = this.textures.createCanvas('preview', 1280, 720)!
    const c = canvas.context
    c.drawImage(sky(), 0, 0)
    c.drawImage(ridges(false), 0, 0)
    c.drawImage(ridges(true), 0, 0)
    for (let i = 0; i < 3; i++) {
      const { x, y, w } = route[i]
      c.drawImage(island(w, i, i === 0, false), x - 120, y - 300)
    }
    box(c, '#142e40ec', 60, 54, 500, 126, 12)
    label(c, '逆风信使   /   起始工程', 94, 99, 32)
    label(c, names[0] + '   ·   A / D 在出发台移动，按 R 回到起点', 94, 144, 19)
    this.add.image(0, 0, 'preview').setOrigin(0)
    const pilot = this.textures.createCanvas('pilot', 400, 200)!.context
    pilot.translate(200, 173)
    courier(pilot, 'idle', 0)
    this.hero = this.add
      .sprite(176, 475, 'pilot')
      .setOrigin(0.5, 173 / 200)
      .setScale(0.53)
    this.left = this.input.keyboard!.addKey('A')
    this.right = this.input.keyboard!.addKey('D')
    this.input.keyboard!.on('keydown-R', () => {
      this.hero.x = 176
    })
    Object.defineProperty(window, 'previewX', { get: () => this.hero.x })
  }
  update(_time: number, delta: number) {
    const dir = +this.right.isDown - +this.left.isDown
    this.hero.x = Phaser.Math.Clamp(this.hero.x + dir * 0.22 * Math.min(delta, 100), 20, route[0].w - 20)
    if (dir) this.hero.setFlipX(dir < 0)
  }
}
new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game',
  scene: Workshop,
  width: 1280,
  height: 720,
  banner: false,
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
})
