import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const canvas = $('game-canvas');
const loading = $('loading-screen');
const screens = ['start-screen','how-screen','pause-screen','gameover-screen'];
const state = { mode:'menu', lane:1, y:0, vy:0, jumping:false, sliding:0, distance:0, fragments:0, score:0, threat:0.18, speed:19, elapsed:0, lastTime:0, spawnTimer:0, itemTimer:0, obstacles:[], pickups:[], worldParts:[], best:Number(localStorage.getItem('nocturne-best')||0), lastAlert:false, reason:'O Maestro alcançou você.' };
$('menu-best').textContent = state.best;

let scene, camera, renderer, clock, player, maestro, playerRig, maestroRig, trackGroup, ambient, keyLight;
let audioCtx = null, bgMusic = null, bgGain = null;
const laneX = [-2.35, 0, 2.35];
const mats = {};
const sceneryParts = [];
const floorTiles = [];
const sceneryRecycleLength = 620;
const floorRecycleLength = 600;

function material(color, roughness=.8, metalness=.05, emissive=0x000000, intensity=0){return new THREE.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:intensity});}
function mesh(geo, mat, parent, x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;}
function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}

function init3D(){
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x080c16); scene.fog = new THREE.FogExp2(0x0b1020, .014);
  camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, .1, 180); camera.position.set(0,5.3,9.2); camera.lookAt(0,1,0);
  renderer = new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  ambient = new THREE.HemisphereLight(0x9ba9d1,0x17121b,2.12); scene.add(ambient);
  keyLight = new THREE.DirectionalLight(0xffdba1,3.2); keyLight.position.set(-5,12,7); keyLight.castShadow=true; keyLight.shadow.mapSize.set(1024,1024); scene.add(keyLight);
  const rim = new THREE.PointLight(0x5c7fcb,38,42); rim.position.set(0,5,-14); scene.add(rim);
  mats.floor=material(0x20232c,.95); mats.edge=material(0x6d5633,.65,.3,0x2b1c08,.5); mats.stone=material(0x3d4350); mats.dark=material(0x10141f); mats.gold=material(0xc8a45c,.42,.65,0x8a5a16,.7); mats.red=material(0x761f2c,.65,.15,0x31070c,.4); mats.paper=material(0xf0dfb4,.9,0,0x6b5225,.3); mats.glow=material(0xe7c66e,.35,.15,0xe0a82b,2.5); mats.blue=material(0x263b66,.65,.2,0x152e6c,.8);
  buildTheatre();
  playerRig=makeRunner(false); playerRig.position.set(0,0,3.1); scene.add(playerRig); player=playerRig;
  maestroRig=makeRunner(true); maestroRig.scale.setScalar(.92); maestroRig.position.set(0,0,8.4); scene.add(maestroRig); maestro=maestroRig; prepareMaestroFade(maestroRig); setMaestroOpacity(0.02);
  clock=new THREE.Clock(); addEventListener('resize',onResize); requestAnimationFrame(loop);
}

