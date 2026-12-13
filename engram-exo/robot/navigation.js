// Replay URLs keep their own query parameters. Only the two site links use standalone English pages.
if (new URLSearchParams(location.search).get('lang') === 'en') {
  for (const link of document.querySelectorAll('[data-english-url]')) {
    link.href = link.dataset.englishUrl;
    link.textContent = link.dataset.en;
  }
}
