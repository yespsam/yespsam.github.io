// Keep the home page light. Only a click or a shared #video link mounts the film.
const watch = document.querySelector('button.watch');
const dialog = document.getElementById('video');
const film = dialog.querySelector('video');
const source = film.querySelector('a').href;

function openFilm() {
  if (!dialog.showModal) {
    location.assign(source);
    return;
  }
  if (!film.hasAttribute('src')) {
    film.poster = './media/overview.jpg';
    film.src = source;
    if (document.documentElement.lang === 'en') film.textTracks[0].mode = 'showing';
  }
  if (!dialog.open) dialog.showModal();
}

function followFilmLink() {
  if (location.hash === '#video') openFilm();
  else if (dialog.open) dialog.close();
}

watch.addEventListener('click', () => {
  openFilm();
  if (!dialog.open) return;
  history.pushState({film: true}, '', '#video');
  // A blocked play request leaves the native controls available.
  film.play().catch(() => {});
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  film.pause();
  if (location.hash !== '#video') return;
  if (history.state?.film) history.back();
  else history.replaceState(history.state, '', location.pathname + location.search);
});
window.addEventListener('hashchange', followFilmLink);
watch.classList.add('ready');
followFilmLink();
