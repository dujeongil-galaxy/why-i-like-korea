/* Register the Service Worker from the site root regardless of which language folder
   loaded this script. The build script rewrites "assets/" to "../assets/" for en/ja/ko,
   so currentScript.src is always <site-root>/assets/sw-register.js and ../sw.js resolves
   to <site-root>/sw.js on all four pages. Fails silently on file:// or unsupported browsers. */
var swRegisterScript = document.currentScript ? document.currentScript.src : '';
if ('serviceWorker' in navigator) {
  addEventListener('load', function () {
    var swUrl = new URL('../sw.js', swRegisterScript || location.href).href;
    navigator.serviceWorker.register(swUrl).catch(function () {});
  });
}
