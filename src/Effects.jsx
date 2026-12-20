import React,{useEffect,useState,useRef} from 'react'
import {Code2,Moon,Waves,Terminal,X} from 'lucide-react'

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

export function Typing({role}){
  const [value,setValue]=useState(role)
  useEffect(()=>{
    if(reduced()) return
    const words=[role,'YouCode · UM6P','React + PHP']
    let i=0,n=role.length,erase=true,timer
    function tick(){
      n+=erase?-1:1
      setValue(words[i].slice(0,n))
      if(!n){i=(i+1)%words.length;erase=false}
      else if(n===words[i].length) erase=true
      timer=setTimeout(tick,n===words[i].length?2400:erase?48:95)
    }
    timer=setTimeout(tick,2600)
    return ()=>clearTimeout(timer)
  },[role])
  return <div className="role"><b className="typed">{role}<em aria-hidden="true">{value}</em></b></div>
}

export function Controls({ids,t,play}){
  const modal=useRef(null)
  const modes=['dark','hack','ocean']
  const [mode,setMode]=useState(()=>localStorage.theme==='light'?'hack':modes.includes(localStorage.theme)?localStorage.theme:'dark')
  const [terminalHack,setHack]=useState(false)
  const hack=terminalHack||mode==='hack'
  const next=(modes.indexOf(mode)+1)%modes.length
  const Icon=[Moon,Code2,Waves][next]
  const [log,setLog]=useState([])
  const commands=['help',...ids,'game','clear','exit',...(hack?['hack']:[])]
  const help=commands.join(' · ')
  const input=useRef(null)
  function openTerminal(){
    modal.current.showModal()
    input.current.focus()
  }
  useEffect(()=>{
    document.documentElement.dataset.theme=hack?'hack':mode
    if(!terminalHack)return
    const escape=e=>{
      if(e.key==='Escape'&&!document.querySelector('dialog[open],nav.open'))setHack(false)
    }
    window.addEventListener('keydown',escape)
    return ()=>window.removeEventListener('keydown',escape)
  },[mode,hack,terminalHack])
  function theme(e){
    const root=document.documentElement
    root.style.setProperty('--origin',e.clientX+'px '+e.clientY+'px')
    function toggle(){
      root.dataset.theme=modes[next]
      localStorage.theme=modes[next]
      setMode(modes[next])
    }
    if(document.startViewTransition&&!reduced()) document.startViewTransition(toggle)
    else toggle()
  }
  function run(value){
    const field=input.current
    const raw=value.trim().toLowerCase().replace(/^cd +/,'')
    const cmd=ids[t.nav.findIndex(label=>label.toLowerCase()===raw)]||raw
    field.value=''
    field.focus()
    if(!cmd)return
    if(cmd==='hack'){
      modal.current.close()
      if(mode==='hack'){
        localStorage.theme='dark'
        setMode('dark')
      }else setHack(!terminalHack)
      return
    }
    if(cmd==='clear')return setLog([])
    if(ids.includes(cmd)||cmd==='exit'||cmd==='game'){
      modal.current.close()
      if(cmd==='game')play()
      if(ids.includes(cmd)){
        if(location.hash==='#'+cmd)document.getElementById(cmd).scrollIntoView()
        else location.hash=cmd
      }
      return
    }
    setLog(prev=>[...prev.slice(-3),'$ '+cmd+'\n'+(cmd==='help'?help:'? → help')])
  }
  return <div className="tools">
    {terminalHack?<button className="leave-hack" onClick={()=>setHack(false)} aria-label={t.close+' · Hack'} title={t.close+' · Hack'}><X/></button>:<button onClick={theme} aria-label={t.theme[next]} title={t.theme[next]}><Icon/></button>}
    {hack&&<div className="codefall" aria-hidden="true">{Array.from({length:26},(_,i)=>
        <i key={i} style={{left:i*4+'%',animationDelay:-(i*3.7%9)+'s',animationDuration:(7+i%6)+'s'}}>{(i*137+2026).toString(2)} AB {i.toString(16)}</i>
      )}</div>}
    <button onClick={openTerminal} aria-label="Terminal"><Terminal/></button>
    <dialog ref={modal} aria-label="Terminal">
      <strong>AB ~/portfolio <button aria-label={t.close} onClick={()=>modal.current.close()}><X/></button></strong>
      <div className="commands">{commands.map(c=><button key={c} onClick={()=>run(c)}>{c}</button>)}</div>
      <div role="log">{log.map((line,i)=><pre key={i}>{line}</pre>)}</div>
      <form onSubmit={e=>{e.preventDefault();run(input.current.value)}}>$ 
        <input ref={input} aria-label="Terminal" autoComplete="off" placeholder="help" maxLength={32}
          onKeyDown={e=>{
            if(e.key==='Enter'&&!e.nativeEvent.isComposing){
              e.preventDefault()
              if(!e.repeat)run(e.currentTarget.value)
            }
          }}/>
        <button aria-label="Enter">↵</button>
      </form>
    </dialog>
  </div>
}