function buildTheatre(){
  trackGroup=group(scene);
  for(const z of [0,-200,-400]){
    const tile=group(trackGroup,0,0,z);
    mesh(new THREE.PlaneGeometry(8.5,220),mats.floor,tile,0,-.13,0).rotation.x=-Math.PI/2;
    for(let lane=-1;lane<=1;lane++){
      const line=mesh(new THREE.BoxGeometry(.035,.02,220),mats.edge,tile,lane*2.35,.005,0);
      line.material=material(0x77613a,.7,.25,0x403018,.5);
    }
    for(const side of [-1,1])mesh(new THREE.BoxGeometry(.24,.24,220),mats.edge,tile,side*4.3,-.02,0);
    tile.userData.baseZ=z;floorTiles.push(tile);
  }

  for(let i=0;i<62;i++){
    const z=8-i*10;
    for(const side of [-1,1]){
      const col=group(trackGroup,side*5.7,0,z);
      mesh(new THREE.BoxGeometry(1.05,7.2,1.05),mats.stone,col,0,3.6,0);
      mesh(new THREE.BoxGeometry(1.35,.34,1.35),mats.gold,col,0,7.15,0);
      mesh(new THREE.BoxGeometry(2.3,.25,1.2),mats.stone,col,0,8.0,0);
      const lamp=mesh(new THREE.OctahedronGeometry(.17,0),mats.glow,col,0,5.3,.62);lamp.rotation.z=Math.PI/4;
      const arch=mesh(new THREE.TorusGeometry(1.55,.12,8,18,Math.PI),mats.stone,col,0,7.6,0);arch.rotation.z=Math.PI;
      sceneryParts.push({root:col,baseZ:z,kind:'column'});
    }
    if(i%2===0){
      for(const side of [-1,1]){
        const winGroup=group(trackGroup,side*4.72,0,z-2);
        mesh(new THREE.BoxGeometry(1.5,3.3,.16),side===-1?mats.blue:mats.red,winGroup,0,4.6,0);
        mesh(new THREE.BoxGeometry(1.65,.12,.2),mats.gold,winGroup,0,6.28,0);
        mesh(new THREE.BoxGeometry(.12,3.3,.22),mats.gold,winGroup,0,4.6,.03);
        sceneryParts.push({root:winGroup,baseZ:z-2,kind:'window'});
      }
    }
    if(i%2===0){
      const chandelier=group(trackGroup,0,8.5,z-3);
      mesh(new THREE.CylinderGeometry(.12,.3,.12,8),mats.gold,chandelier,0,0,0);
      for(let k=0;k<5;k++){const a=k*Math.PI*2/5;mesh(new THREE.SphereGeometry(.09,8,6),mats.glow,chandelier,Math.cos(a)*.6,-.25,Math.sin(a)*.6);}
      sceneryParts.push({root:chandelier,baseZ:z-3,kind:'chandelier'});
    }
    if(i%8===3){
      for(const side of [-1,1]){
        const studio=group(trackGroup,side*7.15,0,z-5);
        const wallMat=material(i%16===3?0x292936:0x302a32,.88,.08);
        const glassMat=material(i%16===3?0x24384a:0x392b38,.35,.18,i%16===3?0x142c43:0x35111e,.7);
        mesh(new THREE.BoxGeometry(3.2,3.15,4.4),wallMat,studio,0,1.58,0);
        mesh(new THREE.BoxGeometry(3.35,.16,4.55),mats.gold,studio,0,3.18,0);
        mesh(new THREE.BoxGeometry(.08,1.45,2.45),glassMat,studio,-side*1.65,1.85,0);
        mesh(new THREE.BoxGeometry(.1,.1,2.55),mats.gold,studio,-side*1.7,2.62,0);
        mesh(new THREE.BoxGeometry(.1,.1,2.55),mats.gold,studio,-side*1.7,1.08,0);
        mesh(new THREE.BoxGeometry(.1,1.55,.1),mats.gold,studio,-side*1.7,1.85,0);
        mesh(new THREE.BoxGeometry(.1,1.55,.1),mats.gold,studio,-side*1.7,1.85,1.2);
        mesh(new THREE.BoxGeometry(1.55,.48,.12),mats.dark,studio,-side*1.68,2.83,1.35);
        const sign=makeStudioSign();
        const signMesh=mesh(new THREE.PlaneGeometry(1.35,.28),sign,studio,-side*1.75,2.83,1.43);
        signMesh.rotation.y=-side*Math.PI/2;
        const glow=mesh(new THREE.BoxGeometry(.08,.08,2.7),mats.glow,studio,-side*1.72,2.93,0);
        glow.material=mats.glow;
        if(i%16===3){const studioLight=new THREE.PointLight(i%32===3?0xffd28a:0x8faee8,1.15,10,2);studioLight.position.set(-side*2.05,2.25,0);studio.add(studioLight);}
        sceneryParts.push({root:studio,baseZ:z-5,kind:'studio'});
      }
    }
  }
}

