import { controls } from '../lib/controls.js';
import { assess } from '../lib/assessment.js';

export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  if (req.method==='GET') return res.status(200).json({controls});
  if (req.method!=='POST') {
    res.setHeader('Allow','GET, POST');
    return res.status(405).json({error:'Method not allowed.'});
  }
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || ''))
    return res.status(415).json({error:'Use application/json.'});
  try {
    const raw = typeof req.body==='string' ? req.body : JSON.stringify(req.body ?? null);
    if(Buffer.byteLength(raw,'utf8')>16384) return res.status(413).json({error:'Request too large.'});
    let body;
    try { body=JSON.parse(raw); } catch { return res.status(400).json({error:'Invalid JSON.'}); }
    let result;
    try { result=assess(body); } catch(e) { return res.status(400).json({error:e.message}); }
    return res.status(200).json(result);
  } catch {
    return res.status(500).json({error:'Unable to process assessment.'});
  }
}
