import { makeSummaryBlob } from './cinemaStoryExport'
export async function downloadRecapCard(stats,edition,allStats=stats){
 const blob=await makeSummaryBlob(stats,allStats,edition),url=URL.createObjectURL(blob)
 const link=document.createElement('a');link.href=url;link.download='mon-annee-au-cinema-'+String(edition).replace(/[^\w-]/g,'-')+'.png';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