function makeStudioSign(){
  if(mats.studioSign)return mats.studioSign;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#17151c';ctx.fillRect(0,0,512,128);
  ctx.strokeStyle='#c8a45c';ctx.lineWidth=5;ctx.strokeRect(5,5,502,118);
  ctx.fillStyle='#ead6a5';ctx.font='bold 58px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('STUDIO',256,66);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  mats.studioSign=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide});return mats.studioSign;
}

function prepareMaestroFade(root){
  root.traverse((node)=>{
    if(!node.isMesh||!node.material)return;
    if(Array.isArray(node.material))node.material=node.material.map((m)=>{const copy=m.clone();copy.transparent=true;copy.opacity=0.02;copy.depthWrite=false;return copy;});
    else {node.material=node.material.clone();node.material.transparent=true;node.material.opacity=0.02;node.material.depthWrite=false;}
  });
}
function setMaestroOpacity(opacity){
  maestroRig.traverse((node)=>{
    if(!node.isMesh||!node.material)return;
    const materials=Array.isArray(node.material)?node.material:[node.material];
    for(const mat of materials)mat.opacity=opacity;
    node.castShadow=opacity>.18;
  });
}
function makeRunner(isMaestro){
  const root=group(scene);
  const bodyMat=material(isMaestro?0x15131b:0x28374d,.68,.08,isMaestro?0x310812:0x000000,.3);
  const clothMat=material(isMaestro?0x601c2a:0x354e68,.72,.08);
  const skin=material(isMaestro?0x9a7c70:0xc59a7d,.85);
  const gold=material(isMaestro?0x8e6b35:0x9e8050,.45,.5,0x4a2c0c,.3);
  const head=mesh(new THREE.SphereGeometry(.27,16,12),skin,root,0,1.62,0); head.scale.set(.82,1.12,.82);
  mesh(new THREE.BoxGeometry(.45,.18,.36),bodyMat,root,0,1.83,0);
  mesh(new THREE.CylinderGeometry(.25,.34,.68,10),clothMat,root,0,1.08,0);
  mesh(new THREE.BoxGeometry(.68,.12,.38),bodyMat,root,0,.78,0);
  const armL=group(root,-.38,1.35,0),armR=group(root,.38,1.35,0);
  mesh(new THREE.CylinderGeometry(.09,.12,.56,8),clothMat,armL,0,-.22,0).rotation.z=-.24;
  mesh(new THREE.CylinderGeometry(.09,.12,.56,8),clothMat,armR,0,-.22,0).rotation.z=.24;
  mesh(new THREE.SphereGeometry(.105,10,8),skin,armL,0,-.5,0);mesh(new THREE.SphereGeometry(.105,10,8),skin,armR,0,-.5,0);
  const legL=group(root,-.17,.65,0),legR=group(root,.17,.65,0);
  mesh(new THREE.CylinderGeometry(.11,.085,.48,8),bodyMat,legL,0,-.22,0);mesh(new THREE.CylinderGeometry(.11,.085,.48,8),bodyMat,legR,0,-.22,0);
  mesh(new THREE.BoxGeometry(.25,.12,.4),gold,legL,0,-.46,-.08);mesh(new THREE.BoxGeometry(.25,.12,.4),gold,legR,0,-.46,-.08);
  if(isMaestro){
    const hat=group(root,0,2.02,0);mesh(new THREE.CylinderGeometry(.24,.3,.14,12),bodyMat,hat,0,0,0);mesh(new THREE.CylinderGeometry(.15,.2,.32,12),bodyMat,hat,0,.18,0);
    mesh(new THREE.BoxGeometry(.035,.45,.035),mats.paper,armR,.04,-.45,0).rotation.z=-.4;
    const eyeMat=material(0xff4545,.25,.1,0xff0019,3);mesh(new THREE.SphereGeometry(.035,8,6),eyeMat,root,-.09,1.66,.23);mesh(new THREE.SphereGeometry(.035,8,6),eyeMat,root,.09,1.66,.23);
  }else{
    mesh(new THREE.BoxGeometry(.12,.55,.035),gold,root,0,1.15,.19);
  }
  root.userData={legL,legR,armL,armR,head,isMaestro};return root;
}
function makeObstacle(lane,z,type){
  const g=group(scene,laneX[lane],0,z);g.userData={lane,type,passed:false,hit:false};
  if(type==='jump'){
    mesh(new THREE.BoxGeometry(1.28,.72,.72),mats.stone,g,0,.36,0);
    mesh(new THREE.BoxGeometry(1.34,.12,.78),mats.gold,g,0,.75,0);
    for(let i=-1;i<=1;i++)mesh(new THREE.BoxGeometry(.12,.5,.12),mats.red,g,i*.42,.38,.38);
  }else if(type==='slide'){
    mesh(new THREE.BoxGeometry(1.55,.18,.65),mats.red,g,0,1.43,0);
    for(let x of [-.63,.63])mesh(new THREE.BoxGeometry(.12,1.5,.12),mats.gold,g,x,.74,0);
    mesh(new THREE.BoxGeometry(1.5,.12,.65),mats.gold,g,0,.08,0);
  }else{
    mesh(new THREE.BoxGeometry(1.2,1.65,.75),mats.stone,g,0,.82,0);
    mesh(new THREE.BoxGeometry(1.26,.12,.8),mats.gold,g,0,1.67,0);
    const pages=mesh(new THREE.BoxGeometry(.9,.09,.54),mats.paper,g,0,1.77,.02);pages.rotation.y=.18;
  }
  scene.add(g);state.obstacles.push(g);return g;
}
function makePickup(lane,z,height=.9){
  const g=group(scene,laneX[lane],height,z);
  const clefPoints=[
    new THREE.Vector3(-.10,-.52,0),new THREE.Vector3(.08,-.48,0),new THREE.Vector3(.20,-.34,0),
    new THREE.Vector3(.13,-.19,0),new THREE.Vector3(-.08,-.12,0),new THREE.Vector3(-.23,-.20,0),
    new THREE.Vector3(-.24,-.37,0),new THREE.Vector3(-.10,-.50,0),new THREE.Vector3(.10,-.47,0),
    new THREE.Vector3(.20,-.29,0),new THREE.Vector3(.06,-.08,0),new THREE.Vector3(-.09,.12,0),
    new THREE.Vector3(-.13,.36,0),new THREE.Vector3(-.03,.55,0),new THREE.Vector3(.12,.57,0),
    new THREE.Vector3(.21,.44,0),new THREE.Vector3(.16,.29,0),new THREE.Vector3(.02,.22,0),
    new THREE.Vector3(-.05,.30,0),new THREE.Vector3(.01,.41,0),new THREE.Vector3(.10,.43,0)
  ];
  const clefCurve=new THREE.CatmullRomCurve3(clefPoints);
  const clef=mesh(new THREE.TubeGeometry(clefCurve,72,.055,8,false),mats.glow,g,0,0,0);
  clef.material=mats.glow;
  const stemCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.025,-.54,.015),new THREE.Vector3(.015,-.2,.015),new THREE.Vector3(-.015,.18,.015),new THREE.Vector3(.015,.61,.015)]);
  mesh(new THREE.TubeGeometry(stemCurve,24,.035,7,false),mats.paper,g,0,0,0);
  const sparkle=mesh(new THREE.OctahedronGeometry(.075,0),mats.paper,g,.27,.48,.02);sparkle.rotation.z=Math.PI/4;
  g.rotation.y=-.08;g.userData={taken:false};state.pickups.push(g);return g;
}
function onResize(){if(!renderer)return;camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<600?68:62;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.25:1.7));renderer.setSize(innerWidth,innerHeight);}
function showScreen(id){for(const s of screens)$(s).hidden=s!==id;}
function hideScreens(){for(const s of screens)$(s).hidden=true;}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('visible'),1100);}

