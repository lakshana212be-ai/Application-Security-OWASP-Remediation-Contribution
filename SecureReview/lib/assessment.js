import { controls } from './controls.js';

const statuses = new Set(['verified','pending','gap']);
const byId = new Map(controls.map(c=>[c.id,c]));

export function assess(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).some(k=>!['project','checks'].includes(k))) throw new Error('Invalid assessment object.');
  if (typeof body.project !== 'string' || !body.project.trim() || body.project.length > 80 ||
      /[\u0000-\u001f\u007f]/.test(body.project)) throw new Error('Enter a project name of 1–80 characters.');
  if (!Array.isArray(body.checks) || body.checks.length !== controls.length) throw new Error('Provide each control exactly once.');
  const seen = new Set();
  const checks = body.checks.map(c=>{
    if (!c || typeof c !== 'object' || Array.isArray(c) ||
        Object.keys(c).some(k=>!['id','status','evidence'].includes(k)) ||
        !byId.has(c.id) || seen.has(c.id) || !statuses.has(c.status) ||
        typeof c.evidence !== 'string' || c.evidence.length > 500) throw new Error('Invalid control or evidence.');
    if(c.status==='verified' && !c.evidence.trim()) throw new Error('Verified controls require an evidence note.');
    seen.add(c.id);
    return {...byId.get(c.id), status:c.status, evidence:c.evidence.trim()};
  });
  const verified=checks.filter(c=>c.status==='verified').length;
  const gaps=checks.filter(c=>c.status==='gap').length;
  return {project:body.project.trim(), verified, gaps, pending:checks.length-verified-gaps,
    coverage:Math.round(verified/checks.length*100), checks,
    disclaimer:'Self-reported evidence coverage, not an automated vulnerability scan or security certification.'};
}
