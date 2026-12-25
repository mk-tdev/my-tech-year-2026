import { readFile, readdir, access } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import assert from 'node:assert/strict'

const files=await readdir('dist',{recursive:true})
assert(files.includes('index.html'))
for (const path of files) {
  assert(!/\.map$|\.env|private|conversations\.json/i.test(path),'Unexpected file '+path)
  if(!/\.(js|css|html)$/.test(path))continue
  const contents=await readFile(join('dist',path),'utf8')
  assert(!/localhost:|127\.0\.0\.1|github_pat_|gh[pousr]_[a-z0-9]{25}|sk-[a-z0-9_-]{32}/i.test(contents),'Local URL or possible credential in '+path)
  if(path.endsWith('.js'))continue
  const refs=path.endsWith('.css')?/url\(["']?([^'")]+)["']?\)/g:/(?:href|src)="([^"]+)"/g
  for(const [,ref] of contents.matchAll(refs)){
    if(ref.startsWith('data:'))continue
    assert(!/^(\/|https?:|\.\.\/)/.test(ref),'Non-relative asset '+ref)
    await access(join('dist',dirname(path),ref))
  }
}
console.log('Static assets and relative links verified.')
