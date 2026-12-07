// A decade-wide 1990s selection from the supplied sign research. These bay
// assignments are reconstruction choices, not a recovered leasing plan.
// Keep surviving identifiers stable as their perimeter frontages move. Perry's
// and Swensen's are absent from this later selection after Jared's correction.
const tenant=(key,name,ground,ink,edge,finish='plain')=>Object.freeze({
 key,name,style:Object.freeze({ground,ink,edge,finish})
});
export const foodCourtTenants90=Object.freeze({
 331:tenant('mrs-fields','Mrs. Fields Cookies','#fff7e6','#c62032','#b49453'),
 333:tenant('panda-express','Panda Express','#fff6dd','#b71924','#171b1b'),
 335:tenant('dairy-queen','Dairy Queen','#f9f5df','#d52131','#a8c9c8'),
 341:tenant('california-crisp','California Crisp','#143c40','#edffff','#7ec8c0'),
 343:tenant('orange-julius','Orange Julius','#fff4d7','#ef6d16','#e7a347'),
 352:tenant('chipyard','The Chipyard','#153d49','#c7f1f5','#e4bb63'),
 357:tenant('sbarro','Sbarro','#fff6df','#b21c2b','#24814b'),
 359:tenant('el-pollo-loco','El Pollo Loco','#f9c946','#cf252e','#18282d'),
 361:tenant('yanagi-sushi','Yanagi Sushi','#16363c','#fff2d5','#dc564e'),
 363:tenant('amirs-falafel',"Amir's Falafel",'#70482c','#ffe249','#cda16e','wood'),
 365:tenant('china-inn','China Inn','#831e2b','#ffe4a3','#c89841'),
 367:tenant('paradise-bakery','Paradise Bakery','#fff6e2','#182322','#f0b43b'),
 369:tenant('hot-dog-on-a-stick','Hot Dog on a Stick','#19284b','#ffec9c','#b84a52'),
 371:tenant('cinnabon','Cinnabon','#fff9ee','#264790','#e68fb1')
});
export const foodCourtTenantNames90=Object.freeze(Object.fromEntries(
 Object.entries(foodCourtTenants90).map(([id,entry])=>[id,entry.name])
));
