// The essentials stay visible; less common controls are optional disclosures.
// Match the production walking, vehicle and contextual action handlers.
export const controlsEssentials=[
 ['Move','W A S D or arrow keys','W / S or Up / Down walk forward and backward. A / D step sideways; Left / Right turn. “On foot” means the normal walking pace.'],
 ['Look','Left mouse + drag','Hold the left mouse button and drag across the scene. On a touchscreen, drag the scene while holding an arrow with your other finger.'],
 ['Use something','Space','Use the action shown near a shop, vehicle, or object. You can click its button instead.'],
 ['Open the directory','M','Jump to one of the main destinations.'],
 ['Move faster','Double-tap or triple-tap, then hold','Use W / Up for forward or S / Down for backward. Hold once for normal speed, tap twice and hold the second press for 2×, or tap three times and hold the third for 3×. Make the taps quickly.'],
 ['Close a panel','Escape','Return to the game. The close button works too.']
];
export const controlsSections=[
 {id:'walking',title:'More ways to move',rows:[
  ['Use the arrow keys','Up / Down to walk; Left / Right to turn','Hold right mouse with Left / Right to step sideways instead. Release right mouse to turn again.'],
  ['Use tap speed','Tap, release, then press and hold','For 3×, make two quick taps before holding the third press. Holding one key down never counts as extra taps. Releasing ends the boost; a pause before the next press starts again at normal speed.'],
  ['Use another walking pace','Hold Shift or scroll while moving','Shift gives a fast walk. The mouse wheel selects a slower or faster walking pace. These controls use the faster selected pace instead of multiplying with tap speed.'],
  ['Look up or down','Page Up / Page Down','An alternative to dragging the view.'],
  ['Step with the wheel','Scroll up / down','Step forward or backward. While holding a movement key, scroll to change walking pace.'],
  ['Use stairs or escalators','Walk onto them','Move normally across the connected steps and landings.'],
  ['Walk on a phone or tablet','Hold arrows + drag the scene','Hold a direction button to move. You can drag elsewhere on the scene with another finger at the same time. Camera look is the starting touch setting: swipe right to look right and swipe up to look up. Scenery moves in the opposite direction. Choose Drag scene above if you prefer the scenery to follow your finger on both axes. Your saved choice takes priority. Tap the displayed action button to interact.'],
  ['Move faster on a touchscreen','Tap, release, then hold','Double-tap or triple-tap the forward or backward button, holding the final press, for 2× or 3× speed. Release to stop.'],
  ['Use a trackpad','W A S D + click-drag','A / D let you move sideways without holding a secondary click.']
 ]},
 {id:'vehicles',title:'Driving and cycling',rows:[
  ['Enter or leave a car','Space or the displayed Drive / Exit button','Walk close to enter. Stop and leave enough space beside the car before getting out.'],
  ['Change the car music','Next song in the driving controls','Find the rooftop cassette to unlock this button in every car. Cycle through Northridge, Reseda, Tarzana, and Van Nuys. The button shows the selected song name and number. Paused music stays paused, and Sound off stays muted. The cassette discovery is saved on this browser.'],
  ['Accelerate or reverse','W / S or Up / Down','W / Up accelerates. In a ground vehicle moving forward, S / Down brakes and holds it stopped. Release, then press again to reverse. Quickly tap either direction twice or three times and hold the last press for 2× or 3× acceleration and top speed. Tap speeds also work on bicycles and in flight.'],
  ['Steer','A / D or Left / Right','The arrow keys steer while driving or cycling.'],
  ['Drive through outdoor scenery','Keep driving or flying','Vehicles pass through trees, streetlights, poles, telephone booths, mailboxes, fences and waterways. Buildings and other vehicles remain solid during normal driving. The existing special vehicle powers still work.'],
  ['Drift Angelyne’s Corvette','Turn at speed with the normal steering controls','The pink Corvette slides through faster turns automatically. Ease off the accelerator, countersteer, or brake to bring it back into line. Low-speed turns and parking keep their grip.'],
  ['Brake','S / Down while driving forward; B or the Brake button','In a ground vehicle moving forward, S / Down brakes and holds the stop until released. At rest, a fresh S / Down press reverses. B and the Brake button stop in either direction, including in flight or on a bicycle. Space is for interacting and getting in or out.'],
  ['Use a special vehicle power','F or the displayed power button','The same button switches the Ferrari’s racing mode, makes KITT jump, or builds the A-Team ramp. Ecto-1 and Optimus work automatically. Airwolf, the DeLorean and the Jetsons car use the hover and landing action.'],
  ['Drive like a ghost','Drive Ecto-1 normally','It passes through buildings, other vehicles, walls, water and road structures automatically. It stays level at ground height and does not climb ramps. The map boundary still applies. Stop in clear space before getting out.'],
  ['Smash through scenery','Drive Optimus Prime normally','The truck leaves visible, passable openings behind its full cab and trailer. Openings remain in that era and are saved on this browser when storage is available. They do not heal when you change cars or reset parked vehicles.'],
  ['Race the Ferrari','F or Racing on / Racing off','Racing mode increases acceleration, braking power and maximum speed. Double-tap and triple-tap speeds still work. Press F again to return to cruising.'],
  ['Jump with KITT','F or Turbo Boost','KITT jumps forward and lands under gravity. Hold your driving direction to continue moving, and steer in the air. Wait for the short recharge before jumping again. Low ceilings and solid obstacles still matter.'],
  ['Build the A-Team ramp','Stop on flat, open ground, then press F or Build ramp','A metal ramp appears ahead of the van. Walk up it or drive any ordinary vehicle over it. Drive fast over its high end to jump. Build again in another clear spot to move the ramp; it cannot be moved while occupied. One ramp is shared across the mall eras during this visit.'],
  ['Drive from the ladder top','Enter Ladder Truck 88, then use the normal driving controls','The camera rides about 80 feet above the road at the top of the extended ladder. Left-drag with a mouse, or drag the scene on a touchscreen, to look around. Stop and press Space to step out beside the cab.'],
  ['Find the cartoon cars','Top deck of the north parking structure','Follow the ramps to the highest roof deck north of the Galleria. The Flintstones family car and Jetsons flying car sit side by side in its northern row. Both are ready to use in all three mall eras. Press Space beside either car to enter; drive with the usual keys.'],
  ['Lift off in a flying vehicle','F or Hover','Airwolf unlocks at 65% explored and waits on the helipad at Van Nuys Airport. The DeLorean starts across Ventura from the Galleria entrance and can fly in every era, including the 1880s. Find the Jetsons car on the top north-garage roof; its flight ceiling is 230 feet. Start with clear space above. Flying vehicles hold their height when you release the controls.'],
  ['Fly Airwolf, the DeLorean or the Jetsons car','W / S and A / D; R / C for height','W / S move forward or reverse, A / D turn, R rises, and C descends. Page Up / Page Down also change height. B brakes. On a phone or tablet, use the direction pad with the Rise, Lower, and Brake buttons.'],
  ['Glide in Airwolf','Release the accelerator to coast; B to brake to a hover','The helicopter carries momentum through smooth banked turns. Ease off early for a gentle approach, or hold Brake for a quicker stop. Airwolf has a 230-foot flight ceiling, with room to reach the Imperial rooftop helipad. Fly around the taller Executive Tower. The DeLorean keeps its more direct hover-car steering.'],
  ['Rise or descend faster','Double-tap or triple-tap R / C, then hold','The same 1×, 2×, and 3× steps work with Page Up / Page Down and the Rise / Lower buttons. Hold the last press to keep the boost. Release to hold your height. F still switches between hover and landing.'],
  ['Land your aircraft','F or Land','Move above open ground, a road, or the north parking roof, then land. If the spot is blocked, move to a clear area. Press F again to cancel landing. Land and stop before pressing Space to get out.'],
  ['Ride a bicycle','Space or the displayed bike button','Bicycles are available in the 1990s. W / S pedal or back up; use the same steering and brake controls as a car.'],
  ['Walk, remount, or park a bike','Space when the action appears','The displayed label changes with your position. Leave bike lets you step away without using a rack.'],
  ['Use touch controls','Direction pad + Brake','Up accelerates. In a ground vehicle moving forward, Down brakes and holds the stop; release and press again to reverse. In flight or on a bicycle, Down controls backward movement. Double-tap or triple-tap and hold the final press for 2× or 3× speed. Left / right steer.'],
  ['Restore parked vehicles','Reset parked cars in the visitor guide','Moves you outside and returns all vehicles to their starting spots. It does not erase exploration progress or repair Optimus’s openings.'],
  ['Repair the current era','Repair scenery beside Reset view, or Restore damaged scenery in the visitor guide','Moves you to a safe outdoor viewpoint and repairs the current era. Vehicles inside repaired scenery return to their starting spots. Other eras and your exploration progress stay intact.']
 ],note:'Cars stay where you leave them during the current visit. Releasing a control ends its boost; vehicles coast or brake normally. Opening a panel, changing eras or vehicles, or leaving the game window clears the tap sequence.'},
 {id:'menus',title:'Menus, eras, and viewpoints',rows:[
  ['Choose a starting place','Directory or M','Select one of ten main destinations. Walk onward to make discoveries.'],
  ['Change the view','Viewpoint menu','Choose the atrium or plaza, Outside, or Bird’s-eye view.'],
  ['Return to the starting view','Reset view','Return to the atrium or plaza. In the 1880s, return to the trail marker.'],
  ['Travel through time','Era buttons at the top','You have five free era changes. Choose a different lighting setting to get five more. Enter the DeLorean for unlimited travel and the 1880s. Backward travel remains available.'],
  ['Return to the 2000s entrance','2000s Open air','Arrive on foot at Ventura and Sepulveda, facing the Galleria. Select it again to return there.'],
  ['Return to the 1880s trail','Return to trail, M, or Reset view','Once that era is unlocked, these controls bring you and the DeLorean back to the clearing beside the trail marker.'],
  ['Change the atmosphere','Lighting menu','Choose Day, Night, Cloudy, Sunset, or Xmas. Each different setting restores five free era changes. The 1880s landscape starts in daylight.'],
  ['Read a Valley tribute','Read about, Space on foot, or I in a vehicle','Look at the prop up close. Reopen a discovered story in the Visitors Guide under Valley tributes.'],
  ['Check exploration','Explored percentage','Open the Exploration journal for place checklists, things to try, movie props, hidden finds, vehicles, and time travel. Each goal counts once.'],
  ['Use menus with a keyboard','Tab / Shift + Tab, then Enter or Space','Use arrow keys in a selection menu. Click the game scene afterward to resume movement.']
 ]},
 {id:'activities',title:'Elevators and activities',rows:[
  ['Use the glass elevator','Call elevator, then choose a level','Step inside when it arrives, select a floor, and walk out after it stops.'],
  ['Use an express elevator','Space or the displayed elevator button','Choose the ride shown when you reach its entrance.'],
  ['Browse a shop','Space or Browse shelves','Choose an item from the list or use Previous / Next. A trade-counter slider appears where available.'],
  ['Read or inspect something','Space or the displayed action','Follow the reader’s buttons to change pages, flip an object, or return to the game.'],
  ['Climb a gymnastics rope','Space or Climb rope beside the northwest mats','Hold W / Up to climb or S / Down to descend. The forward and backward touch buttons do the same. Release to hold your height, or press Space / Lower to mat for a controlled descent. Look around by dragging, or use left and right to turn.'],
  ['Sit or stand','Space when a seat action appears','Extra actions use their labeled buttons. F activates the extra action when it is shown.'],
  ['Compare a photograph','Compare photograph, then Hold for photograph','Release to see the reconstruction. Keep photograph open provides a toggle instead.'],
  ['Choose a cinema showing','Box office · showtimes','Select a feature and time. Save ticket as image downloads the souvenir.'],
  ['See the arcade lineup','Arcade lineup button','View Time-Out’s era-specific games or Castle Park’s mixed 1980s and 1990s collection.'],
  ['Play the helicopter game','Play Thunder Blade, then Start flight','Find it in the 1990s Time-Out or at Castle Park in any mall era. Steer with A / D, Left / Right, or the on-screen buttons. Forward flight is automatic. Choose Fly again to replay.'],
  ['Play Felix pinball','Play Felix pinball, then Space or Launch ball','Find it in the 1980s Time-Out or at Castle Park in any mall era. Launch each of your three balls. After the last ball drains, start a new game to play again.'],
  ['Use the pinball flippers','A / D or Left / Right','Hold the matching key to raise a flipper, then release to lower it. On a phone or tablet, hold the left and right flipper buttons independently. Hit bumpers and FELIX targets for points.']
 ]},
 {id:'screen',title:'Sound, screen, and sharing',rows:[
  ['Toggle sound','Sound on / Sound off','Mute or resume the instrumental playlist and arcade sounds. Your choice is saved on this browser.'],
  ['Hide the interface','H or Hide controls','Walk and look around while the controls are hidden.'],
  ['Show the interface again','H, Escape, or a brief click / tap','A brief click or tap also restores the touch pad.'],
  ['Share a view','Copy the page address','The link includes your selected starting place, era, and lighting. It does not share your personal completion progress.']
 ]}
];

