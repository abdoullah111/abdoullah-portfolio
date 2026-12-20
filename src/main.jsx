import React, {useState, useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Github, Linkedin, Instagram, Download, ArrowUpRight, ArrowDown, MapPin, Globe, Menu, X, ArrowUp, Phone, Mail, Database, Laptop as LaptopIcon, Gamepad2} from 'lucide-react'
import siHtml5 from 'simple-icons/icons/html5.svg'
import siCss3 from 'simple-icons/icons/css3.svg'
import siJavascript from 'simple-icons/icons/javascript.svg'
import siPhp from 'simple-icons/icons/php.svg'
import siTailwindcss from 'simple-icons/icons/tailwindcss.svg'
import siGit from 'simple-icons/icons/git.svg'
import siGithub from 'simple-icons/icons/github.svg'
import {Controls,Effects,Logo,Typing} from './Effects'
import {copy, projects, email} from './data'
import './styles.css'
import {labels,Timeline,Card,Visits,Game,Assistant} from './Extras'
import './extras.css'

const ids = ['home','about','timeline','skills','projects','contact']
const skills = [['HTML',siHtml5],['CSS',siCss3],['JavaScript',siJavascript],['PHP',siPhp],['SQL',null],['Tailwind CSS',siTailwindcss],['Git',siGit],['GitHub',siGithub]]

function Socials(){
  return <div className="social">
    <a aria-label="GitHub" href="https://github.com/abdoullah111"><Github/></a>
    <a aria-label="LinkedIn" href="https://www.linkedin.com/in/abdoullah-bahny-605576450/"><Linkedin/></a>
    <a aria-label="Instagram" href="https://www.instagram.com/abde_bahny/"><Instagram/></a>
  </div>
}

function follow(e){
  if(!e.isPrimary || (e.type==='pointerup' && e.pointerType==='mouse'))return
  const el = e.currentTarget
  const portrait = el.querySelector('.portrait')
  if(e.type==='pointerleave'||e.type==='pointercancel'||e.type==='pointerup'){
    portrait.style.removeProperty('--x')
    portrait.style.removeProperty('--y')
    return
  }
  if(e.pointerType==='touch'&&!portrait.contains(e.target))return
  const box = portrait.getBoundingClientRect()
  portrait.style.setProperty('--x',Math.tanh((e.clientX-box.left-box.width*.5)/(box.width*.55)))
  portrait.style.setProperty('--y',Math.tanh((e.clientY-box.top-box.height*.32)/(box.height*.5)))
}

function Laptop({t,index,select}){
  const stage=React.useRef(null)
  const [title,slug,img]=projects[index]
  useEffect(()=>{
    const el=stage.current
    function draw(){
      const top=el.getBoundingClientRect().top
      const progress=Math.max(0,Math.min(1,(innerHeight-top)/(innerHeight*.55)))
      el.style.setProperty('--tilt',78*(1-progress)+'deg')
    }
    draw()
    window.addEventListener('scroll',draw)
    window.addEventListener('resize',draw)
    return ()=>{
      window.removeEventListener('scroll',draw)
      window.removeEventListener('resize',draw)
    }
  },[])
  return <div className="showcase" ref={stage}>
    <div className="laptop">
      <a className="lid" href={'https://abdoullah111.github.io/'+slug+'/'} target="_blank" rel="noreferrer" aria-label={t.demo+' · '+title}>
        <img key={slug} src={'./'+img+'.png'} alt={title}/>
      </a>
      <div className="base" aria-hidden="true"><i/></div>
    </div>
    <div className="switcher">{projects.map(([name,key],i)=>
      <button key={key} aria-pressed={i===index} onClick={()=>select(i)}>{name}</button>
    )}</div>
  </div>
}

