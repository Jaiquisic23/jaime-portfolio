import { init, record } from './metrics-client.js'
const path = location.pathname.replace(/\/?$/, '/');
const page = path === '/en/' ? '/' : path;
const query = new URLSearchParams(location.search);
const campaign = {};
for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
  const value = query.get(key);
  if (value && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(value)) campaign[key] = value;
}
if (!campaign.utm_source && document.referrer) {
  const host = new URL(document.referrer).hostname;
  if (host === location.hostname) campaign.utm_source = 'interna';
  else if (/(^|\.)linkedin\.com$/.test(host) || host === 'lnkd.in') campaign.utm_source = 'linkedin';
  else if (/(^|\.)google\.[a-z.]+$/.test(host)) campaign.utm_source = 'google';
  else campaign.utm_source = 'otra';
}

function track(name, properties = {}) {
  const detail = { name, page, ...campaign, ...properties };
  record(detail)
  window.dispatchEvent(new CustomEvent('portfolio:analytics', { detail }));
  if (['localhost', '127.0.0.1'].includes(location.hostname) && query.has('debug_events')) {
    console.info('[portfolio]', detail);
  }
}

init(() => {
track('page_view');
window.addEventListener('email-copied', () => track('email_copy'));
document.addEventListener('click', event => {
  const link = event.target instanceof Element && event.target.closest('a[href]');
  if (!link) return;
  const url = new URL(link.href);
  if (url.protocol === 'mailto:') return track(url.searchParams.get('subject') === 'CV request' ? 'cv_request_click' : 'email_click');
  if (url.hostname === 'www.linkedin.com') return track('linkedin_click');
  if (url.origin !== location.origin) return;
  const destination = url.pathname.replace(/\/?$/, '/');
  if (destination === '/en/contact/') track('contact_click');
  if (destination === '/en/experience/' || destination.startsWith('/en/work/')) {
    track('work_click', { destination, related: !!link.closest('.related-work') });
  }
});

const body = document.querySelector('.article-body');
if (body) {
  const milestones = [25, 50, 75, 100];
  let seconds = 0;
  const timer = setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    seconds++;
    if ([30, 60, 120, 300].includes(seconds)) track('article_visible', { seconds });
    if (seconds >= 300) clearInterval(timer);
  }, 1000);
  function measure() {
    const { top, height } = body.getBoundingClientRect();
    if (!height || document.visibilityState !== 'visible') return;
    while (milestones.length && innerHeight - top >= height * milestones[0] / 100) {
      track('article_depth', { percent: milestones.shift() });
    }
    if (!milestones.length) {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', measure);
    }
  }
  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', measure);
  document.addEventListener('visibilitychange', measure);
  measure();
}

});