const controlsRendered=new WeakSet();
export function renderControlsGuide(container){
 if(controlsRendered.has(container))return;
 const doc=container.ownerDocument;
 const make=(tag,className,text)=>{
  const node=doc.createElement(tag);if(className)node.className=className;
  if(text!==undefined)node.textContent=text;return node;
 };
 const intro=make('p','controls-intro');
 intro.append(make('span','controls-desktop-intro','Start with these six controls. On a phone or tablet, use the direction pad, drag to look, and tap the action buttons.'),make('span','controls-touch-intro','Hold the arrows to move, drag the scene with another finger to look, and tap an action button to use something. You can change the touch look direction here. Keyboard and mouse controls are below.'));
 intro.id='controls-intro';intro.tabIndex=-1;container.append(intro);
 const essentials=make('section','controls-essentials');
 const heading=make('h3','controls-heading','The essentials');heading.id='controls-essential-title';
 essentials.setAttribute('aria-labelledby',heading.id);essentials.append(heading);
 function rows(entries){
  const list=make('dl','controls-list');
  for(const [action,input,detail] of entries){
   const row=make('div','controls-row'),term=make('dt','',action),definition=make('dd');
   definition.append(make('p','controls-binding',input),make('p','controls-detail',detail));row.append(term,definition);list.append(row);
  }
  return list;
 }
 essentials.append(rows(controlsEssentials));container.append(essentials);
 container.append(make('p','controls-optional-intro','Open a topic when you need it.'));
 for(const group of controlsSections){
  const section=make('details','controls-section'),summary=make('summary','controls-summary',group.title);
  summary.id='controls-'+group.id;section.append(summary,rows(group.rows));
  if(group.note)section.append(make('p','controls-note',group.note));container.append(section);
 }
 controlsRendered.add(container);
}
