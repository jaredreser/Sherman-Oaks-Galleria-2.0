// Years identify the depicted film, television/cartoon version or original toy.
// They are not the chassis model year. See vehicle-unlock-years-163.json.
const vehicle=(name,year,yearBasis,starter=false)=>Object.freeze({name,year,
 yearLabel:year===null?'Local tribute':String(year),yearBasis,starter});

export const vehicleUnlockData=Object.freeze({
 'delorean':vehicle('DeLorean time machine',1985,'film',true),
 'ecto-1':vehicle('Ghostbusters Ecto-1',1984,'film'),
 'a-team-van':vehicle('A-Team van',1983,'television'),
 'tmnt-van':vehicle('Teenage Mutant Ninja Turtles Party Wagon',1987,'cartoon'),
 'ferris-ferrari':vehicle('Ferris Bueller Ferrari',1986,'film'),
 'kitt':vehicle('KITT',1982,'television'),
 'batmobile-1989':vehicle('Batmobile',1989,'film'),
 'optimus-prime':vehicle('Optimus Prime',1984,'cartoon'),
 'lafd-truck-88':vehicle('LAFD Truck 88',null,'local-tribute',true),
 'angelyne-corvette':vehicle('Angelyne pink Corvette',1984,'C4-generation',true),
 'montana-realty-van':vehicle('Montana Realty Co. van',1983,'film',true),
 'airwolf':vehicle('Airwolf helicopter',1984,'television'),
 'jurassic-explorer':vehicle('Jurassic Park Explorer',1993,'film'),
 'thundertank':vehicle('ThunderCats Thundertank',1985,'cartoon'),
 'benny-cab':vehicle('Benny the Cab',1988,'film'),
 'mystery-machine':vehicle('Scooby-Doo Mystery Machine',1969,'cartoon'),
 'simpsons-sedan':vehicle('Simpsons family sedan',1989,'cartoon'),
 'inspectormobile':vehicle('Inspector Gadget Inspectormobile',1983,'cartoon'),
 'kaneda-bike':vehicle('Kaneda bike',1988,'film'),
 'cobra-hiss':vehicle('Cobra H.I.S.S. tank',1983,'toy')
});

export function vehicleUnlockMessage(id){
 if(!Object.hasOwn(vehicleUnlockData,id))return '';
 const entry=vehicleUnlockData[id];
 if(entry.starter||!Number.isInteger(entry.year))return '';
 return `You unlocked the ${entry.name} (${entry.year})`;
}
