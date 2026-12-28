'use strict';
/* Real Blender-rendered loops provide the mobile-friendly default; the actual GLB model
   and locally vendored model-viewer are loaded only on explicit request. */
(() => {
  const video = document.querySelector('#machine-video');
  const host = document.querySelector('#machine-model');
  const viewport = document.querySelector('#machine-viewport');
  const playButton = document.querySelector('#machine-play');
  const inspectButton = document.querySelector('#machine-inspect');
  const status = document.querySelector('#machine-status');
  if (!video || !host || !viewport || !playButton || !inspectButton || !status) return;
  const root = 'assets/machinery/';
  const stages = [
    {id:'prepare',alt:'Animated biomass intake hopper, feeding rollers and conveyor'},
    {id:'process',alt:'Animated ring-die pellet mill with rotating forming rollers and discharge conveyor'},
    {id:'finish',alt:'Animated pellet cooler with spinning fan, vibrating screen and discharge conveyor'}
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = navigator.connection?.saveData === true;
  let current = 0, visible = false, wanted = !reduced.matches && !saveData;
  let mode = 'video', viewer = null, modelURL = null, generation = 0, viewerPromise;
  video.muted = true;
  const notify = (message='') => {status.textContent = message;status.hidden = !message;};
  const paintButton = () => {
    const running = mode === 'model' ? Boolean(viewer && !viewer.paused && wanted && visible && !document.hidden) : mode === 'video' && !video.paused;
    playButton.textContent = running ? 'Pause animation' : 'Play animation';
    playButton.setAttribute('aria-label', playButton.textContent);
    playButton.setAttribute('aria-pressed', String(running));
  };
  const pause = () => {
    if (!video.paused) video.pause();
    if (viewer) viewer.pause();
    paintButton();
  };
  function sync() {
    if (!wanted || !visible || document.hidden || mode === 'loading') {pause();return;}
    if (mode === 'model' && viewer) {
      viewer.play();
      paintButton();
      return;
    }
    if (!video.getAttribute('src')) video.src = root + stages[current].id + '.mp4';
    video.play().then(paintButton).catch(() => {
      paintButton();
      // If a browser blocks automatic playback, the control remains available.
      if (wanted && visible && mode === 'video') notify('Press Play animation to start.');
    });
  }
  const observer = new IntersectionObserver(entries => {
    visible = entries.some(e => e.isIntersecting && e.intersectionRatio >= 0.16);
    sync();
  }, {threshold:[0,0.16,0.5]});
  observer.observe(viewport);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener?.('change',e => {if(e.matches){wanted=false;sync();}});
  video.addEventListener('playing',() => {if(mode==='video' && status.textContent==='Press Play animation to start.')notify();paintButton();});
  video.addEventListener('pause',paintButton);
  video.addEventListener('error',() => {if (mode === 'video' && video.getAttribute('src')) notify('Animation could not load. The model preview remains available.');});
  playButton.addEventListener('click',() => {
    if(mode === 'loading') return;
    if(mode === 'model'){wanted=viewer?.paused ?? true;}else{wanted=video.paused;}
    sync();
  });
  function releaseModel() {
    viewer?.pause();
    if(viewer) viewer.remove();
    viewer = null;
    if(modelURL) URL.revokeObjectURL(modelURL);
    modelURL = null;
    host.replaceChildren();host.hidden = true;
    video.hidden = false;
    inspectButton.textContent = 'Inspect 3D model';
    inspectButton.setAttribute('aria-pressed','false');
    mode = 'video';
  }
  function select(index) {
    generation++;
    releaseModel();
    current = index;
    video.pause();video.removeAttribute('src');video.load();
    video.poster = root + stages[current].id + '-poster.webp';
    video.setAttribute('aria-label',stages[current].alt);
    notify();
    sync();
  }
  document.addEventListener('fieldline:stage',e => select(e.detail.index));
  async function unpack(url) {
    const response = await fetch(url,{credentials:'same-origin'});
    if(!response.ok)throw new Error('Asset request '+response.status);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if(bytes[0]===0x1f && bytes[1]===0x8b){
      if(typeof DecompressionStream==='undefined')throw new Error('Gzip decompression is unsupported');
      return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }
    return bytes.buffer;
  }
  async function loadViewer() {
    if(customElements.get('model-viewer'))return;
    if(!viewerPromise) viewerPromise = (async() => {
      // The pinned official Apache-2.0 package distribution is self-hosted in compressed form.
      const data = await unpack(root+'model-viewer-4.4.0.js.gz');
      const url = URL.createObjectURL(new Blob([data],{type:'text/javascript'}));
      try{await import(url);await customElements.whenDefined('model-viewer');}
      finally{URL.revokeObjectURL(url);}
    })().catch(e=>{viewerPromise=null;throw e;});
    return viewerPromise;
  }
  inspectButton.addEventListener('click',async () => {
    if(mode==='model'||mode==='loading') {
      generation++;releaseModel();notify();sync();return;
    }
    // A device without WebGL2 should keep the lightweight working animation.
    try {
      const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2');
      if(!context)throw new Error('No WebGL 2 context');
      context.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      notify('Interactive 3D is unavailable on this device. The animation still works.');
      return;
    }
    const request=++generation,stage=stages[current];mode='loading';pause();
    inspectButton.textContent='Back to animation';
    inspectButton.setAttribute('aria-pressed','true');
    notify('Loading interactive 3D model…');
    try{
      const [_,data]=await Promise.all([loadViewer(),unpack(root+stage.id+'.glb.gz')]);
      if(request!==generation)return;
      modelURL=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));
      const model=document.createElement('model-viewer');
      viewer=model;
      model.setAttribute('alt',stage.alt);
      model.setAttribute('camera-controls','');
      model.setAttribute('touch-action','pan-y');
      model.setAttribute('camera-orbit','35deg 68deg 78%');
      model.setAttribute('shadow-intensity','0.7');
      model.setAttribute('exposure','1.1');
      model.setAttribute('interaction-prompt','none');
      model.setAttribute('animation-name','Working cycle');
      model.setAttribute('poster',new URL(root+stage.id+'-poster.webp',location.href).href);
      model.setAttribute('loading','eager');
      // Attach listeners before source to handle fast local loads and WebGL errors.
      const loaded = new Promise((resolve,reject) => {
        const timer=setTimeout(()=>reject(new Error('Model load timed out')),18000);
        model.addEventListener('load',()=>{clearTimeout(timer);resolve();},{once:true});
        model.addEventListener('error',()=>{clearTimeout(timer);reject(new Error('Model load failed'));},{once:true});
      });
      model.setAttribute('src',modelURL);
      host.replaceChildren(model);host.hidden=false;video.hidden=true;
      await loaded;
      if(request!==generation)return;
      mode='model';
      notify('Drag to rotate; pinch or scroll to zoom.');
      sync();
    } catch(e) {
      if(request!==generation)return;
      releaseModel();
      notify('Interactive 3D is unavailable on this device. The animation still works.');
      sync();
    }
  });
  paintButton();
})();
