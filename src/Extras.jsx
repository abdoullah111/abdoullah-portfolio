import React,{useState,useEffect,useRef} from 'react'
import {QRCodeSVG} from 'qrcode.react'
import {X,MessageCircle,RotateCw,Send,Users,Trophy,GraduationCap,Code2} from 'lucide-react'
import {email,projects} from './data'

export const labels={
  en:['Education','Literature baccalaureate','Flip card','Scan to save contact','Visits','Ask about Abdoullah','Ask about skills, projects or education.','Match the pairs','Moves','Play again','Pairs complete!','This browser'],
  fr:['Formation','Baccalauréat en lettres','Retourner la carte','Scanner pour ajouter le contact','Visites','À propos d’Abdoullah','Posez une question sur les compétences, les projets ou la formation.','Trouvez les paires','Coups','Rejouer','Toutes les paires trouvées !','Ce navigateur'],
  es:['Formación','Bachillerato en letras','Girar tarjeta','Escanea para guardar el contacto','Visitas','Pregunta por Abdoullah','Pregunta por habilidades, proyectos o estudios.','Encuentra las parejas','Intentos','Jugar de nuevo','¡Todas las parejas!','Este navegador']
}
export function Timeline({t,l}){
  const ref=useRef()
  useEffect(()=>{
    const el=ref.current
    function draw(){
      const rect=el.getBoundingClientRect()
      const progress=Math.min(1,Math.max(0,(innerHeight*.82-rect.top)/Math.min(rect.height,innerHeight*.55)))
      el.style.setProperty('--done',progress)
      el.classList.toggle('arrived',progress>.87)
    }
    draw()
    window.addEventListener('scroll',draw)
    window.addEventListener('resize',draw)
    return ()=>{window.removeEventListener('scroll',draw);window.removeEventListener('resize',draw)}
  },[])
  const road='M50 70 C180 150 -80 230 50 310'
  return <section id="timeline" className="wrap">
    <h2>{l[0]}</h2>
    <div ref={ref} className="journey">
      <svg viewBox="0 0 100 380" preserveAspectRatio="none" aria-hidden="true">
        <path d={road}/><path pathLength="1" d={road}/><path d={road}/>
        <circle cx="50" cy="70" r="10"/><circle cx="50" cy="310" r="10"/>
      </svg>
      <div><GraduationCap/><small>2026</small><h3>{l[1]}</h3></div>
      <div><Code2/><small>{t.since}</small><h3>YouCode UM6P</h3><p>{t.study}</p></div>
    </div>
  </section>
}

export function Card({t,l}){
  const [back,flip]=useState(false)
  const contact=['BEGIN:VCARD','VERSION:3.0','N:Bahny;Abdoullah;;;','FN:Abdoullah Bahny','TEL:+212716128773','EMAIL:'+email,'URL:https://github.com/abdoullah111','END:VCARD'].join('\r\n')
  return <button className="business" aria-label={l[2]} aria-pressed={back} onClick={()=>flip(!back)}>
    <span className="faces">
      <span className="front"><b>AB.</b>Abdoullah Bahny<small>{t.role}</small><small><RotateCw size={15}/>{l[2]}</small></span>
      <span className="back"><QRCodeSVG value={contact} marginSize={4} size={158}/>{l[3]}</span>
    </span>
  </button>
}

export function Visits({l}){
  const [total,set]=useState(null)
  useEffect(()=>{
    fetch('/api/visits',{method:'POST',headers:{'X-Portfolio':'visit'}})
      .then(r=>r.json()).then(({count})=>{
        if(!Number.isSafeInteger(count))throw Error()
        set({count})
      }).catch(()=>{
        if(!sessionStorage.visit){
          localStorage.visits=Number(localStorage.visits||0)+1
          sessionStorage.visit='1'
        }
        set({count:localStorage.visits,local:true})
      })
  },[])
  return total&&<div className="visits"><Users size={15}/>{l[4]} {total.count}{total.local?' · '+l[11]:''}</div>
}

function shuffle(){
  const deck=['JS','CSS','PHP','SQL','JS','CSS','PHP','SQL']
  for(let i=7;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[deck[i],deck[j]]=[deck[j],deck[i]]
  }
  return deck
}
export function Game({modal,t,l}){
  const [deck,setDeck]=useState(shuffle)
  const [open,show]=useState([])
  const [won,match]=useState([])
  const [moves,move]=useState(0)
  const complete=won.length===deck.length
  const result=useRef(null)
  React.useLayoutEffect(()=>{
    if(!complete)return
    modal.current.scrollTop=0
    result.current.focus({preventScroll:true})
  },[complete,modal])
  function reset(){setDeck(shuffle());show([]);match([]);move(0)}
  useEffect(()=>{
    if(open.length!==2)return
    const timer=setTimeout(()=>show([]),700)
    return ()=>clearTimeout(timer)
  },[open])
  function pick(i){
    if(open.length===2||open.includes(i)||won.includes(i))return
    if(open.length){
      move(m=>m+1)
      if(deck[open[0]]===deck[i]){match([...won,...open,i]);show([]);return}
    }
    show([...open,i])
  }
  return <dialog ref={modal} className="extra" aria-label={l[7]}>
    <strong>{l[7]}<button aria-label={t.close} onClick={()=>modal.current.close()}><X/></button></strong>
    {complete ?
      <div className="victory" role="alert" tabIndex={-1} ref={result}>
        {Array.from({length:28},(_,i)=><i key={i} aria-hidden="true" style={{left:(i*37%100)+'%',animationDelay:(i%8)*.09+'s'}}/>)}
        <Trophy size={58}/><h3>{t.win}</h3><p>{l[10]}</p><b>4 / 4 · {l[8]} {moves}</b>
      </div> :
      <div className="deck">{deck.map((v,i)=><button key={i} disabled={won.includes(i)} onClick={()=>pick(i)}>{won.includes(i)||open.includes(i)?v:'?'}</button>)}</div>}
    <strong>{!complete&&<>{won.length/2} / 4 · {l[8]} {moves}</>}<button onClick={reset}>{l[9]}</button></strong>
  </dialog>
}

