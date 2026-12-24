/* Cómo se hablan los jugadores. Hay tres caminos con la misma forma:
   - servidores MQTT públicos, por WebSocket (la web normal);
   - la «room» de Claude, si la página se abre como artefacto;
   - BroadcastChannel, entre pestañas de un mismo navegador, para probar sin internet.
   Todo lo que llega es de otra persona: aquí solo pasa, y sala.js lo comprueba. */
import { SERVIDORES } from '../ajustes.js';

const RAIZ = 'jlcmes/matchabot/2', LETRAS = 'BCDFGHJKLMNPQRSTVWXZ';
export const YO = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('');
const codigo = (n) => n + Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => LETRAS[b % LETRAS.length]).join('');
export const limpiaCodigo = (t) => { const c = String(t).toUpperCase().replace(/[^0-9A-Z]/g, ''); return /^[0-9][BCDFGHJ-NP-TV-XZ]{4}$/.test(c) ? c : null; };

/* ---- MQTT 3.1.1, lo justo: conectar, suscribirse y publicar sin acuse ---- */
class Mqtt {
  constructor(url) { const u = new URL(url); this.llave = u.username ? [u.username, u.password].map(decodeURIComponent) : null; u.username = u.password = ''; this.url = u.href; this.oyen = new Map(); this.listo = false; this.abre(); }
  abre() {
    try { this.ws = new WebSocket(this.url, 'mqtt'); } catch { return; }
    const ws = this.ws; ws.binaryType = 'arraybuffer'; let resto = new Uint8Array(0);
    const corta = setTimeout(() => ws.readyState !== 1 && ws.close(), 8000);
    ws.onopen = () => { clearTimeout(corta); this.envia(0x10, [0, 4, 77, 81, 84, 84, 4, this.llave ? 194 : 2, 0, 40, ...this.txt('mb' + YO + ((Math.random() * 1e4) | 0)), ...(this.llave || []).flatMap((t) => this.txt(t))]); };
    ws.onclose = () => { this.listo = false; clearInterval(this.late); if (!this.fin) setTimeout(() => this.abre(), 2500); };
    ws.onmessage = (e) => {
      const n = new Uint8Array(e.data), b = new Uint8Array(resto.length + n.length); b.set(resto); b.set(n, resto.length);
      let i = 0;
      while (i + 1 < b.length) {                                 // cada paquete: tipo, longitud variable y contenido
        let k = i + 1, m = 1, l = 0, c = 128; while (c & 128 && k < b.length && k < i + 5) { c = b[k++]; l += (c & 127) * m; m *= 128; }
        if (c & 128 || k + l > b.length) break;
        this.paquete(b[i], b.subarray(k, k + l)); i = k + l;
      }
      resto = b.slice(i); if (resto.length > 1e5) resto = new Uint8Array(0);
    };
  }
  txt(s) { const u = new TextEncoder().encode(s); return [u.length >> 8, u.length & 255, ...u]; }
  envia(tipo, datos) {
    if (this.ws?.readyState !== 1) return;
    const cab = [tipo]; let l = datos.length; do { let c = l % 128; l = (l / 128) | 0; if (l) c |= 128; cab.push(c); } while (l);
    this.ws.send(new Uint8Array([...cab, ...datos]));
  }
  paquete(t, d) {
    if (t >> 4 === 2) {
      if (d[1]) return;
      this.listo = true; this.late = setInterval(() => this.envia(0xc0, []), 25000);
      for (const f of this.oyen.keys()) this.pide(f);
    } else if (t >> 4 === 3) {
      const n = d[0] * 256 + d[1], tema = new TextDecoder().decode(d.subarray(2, 2 + n)), cuerpo = d.subarray(2 + n + (t & 6 ? 2 : 0));
      if (cuerpo.length > 6000) return;
      let v; try { v = JSON.parse(new TextDecoder().decode(cuerpo)); } catch { return; }
      if (Array.isArray(v) && typeof v[0] === 'string') for (const [f, fn] of this.oyen) if (tema.startsWith(f.slice(0, -1))) fn(tema.slice(f.length - 1), v[1], v[0].slice(0, 24));
    }
  }
  pide(f) { this.envia(0x82, [0, 1, ...this.txt(f), 0]); }
  oye(f, fn) { this.oyen.set(f, fn); if (this.listo) this.pide(f); }
  calla(f) { this.oyen.delete(f); this.envia(0xa2, [0, 2, ...this.txt(f)]); }
  publica(tema, v) { if (this.listo && this.ws.bufferedAmount < 60000) this.envia(0x30, [...this.txt(tema), ...new TextEncoder().encode(JSON.stringify([YO, v]))]); }
}
const espera = (ms) => new Promise((s) => setTimeout(s, ms));

