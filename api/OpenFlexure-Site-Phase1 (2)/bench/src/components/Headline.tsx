import {useEffect,useState} from 'react'
// Condensed hand-lettered fallback for the portable build. Each glyph uses a 50 × 100 em box.
const glyphs:Record<string,string>={
 T:'M1 1H49V19H35V100H15V19H1Z',
 H:'M2 1H21V40H29V1H48V100H29V58H21V100H2Z',
 I:'M2 1H21V100H2Z',
 N:'M2 1H22L32 50V1H48V100H30L18 46V100H2Z',
 K:'M2 1H21V41L31 1H51L36 48L52 100H31L21 58V100H2Z',
 S:'M48 35H29V22Q29 16 25 16Q20 16 20 23C20 41 49 42 49 72Q49 101 25 101Q1 101 1 78V66H20V79Q20 85 25 85Q30 85 30 76C30 57 1 56 1 26Q1 0 25 0Q48 0 48 23Z',
 C:'M49 41H29V23Q29 16 25 16Q20 16 20 23V78Q20 85 25 85Q29 85 29 78V58H49V76Q49 101 25 101Q1 101 1 76V25Q1 0 25 0Q49 0 49 25Z',
 O:'M1 25Q1 0 25 0Q49 0 49 25V76Q49 101 25 101Q1 101 1 76ZM20 23V78Q20 85 25 85Q30 85 30 78V23Q30 16 25 16Q20 16 20 23Z',
 P:'M2 1H26Q49 1 49 25V40Q49 64 26 64H21V100H2ZM21 18V47H24Q30 47 30 39V26Q30 18 24 18Z',
 E:'M2 1H45V19H21V40H43V58H21V82H46V100H2Z'
}
export function Headline({title}:{title:string}){
 const [loaded,set]=useState(false)
 useEffect(()=>{document.fonts?.load('84px Anton').then(f=>set(f.length>0)).catch(()=>{})},[])
 let x=0
 const letters=[...title].map((ch,i)=>{
 const at=x;x+=ch==='I'?25:ch===' '?14:52
 return <path key={i} transform={'translate('+at+' 0)'} fillRule="evenodd" d={glyphs[ch]}/>
 })
 return <h1 aria-label={title}>{!loaded&&title==='THINK SCOPE'?<svg aria-hidden="true" viewBox={'0 0 '+x+' 101'} preserveAspectRatio="none" fill="currentColor">{letters}</svg>:
 <svg aria-hidden="true" viewBox="0 0 1000 200" preserveAspectRatio="none"><text x="0" y="198" fontSize={225} textLength="1000" lengthAdjust="spacingAndGlyphs" fill="currentColor">{title}</text></svg>}</h1>
}
