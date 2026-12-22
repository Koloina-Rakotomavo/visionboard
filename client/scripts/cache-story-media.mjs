import {readFile,mkdir,writeFile,stat} from 'node:fs/promises'
import path from 'node:path'
const json=async name=>JSON.parse(await readFile(new URL('../src/data/'+name,import.meta.url),'utf8'))
const [sheet,full,featured,extra,cast]=await Promise.all(['cinema-sheet.json','cinema-tmdb.json','cinema-tmdb-featured.json','cinema-editorial-catalog.json','cinema-cast.json'].map(json))
const catalog={...full,...featured,...extra}
const records=sheet.records.filter(r=>String(r.watched_date).startsWith('2026'))
const urls=new Set(),counts=new Map()
function add(url){if(typeof url==='string'&&/^https:\/\/(image\.tmdb\.org|media\.themoviedb\.org)\/t\/p\//.test(url))urls.add(url)}
for(const f of records){
  const m=catalog[f.title.trim().toLowerCase()+'::'+(f.release_year??'')]
  if(!m)continue
  add(m.poster_url);add(m.backdrop_url)
  for(const d of m.directors??[])add(d.profile_url)
  for(const id of new Set(cast.movies[String(m.tmdb_id)]??[]))counts.set(id,(counts.get(id)??0)+1)
}
for(const [id] of [...counts].sort((a,b)=>b[1]-a[1]).slice(0,30))add(cast.people[String(id)]?.profile_url)
add('https://media.themoviedb.org/t/p/w500/nbccV2pMoyLTCeg5DQip24Eq0Jp.jpg')
const variants=await json('cinema-poster-variants.json');for(const urls of Object.values(variants))for(const url of urls)add(url)
const out=new URL('../public/story-media/',import.meta.url);await mkdir(out,{recursive:true})
const manifest={},queue=[...urls];let cursor=0
async function worker(){
  while(cursor<queue.length){
    const original=queue[cursor++],u=new URL(original),name=path.basename(u.pathname)
    if(!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(name))continue
    const target=new URL(name,out)
    try{if((await stat(target)).size>500){manifest[original]=name;continue}}catch{}
    const candidates=[original,original.replace('https://image.tmdb.org','https://media.themoviedb.org'),original.replace('https://media.themoviedb.org','https://image.tmdb.org')]
    for(const url of [...new Set(candidates)]){
      try{
        const r=await fetch(url,{signal:AbortSignal.timeout(12000),headers:{'User-Agent':'Mozilla/5.0'}})
        if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))continue
        const bytes=Buffer.from(await r.arrayBuffer());if(bytes.length<500||bytes.length>10000000)continue
        await writeFile(target,bytes);manifest[original]=name;break
      }catch{}
    }
    if(!manifest[original])console.warn('Story media unavailable:',original)
  }
}
await Promise.all(Array.from({length:6},worker))
await writeFile(new URL('manifest.json',out),JSON.stringify(manifest))
console.log('Story media: '+Object.keys(manifest).length+'/'+queue.length+' cached')