export function Effects(){
  useEffect(()=>{
    const ring=document.querySelector('.ring')
    const stars=document.querySelector('.stars')
    const progress=document.querySelector('.progress')
    let last
    function update(){
      progress.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')'
    }
    function reset(){
      ring.hidden=true
      if(last){last.style.removeProperty('transform');last.style.removeProperty('translate');last=null}
    }
    function move(e){
      if(e.pointerType!=='mouse'||reduced())return reset()
      const {clientX:x,clientY:y}=e
      const target=e.target.closest('article:not(.revealed),.actions a,.compose,.social a,.tools>button')
      if(last!==target)reset()
      ring.hidden=false
      ring.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(e.target.closest('button,a')?1.75:1)+')'
      stars.style.translate=(x/innerWidth-.5)*25+'px '+(y/innerHeight-.5)*25+'px'
      last=target
      if(!target)return
      const box=target.getBoundingClientRect()
      const dx=(x-box.left)/box.width-.5,dy=(y-box.top)/box.height-.5
      if(target.matches('article'))target.style.transform='perspective(850px) rotateX('+(-dy*20)+'deg) rotateY('+dx*20+'deg)'
      else target.style.translate=dx*14+'px '+dy*12+'px'
    }
    const observer=new ResizeObserver(update)
    observer.observe(document.body)
    window.addEventListener('scroll',update)
    window.addEventListener('pointermove',move)
    document.documentElement.addEventListener('pointerleave',reset)
    window.addEventListener('click',reset)
    return ()=>{
      observer.disconnect()
      window.removeEventListener('scroll',update)
      window.removeEventListener('pointermove',move)
      document.documentElement.removeEventListener('pointerleave',reset)
      window.removeEventListener('click',reset)
    }
  },[])
  return <div aria-hidden="true" className="effects">
    <div className="progress"/><div hidden className="ring"/>
    <div className="stars">{Array.from({length:64},(_,i)=><i key={i} style={{left:(i*61.8%100)+'%',top:(i*i*13.17%100)+'%',animationDelay:-i*.37+'s'}}/>)}</div>
  </div>
}

export function Logo({close}){
  const count=useRef(0)
  const [party,setParty]=useState(false)
  useEffect(()=>{
    if(party){const timer=setTimeout(()=>setParty(false),2200);return ()=>clearTimeout(timer)}
  },[party])
  return <><a className="logo" href="#home" onClick={()=>{close();if(++count.current%5===0)setParty(true)}}>A<span>B.</span></a>
    {party&&<div className="party" aria-hidden="true"><b>AB.</b>{Array.from({length:36},(_,i)=><i key={i} style={{'--angle':i*10+'deg','--distance':25+i%5*6+'vmin'}}>✦</i>)}</div>}
  </>
}
