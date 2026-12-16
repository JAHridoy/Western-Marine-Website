(() => {
  const $ = selector => document.querySelector(selector);
  const viewer = $('#viewer'), stage = $('#stage'), link = $('#part-link');
  const slides = [
    ['voyage', $('h1').innerHTML, $('.hero-sub').textContent, 'Explore products', 'all'],
    ['fiberglass', 'Build & repair<br>your hull<span>.</span>', 'Resin, fiberglass cloth, mat and foam for builds and repairs.', 'View fiberglass', 'fiberglass'],
    ['paints', 'APCO paints<br>in Suva<span>.</span>', 'Decorative, industrial and marine paints from our Walu Bay shop.', 'Explore paints', 'paints']
  ];
  let index = 0;
  $('.hero-foot').querySelectorAll('button').forEach((button,i) => {
    button.onclick = () => {
      index = (index + (i ? 1 : 2)) % 3;
      const [image, title, copy, label, range] = slides[index];
      $('.hero-media img').src = index ? 'assets/images/' + image + '.webp' : 'assets/voyage/000.webp';
      $('h1').innerHTML = title;
      $('.hero-sub').textContent = copy;
      $('#browse').firstChild.nodeValue = label + ' ';
      $('#browse').dataset.range = range;
      $('#number').textContent = '0' + (index+1);
      $('.hero-foot i').style.setProperty('--step', (index+1)*100/3+'%');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        $('.hero-copy').animate([{opacity:.35,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:400});
    };
  });
  document.querySelectorAll('a[href="#products"]').forEach(a => {
    a.addEventListener('click', () => {
      if (viewer.open) viewer.close();
      $('[data-filter="'+(a.dataset.range || 'all')+'"]').click();
    });
  });
  const parts = [
    ['fiberglass','View fiberglass supplies','For a fiberglass hull repair, note the laminate type and the dimensions of the area you need to cover.',.55,.16],
    ['paints','Explore APCO paints','Painting the deck? Tell the team about the surface material, existing coating and exposure to salt water.',-.6,.72],
    ['marine','View spare parts','For a replacement part, include the equipment model and part number. Attach a photo of the nameplate to your email.',-2.5,.32]
  ];
  let draw, yaw, pitch, selected, changeView;
  const buttons = [...document.querySelectorAll('#parts button')];
  buttons.forEach((button,i) => button.onclick = () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', b===button));
    [link.dataset.range,link.textContent,$('#tip').textContent,yaw,pitch] = parts[i];
    selected=i;
    if(changeView) changeView();
  });
  buttons[0].click();
  document.querySelectorAll('.vessel .pin').forEach((pin,i)=>{
    pin.onclick=()=>{
      buttons[i].click();
      $('#explore').click();
    };
  });
  $('#close').onclick = () => viewer.close();
  $('#explore').onclick = () => {
    viewer.showModal();
    if(draw) return draw();
    if($('#three')) return;
    const script = document.createElement('script');
    script.id = 'three';
    script.src = 'js/three.min.js';
    script.onerror = fallback;
    script.onload = () => {
      try { build(window.THREE); } catch(error) { console.warn(error); fallback(); }
    };
    document.head.append(script);
  };
  function fallback(){
    $('.view-controls').hidden=true;
    stage.replaceChildren();
    stage.style.background = 'url(assets/images/pacific.webp) 85% center / cover';
    $('#hint').textContent = '3D unavailable. Choose an area below to explore supplies.';
  }
  function build(T){
    const renderer = new T.WebGLRenderer({alpha:true, antialias:true});
    stage.append(renderer.domElement);
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    const scene = new T.Scene(), boat = new T.Group(), camera = new T.OrthographicCamera();
    scene.add(boat,new T.HemisphereLight(0xffffff,0x6785b0,2));
    const sun = new T.DirectionalLight(0xfff9ed,2.3);
    sun.position.set(-4,7,3);
    scene.add(sun);
    const white=0xfafcff, blue=0x0c3455, trim=0x19bfc4, steel=0xaebdcc;
    function mesh(geometry,color,x=0,y=0,z=0){
      const m = new T.Mesh(geometry,new T.MeshStandardMaterial({color,side:T.DoubleSide}));
      m.position.set(x,y,z);
      boat.add(m);
      return m;
    }
    function box(x,y,z,w,h,d,c=white){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z)}
    function tube(a,b,r=.02,c=steel){
      const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start);
      const m=mesh(new T.CylinderGeometry(r,r,v.length(),12),c);
      m.position.lerpVectors(start,end,.5);
      m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
    }
    // Cross sections of the hull, from the stem to the transom.
    function section(t){
      const x=-3+5.32*t, w=.94*(1-(1-t)**5)*(1-.12*t), y=.32*(1-t)**4;
      const side=[[.04,1.03],[0,1.03],[-.09,1],[-.48,.87],[-.52,.85],[-.66,.70],[-.89,0]];
      return [...side,...side.slice(0,-1).reverse().map(([dy,z])=>[dy,-z])].map(([dy,z])=>[x-dy*(1-t)**8,y+dy,w*z]);
    }
    // Batch the hull panels by finish so rotating the model only needs
    // one draw call per finish instead of one per panel.
    const panels=new Map();
    function face(vertices,color){
      if(!panels.has(color)) panels.set(color,[]);
      const positions=panels.get(color);
      for(const i of [0,1,2,0,2,3]) positions.push(...vertices[i]);
    }
    const colors=[white,white,blue,trim,blue,white];
    let prev=section(0);
    for(let i=1;i<=32;i++){
      const next=section(i/32);
      for(let j=0;j<13;j++){
        const k=(j+1)%13;
        face([prev[j],next[j],next[k],prev[k]],j===12?white:colors[Math.min(j,11-j)]);
      }
      prev=next;
    }
    for(let j=0;j<6;j++)face([prev[j],prev[j+1],prev[11-j],prev[12-j]],colors[j]);
    for(const [color,positions] of panels){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geometry.computeVertexNormals();
      mesh(geometry,color);
    }
    box(.64,.06,0,3.15,.045,1.48,0xceb999);
    box(-.15,.37,0,.88,.65,.9);
    box(-.32,.92,0,.41,.53,.89,0x34647a).rotation.z=-.26;
    box(.77,.35,0,.49,.53,1.04,steel);
    box(.77,.64,0,.56,.14,1.12);
    box(1,.76,0,.12,.36,1.12);
    box(.08,1.55,0,1.95,.10,1.49);
    box(.08,1.48,0,1.86,.05,1.39,blue);
    tube([0,1.59,0],[0,1.76,0],.2);
    for(const sign of [-1,1]){
      const z=sign*.55;
      for(const x of [-.58,.66])tube([x,.08,z],[x+.15,1.5,z],.035);
      box(1.13,.18,sign*.8,2.34,.25,.12);
      let last;
      for(let i=0;i<=16;i++){
        const [x,y,w]=section(i/32)[0], point=[x,y+.23,w*sign*.94];
        if(last)tube(last,point);
        if(i%4===0)tube([x,y,w*sign*.94],point,.014);
        last=point;
      }
      const m=sign*.38;
      box(2.58,-.05,m,.58,.74,.57,blue);
      box(2.58,.07,m,.60,.06,.58,trim);
      box(2.58,-.69,m,.28,.72,.24,blue);
      tube([2.35,-.94,m],[2.85,-.94,m],.11,steel);
    }
    // Project attachment points with the same camera used to render the boat.
    const anchors = [
      new T.Vector3(-1.62,-.22,.59),
      new T.Vector3(1.23,.12,-.56),
      new T.Vector3(2.58,.16,-.38)
    ];
    const pins = buttons.map((button,i)=>{
      const pin=document.createElement('button');
      pin.className='pin';
      pin.setAttribute('aria-label','Inspect '+button.textContent);
      const label=document.createElement('span');
      label.textContent=button.textContent;
      pin.append(label);
      pin.onclick=()=>button.click();
      stage.append(pin);
      return pin;
    });
    const spin=$('#view-spin'), plus=$('#view-in'), minus=$('#view-out');
    let zoom=1, focus=new T.Vector3(), rotationFrame=0, last=0;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
    function stop(){
      cancelAnimationFrame(rotationFrame);
      rotationFrame=0;
      spin.setAttribute('aria-pressed','false');
    }
    function center(){
      stop();
      focus.set(0,0,0);
      zoom=1;
    }
    let width=0, height=0;
    draw=()=>{
      if(!viewer.open)return;
      const w=stage.clientWidth,h=stage.clientHeight;
      if(!w || !h)return;
      if(width!==w || height!==h){
        renderer.setSize(w,h,false);
        width=w;
        height=h;
      }
      // Reserve vertical room for the bow and lower units at steeper angles.
      const clearance=1.9+1.26*Math.abs(Math.sin(pitch));
      const half=Math.max(3.48,clearance*w/h)/zoom;
      Object.assign(camera,{left:-half,right:half,top:half*h/w,bottom:-half*h/w});
      camera.position.set(0,0,12);
      camera.updateProjectionMatrix();
      boat.rotation.set(pitch,yaw,0,'XYZ');
      boat.position.copy(focus).applyQuaternion(boat.quaternion).multiplyScalar(-1);
      boat.position.y-=.32*Math.cos(pitch)/zoom;
      renderer.render(scene,camera);
      const placed=[];
      const order=[selected,...pins.map((_,i)=>i).filter(i=>i!==selected)];
      order.forEach(i=>{
        const pin=pins[i];
        const point=boat.localToWorld(anchors[i].clone()).project(camera);
        const x=w*(1+point.x)/2, y=h*(1-point.y)/2;
        pin.hidden=x<20||x>w-20||y<20||y>h-20||placed.some(([a,b])=>Math.hypot(a-x,b-y)<42);
        if(!pin.hidden)placed.push([x,y]);
        pin.style.left=x+'px';
        pin.style.top=y+'px';
        pin.setAttribute('aria-pressed',String(i===selected));
      });
      plus.disabled=zoom>=2.5;
      minus.disabled=zoom<=.8;
    };
    function magnify(factor){
      stop();
      zoom=clamp(zoom*factor,.8,2.5);
      focus.copy(anchors[selected]).multiplyScalar(Math.max(0,1-1/zoom));
      draw();
    }
    function rotate(dx,dy){
      stop();
      yaw+=dx;
      pitch=clamp(pitch+dy,-.55,1.48);
      draw();
    }
    function orbit(now){
      yaw+=Math.min(50,now-last)*.00045;
      last=now;
      draw();
      rotationFrame=requestAnimationFrame(orbit);
    }
    spin.onclick=()=>{
      if(rotationFrame)return stop();
      spin.setAttribute('aria-pressed','true');
      last=performance.now();
      rotationFrame=requestAnimationFrame(orbit);
    };
    minus.onclick=()=>magnify(1/1.2);
    plus.onclick=()=>magnify(1.2);
    $('#view-reset').onclick=()=>buttons[0].click();
    changeView=()=>{
      center();
      draw();
    };
    viewer.addEventListener('close',stop);
    reduced.addEventListener('change',stop);
    document.addEventListener('visibilitychange',stop);
    const touches=new Map();
    function distance(){
      const [a,b]=touches.values();
      return Math.max(1,Math.hypot(b.x-a.x,b.y-a.y));
    }
    stage.onpointerdown=e=>{
      if(e.target.closest('button') || touches.size>=2)return;
      stage.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      stop();
    };
    stage.onpointermove=e=>{
      const from=touches.get(e.pointerId);
      if(!from)return;
      const old=touches.size===2?distance():0;
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(old)magnify(distance()/old);
      else rotate((e.clientX-from.x)*.012,(e.clientY-from.y)*.01);
    };
    stage.onlostpointercapture=stage.onpointerup=stage.onpointercancel=e=>touches.delete(e.pointerId);
    stage.addEventListener('wheel',e=>{
      if(e.ctrlKey || e.metaKey)return;
      e.preventDefault();
      magnify(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-120,120)*.0018));
    },{passive:false});
    stage.onkeydown=e=>{
      const step={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.16],ArrowDown:[0,-.16]}[e.key];
      if(step){e.preventDefault();rotate(...step)}
      if(!e.ctrlKey&&!e.metaKey){
        if(e.key==='+'||e.key==='=')plus.click();
        if(e.key==='-')minus.click();
        if(e.key==='Home'){e.preventDefault();$('#view-reset').click()}
      }
    };
    new ResizeObserver(draw).observe(stage);
    draw();
  }
})();