// -- Sistema de Áudio / Música Dinâmica --
function startMusic() {
  try {
    audioCtx ??= new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended') audioCtx.resume();
    if(bgMusic) bgMusic.stop();
    bgMusic = audioCtx.createOscillator();
    bgGain = audioCtx.createGain();
    bgMusic.type = 'triangle';
    bgMusic.frequency.value = 110;
    bgGain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    bgMusic.connect(bgGain);
    bgGain.connect(audioCtx.destination);
    bgMusic.start();
  } catch(e) {}
}

function stopMusic(lost) {
  if(bgMusic && bgGain && audioCtx) {
     try {
       bgGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
       bgMusic.stop(audioCtx.currentTime + 0.1);
     } catch(e){}
     bgMusic = null;
     if(lost) {
        try {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.value = 55; // Som grave de derrota
          gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 2.5);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 2.5);
        } catch(e){}
     }
  }
}

function updateMusic() {
  if(!bgMusic || !audioCtx) return;
  try {
    const targetFreq = 110 + state.threat * 190;
    bgMusic.frequency.setTargetAtTime(targetFreq, audioCtx.currentTime, 0.4);
    if(state.threat > 0.72) {
       bgMusic.type = 'sawtooth';
       bgGain.gain.setTargetAtTime(0.06, audioCtx.currentTime, 0.4);
    } else if (state.threat > 0.42) {
       bgMusic.type = 'square';
       bgGain.gain.setTargetAtTime(0.05, audioCtx.currentTime, 0.4);
    } else {
       bgMusic.type = 'triangle';
       bgGain.gain.setTargetAtTime(0.04, audioCtx.currentTime, 0.4);
    }
  } catch(e) {}
}

