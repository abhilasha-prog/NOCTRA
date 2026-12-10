const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID || "";
const REDIRECT_URI = window.location.origin + "/";
const SCOPES = ["streaming","user-read-email","user-read-private","user-modify-playback-state","user-read-playback-state"];
const TOKEN_KEY = "noctra_spotify_tokens";
const VERIFIER_KEY = "noctra_spotify_verifier";
const STATE_KEY = "noctra_spotify_state";

function randomString(length=64) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, b => chars[b % chars.length]).join("");
}
async function challenge(verifier) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
export function spotifyConfigured(){ return Boolean(CLIENT_ID); }
export async function connectSpotify() {
  if (!CLIENT_ID) throw new Error("Add VITE_SPOTIFY_CLIENT_ID in Vercel environment variables first.");
  const verifier = randomString();
  const state = randomString(24);
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);
  const params = new URLSearchParams({
    client_id: CLIENT_ID, response_type: "code", redirect_uri: REDIRECT_URI,
    code_challenge_method: "S256", code_challenge: await challenge(verifier),
    state, scope: SCOPES.join(" ")
  });
  window.location.assign("https://accounts.spotify.com/authorize?" + params.toString());
}
export async function handleSpotifyCallback() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");
  if (!code) return null;
  const state = params.get("state");
  const expectedState = sessionStorage.getItem(STATE_KEY);
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY); sessionStorage.removeItem(VERIFIER_KEY);
  window.history.replaceState({}, document.title, window.location.pathname);
  if (!state || state !== expectedState || !verifier) throw new Error("Spotify sign-in could not be verified. Please connect again.");
  const body = new URLSearchParams({ client_id: CLIENT_ID, grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI, code_verifier: verifier });
  const response = await fetch("https://accounts.spotify.com/api/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});
  const data = await response.json();
  if (!response.ok) throw new Error(data.error_description || "Spotify sign-in failed.");
  const tokens = {access_token:data.access_token,refresh_token:data.refresh_token,expires_at:Date.now()+data.expires_in*1000};
  localStorage.setItem(TOKEN_KEY,JSON.stringify(tokens));
  return tokens;
}
export async function getSpotifyToken() {
  let tokens;
  try { tokens = JSON.parse(localStorage.getItem(TOKEN_KEY) || "null"); } catch {}
  if (!tokens) return null;
  if (tokens.expires_at < Date.now()+60000) {
    if (!tokens.refresh_token) { localStorage.removeItem(TOKEN_KEY); return null; }
    const response = await fetch("https://accounts.spotify.com/api/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:CLIENT_ID,grant_type:"refresh_token",refresh_token:tokens.refresh_token})});
    const data=await response.json();
    if (!response.ok) { localStorage.removeItem(TOKEN_KEY); return null; }
    tokens={...tokens,access_token:data.access_token,refresh_token:data.refresh_token||tokens.refresh_token,expires_at:Date.now()+data.expires_in*1000};
    localStorage.setItem(TOKEN_KEY,JSON.stringify(tokens));
  }
  return tokens.access_token;
}
export function disconnectSpotify(){ localStorage.removeItem(TOKEN_KEY); }
export async function spotifyApi(path, options={}) {
  const token=await getSpotifyToken();
  if(!token) throw new Error("Connect Spotify to continue.");
  const response=await fetch("https://api.spotify.com/v1"+path,{...options,headers:{Authorization:"Bearer "+token,"Content-Type":"application/json",...(options.headers||{})}});
  const raw=await response.text();
  let data={};
  if(raw){try{data=JSON.parse(raw);}catch{data={};}}
  if(!response.ok) throw new Error(data.error?.message || `Spotify request failed (${response.status}).`);
  return data;
}
export function loadSpotifySdk() {
  return new Promise((resolve,reject)=>{
    if(window.Spotify) return resolve(window.Spotify);
    const old=document.getElementById("spotify-player-sdk");
    if(old){old.addEventListener("load",()=>resolve(window.Spotify),{once:true});old.addEventListener("error",reject,{once:true});return;}
    window.onSpotifyWebPlaybackSDKReady=()=>resolve(window.Spotify);
    const script=document.createElement("script");script.id="spotify-player-sdk";script.src="https://sdk.scdn.co/spotify-player.js";script.async=true;script.onerror=reject;document.body.appendChild(script);
  });
}
