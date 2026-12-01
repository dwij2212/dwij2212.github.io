/*
 * Renders a PDF inline with PDF.js (loaded from cdnjs on the CV page).
 * Each page is drawn to a canvas sized to the content column and redrawn
 * on resize. Falls back to the browser's built-in viewer if PDF.js fails.
 * Kept in its own file because the compress layout can break inline JS.
 */
(function () {
  var container = document.getElementById("cv-viewer");
  if (!container) return;

  var src = container.getAttribute("data-src");
  var pdfDoc = null;
  var renderedKey = "";

  // Draw at 1.5x the screen's pixel density so text stays sharp on scaled
  // displays and when zoomed, but cap each page's pixel count so phones
  // don't run out of canvas memory.
  var OVERSAMPLE = 1.5;
  var MAX_PIXELS_PER_PAGE = 12e6;

  function fallback() {
    container.innerHTML =
      '<iframe class="pdf-viewer__frame" src="' + src + '" title="CV"></iframe>';
  }

  if (!window.pdfjsLib) {
    fallback();
    return;
  }

  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  function renderPage(pageNumber, canvas, width) {
    return pdfDoc.getPage(pageNumber).then(function (page) {
      var unscaled = page.getViewport({ scale: 1 });
      var pixelRatio = Math.max(window.devicePixelRatio || 1, 1);
      var scale = (width / unscaled.width) * pixelRatio * OVERSAMPLE;
      var maxScale = Math.sqrt(MAX_PIXELS_PER_PAGE / (unscaled.width * unscaled.height));
      var viewport = page.getViewport({ scale: Math.min(scale, maxScale) });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      return page.render({ canvasContext: canvas.getContext("2d"), viewport: viewport }).promise;
    });
  }

  function renderAll() {
    var width = container.clientWidth;
    // Re-render when the width or pixel density changes (resize or browser zoom).
    var key = width + "@" + (window.devicePixelRatio || 1);
    if (!pdfDoc || !width || key === renderedKey) return;
    renderedKey = key;

    var canvases = [];
    for (var i = 1; i <= pdfDoc.numPages; i++) {
      var canvas = document.createElement("canvas");
      canvas.className = "pdf-viewer__page";
      canvas.setAttribute("aria-label", "CV page " + i + " of " + pdfDoc.numPages);
      canvases.push(canvas);
    }

    var chain = Promise.resolve();
    canvases.forEach(function (canvas, index) {
      chain = chain.then(function () {
        return renderPage(index + 1, canvas, width);
      });
    });
    chain.then(function () {
      container.innerHTML = "";
      canvases.forEach(function (canvas) {
        container.appendChild(canvas);
      });
    }, fallback);
  }

  pdfjsLib.getDocument(src).promise.then(function (doc) {
    pdfDoc = doc;
    renderAll();
  }, fallback);

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderAll, 250);
  });
})();