function sound(freq=660,duration=.07,type='sine',gain=.035){
  try{
    audioCtx ??= new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended')audioCtx.resume();
    const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;
    g.gain.setValueAtTime(gain,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);
    o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration);
  }catch(e){}
}

function resetGame(){
  stopMusic(false);
  state.lane=1;state.y=0;state.vy=0;state.jumping=false;state.sliding=0;state.distance=0;state.fragments=0;state.score=0;state.threat=.18;state.speed=19;state.elapsed=0;state.spawnTimer=.7;state.itemTimer=.3;state.lastAlert=false;state.reason='O Maestro alcançou você.';
  for(const o of [...state.obstacles,...state.pickups])scene.remove(o);state.obstacles=[];state.pickups=[];
  trackGroup.position.set(0,0,0);
  scene.background.set(0x080c16);scene.fog.color.set(0x0b1020);keyLight.color.set(0xffdba1);
  for(const tile of floorTiles)tile.position.z=tile.userData.baseZ;
  for(const part of sceneryParts)part.root.position.z=part.baseZ;
  player.position.set(0,0,3.1);player.rotation.set(0,0,0);maestro.position.set(0,0,8.4);maestro.rotation.set(0,0,0);camera.position.set(0,5.3,9.2);camera.lookAt(0,1,0);
  updateHud();$('threat-alert').hidden=true;
}
function startGame(){resetGame();startMusic();state.mode='running';hideScreens();$('hud').hidden=false;$('touch-controls').hidden=innerWidth>700;clock.getDelta();state.lastTime=performance.now();sound(520,.12,'triangle',.025);toast('Fuja do Maestro!');}
function pauseGame(){if(state.mode==='running'){state.mode='paused';showScreen('pause-screen');$('touch-controls').hidden=true;if(audioCtx && audioCtx.state==='running')audioCtx.suspend();}}
function resumeGame(){if(state.mode==='paused'){state.mode='running';hideScreens();$('touch-controls').hidden=innerWidth>700;state.lastTime=performance.now();if(audioCtx && audioCtx.state==='suspended')audioCtx.resume();}}
function endGame(reason){if(state.mode!=='running')return;state.mode='over';state.reason=reason;state.best=Math.max(state.best,Math.floor(state.score));localStorage.setItem('nocturne-best',String(state.best));$('menu-best').textContent=state.best;$('final-distance').textContent=Math.floor(state.distance)+' m';$('final-fragments').textContent=state.fragments;$('final-score').textContent=Math.floor(state.score);$('final-best').textContent=state.best;$('end-reason').textContent=reason;$('hud').hidden=true;$('touch-controls').hidden=true;showScreen('gameover-screen');stopMusic(true);sound(110,.45,'sawtooth',.045);}
function action(a){if(state.mode!=='running')return;if(a==='left')state.lane=Math.max(0,state.lane-1);if(a==='right')state.lane=Math.min(2,state.lane+1);if(a==='jump'&&!state.jumping&&state.sliding<=0){state.jumping=true;state.vy=8.4;sound(420,.06,'triangle',.02);}if(a==='slide'&&state.sliding<=0&&state.y<.18){state.sliding=.72;sound(250,.05,'triangle',.015);}}
function spawnPattern(){
  const z=player.position.z-64-Math.random()*4;const roll=Math.random();
  if(roll<.23){const lane=Math.floor(Math.random()*3);makeObstacle(lane,z,'jump');makePickup(lane,z-5,1.4);}
  else if(roll<.47){const lane=Math.floor(Math.random()*3);makeObstacle(lane,z,'slide');makePickup((lane+1)%3,z-4,1);}
  else if(roll<.75){const blocked=Math.floor(Math.random()*3);makeObstacle(blocked,z,'solid');makePickup(blocked===1?0:1,z-3,.95);}
  else {const lane=Math.floor(Math.random()*3);makeObstacle(lane,z,'solid');makeObstacle((lane+1)%3,z-14,Math.random()<.5?'jump':'slide');makePickup((lane+2)%3,z-5,1);}
  if(Math.random()<.8){const l=Math.floor(Math.random()*3);for(let i=0;i<4;i++)makePickup(l,z-8-i*2.1,.8+(i%2)*.2);}
}
function updateHud(){ $('distance').textContent=Math.floor(state.distance)+' m';$('fragments').textContent=state.fragments;$('threat-fill').style.width=Math.round(state.threat*100)+'%';$('threat-label').textContent=state.threat>.72?'PERTO':state.threat>.42?'ALERTA':'DISTANTE';$('threat-fill').style.background=state.threat>.72?'#e34e58':'linear-gradient(90deg,#b38e4b,#c4474e)'; }

