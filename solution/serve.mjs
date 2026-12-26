import { createServer } from 'node:http'
import { copyFileSync, writeFileSync, readFileSync, mkdirSync } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve('dist')
export function serve(port = 0) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript' }
  const server = createServer((req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname
    const file = resolve(root, '.' + (path === '/' ? '/index.html' : path))
    try {
      if (!file.startsWith(root + sep) || !types[extname(file)]) throw Error()
      const data = readFileSync(file)
      res.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-cache' })
      res.end(data)
    } catch {
      res.writeHead(404).end()
    }
  })
  return server.listen(port, '127.0.0.1')
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--prepare')) {
    mkdirSync(root + '/licenses', { recursive: true })
    // Preserve license blocks stripped from Phaser's minified file.
    const full = readFileSync('node_modules/phaser/dist/phaser.js', 'utf8').split(/\r?\n/)
    const section = (start, end) => {
      const a = full.findIndex((line) => line.includes(start))
      const b = full.findIndex((line, i) => i >= a && line.includes(end))
      if (a < 0 || b < 0) throw Error('Missing Phaser attribution: ' + start)
      return full.slice(a, b + 1)
    }
    const notices = [
      ...section('Earcut 2.2.4', '*/'),
      '',
      'Simplify.js',
      '/**',
      ...section('Copyright (c) 2017, Vladimir Agafonkin', '*/'),
      '',
      ...full.filter((line) => line.includes('// Copyright (c)')).map((line) => line.trim()),
    ]
    writeFileSync(root + '/licenses/embedded.txt', notices.join('\n') + '\n')
    for (const [source, dest] of [
      ['index.html', 'index.html'],
      ['node_modules/phaser/dist/phaser.min.js', 'phaser.min.js'],
      ['node_modules/phaser/LICENSE.md', 'licenses/phaser.md'],
      ['node_modules/eventemitter3/LICENSE', 'licenses/eventemitter3.txt'],
    ])
      copyFileSync(source, root + '/' + dest)
  } else {
    const server = serve(Number(process.env.PORT ?? 35086))
    server.on('listening', () => console.log('http://127.0.0.1:' + server.address().port))
  }
}
