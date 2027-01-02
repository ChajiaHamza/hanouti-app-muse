// Sign version.json with the Hanouti update key (kept outside the repo).
// Usage: HANOUTI_UPDATE_KEY=~/workspace/hanouti-update-signing-key.json node tools/sign-version.mjs
// The app rejects unsigned/tampered update manifests from v86.
import {readFileSync, writeFileSync} from 'fs';
import {homedir} from 'os';
import {dirname, join} from 'path';
import {fileURLToPath} from 'url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const keyPath = (process.env.HANOUTI_UPDATE_KEY || '~/workspace/hanouti-update-signing-key.json').replace(/^~/, homedir());
const key = JSON.parse(readFileSync(keyPath, 'utf8'));
const priv = await crypto.subtle.importKey('jwk', key.privateJwk, {name:'ECDSA', namedCurve:'P-256'}, false, ['sign']);
const ver = JSON.parse(readFileSync(join(root, 'version.json'), 'utf8'));
const sign = async (text) => Buffer.from(new Uint8Array(
  await crypto.subtle.sign({name:'ECDSA', hash:'SHA-256'}, priv, new TextEncoder().encode(text)))).toString('base64url');
// v1 (notes truncated) stays so older apps can still read the manifest;
// v2 signs the full notes text + apkSha256 and v95+ verifies it.
ver.sig = await sign(`hanouti-update-v1|${ver.webVersion}|${ver.apkVersion}|${ver.apkUrl || ''}|${String(ver.notes || '').slice(0,300)}`);
ver.sig2 = await sign(`hanouti-update-v2|${ver.webVersion}|${ver.apkVersion}|${ver.apkUrl || ''}|${ver.apkSha256 || ''}|${String(ver.notes || '')}`);
writeFileSync(join(root, 'version.json'), JSON.stringify(ver, null, 2) + '\n');
console.log('signed web', ver.webVersion, 'apk', ver.apkVersion);
