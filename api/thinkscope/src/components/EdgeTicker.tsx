export function EdgeTicker({words}:{words:string}){
 const phrase=words.split(' ').map(word=>'( '+word+' ) + ').join('').repeat(4)
 return <>{['left','right'].map(side=><div key={side} aria-hidden="true" className={'ticker mono '+side}><div><span>{phrase}</span><span>{phrase}</span></div></div>)}</>
}