async function porMqtt(urls) {
  const s = urls.map((u) => new Mqtt(u));
  const t0 = performance.now(), hay = () => s.findIndex((m) => m.listo);
  while (performance.now() - t0 < 9000) {                        // el primero de la lista tiene un poco de ventaja
    if (s[0].listo || (performance.now() - t0 > 1500 && hay() >= 0)) break;
    await espera(80);
  }
  if (hay() < 0) { s.forEach((m) => { m.fin = true; m.ws?.close(); }); return null; }
  return {
    tipo: 'mqtt', codigo: () => codigo(Math.max(0, hay())),
    lista(fn) { s.forEach((m, i) => m.oye(`${RAIZ}/lista/#`, (c, d) => { if (limpiaCodigo(c) && +c[0] === i) fn(c, d); })); },
    anuncia(c, d) { s[+c[0]]?.publica(`${RAIZ}/lista/${c}`, d); },
    async une(c, fn) {
      const m = s[+c[0]]; if (!m) return null;
      for (let i = 0; i < 60 && !m.listo; i++) await espera(100);
      if (!m.listo) return null;
      const f = `${RAIZ}/sala/${c}/#`; m.oye(f, (k, d, id) => id !== YO && fn(k, d, id));
      return { manda: (k, d) => m.publica(`${RAIZ}/sala/${c}/${k}`, d), sal: () => m.calla(f), vivo: () => m.listo };
    },
  };
}

/* En Claude cada uno solo puede contar su propio estado («presence»), y eso basta: cada
   mensaje va en una casilla con su número, y los demás miran si ha cambiado */
async function porClaude() {
  const room = await Promise.race([window.claude.use('room').catch(() => null), espera(9000).then(() => null)]);
  if (!room) return null;
  for (let i = 0; i < 60 && !room.connected(); i++) await espera(100);
  const oye = (sala, fn) => {
    const visto = new Map();
    return sala.onPeers(({ peers, left }) => {
      for (const q of left) visto.delete(q.peer);
      for (const q of peers) {
        if (q.sameTab) continue;
        const v = visto.get(q.peer) || {}; visto.set(q.peer, v);
        for (const [k, m] of Object.entries(q.presence)) if (Array.isArray(m) && m[0] !== v[k]) { v[k] = m[0]; fn(k, m[1], String(q.presence.id || q.peer).slice(0, 24)); }
      }
    }, () => {});
  };
  let n = 0;
  return {
    tipo: 'claude', codigo: () => codigo(0),
    lista(fn) { oye(room, (k, d) => { if (k === 'sala' && Array.isArray(d) && limpiaCodigo(d[0])) fn(d[0], d[1]); }); },
    anuncia(c, d) { room.presence({ sala: [++n, [c, d]] }).catch(() => {}); },
    async une(c, fn) {
      let s; try { s = await room.join('sala-' + c.toLowerCase()); } catch { return null; }
      s.presence({ id: YO }).catch(() => {});
      const fuera = oye(s, fn);
      return { manda: (k, d) => { s.presence({ [k]: [++n, d] }).catch(() => {}); }, sal: () => { fuera(); s.leave().catch(() => {}); room.presence({ sala: null }).catch(() => {}); }, vivo: () => s.connected() };
    },
  };
}

function porPestanas() {
  const b = (n) => new BroadcastChannel('matchabot-' + n), L = b('lista');
  return {
    tipo: 'local', codigo: () => codigo(9),
    lista(fn) { L.onmessage = (e) => fn(e.data[0], e.data[1]); },
    anuncia(c, d) { L.postMessage([c, d]); },
    async une(c, fn) { const s = b(c); s.onmessage = (e) => fn(...e.data); return { manda: (k, d) => s.postMessage([k, d, YO]), sal: () => s.close(), vivo: () => true }; },
  };
}

/* ?mqtt=ws://… usa ese servidor. ?local no sale del navegador */
export async function conecta() {
  const q = new URLSearchParams(location.search);
  let r = null;
  if (window.claude?.use) r = await porClaude();
  else if (!q.has('local')) r = await porMqtt(q.get('mqtt') ? [q.get('mqtt')] : SERVIDORES);
  return r || porPestanas();
}
