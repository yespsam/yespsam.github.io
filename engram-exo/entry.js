// Preserve direct links to the former one-page overview, including shared runs.
function followSection() {
  const section = location.hash.slice(1);
  const research = ['progress', 'workflow', 'roadmap', 'cross-odor', 'group-pass', 'group-fail', 'group-wait', 'board-title', 'team-title', 'road-title'];
  const lab = ['fly-lab', 'fly-chamber', 'fly-results', 'community', 'pairing', 'public-runs', 'pipeline', 'flow-title', 'bench-title', 'model', 'community-title', 'fly-title', 'run-form', 'run-result'];
  const page = new URLSearchParams(location.search).has('run') || lab.includes(section) ? 'lab'
    : research.includes(section) ? 'research' : null;
  if (page) {
    const language = document.documentElement.lang === 'en' ? '-en' : '';
    location.replace('./' + page + language + '.html' + location.search + location.hash);
  }
}
followSection();
window.addEventListener('hashchange', followSection);
