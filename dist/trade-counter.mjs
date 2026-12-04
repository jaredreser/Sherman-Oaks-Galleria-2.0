// Illustrative 1990s store-credit terms. No purchases or inventory are persisted.
const discCredit=7,newPrice=49;
export function tradeQuote(count){
 const games=Math.min(10,Math.max(0,Math.trunc(Number(count))||0));
 const credit=games*discCredit;
 return {games,credit,balance:Math.max(0,newPrice-credit),leftover:Math.max(0,credit-newPrice)};
}
export function wireTradeCounter($){
 const slider=$('trade-count'),receipt=$('trade-receipt');
 function quote(){
  const {games,credit,balance,leftover}=tradeQuote(slider.value);
  $('trade-quantity').textContent=games+' used '+(games===1?'game':'games');
  receipt.textContent='$'+credit+' in credit. '+(leftover?'New game covered, with $'+leftover+' credit remaining.':balance?'$'+balance+' still due.':'New game covered exactly.');
 }
 slider.oninput=quote;
 return function showTradeCounter(show){
  $('trade-counter').hidden=!show;
  if(show){slider.value='1';quote()}
 };
}
