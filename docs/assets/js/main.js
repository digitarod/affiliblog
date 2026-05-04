/* Affiliate Blog - Main JS (lightweight) */

(function () {
  'use strict';

  // Show "no articles" message if article list is empty
  document.addEventListener('DOMContentLoaded', function () {
    var list = document.getElementById('article-list');
    var msg = document.getElementById('no-articles-message');
    if (list && msg) {
      var cards = list.querySelectorAll('.article-card');
      if (cards.length === 0) {
        msg.style.display = 'block';
      }
    }

    // Add lazy loading to images that don't have it
    document.querySelectorAll('img:not([loading])').forEach(function (img) {
      img.setAttribute('loading', 'lazy');
    });

    // Open external links in new tab with rel=noopener
    document.querySelectorAll('a[href^="http"]').forEach(function (link) {
      if (!link.getAttribute('target')) {
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      }
    });
  });
})();
