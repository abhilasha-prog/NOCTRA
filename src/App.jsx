import React, { useEffect, useMemo, useState } from 'react';
import { connectSpotify, disconnectSpotify, getSpotifyToken, handleSpotifyCallback, loadSpotifySdk, spotifyApi } from './spotify.js';
import { ArrowDownRight, ArrowLeft, ArrowRight, AudioLines, Check, ChevronDown, Headphones, Play, Plus, Radio, Search, Shuffle, Sparkles, Volume2, X } from 'lucide-react';

const moods = [
  {id:'house',name:'HOUSE PARTY',desc:'No plans. Just vibes.',tag:'01',tone:'lime',emoji:'✳'},
  {id:'bollywood',name:'BOLLYWOOD NIGHT',desc:'Full volume, all the hooks.',tag:'02',tone:'pink',emoji:'✺'},
  {id:'punjabi',name:'PUNJABI SCENE',desc:'Bass up. Hands higher.',tag:'03',tone:'orange',emoji:'✴'},
  {id:'club',name:'CLUB MODE',desc:'After dark, no brakes.',tag:'04',tone:'blue',emoji:'◉'},
  {id:'chill',name:'SLOW & SMOOTH',desc:'A softer kind of night.',tag:'05',tone:'violet',emoji:'☾'},
  {id:'throwback',name:'THROWBACK',desc:'The ones we never skip.',tag:'06',tone:'yellow',emoji:'✧'}
];
const genres = ['Bollywood','Punjabi','English pop','Hip-hop','EDM','Indie','Retro'];
const tracks = [
  {title:'Obsessed',artist:'Riar Saab, Abhijay Sharma',genre:'Punjabi',mood:['house','punjabi'],duration:'3:10',color:'art-lime'},
  {title:'Tauba Tauba',artist:'Karan Aujla',genre:'Punjabi',mood:['house','punjabi','club'],duration:'3:27',color:'art-orange'},
  {title:'Aaj Ki Raat',artist:'Madhubanti Bagchi',genre:'Bollywood',mood:['bollywood','house'],duration:'3:48',color:'art-pink'},
  {title:'Kala Chashma',artist:'Amar Arshi, Badshah',genre:'Bollywood',mood:['bollywood','throwback'],duration:'3:07',color:'art-yellow'},
  {title:'One Dance',artist:'Drake, Wizkid, Kyla',genre:'English pop',mood:['club','house'],duration:'2:54',color:'art-blue'},
  {title:'Starboy',artist:'The Weeknd, Daft Punk',genre:'English pop',mood:['club'],duration:'3:50',color:'art-violet'},
  {title:'Brown Munde',artist:'AP Dhillon, Gurinder Gill',genre:'Punjabi',mood:['punjabi','house'],duration:'4:04',color:'art-orange'},
  {title:'Blinding Lights',artist:'The Weeknd',genre:'English pop',mood:['club','throwback'],duration:'3:20',color:'art-pink'},
  {title:'Iktara',artist:'Amit Trivedi, Kavita Seth',genre:'Bollywood',mood:['chill'],duration:'3:43',color:'art-violet'},
  {title:'Kho Gaye Hum Kahan',artist:'Jasleen Royal, Prateek Kuhad',genre:'Indie',mood:['chill'],duration:'3:32',color:'art-blue'},
  {title:'Murder On The Dancefloor',artist:'Sophie Ellis-Bextor',genre:'Retro',mood:['throwback','club'],duration:'3:50',color:'art-yellow'},
  {title:'Morni',artist:'Badshah, Sharvi Yadav',genre:'Punjabi',mood:['punjabi','bollywood'],duration:'2:58',color:'art-lime'}
];
const artClasses = ['art-lime','art-pink','art-orange','art-blue','art-violet','art-yellow'];
function App(){
  const [selectedMood,setSelectedMood] = useState('house');
  const [selectedGenres,setSelectedGenres] = useState(['Bollywood','Punjabi','English pop']);
  const [step,setStep] = useState(0);
  const [playlist,setPlaylist] = useState(false);
  const [playing,setPlaying] = useState(false);
  const [current,setCurrent] = useState(0);
  const [query,setQuery] = useState('');
  const [added,setAdded] = useState([]);
  const [copied,setCopied] = useState(false);
  const [spotifyConnected,setSpotifyConnected] = useState(false);
  const [spotifyStatus,setSpotifyStatus] = useState('');
  const [spotifyPlayer,setSpotifyPlayer] = useState(null);
  const [spotifyDevice,setSpotifyDevice] = useState('');

  useEffect(()=>{let active=true;(async()=>{try{await handleSpotifyCallback();const token=await getSpotifyToken();if(token&&active){setSpotifyConnected(true);setSpotifyStatus('Spotify account connected');}}catch(e){setSpotifyStatus(e.message);}})();return()=>{active=false};},[]);
  useEffect(()=>{if(!spotifyConnected)return;let player;let cancelled=false;(async()=>{try{const Spotify=await loadSpotifySdk();if(cancelled)return;player=new Spotify.Player({name:'NOCTRA Player',getOAuthToken:cb=>getSpotifyToken().then(cb),volume:0.7});player.addListener('ready',({device_id})=>{setSpotifyDevice(device_id);setSpotifyStatus('Spotify player ready');});player.addListener('not_ready',()=>setSpotifyStatus('Spotify player disconnected'));player.addListener('initialization_error',({message})=>setSpotifyStatus(message));player.addListener('authentication_error',({message})=>setSpotifyStatus(message));player.addListener('account_error',({message})=>setSpotifyStatus(message));player.addListener('playback_error',({message})=>setSpotifyStatus('Spotify playback error: '+message));player.addListener('autoplay_failed',()=>setSpotifyStatus('Browser blocked autoplay. Click Play again to enable audio.'));player.addListener('player_state_changed',(state)=>{if(state){setPlaying(!state.paused);if(state.track_window?.current_track?.name)setSpotifyStatus('Playing: '+state.track_window.current_track.name);}});await player.connect();setSpotifyPlayer(player);}catch(e){setSpotifyStatus(e.message||'Could not start Spotify player');}})();return()=>{cancelled=true;player?.disconnect();};},[spotifyConnected]);
  const connect=async()=>{try{await connectSpotify();}catch(e){setSpotifyStatus(e.message);}};
  const playSpotifyTrack=async(track)=>{try{if(!spotifyConnected){setSpotifyStatus('Connect Spotify first.');return;}if(!spotifyDevice||!spotifyPlayer){setSpotifyStatus('Spotify player is starting. Try again shortly.');return;}spotifyPlayer.activateElement?.();const q=encodeURIComponent(track.title+' '+track.artist);const found=await spotifyApi('/search?type=track&limit=1&q='+q);const uri=found.tracks?.items?.[0]?.uri;if(!uri){setSpotifyStatus('Track not found on Spotify.');return;}await spotifyApi('/me/player',{method:'PUT',body:JSON.stringify({device_ids:[spotifyDevice],play:true})});await spotifyApi('/me/player/play?device_id='+encodeURIComponent(spotifyDevice),{method:'PUT',body:JSON.stringify({uris:[uri]})});setPlaying(true);setSpotifyStatus('Playback sent to NOCTRA. If silent, check browser audio and Spotify device volume.');}catch(e){setPlaying(false);setSpotifyStatus(e.message||'Spotify could not start playback.');}};
  const playSpotifyMix=async()=>{try{if(!spotifyConnected){setSpotifyStatus('Connect Spotify first.');return;}if(!spotifyDevice||!spotifyPlayer){setSpotifyStatus('Spotify player is starting. Try again shortly.');return;}if(!list.length){setSpotifyStatus('Your mix has no tracks yet.');return;}spotifyPlayer.activateElement?.();setSpotifyStatus('Finding your mix on Spotify...');const uris=[];for(const track of list){const q=encodeURIComponent(track.title+' '+track.artist);const data=await spotifyApi('/search?type=track&limit=1&q='+q);const uri=data.tracks?.items?.[0]?.uri;if(uri)uris.push(uri);}if(!uris.length){setSpotifyStatus('No tracks from this mix were found on Spotify.');return;}setSpotifyStatus('Connecting the NOCTRA player...');await spotifyApi('/me/player',{method:'PUT',body:JSON.stringify({device_ids:[spotifyDevice]})});let active=false;for(let attempt=0;attempt<8;attempt++){await new Promise(resolve=>setTimeout(resolve,500));const state=await spotifyApi('/me/player');if(state.device?.id===spotifyDevice&&state.device?.is_active){active=true;break;}}if(!active){setSpotifyStatus('Spotify has not switched to NOCTRA yet. Please click PLAY MIX again.');return;}await spotifyApi('/me/player/play?device_id='+encodeURIComponent(spotifyDevice),{method:'PUT',body:JSON.stringify({uris})});setCurrent(0);setPlaying(true);setSpotifyStatus('Playing your NOCTRA mix on Spotify.');}catch(e){setPlaying(false);setSpotifyStatus(e.message||'Spotify could not start your mix.');}};
  const toggleSpotifyPlayback=async()=>{try{if(!spotifyPlayer){setSpotifyStatus('Connect Spotify and wait for the player to be ready.');return;}spotifyPlayer.activateElement?.();if(playing){await spotifyPlayer.pause();setPlaying(false);}else{await spotifyPlayer.resume();setPlaying(true);}}catch(e){setSpotifyStatus(e.message||'Could not change Spotify playback.');}};
  const chosen = moods.find(m=>m.id===selectedMood);
  const results = useMemo(()=>tracks.filter(t=>t.mood.includes(selectedMood)&&selectedGenres.includes(t.genre)&&(!query||t.title.toLowerCase().includes(query.toLowerCase())||t.artist.toLowerCase().includes(query.toLowerCase()))),[selectedMood,selectedGenres,query]);
  const list = useMemo(()=>[...results,...tracks.filter(t=>!results.includes(t)&&selectedGenres.includes(t.genre)).slice(0,3)], [results,selectedGenres]);
  const toggleGenre = (g)=>setSelectedGenres(old=>old.includes(g)?old.filter(x=>x!==g):[...old,g]);
  const generate=()=>{setPlaylist(true);setStep(2);setCurrent(0);setPlaying(false)};
  const share=async()=>{const text='My NOCTRA playlist: '+chosen.name+' — '+list.map(t=>t.title).join(', ');try{await navigator.clipboard.writeText(text);setCopied(true);setTimeout(()=>setCopied(false),1800)}catch{setCopied(false)}};
  return <div className="site-shell">
    <header className="topbar"><a className="brand" href="#" onClick={()=>{setStep(0);setPlaylist(false)}}><span className="brand-mark">N<span>✳</span></span><span>NOCTRA</span></a><div className="top-center"><span className="live-dot"/> YOUR NIGHT. YOUR SOUND.</div><div className="nav-actions"><button className="spotify-connect" onClick={spotifyConnected?()=>{disconnectSpotify();setSpotifyConnected(false);setSpotifyStatus('Spotify disconnected');}:connect}>{spotifyConnected?'SPOTIFY CONNECTED':'CONNECT SPOTIFY'}</button><button className="nav-cta" onClick={()=>{setStep(0);document.getElementById('builder')?.scrollIntoView({behavior:'smooth'})}}>MAKE A PLAYLIST <ArrowDownRight size={15}/></button></div></header>
    <main>
      <section className="hero">
        <div className="hero-topline"><span>INDEPENDENT SOUND SYSTEM / EST. 2026</span><span>22°34' N &nbsp; 88°22' E</span></div>
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> THE SOUNDTRACK TO YOUR NIGHT</div><h1>GOOD NIGHTS<br/>START WITH <em>NOCTRA.</em></h1><div className="hero-bottom"><p>From the first guest to the last song.<br/>Set the mood. We'll take it from here.</p><button className="round-arrow" onClick={()=>document.getElementById('builder').scrollIntoView({behavior:'smooth'})}><ArrowDownRight size={25}/></button><div className="hero-aside"><AudioLines size={21}/><span>PRESS PLAY ON<br/>YOUR NEXT NIGHT</span></div></div></div>
        <div className="hero-art"><div className="sun-disc"/><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-sticker">TURN IT<br/>UP <span>↗</span></div><div className="hero-art-caption">A LITTLE LOUDER<br/>A LITTLE LATER.</div><div className="hero-art-index">N° 001 — THE PARTY EDIT</div></div>
        <div className="hero-footer"><span>SCROLL TO FIND YOUR FREQUENCY</span><span>VOLUME IS A LOVE LANGUAGE. <AudioLines size={14}/></span></div>
      </section>
      <section className="ticker" aria-label="Genres"><div className="ticker-track">{['BOLLYWOOD','PUNJABI','HIP-HOP','HOUSE','INDIE','DISCO','ELECTRONIC','BOLLYWOOD','PUNJABI','HIP-HOP','HOUSE','INDIE','DISCO','ELECTRONIC'].map((x,i)=><span key={i}>{x}<b>✳</b></span>)}</div></section>
      <section className="builder-section" id="builder">
        <div className="section-head"><div><div className="eyebrow"><span className="eyebrow-line"/> THE PLAYLIST MACHINE</div><h2>WHAT'S THE <em>OCCASION?</em></h2></div><div className="step-counter">01 <span>/</span> 03</div></div>
        <div className="builder-grid">
          <div className="builder-intro"><span className="big-index">01</span><h3>Pick your<br/>kind of <em>night.</em></h3><p>Every great night has a frequency. Find yours and we'll find the tracks.</p><div className="mini-note"><AudioLines size={18}/> NO SKIPS. JUST GOOD PICKS.</div></div>
          <div className="builder-controls">
            <div className="mood-grid">{moods.map(m=><button key={m.id} onClick={()=>setSelectedMood(m.id)} className={'mood-card '+m.tone+(selectedMood===m.id?' selected':'')}><span className="mood-number">{m.tag}</span><span className="mood-emoji">{m.emoji}</span><span className="mood-name">{m.name}</span><span className="mood-desc">{m.desc}</span><span className="mood-check">{selectedMood===m.id?<Check size={15}/>:<Plus size={15}/>}</span></button>)}</div>
            <div className="genre-select"><div className="genre-title"><span>02 / CHOOSE YOUR SOUND</span><span>SELECT ALL THAT APPLY</span></div><div className="genre-pills">{genres.map(g=><button key={g} className={selectedGenres.includes(g)?'genre-pill active':'genre-pill'} onClick={()=>toggleGenre(g)}>{selectedGenres.includes(g)&&<Check size={12} />}{g}</button>)}</div></div>
            <div className="builder-action"><div><span className="tiny-spark">✳</span><span>MADE FOR YOUR KIND OF NIGHT.</span></div><button className="generate-btn" onClick={generate}>BUILD MY PLAYLIST <ArrowRight size={18}/></button></div>
          </div>
        </div>
      </section>
      <section className="playlist-section" id="playlist">
        <div className="playlist-top"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR SOUND, SORTED</div><h2>{playlist?'THE NIGHT IS <em>YOURS.</em>':'A GOOD NIGHT. A GREAT <em>QUEUE.</em>'}</h2></div><div className="playlist-count">{playlist?String(list.length).padStart(2,'0')+' TRACKS':'A FEW OF OUR FAVOURITES'}</div></div>
        {playlist?<div className="playlist-layout"><div className="mix-card"><div className="mix-art"><span className="mix-stamp">N° 001</span><span className="mix-symbol">✳</span><span className="mix-name">NOCTRA<br/><i>AFTER DARK</i></span><div className="mix-wave"><AudioLines size={65}/></div></div><div className="mix-info"><span>YOUR PERSONAL MIX</span><h3>{chosen.name}</h3><p>{list.length} tracks · Made for the moment</p><div className="mix-buttons"><button className="play-main" onClick={playing?toggleSpotifyPlayback:playSpotifyMix}>{playing?<span>Ⅱ</span>:<Play size={17} fill="currentColor"/>} {playing?'PAUSE MIX':'PLAY MIX'}</button><button className="icon-btn" onClick={share} aria-label="Copy playlist"><span>{copied?'✓':'↗'}</span></button><button className="icon-btn" onClick={()=>{setCurrent((current+1)%Math.max(list.length,1));setPlaying(true)}} aria-label="Shuffle"><Shuffle size={17}/></button></div></div></div><div className="track-panel"><div className="track-toolbar"><span>YOUR TRACKLIST</span><label className="search-box"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a track"/></label></div>{list.filter(t=>!query||t.title.toLowerCase().includes(query.toLowerCase())||t.artist.toLowerCase().includes(query.toLowerCase())).map((t,i)=><div className={'track-row '+(i===current&&playing?'now-playing':'')} key={t.title}><span className="track-num">{String(i+1).padStart(2,'0')}</span><span className={'track-cover '+t.color}>{t.title.slice(0,1)}</span><div className="track-text"><b>{t.title}</b><span>{t.artist}</span></div><span className="track-genre">{t.genre}</span><span className="track-time">{t.duration==='4: result'?'4:04':t.duration}</span><button className="track-add" onClick={()=>setAdded(old=>old.includes(t.title)?old.filter(x=>x!==t.title):[...old,t.title])}>{added.includes(t.title)?<Check size={16}/>:<Plus size={16}/>}</button><button className="track-play" onClick={()=>{setCurrent(i);playSpotifyTrack(t)}}><Play size={14} fill="currentColor"/></button></div>)}<div className="track-foot"><span>CURATED FOR YOUR FREQUENCY</span><button onClick={()=>{setPlaylist(false);setStep(1);document.getElementById('builder').scrollIntoView({behavior:'smooth'})}}>EDIT YOUR VIBE <ArrowRight size={14}/></button></div></div></div>:<div className="empty-playlist"><div className="empty-graphic"><AudioLines size={52}/><span>✳</span></div><div><h3>Your night is<br/><em>one click away.</em></h3><p>Pick a vibe above, choose your sounds, and let NOCTRA do the rest.</p></div><button onClick={()=>document.getElementById('builder').scrollIntoView({behavior:'smooth'})}>FIND YOUR FREQUENCY <ArrowRight size={17}/></button></div>}
      </section>
      <section className="manifesto"><span className="manifesto-label">A NOTE FROM THE NIGHT SHIFT</span><p>THE RIGHT SONG<br/>CAN TURN A <em>MOMENT</em><br/>INTO A <em>MEMORY.</em></p><div className="manifesto-bottom"><span>MAKE ROOM FOR THE MUSIC.</span><span>NOCTRA® — ALWAYS AFTER HOURS</span></div></section>
    </main>
    <footer><a className="brand" href="#"><span className="brand-mark">N<span>✳</span></span><span>NOCTRA</span></a><span>MADE FOR NIGHTS THAT MATTER.</span><span>© 2026 NOCTRA / ALL SOUND, ALL NIGHT.</span></footer>
    <div className="player-dock"><div className="dock-brand"><AudioLines size={18}/><span>NOCTRA RADIO</span></div><div className="dock-status"><span className={'equalizer '+(playing?'is-playing':'')}><i/><i/><i/><i/></span>{spotifyStatus || (playing ? 'NOW PLAYING YOUR MIX' : 'CONNECT SPOTIFY TO PLAY FULL TRACKS')}</div><button onClick={toggleSpotifyPlayback} className="dock-play">{playing?'Ⅱ':<Play size={15} fill="currentColor"/>}</button></div>
  </div>
}
export default App;