(() => {
  const track = document.querySelector('#top');
  const scene = track.querySelector('.scene');
  const hero = track.querySelector('.hero');
  const poster = hero.querySelector('.hero-media img');
  const layer = hero.querySelector('.voyage');
  const vessel = layer.querySelector('.vessel');
  const canvas = vessel.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const pins = [...vessel.querySelectorAll('.pin')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:760px) and (min-height:501px), (max-width:539px)');
  const last = 191;
  // Hull, painted side and engine anchors in a 320 x 180 reference grid.
  const marks = [
    [0, 190,122, 238,113, 309,81],
    [12,181,127, 238,115, 309,80],
    [24,179,115, 233,110, 302,79],
    [36,172,113, 226,106, 302,83],
    [48,161,120, 219,115, 297,83],
    [60,157,119, 216,114, 297,80],
    [72,159,119, 214,112, 294,82],
    [84,155,116, 211,110, 289,82],
    [96,148,104, 204,103, 287,80],
    [108,146,105, 202,102, 284,83],
    [120,148,117, 201,113, 282,84],
    [132,143,115, 200,111, 281,83],
    [144,141,109, 199,106, 282,81],
    [156,141,112, 198,109, 281,84],
    [168,138,108, 197,105, 282,81],
    [180,137,113, 198,109, 282,83],
    [191,138,121, 198,114, 282,84]
  ];
  let width, height, distance, active, frame = -1, target = 0, position = 0;
  let direction = 1, animation = 0, then = 0;
  const cache = new Map(), pending = new Set(), failed = new Set();
  const limit = mobile.matches ? 12 : 22;
  // Weight the cache toward the direction of travel.
  function priority(i) {
    const offset=(i-Math.round(position))*direction;
    return offset<0 ? -offset*2 : offset;
  }

  // Fit the bow and engines within the mobile frame, fading the sky and water at its edges.
  function imageScale() {
    const maxScale = mobile.matches ? width/179 : (width*.55-26)/170;
    const fit = Math.min(height/180,maxScale);
    return Math.max(width/320,fit);
  }
  function place(i) {
    const k = Math.floor(i/12);
    const a = marks[k], b = marks[k+1];
    const at = n => a[n]+(b[n]-a[n])*(i-a[0])/(b[0]-a[0]);
    const scale = imageScale();
    // Keep the hull clear of the headline while following the bow on narrow screens.
    const t=i/last;
    const pan=1-(1-t)**3;
    // Leave room for the engine point unless that would put the bow under the headline.
    const start=Math.max(width*.435-159*scale,Math.min(width*.48-159*scale,width-26-309*scale));
    const end=width*.455-112*scale;
    const desired = mobile.matches
      ? Math.max(width-320*scale,Math.min(0,width*.5-(234-32*pan)*scale))
      : Math.max(width-320*scale,Math.min(width*.085,start+(end-start)*pan));
    // Reserve a full touch target at the stern throughout the pan.
    const x = Math.max(width-320*scale,Math.min(desired,width-24-at(5)*scale));
    const y = (height-180*scale)*.5;
    vessel.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
    pins.forEach((pin,j)=>{
      const px=Math.min(at(j*2+1)*scale,width-x-24), py=at(j*2+2)*scale;
      pin.style.left=px+'px';
      pin.style.top=py+'px';
      pin.hidden=x+px>width-22 || x+px<22 || y+py>height-24;
    });
  }
  function show(i) {
    if(!active || i===frame || !cache.has(i)) return;
    ctx.drawImage(cache.get(i),0,0);
    frame=i;
    canvas.dataset.frame=i;
    hero.classList.add('framed');
    place(i);
  }
  // Only retain a small decoded window. Give the current target priority over
  // lookahead so a jump or direction change never waits for the entire sequence.
  function load(i) {
    if(i<0 || i>last || pending.has(i) || failed.has(i) || cache.has(i))return;
    pending.add(i);
    const image=new Image();
    image.decoding='async';
    image.src='assets/voyage/'+String(i).padStart(3,'0')+'.webp';
    image.decode().then(()=>{
      cache.set(i,image);
      if(cache.size>limit){
        let farthest=i;
        for(const key of cache.keys()){
          if(priority(key)>priority(farthest))farthest=key;
        }
        cache.delete(farthest);
      }
      if(frame<0 || Math.abs(i-position)<Math.abs(frame-position)) show(i);
    }).catch(()=>failed.add(i)).finally(()=>{
      pending.delete(i);
      prepare();
    });
  }
  function prepare() {
    if(!active || !distance || document.hidden || (target===last && frame===last))return;
    const center=Math.round(position);
    for(let n=0;n<limit-2 && pending.size<5;n++){
      const offset=n%3===2 ? -Math.ceil(n/3) : n-Math.floor((n+1)/3);
      load(center+direction*offset);
    }
  }
  function tick(now) {
    animation=0;
    const dt=Math.min(48,now-then);
    then=now;
    position+=(target-position)*(1-Math.exp(-dt/70));
    if(Math.abs(target-position)<.2)position=target;
    hero.style.setProperty('--sail',position/last);
    const i=Math.round(position);
    show(i);
    prepare();
    if(position!==target)animation=requestAnimationFrame(tick);
  }
  function update() {
    if(!active || !distance)return;
    const top=track.getBoundingClientRect().top;
    const progress=Math.max(0,Math.min(1,-top/distance));
    document.documentElement.classList.toggle('in-voyage',top+distance>-100);
    if(target===progress*last)return;
    direction=progress*last>target?1:-1;
    target=progress*last;
    if(!animation)animation=requestAnimationFrame(tick);
  }
  function layout() {
    active=poster.getAttribute('src').endsWith('voyage/000.webp');
    const play=active && ctx && !reduced.matches && !navigator.connection?.saveData;
    cancelAnimationFrame(animation);
    animation=0;
    layer.hidden=!active;
    hero.classList.toggle('at-sea',active);
    track.classList.toggle('film',!!play);
    document.documentElement.classList.remove('in-voyage');
    if(!active){
      // Switching to a still slide releases the pinned scroll range.
      if(track.getBoundingClientRect().top<0)window.scrollTo({top:0,behavior:'instant'});
      return;
    }
    width=layer.clientWidth;
    height=layer.clientHeight;
    const scale=imageScale();
    vessel.classList.toggle('inset-film',180*scale < height-1);
    vessel.style.width=320*scale+'px';
    vessel.style.height=180*scale+'px';
    distance=play ? track.offsetHeight-scene.offsetHeight : 0;
    const progress=distance ? Math.min(1,Math.max(0,-track.getBoundingClientRect().top/distance)) : 0;
    target=position=last*progress;
    hero.style.setProperty('--sail',progress);
    place(Math.max(0,frame));
    if(ctx){
      const i=Math.round(position);
      if(!cache.has(i))load(i);
      show(i);
      prepare();
    }
    update();
  }
  new MutationObserver(layout).observe(poster,{attributes:true,attributeFilter:['src']});
  new ResizeObserver(layout).observe(layer);
  window.addEventListener('scroll',update,{passive:true});
  reduced.addEventListener('change',layout);
  document.addEventListener('visibilitychange',prepare);
  layout();
})();
