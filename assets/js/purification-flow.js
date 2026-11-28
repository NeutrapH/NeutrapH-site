// Interactive process-flow diagram: two inline SVGs (wide and phone layouts)
// share one set of stages. Selecting a stage highlights it in both and shows
// its explanation; Play/Pause animates the water along the pipes.
(() => {
 const root=document.querySelector('.flow-lab'); if(!root)return;
 const toggle=root.querySelector('#flow-toggle'), description=root.querySelector('#flow-description');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let playing=!reduced.matches;
const stages=[
 ["Raw water tank", "Borehole water is brought to the station in a 1,000 L IBC tank, and a transfer pump moves it from the IBC into the treatment unit. Laboratory testing of the source water guides which treatment stages are needed."],
 ["Multimedia filter", "Layers of filter sand hold back suspended particles, and a layer of activated carbon reduces chlorine and selected taste- and odour-causing substances. Together they prepare the water for the softener and RO. Dissolved salts pass through."],
 ["Water softener", "Ion-exchange resin reduces calcium and magnesium hardness before RO, helping limit scale on the membrane. Resin needs regeneration and maintenance; softening does not disinfect water."],
 ["Antiscalant dosing", "A small dosing pump adds a membrane antiscalant to help stop minerals forming scale on the RO membrane. The dose must be set for this water and checked during operation."],
 ["Cartridge filter", "A fine polypropylene cartridge catches remaining particles so they do not reach the pump and membrane. Cartridges are replaced on a schedule."],
 ["High-pressure pump", "Pressure drives the separation at the RO membrane. Pressure itself does not remove contaminants."],
 ["RO membrane", "Water crosses the membrane as permeate. A separate concentrate stream carries rejected substances away. Removal is not absolute."],
 ["UV treatment", "Validated UV treatment inactivates microorganisms. It does not remove dissolved salts or provide lasting protection after treatment."],
 ["Ozone (optional)", "NeutrapH is considering an ozone generator as an extra disinfection layer. Ozone is a strong oxidant that inactivates microorganisms; its dose must be controlled and tested because it can form by-products in some waters. It is not part of the equipment ordered so far."],
 ["Protected storage", "Treated water enters a closed, protected tank. Hygienic storage and maintenance help prevent recontamination."],
 ["Treated water", "The filling station supplies customers’ containers only after the treated water has passed appropriate water-quality testing. A clear appearance alone does not prove safety."]
 ];
 const buttons=[...root.querySelectorAll('.flow-stage')];
 function select(i){
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  root.querySelectorAll('.fs').forEach(g=>g.classList.toggle('is-active',Number(g.dataset.stage)===i));
  description.innerHTML=`<strong>${String(i+1).padStart(2,'0')} / ${stages[i][0]}</strong><p>${stages[i][1]}</p>`;
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
 root.querySelectorAll('.fs').forEach(g=>g.addEventListener('click',()=>select(Number(g.dataset.stage))));
 function state(){root.classList.toggle('is-playing',playing);toggle.textContent=playing?'Pause flow':'Play flow';toggle.setAttribute('aria-pressed',String(playing));}
 toggle.addEventListener('click',()=>{playing=!playing;state();});
 root.querySelector('#flow-reset').addEventListener('click',()=>{select(0);root.classList.remove('is-playing');void root.offsetWidth;state();});
 reduced.addEventListener('change',e=>{if(e.matches){playing=false;state();}});
 select(0);state();
})();