// Nearest-neighbour intent matching on character trigrams, entirely on device.
function grams(s){
  const words=s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9\u0600-\u06ff]+/).filter(Boolean)
  return new Set(words.flatMap(w=>Array.from({length:w.length},(_,i)=>(' '+w+' ').slice(i,i+3))))
}
export function answer(question,t,l,skills){
  const text=question.toLowerCase().replace(/abdoullah/gi,'').trim()
  const q=grams(text||question)
  const topics=[
    ['about|à propos|sobre mí|who|qui|quien|abdoullah|bio|fin saken|city|ville|agadir|chkon|شكون|hello|bonjour|salam|سلام',t.bio],
    ['education|formation|formación|studies|school|youcode|etudes|estudios|bac|9raya|9ra|قرا','YouCode UM6P · '+t.study+' · '+t.since],
    ['skills|competences|technologies|stack|languages|habilidades|مهارات|'+skills.filter(s=>s!=='GitHub').join('|'),skills.join(' · ')],
    ['projects|projets|proyectos|portfolio|projet|مشاريع',projects.map(p=>p[0]).join(' · ')],
    ['contact|phone|mail|email|telephone|numero|tel|gmail|هاتف',email+' · +212 716 128 773'],
    ['github|git hub','https://github.com/abdoullah111'],
    ...projects.map(([title],i)=>[title+'|'+title.split(' ')[0],title+' — '+t.descriptions[i]])
  ]
  let best=.32,result=l[6]
  for(const [examples,value] of topics)for(const example of examples.split('|')){
    const features=grams(example)
    const hits=[...features].filter(g=>q.has(g)).length
    const score=hits/Math.sqrt(features.size*Math.max(1,q.size))
    if(score>best){best=score;result=value}
  }
  return result
}
const questions={
  en:['Who is Abdoullah?', 'Where does he study?', 'What technologies does he use?', 'What has he built?', 'How can I contact him?', 'Where is his GitHub?', name=>'What does '+name+' do?'],
  fr:['Qui est Abdoullah ?', 'Où étudie-t-il ?', 'Quelles technologies utilise-t-il ?', 'Quels projets a-t-il réalisés ?', 'Comment le contacter ?', 'Quel est son GitHub ?', name=>'À quoi sert '+name+' ?'],
  es:['¿Quién es Abdoullah?', '¿Dónde estudia?', '¿Qué tecnologías usa?', '¿Qué proyectos ha creado?', '¿Cómo puedo contactarlo?', '¿Cuál es su GitHub?', name=>'¿Qué hace '+name+'?']
}
export function Assistant({t,l,lang,skills}){
  const [open,toggle]=useState(false)
  const [reply,setReply]=useState('')
  const trigger=useRef(null)
  const list=useRef(null)
  const q=questions[lang]
  const prompts=[...q.slice(0,6),...projects.map(([name])=>q[6](name))]
  const topics=['about','education','skills','projects','contact','github',...projects.map(([name])=>name)]
  function close(){
    toggle(false)
    setReply('')
    trigger.current.focus({preventScroll:true})
  }
  function ask(value){
    if(!value.trim())return
    const index=prompts.indexOf(value)
    setReply(answer(topics[index]||value,t,l,skills))
    list.current.scrollTop=0
  }
  return <div onKeyDown={e=>{if(open&&e.key==='Escape')close()}}>
    <button ref={trigger} className="chat" aria-expanded={open} aria-label={open?t.close:l[5]} onClick={()=>open?close():toggle(true)}>
      {open?<X/>:<MessageCircle/>}
    </button>
    {open&&<div className="chat-panel" role="region" aria-label={l[5]}>
      <strong>{l[5]}<button aria-label={t.close} onClick={close}><X size={18}/></button></strong>
      <div ref={list} className="chat-list">
        <p role="status">{reply}</p>
        {prompts.map(prompt=><button key={prompt} onClick={()=>ask(prompt)}>{prompt}</button>)}
      </div>
      <form onSubmit={e=>{e.preventDefault();ask(e.currentTarget.elements.question.value);e.currentTarget.reset()}}>
        <input name="question" aria-label={l[5]} placeholder={l[5]} maxLength={240} required/>
        <button aria-label={t.compose}><Send size={18}/></button>
      </form>
    </div>}
  </div>
}