function update(dt){
  if(state.mode!=='running')return;
  state.elapsed+=dt;
  state.distance+=state.speed*dt*.42;
  state.score+=state.speed*dt*.72;
  
  // AUMENTO DA DIFICULDADE
  state.speed=Math.min(45,19+state.distance*.025);

  player.position.z-=state.speed*dt;

  for(const tile of floorTiles){
    const worldZ=tile.position.z+trackGroup.position.z;
    if(worldZ>player.position.z+125)tile.position.z-=floorRecycleLength;
  }
  for(const part of sceneryParts){
    const worldZ=part.root.position.z+trackGroup.position.z;
    if(worldZ>player.position.z+22)part.root.position.z-=sceneryRecycleLength;
  }

  const chapter=Math.floor(state.distance/220)%3;
  const bgTargets=[0x080c16,0x100b17,0x0b1118];
  const fogTargets=[0x0b1020,0x17101b,0x101a20];
  const lightTargets=[0xffdba1,0xffc58d,0xb6c9df];
  const blend=1-Math.exp(-dt*.24);
  scene.background.lerp(new THREE.Color(bgTargets[chapter]),blend);
  scene.fog.color.lerp(new THREE.Color(fogTargets[chapter]),blend);
  keyLight.color.lerp(new THREE.Color(lightTargets[chapter]),blend);

  state.spawnTimer-=dt;
  if(state.spawnTimer<=0){
      spawnPattern();
      // Curva de dificuldade para spawn
      state.spawnTimer=Math.max(0.6, 2.0-(state.speed-19)*.08)+Math.random()*.35;
  }
  state.itemTimer-=dt;
  if(state.itemTimer<=0){if(Math.random()<.5)makePickup(Math.floor(Math.random()*3),player.position.z-62,.95);state.itemTimer=2.2+Math.random()*1.8;}

  const targetX=laneX[state.lane];
  player.position.x=THREE.MathUtils.damp(player.position.x,targetX,13,dt);
  if(state.jumping){state.vy-=20*dt;state.y+=state.vy*dt;if(state.y<=0){state.y=0;state.vy=0;state.jumping=false;}}
  if(state.sliding>0)state.sliding=Math.max(0,state.sliding-dt);
  player.position.y=state.y;
  player.rotation.z=THREE.MathUtils.damp(player.rotation.z,(targetX-player.position.x)*-.06,8,dt);
  const anim=state.elapsed*state.speed*.42;
  const ud=player.userData;
  ud.legL.rotation.x=Math.sin(anim)*.7*(state.sliding>0?.15:1);
  ud.legR.rotation.x=-Math.sin(anim)*.7*(state.sliding>0?.15:1);
  ud.armL.rotation.x=-Math.sin(anim)*.55;ud.armR.rotation.x=Math.sin(anim)*.55;
  if(state.sliding>0){player.scale.y=THREE.MathUtils.damp(player.scale.y,.55,18,dt);player.position.y=Math.max(0,state.y-.15);}
  else player.scale.y=THREE.MathUtils.damp(player.scale.y,1,14,dt);

  for(const o of [...state.obstacles]){
    const longitudinal=player.position.z-o.position.z;
    if(o.position.z>player.position.z+8){scene.remove(o);state.obstacles.splice(state.obstacles.indexOf(o),1);continue;}
    if(!o.userData.hit&&!o.userData.passed&&Math.abs(longitudinal)<.8){
      o.userData.passed=true;
      const sameLane=Math.abs(player.position.x-laneX[o.userData.lane])<.9;
      const verticalSafe=o.userData.type==='jump'?state.y>.72:(o.userData.type==='slide'?state.sliding>0.15:false);
      if(sameLane&&!verticalSafe){
        o.userData.hit=true;state.threat=Math.min(1,state.threat+.34);state.score=Math.max(0,state.score-20);
        toast('Colisão! O Maestro está mais perto.');sound(130,.18,'sawtooth',.04);
        if(state.threat>=.99){endGame('O Maestro alcançou você após várias colisões.');return;}
      }else state.threat=Math.max(.12,state.threat-.018);
    }
  }
  for(const p of [...state.pickups]){
    p.rotation.y+=dt*2.5;p.position.y+=Math.sin(state.elapsed*4+p.position.z)*dt*.12;
    if(p.position.z>player.position.z+5){scene.remove(p);state.pickups.splice(state.pickups.indexOf(p),1);continue;}
    if(!p.userData.taken&&Math.abs(player.position.z-p.position.z)<1.35&&Math.abs(player.position.x-p.position.x)<.78&&Math.abs((player.position.y+1)-p.position.y)<1.3){
      p.userData.taken=true;scene.remove(p);state.pickups.splice(state.pickups.indexOf(p),1);state.fragments++;state.score+=50;
      sound(760+Math.min(state.fragments,10)*24,.075,'sine',.025);
    }
  }

  if(player.position.z < -90){
    const shift=180;player.position.z+=shift;maestro.position.z+=shift;camera.position.z+=shift;trackGroup.position.z+=shift;
    for(const o of state.obstacles)o.position.z+=shift;
    for(const p of state.pickups)p.position.z+=shift;
  }

  const mz=player.position.z+THREE.MathUtils.lerp(9.8,5.0,state.threat);
  maestro.position.z=THREE.MathUtils.damp(maestro.position.z,mz,2.8,dt);
  const maestroFade=THREE.MathUtils.smoothstep(state.threat,.24,.78);
  setMaestroOpacity(.02+maestroFade*.98);
  maestro.position.x=THREE.MathUtils.damp(maestro.position.x,player.position.x*.45,2.4,dt);
  maestro.userData.legL.rotation.x=Math.sin(anim*1.05)*.7;maestro.userData.legR.rotation.x=-Math.sin(anim*1.05)*.7;
  maestro.userData.armL.rotation.x=-Math.sin(anim*1.05)*.55;maestro.userData.armR.rotation.x=Math.sin(anim*1.05)*.55;
  const near=state.threat>.72;
  if(near&&!state.lastAlert){$('threat-alert').hidden=false;sound(180,.18,'square',.02);setTimeout(()=>{if($('threat-alert'))$('threat-alert').hidden=true;},1700);}
  state.lastAlert=near;
  
  updateMusic();

  camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x*.24,3.4,dt);
  const cameraBack=THREE.MathUtils.lerp(10.2,15.2,maestroFade);
  camera.position.z=THREE.MathUtils.damp(camera.position.z,player.position.z+cameraBack,5.5,dt);
  camera.position.y=THREE.MathUtils.damp(camera.position.y,THREE.MathUtils.lerp(5.0,6.1,maestroFade)+state.y*.16+Math.sin(anim)*.035,5,dt);
  camera.lookAt(player.position.x*.12,1.0+state.y*.12,player.position.z-THREE.MathUtils.lerp(3.8,2.2,maestroFade));
  updateHud();
}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.04,Math.max(0,(now-state.lastTime)/1000||0));state.lastTime=now;if(renderer&&scene){update(dt);renderer.render(scene,camera);}}

