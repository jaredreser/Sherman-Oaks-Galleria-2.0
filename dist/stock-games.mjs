// North American releases. The small illustrations are original shelf art.
export const gameStock = (() => {
 const ps='PlayStation',sat='Sega Saturn',nes='Nintendo Entertainment System',gen='Sega Genesis';
 function cover(platform,title,subtitle,colors,illustrate){
  return (g,w,h)=>{
   g.save();g.scale(w/200,h/248);
   const [sky,ground,letter]=colors;
   const gradient=g.createLinearGradient(0,0,170,220);gradient.addColorStop(0,sky);gradient.addColorStop(1,ground);
   g.fillStyle=gradient;g.fillRect(0,0,200,248);
   const polygon=(c,...points)=>{g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
   const oval=(c,x,y,rx,ry)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
   const rect=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
   const line=(c,width,...points)=>{g.strokeStyle=c;g.lineWidth=width;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
   const type=(s,x,y,size,c,font='900 Arial',wide=160)=>{g.fillStyle=c;g.font=font.replace('Arial',size+'px Arial').replace('Georgia',size+'px Georgia');g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,wide)};
   const stars=(c)=>{for(let i=0;i<23;i++){const x=29+(i*337)%163,y=36+(i*317)%115;rect(c,x,y,i%6?1.3:3,1.5)}};
   const fighter=(x,y,flip,shirt,skin,hair,band,pose)=>{
    g.save();g.translate(x,y);g.scale(flip,1);
    polygon(shirt,[-35,55],[-29,23],[-12,10],[7,11],[25,26],[31,55]);polygon(skin,[-12,10],[-8,0],[12,-3],[8,17],[-5,23]);
    polygon(skin,[-14,-22],[0,-30],[16,-21],[19,-9],[25,-3],[17,-1],[15,7],[3,12],[-8,4],[-15,-7]);
    polygon(hair,[-17,-2],[-20,-23],[-30,-29],[-15,-26],[-20,-41],[-3,-33],[9,-39],[5,-29],[20,-28],[16,-17],[5,-21],[-9,-12],[-11,-2]);
    if(band){polygon(band,[-18,-18],[15,-23],[17,-18],[-18,-13]);polygon(band,[-14,-16],[-41,-21],[-52,-13],[-37,-16],[-47,-4]);}
    line('#352939',2,[6,-12],[14,-14]);rect('#382739',10,-11,2,2);
    if(pose){polygon(skin,[11,22],[20,18],[29,30],[40,17],[48,22],[33,43],[24,44]);polygon(band||hair,[38,16],[44,8],[52,10],[55,20],[48,25]);}
    g.restore();
   };
   illustrate({g,platform,polygon,oval,rect,line,type,stars,fighter});
   // Cartridge boxes have a horizontal masthead. CD cases carry a vertical spine.
   const cd=platform===ps||platform===sat;
   if(cd){
    rect(platform===ps?'#14171d':'#f1f0e9',0,0,20,248);
    if(platform===sat)for(let i=0;i<8;i++)rect('#a3a6ad',1,25+i*4,17,1);
    g.save();g.translate(10,124);g.rotate(-Math.PI/2);type(platform===ps?'PlayStation':'SEGA SATURN',0,0,14,platform===ps?'white':'#252c39','bold Arial',196);g.restore();
   }else{
    rect('#15171b',0,0,200,24);type(platform===gen?'G E N E S I S':'Nintendo ENTERTAINMENT SYSTEM',100,12,13,'#eeeadd','bold Arial',181);
   }
   const x=cd?110:100;
   if(title==='ZELDA')rect('#b59a50',cd?20:0,165,200,83);
   else {const shade=g.createLinearGradient(0,151,0,245);shade.addColorStop(0,'rgba(0,0,0,0)');shade.addColorStop(1,'rgba(11,14,22,.83)');rect(shade,cd?20:0,151,200,97);}
   const serif=['CASTLEVANIA','FINAL FANTASY','ZELDA','ECCO'].includes(title),font=serif?'bold Georgia':'italic 900 Arial';
   const titleY=subtitle?191:206;
   if(title==='ZELDA')type('THE LEGEND OF',x,178,12,'#433627','bold Georgia');
   type(title,x+1.3,titleY+2.5,33,'#201d24',font,cd?169:191);type(title,x,titleY,33,letter,font,cd?169:191);
   if(subtitle)type(subtitle,x,221,20,'#fff4d6','bold Arial',cd?167:186);
   g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=2;g.strokeRect(1.5,1.5,197,245);g.restore();
  };
 }
 const paint={
  trilogy({oval,polygon,line}){
   oval('#24212a',108,105,62,62);oval('#dfa44c',108,105,58,58);oval('#863929',108,105,52,52);
   polygon('#201d25',[72,143],[82,113],[105,94],[124,90],[124,86],[111,83],[124,81],[107,76],[96,77],[105,65],[96,54],[113,61],[118,55],[123,66],[140,75],[150,89],[142,98],[128,99],[122,106],[135,110],[144,104],[140,119],[127,121],[112,111],[102,114],[93,126],[90,151]);
   for(const [x,y] of [[83,115],[92,102],[106,91]])polygon('#201d25',[x,y],[x-9,y-15],[x+7,y-5]);
   line('#eeaf53',2,[129,80],[135,82]);
  },
  castle({oval,rect,polygon,line,stars}){stars('#e0c9bf');oval('#f1dfc3',125,77,49,49);
   for(const [x,y,a] of [[30,108,23],[61,94,16],[84,69,19],[105,108,23],[135,85,22],[166,120,17]]){
    rect('#292333',x,y,a,172-y);polygon('#332132',[x-4,y],[x+a/2,y-a],[x+a+4,y]);
    for(let row=0;row<3;row++)rect('#f4b25e',x+a*.45,y+8+row*15,3,6);
   }line('#a38a83',3,[22,178],[97,149],[193,139]);},
  meteor({polygon,oval,line}){for(let i=0;i<4;i++){polygon(['#6cc4bd','#78d2bd','#3eaaa7','#a0dbc6'][i],[61,104+i*6],[148+i*12,35+i*6],[110,99+i*7]);}oval('#65b3ac',83,105,26,26);oval('#94d5c3',78,99,20,19);
   polygon('#52666b',[132,162],[149,171],[80,197],[50,199]);line('#32434e',6,[137,169],[155,159]);},
  bandicoot({polygon,oval,rect}){polygon('#3b7644',[21,169],[48,80],[59,117],[66,53],[72,116],[102,84],[81,170]);polygon('#48824e',[145,171],[164,63],[169,112],[195,90],[177,173]);
   polygon('#cf6530',[65,70],[91,82],[101,56],[119,70],[132,52],[137,83],[164,64],[149,113],[133,140],[100,148],[82,127]);
   polygon('#733826',[91,82],[62,60],[82,97]);polygon('#733826',[143,82],[160,65],[149,98]);oval('#f4cd87',117,121,27,18);oval('#e9f4c2',104,98,10,14);oval('#e9f4c2',124,96,10,14);oval('#365b44',107,100,3,6);oval('#365b44',121,98,3,6);oval('#402c2a',116,113,11,8);polygon('#fff4ce',[100,129],[132,125],[123,136],[107,137]);rect('#bd8b3d',33,140,29,25);},
  tekken({g,polygon,fighter,line}){for(let j=0;j<7;j++)polygon('#b63a32',[28+j*22,167],[34+j*22,103-j%3*19],[46+j*22,133],[55+j*22,75],[53+j*22,171]);
   g.save();g.translate(5,-6);g.scale(1.2,1.2);fighter(89,90,1,'#332a35','#d6a17b','#22202b','#b52c29',true);g.restore();line('#dfa150',3,[32,36],[89,54],[78,68],[152,85]);},
  nights({polygon,oval,stars,line}){stars('#fdf1bb');oval('#f6deb0',145,66,32,32);oval('#5964a5',135,56,29,27);
   polygon('#8953a6',[52,129],[76,106],[97,97],[106,79],[88,49],[110,61],[119,81],[137,53],[144,42],[142,69],[126,92],[121,110],[100,120],[84,132],[72,147]);oval('#f6d3bd',116,91,9,11);polygon('#b34f71',[86,108],[66,106],[43,92],[66,115],[88,120]);for(let j=0;j<3;j++)line('#fae79c',2,[38+j*19,146-j*4],[48+j*19,138-j*4]);},
  track({g,polygon,oval,line,type}){polygon('#555969',[20,145],[93,83],[160,84],[200,143],[200,184],[20,184]);line('#e8cf77',3,[26,170],[111,90]);polygon('#c74839',[47,134],[61,110],[84,107],[103,87],[136,87],[148,104],[169,110],[174,136],[153,143],[65,146]);
   polygon('#286092',[81,108],[103,91],[132,91],[142,105]);polygon('#558bb3',[62,110],[146,105],[168,114],[65,122]);oval('#272931',66,137,11,11);oval('#202530',153,134,11,11);type('41',109,126,19,'#fff6df');for(let j=0;j<6;j++)for(let k=0;k<2;k++)if((k+j)%2===0)polygon('#f2eacb',[110+j*13,49+k*9],[121+j*13,46+k*9],[121+j*13,55+k*9],[110+j*13,58+k*9]);},
  alpha({polygon,fighter}){polygon('#f0bb4e',[24,153],[105,54],[89,102],[179,52],[95,165]);fighter(79,112,1,'#eee9d2','#dcad84','#382c33','#d9463e',true);fighter(149,100,-1,'#bc443e','#e5b183','#e7bd58',null,true);},
  virtua({polygon,fighter,line}){for(let j=0;j<6;j++)line('#419bb4',1,[22,88+j*10],[194,88+j*11]);polygon('#abb7a9',[23,163],[80,118],[180,121],[200,153],[193,169]);fighter(83,112,1,'#e9dfc9','#cb9479','#302934','#d5dce4',true);fighter(152,107,-1,'#be3347','#e4ab8d','#694632',null,true);},
  shield({polygon,line,rect}){polygon('#8f7339',[100,47],[149,64],[144,119],[130,142],[100,162],[67,141],[54,118],[49,64]);polygon('#b24337',[100,56],[139,72],[134,117],[123,137],[100,150],[76,135],[65,115],[61,73]);polygon('#f5d776',[100,71],[86,96],[114,96]);polygon('#f5d776',[85,97],[70,121],[100,121]);polygon('#f5d776',[115,97],[100,121],[130,121]);line('#f2d18a',3,[44,149],[67,158]);},
  metroid({oval,polygon,rect,stars}){stars('#b2e1ed');oval('#d67831',101,100,30,35);polygon('#d84931',[72,91],[75,70],[89,61],[111,62],[130,78],[132,91],[109,86],[98,92],[79,95]);
   polygon('#7ae4a4',[79,92],[97,90],[106,87],[127,90],[117,101],[102,104],[92,99]);oval('#e4a430',70,128,23,20);oval('#e4a430',130,124,22,20);polygon('#c94d2e',[74,131],[121,122],[123,152],[96,165],[82,151]);polygon('#479d80',[115,142],[150,122],[160,123],[166,139],[136,153]);oval('#77bf92',156,131,9,13);},
  mario({oval,polygon,rect,type}){polygon('#cf9b4c',[125,126],[159,100],[168,88],[164,114],[147,139]);for(let j=0;j<3;j++)rect('#644f37',146+j*4,113-j*5,8,4);
   oval('#d7a373',103,86,23,24);oval('#e77625',82,66,12,17);oval('#d84627',101,69,27,12);rect('#d84627',99,69,35,6);oval('#e4a870',123,89,12,8);rect('#583d31',111,94,17,5);oval('#375787',98,123,22,23);polygon('#d84c2d',[91,108],[67,104],[53,87],[45,94],[60,117],[82,124]);oval('#fff4d8',48,89,9,9);polygon('#375787',[99,140],[81,153],[65,150],[67,141],[84,129]);oval('#73462e',65,151,12,7);type('M',101,66,10,'#fff5ce');},
  sonic({oval,polygon,line}){oval('#edb744',103,106,50,50);oval('#408cb4',103,106,42,42);
   polygon('#294d9e',[61,123],[72,110],[51,114],[73,94],[53,91],[91,72],[122,77],[133,66],[136,93],[142,111],[122,134],[91,136]);oval('#ecc391',118,115,23,11);oval('#fff3ce',117,99,10,13);oval('#25372f',121,103,3,6);oval('#332c33',139,111,6,4);line('#fff7d1',2,[54,147],[39,151]);},
  streets({rect,line,fighter}){for(let j=0;j<10;j++){const y=53+(j*37)%55;rect('#292738',j*22,y,20,125-y);for(let k=0;k<3;k++)rect('#f19951',j*22+6,y+9+k*10,4,4);}fighter(78,121,1,'#dedbcc','#d7a67e','#dbc176','#c1433e',true);fighter(136,119,-1,'#b34644','#cf9b78','#443438',null,true);},
  dolphin({g,oval,polygon,line}){for(let j=0;j<6;j++)line(j%2?'#66b1be':'#428f9d',2,[-8,148+j*7],[49,142+j*8],[115,153+j*3],[192,139+j*6]);
   g.fillStyle='#a8ced6';g.beginPath();g.moveTo(36,142);g.bezierCurveTo(64,125,82,93,109,86);g.lineTo(106,73);g.lineTo(124,82);g.bezierCurveTo(144,79,149,91,154,95);g.lineTo(174,95);g.bezierCurveTo(166,110,144,104,129,109);g.lineTo(107,127);g.lineTo(111,113);g.bezierCurveTo(89,119,68,137,53,141);g.lineTo(41,153);g.lineTo(42,144);g.lineTo(28,140);g.fill();oval('#2c485f',145,94,2,2);},
  hardware({platform,rect,oval,polygon,line}){
   const cart=platform===nes,grey=cart||platform===ps,body=grey?'#a6a6a0':'#35383b',front=grey?'#737776':'#1f2126';
   polygon(body,[42,122],[59,78],[151,78],[172,122]);rect(front,42,122,130,17);
   if(cart){polygon('#373a41',[126,79],[144,79],[159,122],[140,122]);rect('#b8b6ad',48,121,79,10);rect('#47484a',63,131,26,4);}
   else{oval(grey?'#c3c3b9':'#20232b',108,100,37,17);if(platform===gen)rect('#0c1013',80,95,54,6);else line(grey?'#dcdcd4':'#555960',1.5,[75,103],[80,90],[98,84],[116,84]);for(const x of [61,149])oval(grey?'#d4d2c6':'#5a5a5f',x,114,7,3);}
   for(const x of [67,118])rect('#1a1c22',x,128,20,5);
  }
 };
 const stock=[];
 function game(platform,name,year,title,sub,colors,scene){
  const size=platform===ps?[.155,.14,.016]:platform===sat?[.16,.23,.027]:[.17,.23,.04];
  stock.push({name,detail:platform+' · '+year,size,art:cover(platform,title,sub,colors,paint[scene])});
 }
 game(ps,'Final Fantasy VII',1997,'FINAL FANTASY','VII',['#efeee0','#839eaa','#fff5dc'],'meteor');
 game(ps,'Crash Bandicoot',1996,'CRASH','BANDICOOT',['#f3a139','#446d4a','#ffda50'],'bandicoot');
 game(ps,'Tekken 3',1998,'TEKKEN 3','',['#393d51','#8a322e','#ffcc5e'],'tekken');
 game(ps,'Castlevania: Symphony of the Night',1997,'CASTLEVANIA','SYMPHONY OF THE NIGHT',['#66536e','#142433','#e7b85e'],'castle');
 game(sat,'NiGHTS into Dreams…',1996,'NiGHTS','into Dreams…',['#3d4879','#806ca8','#ffe7aa'],'nights');
 game(sat,'Daytona USA',1995,'DAYTONA','USA',['#62afd2','#a5b77c','#ffe453'],'track');
 game(sat,'Street Fighter Alpha 2',1996,'STREET FIGHTER','ALPHA 2',['#d45f44','#8d405e','#ffe758'],'alpha');
 game(sat,'Virtua Fighter 2',1995,'VIRTUA FIGHTER','2',['#296e9c','#242d51','#f2e7ce'],'virtua');
 game(nes,'The Legend of Zelda',1987,'ZELDA','',['#eee1a8','#b69a4f','#922f31'],'shield');
 game(nes,'Metroid',1987,'METROID','',['#1c2139','#232a36','#f4bd53'],'metroid');
 game(nes,'Super Mario Bros. 3',1990,'SUPER MARIO','BROS. 3',['#ffe268','#e2ac32','#ffdc57'],'mario');
 game(gen,'Sonic the Hedgehog',1991,'SONIC','THE HEDGEHOG',['#3696be','#23447a','#ffe26a'],'sonic');
 game(gen,'Streets of Rage 2',1992,'STREETS OF RAGE','2',['#d38954','#563c60','#ffbc60'],'streets');
 game(gen,'Ecco the Dolphin',1992,'ECCO','THE DOLPHIN',['#6bbec0','#193456','#fff2cf'],'dolphin');
 function consoleModel(platform){
  return ({box,oval,cylinder})=>{
   const dark='#282930',gray='#a8aaa7',light='#d2d1c8',bk='#121619',silver='#b9bdbe',z=-.041;
   const b=(x,y,depth,w,h,d,c)=>box(x,y,depth+z,w,h,d,c);
   const dpad=(x,y,z0,c)=>{box(x,y,z0,.031,.006,.011,c);box(x,y+.001,z0,.011,.006,.031,c)};
   const buttons=(x,y,z0,colors)=>colors.forEach((c,i)=>cylinder(x+.011*i,y,z0-.004*i,.005,.005,c));
   if(platform===nes){
    b(0,.024,0,.255,.048,.202,'#595956');b(0,.061,0,.255,.054,.202,light);b(-.023,.071,.101,.173,.031,.004,'#a0a09d');
    b(.073,.089,0,.043,.004,.199,'#55565b');for(let i=0;i<14;i++)b(.073,.092,-.095+i*.011,.043,.003,.003,'#22242a');
    b(-.072,.024,.105,.027,.01,.006,gray);b(-.037,.024,.105,.022,.01,.006,gray);
    for(const x of [.043,.093])b(x,.022,.102,.035,.013,.003,bk);
    box(0,.010,.126,.128,.020,.054,light);box(0,.021,.126,.117,.003,.046,dark);dpad(-.038,.025,.126,gray);buttons(.025,.025,.131,['#b02b3b','#b02b3b']);
   }else if(platform===ps){
    b(0,.023,0,.266,.046,.184,'#898a8c');b(0,.047,-.006,.26,.022,.179,gray);
    cylinder(0,.063,z-.005,.076,.012,'#8a8b8b');cylinder(0,.070,z-.005,.073,.006,gray);
    for(const x of [-.104,.102]){cylinder(x,.063,z+.046,.015,.006,'#babbb5');for(let k=0;k<7;k++)b(x,.059,-.076+k*.008,.032,.002,.003,'#727779');}
    for(const x of [-.069,.059]){b(x,.029,.093,.061,.014,.009,dark);b(x,.047,.089,.059,.005,.007,'#73777a');}
    b(-.005,.074,-.009,.018,.002,.006,'#ba4843');b(0,.076,-.003,.005,.002,.014,'#d6a645');
    box(0,.015,.124,.110,.024,.047,gray);
    for(const x of [-.047,.047]){oval(x,.016,.137,.026,.016,.031,gray);oval(x*1.15,.013,.150,.015,.013,.021,gray);}
    dpad(-.041,.032,.122,'#575a62');for(const [x,z1,c] of [[.034,.123,'#bd858d'],[.044,.113,'#71a78b'],[.054,.123,'#bd7068'],[.044,.133,'#7592b5']])cylinder(x,.033,z1,.005,.004,c);
   }else{
    const saturn=platform===sat;
    b(0,.026,0,.278,.052,.197,bk);b(0,.057,-.003,.276,.035,.19,dark);
    cylinder(0,.078,z-.014,.083,.014,'#181b21');cylinder(0,.087,z-.014,.077,.007,'#34363a');
    if(saturn){
     for(const x of [-.103,.103])oval(x,.078,z+.037,.020,.005,.010,'#56565a');b(-.102,.077,.063,.011,.003,.005,'#79a458');
     b(0,.08,-.086,.094,.011,.012,bk);for(const x of [-.075,.045])b(x,.022,.099,.046,.018,.004,'#080c12');
    }else{
     b(0,.094,-.015,.107,.007,.018,bk);for(let k=0;k<9;k++)b(.104,.077,-.084+k*.012,.048,.003,.004,'#111518');
     b(-.11,.079,.037,.015,.007,.045,'#bdbab0');b(-.08,.081,.052,.018,.009,.014,'#646267');b(0,.092,.042,.028,.003,.005,'#baa15e');
     for(const x of [-.064,.027])b(x,.025,.099,.043,.016,.004,'#0a0c10');
    }
    oval(0,.015,.121,.071,.015,.032,dark);for(const x of [-.044,.044])oval(x,.012,.137,.029,.012,.024,dark);
    dpad(-.039,.032,.121,'#626165');buttons(.022,.032,.132,['#737478','#737478','#737478']);if(saturn)buttons(.018,.032,.116,['#aaa9a7','#aaa9a7','#aaa9a7']);
   }
  };
 }
 for(const [platform,name,year] of [[ps,'Sony PlayStation',1995],[sat,'Sega Saturn',1995],[nes,'Nintendo Entertainment System',1985],[gen,'Sega Genesis',1989]]){
  stock.push({name,detail:'US hardware · '+year,size:[.29,.10,.35],art:cover(platform,name,'',['#7b9296','#323e4b','#fff3c0'],paint.hardware),model:consoleModel(platform)});
 }
 game(ps,'Mortal Kombat Trilogy',1996,'MORTAL KOMBAT','TRILOGY',['#6e211d','#181a25','#ffe09a'],'trilogy');
 return stock;
})();