function Project({project:[title,slug,img],t,index,select}){
  const [revealed,setRevealed]=useState(false)
  return <article className={revealed?'revealed':''}>
    <button className="cover" aria-expanded={revealed} aria-controls={slug} onClick={()=>{if(!revealed)select(index);setRevealed(!revealed)}}>
      {revealed ? <><X size={18}/>{t.close}</> : <>
        <small>0{index+1} / 03</small>
        <b>{title}</b>
        <strong>{t.reveal}<ArrowUpRight size={18}/></strong>
      </>}
    </button>
    <a id={slug} hidden={!revealed} href={'https://abdoullah111.github.io/'+slug+'/'} target="_blank" rel="noreferrer">
      <div className="preview"><img loading="lazy" src={'./'+img+'.png'} alt=""/></div>
      <h3>{title}</h3><p>{t.descriptions[index]}</p><strong>{t.demo}<ArrowUpRight/></strong>
    </a>
    {revealed && <div className="burst" aria-hidden="true">{Array.from({length:16},(_,i)=>
      <i key={i} style={{'--dx':(i%4-1.5)*210+'%','--dy':(Math.floor(i/4)-1.5)*210+'%','--spin':(i%2?1:-1)*(40+i*7)+'deg'}}/>
    )}</div>}
  </article>
}

const { VITE_EMAILJS_SERVICE_ID: service_id, VITE_EMAILJS_TEMPLATE_ID: template_id,
  VITE_EMAILJS_PUBLIC_KEY: user_id } = import.meta.env
const configured = Boolean(service_id && template_id && user_id)

function ContactForm({t}){
  const [show,setShow]=useState(false)
  const [status,setStatus]=useState('')
  async function send(event){
    event.preventDefault()
    if(status==='sending')return
    const form=event.currentTarget
    const fields=new FormData(form)
    const params=Object.fromEntries(['name','email','message'].map(key=>[key,fields.get(key).trim()]))
    if(!params.name || !params.message)return setStatus('invalid')
    if(!configured){
      window.location.href='mailto:'+email+'?subject=Portfolio&body='+encodeURIComponent([params.message,params.name,params.email].join('\n'))
      return
    }
    setStatus('sending')
    try{
      const response=await fetch('https://api.emailjs.com/api/v1.0/email/send',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({service_id,template_id,user_id,template_params:{...params,title:'Portfolio',time:new Date().toISOString()}}),
        signal:AbortSignal.timeout(20000)
      })
      if(!response.ok || (await response.text()).trim()!=='OK')throw new Error()
      form.reset()
      setStatus('sent')
    }catch{
      setStatus('failed')
    }
  }
  return <>
    <button className="compose" aria-controls="message" aria-expanded={show} onClick={()=>setShow(!show)}>
      {show?<><X/>{t.close}</>:<><Mail/>{t.write}</>}
    </button>
    <form id="message" hidden={!show} method="post" onSubmit={send} onInput={()=>setStatus("")}>
      <label>{t.name}<input name="name" disabled={status==="sending"} autoComplete="name" required maxLength={80}/></label>
      <label>Email<input type="email" name="email" disabled={status==="sending"} autoComplete="email" required/></label>
      <label>{t.message}<textarea name="message" disabled={status==="sending"} rows={5} required maxLength={1200}/></label>
      <button className="compose" disabled={status==='sending'}>
        {configured ? (status==='sending' ? t.sending : t.compose) : t.draft}<ArrowUpRight/>
      </button>
      <div role="status">{t[status]} {status==='failed' && <a href={'mailto:'+email}>{email}</a>}</div>
    </form>
  </>
}

function ScrollBio({text}){
  const paragraph=React.useRef(null)
  useEffect(()=>{
    const el=paragraph.current
    let frame=0
    function paint(){
      frame=0
      const {top,height}=el.getBoundingClientRect()
      const progress=(innerHeight*.88-top)/(innerHeight*.48+height*.6)
      const count=Math.round(Math.min(1,Math.max(0,progress))*el.children.length)
      Array.from(el.children).forEach((word,i)=>word.classList.toggle('read',i<count))
    }
    function schedule(){
      if(!frame)frame=requestAnimationFrame(paint)
    }
    paint()
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    return ()=>{
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',schedule)
    }
  },[text])
  return <p className="bio" ref={paragraph}>
    {text.split(/(\s+)/).map((word,i)=>i%2 ? word : <span key={i}>{word}</span>)}
  </p>
}

