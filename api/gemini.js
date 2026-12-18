const DEFAULT_MODEL='gemini-3.5-flash-lite';

export default async function handler(req,res){
  res.setHeader('Content-Type','application/json');
  if(req.method!=='POST')return res.status(405).json({error:'Method Not Allowed. Gunakan POST.'});
  const apiKey=process.env.GEMINI_API_KEY;
  if(!apiKey)return res.status(500).json({error:'GEMINI_API_KEY belum diset di environment Vercel.'});
  let body;
  try{body=typeof req.body==='string'?JSON.parse(req.body):(req.body||{})}catch{return res.status(400).json({error:'Body harus JSON yang valid.'})}
  const question=String(body.question||'').trim(),context=body.context||{};
  if(!question)return res.status(400).json({error:'Pertanyaan tidak boleh kosong.'});
  const model=process.env.GEMINI_MODEL||DEFAULT_MODEL;
  const prompt=`Anda adalah AI Co-Pilot keuangan pribadi. Jawab dalam Bahasa Indonesia, ringkas, praktis, dan jangan mengarang data. Beri catatan bahwa ini bukan nasihat keuangan profesional bila relevan.\n\nData ringkas pengguna:\n${JSON.stringify(context)}\n\nPertanyaan pengguna:\n${question}`;
  try{
    const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:.35,maxOutputTokens:700}})});
    const data=await response.json();
    if(!response.ok)return res.status(502).json({error:data?.error?.message||'Gemini gagal memproses permintaan.'});
    const text=data?.candidates?.[0]?.content?.parts?.map(part=>part.text||'').join('').trim();
    if(!text)return res.status(502).json({error:'Gemini mengembalikan jawaban kosong.'});
    return res.status(200).json({answer:text,model});
  }catch(error){return res.status(502).json({error:'Tidak dapat terhubung ke Gemini.',detail:error.message})}
}
