import { NextResponse } from 'next/server'
export async function POST(req: Request) {
  const key = process.env.OPENAI_API_KEY
  if (!key) return NextResponse.json({error:'AI 서비스 연결 설정이 필요합니다.'},{status:503})
  try {
    const body = await req.json()
    if (!Array.isArray(body.messages) || body.messages.length > 12) return NextResponse.json({error:'잘못된 요청입니다.'},{status:400})
    const input: any[] = body.messages.map((m: {role:string; text:string}) => ({role:m.role==='assistant'?'assistant':'user',content:String(m.text).slice(0,2000)}))
    if (!input.length || input[input.length-1].role!=='user') return NextResponse.json({error:'질문을 입력하세요.'},{status:400})
    if (body.photo) {
      if (typeof body.photo!=='string' || !/^data:image\/(jpeg|png|webp);base64,/.test(body.photo) || body.photo.length>4000000) return NextResponse.json({error:'사진 형식 또는 크기를 확인하세요.'},{status:400})
      input[input.length-1].content = [{type:'input_text',text:input[input.length-1].content},{type:'input_image',image_url:body.photo,detail:'auto'}]
    }
    const response = await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL || 'gpt-4.1-mini',store:false,instructions:'You are a dog oral care education assistant. Reply in the language of the user. Never diagnose or prescribe. Describe only visible features of photos, explain uncertainty, recommend veterinary assessment for concerning signs. For breathing difficulty, collapse, uncontrolled bleeding advise emergency veterinary care. Do not invent records.',input,max_output_tokens:700})})
    if (!response.ok) return NextResponse.json({error:'AI 응답을 받을 수 없습니다.'},{status:502})
    const data=await response.json()
    const answer=data.output?.flatMap((o:any)=>o.content??[]).filter((c:any)=>c.type==='output_text').map((c:any)=>c.text).join('\n')
    return NextResponse.json({answer:answer || '응답이 비어 있습니다.'})
  } catch { return NextResponse.json({error:'요청 처리에 실패했습니다.'},{status:400}) }
}
