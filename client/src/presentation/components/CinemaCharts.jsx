import { useEffect, useRef } from 'react'
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip, DoughnutController, ArcElement } from 'chart.js'
Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, DoughnutController, ArcElement)
const base={responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{display:false},tooltip:{displayColors:false,backgroundColor:'#262a2e',titleColor:'#fff',bodyColor:'#eee'}},layout:{padding:{right:8,top:8}}}
const numeric={beginAtZero:true,ticks:{color:'#c8cacc',precision:0,stepSize:1,maxTicksLimit:6,font:{size:11}},grid:{color:'#343b40'},border:{display:false}}
const categorical={ticks:{color:'#c8cacc',font:{size:11},maxRotation:0,autoSkip:false},grid:{display:false},border:{display:false}}
function Canvas({config,label,className=''}) {
  const ref=useRef(null)
  useEffect(()=>{const instance=new Chart(ref.current,config);return ()=>instance.destroy()},[config])
  return <div className={'ed-chart '+className}><canvas ref={ref} role="img" aria-label={label}>{label}</canvas></div>
}
export function MonthlyChart({labels,values}) {
  const max=Math.max(0,...values)
  return <Canvas config={{type:'bar',data:{labels,datasets:[{label:'Séances',data:values,backgroundColor:values.map(v=>v>0&&v===max?'#00e054':'#66747b'),borderRadius:2,barPercentage:.76,maxBarThickness:44}]},options:{...base,scales:{x:categorical,y:{...numeric,suggestedMax:Math.max(4,max)}}}}} label={labels.map((m,i)=>m+' : '+values[i]+' séances').join(', ')}/>
}
export function GenreChart({genres}) {
  return <Canvas config={{type:'bar',data:{labels:genres.map(g=>g.name),datasets:[{label:'Films',data:genres.map(g=>g.count),backgroundColor:genres.map((_,i)=>i===0?'#00e054':'#66747b'),borderRadius:2,maxBarThickness:22}]},options:{...base,indexAxis:'y',scales:{x:numeric,y:categorical}}}} label={genres.map(g=>g.name+' : '+g.count+' films').join(', ')} className="ed-genre-canvas"/>
}
export function SupportChart({items}) {
  const shown=items.filter(x=>x.value>0)
  return shown.length?<div className="ed-support-chart"><Canvas config={{type:'doughnut',data:{labels:shown.map(x=>x.label),datasets:[{data:shown.map(x=>x.value),backgroundColor:shown.map(x=>x.color),borderWidth:0,spacing:2}]},options:{...base,cutout:'76%'}}} label={shown.map(x=>x.label+' : '+x.value).join(', ')} className="ed-support-canvas"/><ul className="ed-support-legend">{shown.map(x=><li key={x.label}><span className="ed-chart-key" style={{background:x.color}}/><span>{x.label}</span><b>{x.value}</b></li>)}</ul></div>:null
}
