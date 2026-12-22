import diary from '../../data/letterboxd-story-diary-2026.json'
export function storyDetails(film){
 const entry=diary.entries[film?.id]
 const directors=film?.metadata?.directors?.map(d=>d.name).filter(Boolean)??[]
 return {rating:entry?entry.rating:film?.letterboxd_rating??null,review:entry?.review??'',directors:directors.length?directors:entry?.directors??[],url:entry?.url??null}
}
export function reviewExcerpt(review,limit=260){
 if(!review||review.length<=limit)return review||''
 const cut=review.slice(0,limit-1);const space=cut.lastIndexOf(' ')
 return cut.slice(0,space>limit*.65?space:cut.length).trimEnd()+'…'
}
