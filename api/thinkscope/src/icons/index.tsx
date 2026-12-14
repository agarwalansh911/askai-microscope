const paths={
 Home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 Library:'M3 4h4v16H3zM10 4v16m3-15 4-1 4 15-4 1z',
 Study:'M12 7Q7 3 2 5v14q5-2 10 2 5-4 10-2V5q-5-2-10 2v14',
 Scope:'m10 3 5 2-4 10-5-2zM8 14l-1 2m7-7a6 6 0 0 1-1 12H3m0-4h8m2-14 1-2',
 Create:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M7 12h10m-5-5v10',
 settings:'M10 2h4l.6 2.6 2 .9 2.5-1.1 2.2 3.5-2 2v4.2l2 2-2.2 3.5-2.5-1.1-2 .9L14 22h-4l-.6-2.6-2-.9-2.5 1.1-2.2-3.5 2-2V10l-2-2 2.2-3.6 2.5 1.1 2-.9ZM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0',
 arrow:'M4 12h16m-7-7 7 7-7 7',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',
 pause:'M8 5v14m8-14v14',play:'M7 4v16l13-8z',rotate:'M7 9H2V4m0 5a11 8 0 1 1 2 8M8 12v2m4-2v2m4-2v2',
 calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4m-8 7h2m4 0h2',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 check:'m5 12 4 4L19 6',back:'M20 12H4m7-7-7 7 7 7',slide:'M2 5h20v14H2zM8 5v14m10-7a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
}
export type IconName=keyof typeof paths
export function Icon({name,size=22}:{name:IconName;size?:number}){
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
export function Mark(){return <svg width="39" height="42" viewBox="0 0 40 42" aria-hidden="true"><g transform="rotate(26 20 21)"><rect x="7" y="1" width="26" height="40" rx="9" fill="var(--magenta)"/><circle cx="20" cy="17" r="9" fill="var(--surface)"/><circle cx="20" cy="17" r="5" fill="var(--gear)"/><path d="M15 32h10" stroke="white" strokeWidth="3" strokeLinecap="round"/></g></svg>}
