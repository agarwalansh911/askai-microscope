const art:Record<string,number>={
 'Slide library':2,'Slide viewer':2,'Study tools':1,'Live control':3,'Microscope access':3,
 'Slide scan':2,'Lab report':0,'Ask AI':1,'QR share':3,'Stain lab':1,'Zoom lab':3,
 'Gallery':2,'View':3,'Control':3,'Measure':2,'ZapSketch':1,'About':1
}
export function Headline({title}:{title:string}){
 const words=title.split(' '),last=words.pop()
 return <h1 className="field-heading"><span>{words.join(' ')} <em>{last}</em></span>
 <i className={'flora art-'+(art[title]??0)} aria-hidden="true"/></h1>
}
