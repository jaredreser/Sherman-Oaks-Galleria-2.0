// Static balcony swags. A span runs from one tie to the next in world metres.
export function buildHolidayTrim(T, spans) {
  const trim = new T.Group();
  trim.name = 'Christmas holly, ribbon and bells';
  const batches = new Map();
  const paint = new T.MeshStandardMaterial({roughness: .76, side: T.DoubleSide});
  const ribbon = new T.MeshStandardMaterial({vertexColors: true, roughness: .42, metalness: .12, side: T.DoubleSide});
  const brass = new T.MeshStandardMaterial({roughness: .38, metalness: .36, side: T.DoubleSide});
  const glow = new T.MeshBasicMaterial({color: 0xffe7ad, toneMapped: false});
  const pose = new T.Object3D(), up = new T.Vector3(0,1,0);
  const v = (x,y,z) => new T.Vector3(x,y,z);
  const colors = new Map();
  function ink(hex) {
    if (!colors.has(hex)) colors.set(hex, new T.Color(hex));
    return colors.get(hex);
  }
  function batch(g, m, p, q, scale, color) {
    if (!batches.has(g)) batches.set(g, {m, copies: []});
    pose.position.copy(p); pose.quaternion.copy(q); pose.scale.copy(scale); pose.updateMatrix();
    batches.get(g).copies.push([pose.matrix.clone(), color]);
  }
  function meshFrom(positions, indices, colorArray) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    if (colorArray) g.setAttribute('color', new T.Float32BufferAttribute(colorArray, 3));
    g.setIndex(indices); g.computeVertexNormals();
    return g;
  }

  // Fold the holly along its central vein. The toothed silhouette stays legible
  // from the opposite gallery, where individual needles would be subpixel.
  const hollyPoints = [0,0,0, 0,.55,.12, 0,1,0];
  const hollyFaces = [];
  for (const hand of [-1,1]) {
    const side = [[.17,.10],[.12,.25],[.32,.36],[.19,.47],[.34,.65],[.16,.66],[.21,.85],[.09,.82]];
    const start = hollyPoints.length/3;
    for (const [x,y] of side) hollyPoints.push(hand*x,y,-.02);
    hollyFaces.push(0,start,1, 1,start+7,2);
    for (let i=0;i<7;i++) hollyFaces.push(1,start+i,start+i+1);
  }
  const leaf = meshFrom(hollyPoints,hollyFaces);
  const fir = new T.CylinderGeometry(1,1,1,6,1,true);
  const fruit = new T.IcosahedronGeometry(1,0), light = new T.OctahedronGeometry(1);
  const needle = new T.ConeGeometry(1,1,4,1,true);
  const bell = new T.LatheGeometry([[.012,-.126],[.068,-.143],[.109,-.128],[.112,-.113],
    [.092,-.102],[.081,-.063],[.068,.002],[.053,.026],[.026,.040],[.010,.041]]
    .map(([r,h])=>new T.Vector2(r,h)),10);

  // Ruby velvet loops have a narrow stitched gold selvedge down both edges.
  const bowPositions=[], bowFaces=[], bowColors=[];
  function band(points, widths, axis) {
    const start=bowPositions.length/3;
    points.forEach(([x,y,z],i)=>{
      [-1,-.85,.85,1].forEach((t,j)=>{
        const w=t*widths[i];
        bowPositions.push(x+w*axis[0],y+w*axis[1],z+w*axis[2]);
        const c=ink(j===0||j===3 ? 0xf0be61 : i%4===2 ? 0xbc1c36 : 0x980c27);
        bowColors.push(c.r,c.g,c.b);
      });
    });
    for(let i=0;i<points.length-1;i++) {
      for(let j=0;j<3;j++) {
        const a=start+i*4+j; bowFaces.push(a,a+4,a+1,a+1,a+4,a+5);
      }
    }
  }
  for(const h of [-1,1]) {
    band([[h*.015,0,.04],[h*.11,.043,.09],[h*.238,.082,.065],[h*.285,.085,.012],
      [h*.285,.065,-.08],[h*.20,.057,-.094],[h*.088,.026,-.04],[h*.014,0,0]],
      [.026,.051,.078,.084,.077,.068,.048,.026],[0,1,0]);
    band([[h*.018,-.01,.005],[h*.066,-.108,.027],[h*.112,-.187,.055],
      [h*.127,-.257,.018],[h*.176,-.327,.01]],
      [.028,.044,.048,.052,.046],[1,0,.12]);
  }
  const bow=meshFrom(bowPositions,bowFaces,bowColors);
  const identity=new T.Quaternion(), ones=v(1,1,1);
  const rotation=(dx,dz)=>new T.Quaternion().setFromAxisAngle(up,-Math.atan2(dz,dx));
  const berries=[0xd52e2e,0xc42236,0xac1729];
  const greens=[0x114c38,0x286344,0x33754b,0x19553a];
  function rod(g,a,b,r,m,color) {
    const delta=b.clone().sub(a),length=delta.length();
    batch(g,m,a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(up,delta.normalize()),v(r,length,r),color);
  }
  function ball(g,m,p,rx,ry,rz,color) {batch(g,m,p,identity,v(rx,ry,rz),color)}
  const tied = new Set();
  for(const [x1,z1,x2,z2,y] of spans) {
    const dx=x2-x1,dz=z2-z1,length=Math.hypot(dx,dz);
    if(length<.2) continue;
    const tx=dx/length,tz=dz/length, yaw=rotation(tx,tz);
    const sag=Math.min(.65,length*.13);
    const spot=(t,n=0,lift=0)=>v(x1+t*dx-tz*n,y-4*t*(1-t)*sag+lift,z1+t*dz+tx*n);
    const at=(t,x,dy,z)=>v(x1+t*dx+tx*x-tz*z,y-4*t*(1-t)*sag+dy,z1+t*dz+tz*x+tx*z);
    const steps=Math.max(4,Math.ceil(length/.36));
    for(let j=0;j<steps;j++) {
      const t=(j+.5)/steps;
      rod(fir,spot(j/steps),spot((j+1)/steps),.072,paint,0x173e2c);
      for(let k=0;k<4;k++) {
        const angle=(k+.36*(j%3))*Math.PI/2, n=Math.cos(angle), lift=Math.sin(angle);
        const stem=spot(t-.4/steps,.04*n,.04*lift);
        const tip=spot(t+.64/steps,.138*n,.137*lift);
        rod(needle,stem,tip,.071,paint,greens[(j+k)%greens.length]);
      }
      for(const face of [-1,1]) {
        // Holly and berries appear on both the atrium and gallery faces.
        if(j%2===0) {
          for(const h of [-1,1]) {
            const q=yaw.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(.36*face,face<0?Math.PI:0,h*.93)));
            batch(leaf,paint,spot(t,.082*face,.012),q,v(.25,.24,.22),greens[(j+(h+1)/2+1)%4]);
          }
          for(let b=0;b<3;b++) ball(fruit,paint,at(t,.042*(b-1),.016*(b%2),face*(.119+.019*(b%2))),.029,.030,.028,berries[b]);
        }
        if(j%3===1) ball(light,glow,spot(t,face*.123,-.052),.027,.032,.027,0xffffff);
      }
    }
    // Adjacent spans share a tie and the pair of bells under its bow.
    for(const t of [0,1]) {
      const key=[Math.round((x1+t*dx)*10),Math.round((z1+t*dz)*10),Math.round(y*10)].join('/');
      if(tied.has(key)) continue;
      tied.add(key);
      batch(bow,ribbon,spot(t,0,.065),yaw,ones,0xffffff);
      ball(fruit,paint,spot(t,0,.059),.061,.064,.070,0xbd2638);
      for(const h of [-1,1]) {
        const p=at(t,h*.060,h>0?-.207:-.17,.015);
        const tilt=yaw.clone().multiply(new T.Quaternion().setFromAxisAngle(v(0,0,1),h*.34));
        rod(fir,at(t,h*.018,-.001,.013),p,.012,paint,0xb58e4c);
        batch(bell,brass,p,tilt,v(.84,.91,.84),h>0?0xe6b353:0xf0c369);
        ball(fruit,paint,p.clone().add(v(0,-.120,0).applyQuaternion(tilt)),.026,.03,.026,0x986c2c);
      }
    }
  }
  for(const [geometry,{m,copies}] of batches) {
    const mesh=new T.InstancedMesh(geometry,m,copies.length);
    copies.forEach(([matrix,hex],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,ink(hex));});
    mesh.computeBoundingSphere();
    trim.add(mesh);
  }
  return trim;
}