$('play-button').addEventListener('click',startGame);$('how-button').addEventListener('click',()=>showScreen('how-screen'));$('how-back-button').addEventListener('click',()=>showScreen('start-screen'));$('pause-button').addEventListener('click',pauseGame);$('resume-button').addEventListener('click',resumeGame);$('restart-pause-button').addEventListener('click',startGame);$('menu-pause-button').addEventListener('click',()=>{state.mode='menu';$('hud').hidden=true;showScreen('start-screen');$('menu-best').textContent=state.best;});$('again-button').addEventListener('click',startGame);$('menu-end-button').addEventListener('click',()=>{state.mode='menu';showScreen('start-screen');$('menu-best').textContent=state.best;});
addEventListener('keydown',e=>{const key=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup','arrowdown',' '].includes(key))e.preventDefault();if(state.mode==='menu'&&key==='enter'){startGame();return;}if(key==='escape'){if(state.mode==='running')pauseGame();else if(state.mode==='paused')resumeGame();return;}if(key==='enter'&&state.mode==='paused'){resumeGame();return;}if(key==='arrowleft'||key==='a')action('left');if(key==='arrowright'||key==='d')action('right');if(key==='arrowup'||key==='w'||key===' ')action('jump');if(key==='arrowdown'||key==='s')action('slide');});
for(const b of document.querySelectorAll('[data-action]')){b.addEventListener('pointerdown',e=>{e.preventDefault();action(b.dataset.action);});}
let touchStart=null;canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;touchStart={x:e.clientX,y:e.clientY};});canvas.addEventListener('pointerup',e=>{if(!touchStart)return;const dx=e.clientX-touchStart.x,dy=e.clientY-touchStart.y;if(Math.max(Math.abs(dx),Math.abs(dy))>28){if(Math.abs(dx)>Math.abs(dy))action(dx<0?'left':'right');else action(dy<0?'jump':'slide');}touchStart=null;});canvas.addEventListener('contextmenu',e=>e.preventDefault());

try{init3D();window.__NOCTURNE_BOOTED__=true;$('loading-message').textContent='Quase pronto...';setTimeout(()=>{loading.style.opacity='0';setTimeout(()=>loading.hidden=true,500);},350);}catch(err){window.__NOCTURNE_BOOTED__=true;console.error('Falha ao inicializar o jogo:',err);loading.innerHTML='<div class="loading-title">NÃO FOI POSSÍVEL INICIAR</div><p>Verifique o WebGL e a conexão com a biblioteca 3D.</p><p style="max-width:360px;text-align:center">'+String(err.message||err)+'</p>';}