function App(){
  const [lang,setLang] = useState(()=>Object.keys(copy).includes(localStorage.lang) ? localStorage.lang : 'en')
  const [open,setOpen] = useState(false)
  const [active,setActive] = useState(0)
  const [preview,setPreview]=useState(0)
  const [showLaptop,toggleLaptop]=useState(false)
  const t = copy[lang]
  const l=labels[lang]
  const game=React.useRef(null)
  function play(){
    if(!game.current.open)game.current.showModal()
    game.current.scrollTop=0
  }
  useEffect(()=>{
    if(!open)return
    const menu=document.getElementById('navigation')
    const trigger=document.getElementById('menu-toggle')
    const dismiss=e=>{
      if(!menu.contains(e.target)&&!trigger.contains(e.target))setOpen(false)
    }
    const desktop=matchMedia('(min-width:1081px)')
    const close=()=>setOpen(false)
    menu.querySelector('a').focus({preventScroll:true})
    document.addEventListener('pointerdown',dismiss)
    document.addEventListener('focusin',dismiss)
    desktop.addEventListener('change',close)
    return ()=>{
      document.removeEventListener('pointerdown',dismiss)
      document.removeEventListener('focusin',dismiss)
      desktop.removeEventListener('change',close)
    }
  },[open])
  useEffect(()=>{
    localStorage.lang = lang
    document.documentElement.lang = lang
    document.title = 'Abdoullah Bahny | '+t.role
  },[lang])
  useEffect(()=>{
    const sections = ids.map(id=>document.getElementById(id))
    function update(){
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight-2
      setActive(bottom ? ids.length-1 : Math.max(0,sections.findLastIndex(el=>el.getBoundingClientRect().top <= innerHeight*.35)))
    }
    update()
    window.addEventListener('scroll',update)
    const observer = new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
      target.classList.toggle('visible',isIntersecting)
    }),{rootMargin:'0px 0px -6% 0px'})
    sections.forEach(el=>observer.observe(el))
    return ()=>{observer.disconnect();window.removeEventListener('scroll',update)}
  },[])
  return <>
    <div className="intro" aria-hidden="true">{[...'ABDOULLAH BAHNY'].map((c,i)=><span key={i} style={{animationDelay:i*45+'ms, 1.05s'}}>{c}</span>)}</div>
    <Effects/>
    <header onKeyDown={e=>{if(open&&e.key==='Escape'){setOpen(false);document.getElementById('menu-toggle').focus()}}}><div className="bar wrap">
      <Logo close={()=>setOpen(false)}/>
      <nav id="navigation" className={open?'open':''}>{ids.map((id,i)=>
        <a key={id} style={{'--step':i}} aria-current={active===i?'location':undefined} href={'#'+id} onClick={()=>setOpen(false)}>
          <small aria-hidden="true">0{i+1}</small>{t.nav[i]}<ArrowUpRight size={20} aria-hidden="true"/>
        </a>)}</nav>
      <div className="languages" role="group" aria-label={t.language}>
        <Globe size={16}/>{Object.keys(copy).map(code=><button key={code} lang={code} aria-pressed={lang===code}
          onClick={()=>setLang(code)}>{code.toUpperCase()}</button>)}
      </div>
      <Controls ids={ids} t={t} play={play}/>
      <button id="menu-toggle" aria-controls="navigation" aria-label={open?t.close:'Menu'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    </div></header>
    <main>
      <section id="home" onPointerDown={follow} onPointerMove={follow} onPointerLeave={follow}
        onPointerUp={follow} onPointerCancel={follow}>
        <div className="hero wrap">
          <div className="text">
            <small><MapPin size={16}/>{t.city}</small>
            <h1>Abdoullah<br/><span>Bahny</span></h1>
            <Typing key={lang} role={t.role}/>
            <div className="actions"><a href="#projects">{t.work}<ArrowDown/></a><a download href="./CV_Abdoullah_Bahny.pdf">{t.cv}<Download/></a></div>
            <Socials/>
          </div>
          <div className="portrait"><div className="orbit"><div className="portrait-frame">
            <svg viewBox="274 0 900 1024" role="img" aria-label="Abdoullah Bahny">
              <defs>
                <clipPath id="silhouette">
                  <path d="M291 1024 Q290 988 296 958 Q284 932 291 902 L305 802 Q315 755 354 735 Q409 692 536 613 Q540 604 549 596 L581 549 L592 545 Q596 527 609 525 Q620 514 601 430 Q577 438 550 379 Q520 323 564 329 L549 308 L535 277 L550 239 Q540 180 582 148 L617 121 Q639 80 693 82 L731 68 L769 78 L822 100 Q873 118 889 166 Q924 198 914 260 L895 280 L874 297 L873 330 Q925 318 899 367 L884 417 Q881 429 871 430 Q862 484 828 519 L814 585 L851 650 Q909 689 985 725 Q1025 736 1040 820 L1078 1024Z"/>
                </clipPath>
                <clipPath id="curlEdges"><rect x="510" y="40" width="430" height="300"/></clipPath>
                <filter id="portraitAlpha" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
                  {/* Remove black only around the curls outside the original silhouette. */}
                  <feColorMatrix values="1 0 0 0 0
                                         0 1 0 0 0
                                         0 0 1 0 0
                                         8 12 6 0 -0.25"/>
                </filter>
              </defs>
              <image href="./portrait.png" width="1536" height="1024" filter="url(#portraitAlpha)" clipPath="url(#curlEdges)"/>
              <image href="./portrait.png" width="1536" height="1024" clipPath="url(#silhouette)"/>
            </svg>
          </div></div></div>
        </div>
      </section>
      <section id="about" className="wrap">
        <h2>{t.nav[1]}</h2>
        <ScrollBio text={t.bio}/>
      </section>
      <Timeline t={t} l={l}/>
      <section id="skills" className="wrap"><h2>{t.nav[3]}</h2>
        <div className="system"><b>AB<span>.</span></b>
          <div className="planets">{skills.map(([name,icon],i)=>
            <div key={name} style={{'--angle':i*45+'deg'}}>
              <div>{icon?<i aria-hidden="true" style={{mask:'url("'+icon+'") center / contain no-repeat'}}/>:<Database/>}{name}</div>
            </div>)}</div>
        </div>
      </section>
      <section id="projects" className="wrap"><h2>{t.nav[4]}</h2>
        <div className="project-tools">
          <button aria-expanded={showLaptop} aria-controls="laptop-preview" onClick={()=>toggleLaptop(!showLaptop)}>
            {showLaptop?<X size={18}/>:<LaptopIcon size={18}/>}{showLaptop?t.close:t.laptop}
          </button>
          <button onClick={play}><Gamepad2 size={19}/>{l[7]}</button>
        </div>
        <div id="laptop-preview" hidden={!showLaptop}>{showLaptop&&<Laptop t={t} index={preview} select={setPreview}/>}</div>
        <div className="cards">{projects.map((project,i)=><Project key={project[1]} project={project} index={i} t={t} select={setPreview}/>)}</div>
      </section>
      <section id="contact" className="wrap"><h2>{t.talk}</h2>
        <Card t={t} l={l}/>
        <ContactForm t={t}/>
        <a href={'mailto:'+email}><Mail/>{email}</a>
        <a href="tel:+212716128773"><Phone/>+212 716 128 773</a><Socials/>
      </section>
    </main>
    <footer className="wrap">© {new Date().getFullYear()} Abdoullah Bahny<Visits l={l}/><a href="#home" aria-label={t.nav[0]}><ArrowUp/></a></footer>
    <Game modal={game} t={t} l={l}/>
    <Assistant key={lang} lang={lang} t={t} l={l} skills={skills.map(([name])=>name)}/>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)


