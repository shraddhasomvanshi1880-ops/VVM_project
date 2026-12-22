// Password hashing for the browser-only demo store (no extra packages needed).
// PBKDF2-HMAC-SHA256 with a random salt, written in plain TypeScript so it stays synchronous like the rest of store.ts.
//
// IMPORTANT: this protects against someone casually reading passwords in the browser's storage. It is NOT production
// security: all accounts still live in this browser's localStorage, and anyone with access to the browser (or its dev
// tools) can read or change them. A real deployment needs a server that hashes passwords and issues sessions.

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const W = new Uint32Array(64);

/** SHA-256 of a byte array. */
export function sha256(data: Uint8Array): Uint8Array {
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const len = data.length;
  const total = (((len + 9 + 63) >> 6) << 6);
  const buf = new Uint8Array(total);
  buf.set(data);
  buf[len] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(total - 8, Math.floor((len * 8) / 0x100000000));
  dv.setUint32(total - 4, (len * 8) >>> 0);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = W[i - 15], b = W[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0; h[1] = (h[1] + b) >>> 0; h[2] = (h[2] + c) >>> 0; h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0; h[5] = (h[5] + f) >>> 0; h[6] = (h[6] + g) >>> 0; h[7] = (h[7] + hh) >>> 0;
  }
  const out = new Uint8Array(32);
  const odv = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) odv.setUint32(i * 4, h[i]);
  return out;
}

function hmac(key: Uint8Array, msg: Uint8Array): Uint8Array {
  const k = key.length > 64 ? sha256(key) : key;
  const ipad = new Uint8Array(64 + msg.length), opad = new Uint8Array(96);
  for (let i = 0; i < 64; i++) { const b = i < k.length ? k[i] : 0; ipad[i] = b ^ 0x36; opad[i] = b ^ 0x5c; }
  ipad.set(msg, 64);
  opad.set(sha256(ipad), 64);
  return sha256(opad);
}

/** PBKDF2-HMAC-SHA256, 32-byte result. */
export function pbkdf2(password: Uint8Array, salt: Uint8Array, iterations: number): Uint8Array {
  const first = new Uint8Array(salt.length + 4);
  first.set(salt); first[salt.length + 3] = 1; // block number 1
  let u = hmac(password, first);
  const t = Uint8Array.from(u);
  for (let i = 1; i < iterations; i++) { u = hmac(password, u); for (let j = 0; j < 32; j++) t[j] ^= u[j]; }
  return t;
}

const enc = new TextEncoder();
const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
const fromHex = (s: string) => Uint8Array.from(s.match(/../g) ?? [], (h) => parseInt(h, 16));
export const ITERATIONS = 5_000;

export type PasswordRecord = { pwHash: string; pwSalt: string; pwIter: number };

export function makePasswordRecord(password: string): PasswordRecord {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  return { pwHash: toHex(pbkdf2(enc.encode(password), salt, ITERATIONS)), pwSalt: toHex(salt), pwIter: ITERATIONS };
}

export function checkPassword(password: string, rec: Partial<PasswordRecord>): boolean {
  if (!rec.pwHash || !rec.pwSalt) return false;
  const got = toHex(pbkdf2(enc.encode(password), fromHex(rec.pwSalt), rec.pwIter ?? ITERATIONS));
  let diff = got.length ^ rec.pwHash.length;
  for (let i = 0; i < got.length; i++) diff |= got.charCodeAt(i) ^ (rec.pwHash.charCodeAt(i) || 0);
  return diff === 0;
}

// ---------- accounts hashed by the earlier "student update" build ----------
// That build saved { pwHash, pwSalt } (no pwIter) using 2,000 rounds of salted SHA-256. Such accounts must still log in;
// store.ts re-saves them with PBKDF2 right after a successful login. New accounts never use this format.
export const isLegacyRecord = (rec: Partial<PasswordRecord>) => !!rec.pwHash && !!rec.pwSalt && rec.pwIter === undefined;

export function checkLegacyPassword(password: string, rec: Partial<PasswordRecord>): boolean {
  if (!isLegacyRecord(rec)) return false;
  const salt = rec.pwSalt as string;
  let d = sha256(enc.encode(`${salt}:${password}`));
  for (let i = 0; i < 2000; i++) {
    const next = new Uint8Array(d.length + salt.length);
    next.set(d); next.set(enc.encode(salt), d.length);
    d = sha256(next);
  }
  const got = toHex(d), want = rec.pwHash as string;
  let diff = got.length ^ want.length;
  for (let i = 0; i < got.length; i++) diff |= got.charCodeAt(i) ^ (want.charCodeAt(i) || 0);
  return diff === 0;
}
