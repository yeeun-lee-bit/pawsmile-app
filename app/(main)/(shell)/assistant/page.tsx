'use client'
import {useState} from 'react'
import {Sparkles,Camera} from 'lucide-react'
import {getLocale} from '@/lib/i18n'
export default function AssistantPage(){
 const en=getLocale()==='en'
 const [messages,setMessages]=useState<{role:string;text:string}[]>([])
 const [question,setQuestion]=useState('')
 const [photo,setPhoto]=useState('')
 const [consent,setConsent]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 async function send(){
 if(!consent||busy||(!question.trim()&&!photo))return
 const next=[...messages,{role:'user',text:question.trim()||(en?'Describe visible oral features':'사진에서 보이는 구강 상태를 설명해 주세요.')}].slice(-12)
 setBusy(true);setError('')
 try{const res=await fetch('/api/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:next,photo})});const data=await res.json();if(!res.ok)throw new Error(data.error);setMessages([...next,{role:'assistant',text:data.answer}]);setQuestion('');setPhoto('')}catch(e){setError(e instanceof Error?e.message:'Error')}finally{setBusy(false)}
 }
 return <main className="space-y-4 p-5"><h1 className="flex items-center gap-2 text-2xl font-bold"><Sparkles/>{en?'AI care assistant':'AI 건강 비서'}</h1><p className="text-sm">{en?'Educational guidance only, not veterinary diagnosis.':'건강관리 참고용이며 수의사의 진단을 대신하지 않습니다.'}</p><div className="space-y-3">{messages.map((m,i)=><div key={i} className={'whitespace-pre-wrap rounded-2xl p-4 '+(m.role==='user'?'bg-secondary':'border bg-card')}>{m.text}</div>)}</div><textarea value={question} onChange={e=>setQuestion(e.target.value)} maxLength={2000} className="min-h-28 w-full rounded-xl border bg-card p-3" placeholder={en?'Ask about oral care':'양치, 잇몸, 구강 건강에 대해 질문하세요.'}/><label className="flex min-h-12 items-center gap-2 rounded-xl border p-3"><Camera/>{en?'Attach oral photo':'구강 사진 첨부'}<input type="file" accept="image/jpeg,image/png,image/webp" className="max-w-[45%]" onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>2800000){setError('사진은 2.8MB 이하로 선택하세요.');return}const reader=new FileReader();reader.onload=()=>setPhoto(String(reader.result));reader.readAsDataURL(f)}}/></label>{photo&&<div><img src={photo} alt="첨부 사진" className="max-h-40 rounded-xl"/><button onClick={()=>setPhoto('')}>삭제</button></div>}<label className="flex gap-2 text-sm"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>{en?'I agree to send my question and attached photo to the AI provider.':'질문과 첨부 사진을 외부 AI 서비스에 전송하는 데 동의합니다.'}</label>{error&&<p role="alert" className="text-sm text-red-700">{error}</p>}<button disabled={busy||!consent||(!question.trim()&&!photo)} onClick={send} className="min-h-12 w-full rounded-xl bg-forest font-bold text-cream disabled:opacity-50">{busy?(en?'Thinking…':'답변 생성 중…'):(en?'Send':'AI에게 질문하기')}</button></main>
}
