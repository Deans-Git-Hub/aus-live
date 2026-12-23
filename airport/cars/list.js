/* Every car design, one file each, registering itself on AUS.carDesigns (see HOWTO.md). The viewer and the airport
   load these in order and skip any file that is not there yet. Paths are relative to the page loading them. */
(function () {
  const AUS = (window.AUS = window.AUS || {});
  const here = (document.currentScript && document.currentScript.src) || '';
  const base = here.slice(0, here.lastIndexOf('/') + 1);
  AUS.carFiles = [
    'sedan-compact', 'sedan-mid',          // the commonest cars: a Corolla- or Civic-sized sedan, a Camry- or Accord-sized one
    'crossover-compact', 'suv-mid',        // a RAV4- or CR-V-sized crossover, a three-row Highlander- or Explorer-sized SUV
    'suv-full', 'minivan',                 // a Tahoe- or Suburban-sized SUV, a Sienna- or Odyssey-sized minivan
    'pickup-full', 'pickup-mid',           // a crew-cab F-150- or Silverado-sized pickup, a Tacoma-sized one
    'ev-sedan', 'ev-crossover',            // a Model 3-sized electric fastback and a Model Y-sized electric crossover
    'van-full', 'shuttle-bus',             // a high-roof passenger van, and the cutaway shuttle bus of the parking lots
  ].map((id) => base + id + '.js');
})();
