// Compare the entire resolved npm graph and upstream notices after both builds.
import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const json = (file) => JSON.parse(readFileSync(file, 'utf8'))
const same = (a, b) => assert.ok(readFileSync(a).equals(readFileSync(b)), a + ' differs from ' + b)
for (const dir of ['starter', 'solution']) {
  const { packages } = json(dir + '/package-lock.json')
  const names = Object.keys(packages)
    .filter(Boolean)
    .map((x) => x.slice('node_modules/'.length))
  assert.equal(names.length, dir === 'starter' ? 3 : 5)
  const top = { ...packages[''].dependencies, ...packages[''].devDependencies }
  for (const name of names) {
    const folder = dir + '/node_modules/' + name
    const actual = json(folder + '/package.json')
    const lock = packages['node_modules/' + name]
    assert.equal(actual.version, lock.version)
    assert.equal(actual.license, lock.license)
    assert.match(lock.resolved, /^https:\/\/registry\.npmjs\.org\//)
    const files = readdirSync('licenses/' + name, { recursive: true, withFileTypes: true })
    let count = 0
    for (const f of files) {
      if (!f.isFile()) continue
      const path = f.parentPath + '/' + f.name
      const source =
        f.name === 'embedded.txt'
          ? dir + '/dist/licenses/embedded.txt'
          : path.replace('licenses/', dir + '/node_modules/')
      same(path, source)
      count++
    }
    assert.ok(count > 0)
    console.log(
      dir,
      top[name] ? 'direct' : 'transitive',
      name,
      actual.version,
      actual.license,
      count,
      'notices match',
      lock.resolved,
    )
  }
}
for (const file of ['ink', 'scenery', 'courier', 'route'])
  same('starter/src/' + file + '.ts', 'solution/src/' + file + '.ts')
console.log('AUDIT PASS')
