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
const canonical = `hanouti-update-v1|${ver.webVersion}|${ver.apkVersion}|${ver.apkUrl || ''}|${String(ver.notes || '').slice(0,300)}`;
const sig = new Uint8Array(await crypto.subtle.sign({name:'ECDSA', hash:'SHA-256'}, priv, new TextEncoder().encode(canonical)));
ver.sig = Buffer.from(sig).toString('base64url');
writeFileSync(join(root, 'version.json'), JSON.stringify(ver, null, 2) + '\n');
console.log('signed web', ver.webVersion, 'apk', ver.apkVersion);
