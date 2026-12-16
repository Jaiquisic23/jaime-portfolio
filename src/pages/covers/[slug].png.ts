import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import sharp from 'sharp';

export async function getStaticPaths() {
  return (await getCollection('articles')).map(({ slug, data }) => ({
    params: { slug }, props: { title: data.title, date: data.date }
  }));
}

const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export const GET: APIRoute = async ({ props }) => {
  const date = new Date(props.date).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });
  const headline = await sharp({ text: {
    text: `<span foreground="#102018">${escape(props.title)}</span>`,
    font: 'sans bold 78', width: 785, rgba: true, spacing: 10, wrap: 'word-char'
  }}).resize({width:785, height:310, fit:'inside', withoutEnlargement:true})
    .png().toBuffer({resolveWithObject:true});
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#f3f5f2"/>
    <path d="M70 128H1130M70 502H1130" stroke="#b3c9bb" stroke-width="2"/>
    <g font-family="sans" font-size="26">
      <text x="70" y="86" fill="#125d3a" font-weight="bold">Jaime Quintero Sicre</text>
      <text x="1130" y="86" text-anchor="end" fill="#40564a">${date}</text>
      <text x="70" y="570" fill="#40564a">Enterprise Solutions Engineer</text>
      <text x="1130" y="570" text-anchor="end" fill="#125d3a">jaimequinterosicre.com</text>
    </g>
    <path d="M890 229q0-30 30-30h120q30 0 30 30v72q0 30-30 30h-81l-46 39v-40q-23-4-23-29z" fill="#125d3a"/>
    <path d="M960 322q0-28 28-28h114q28 0 28 28v58q0 28-28 28h-2v36l-43-36h-69q-28 0-28-28z" fill="#99dbb3" stroke="#f3f5f2" stroke-width="8"/>
    <path d="M931 246h91m-91 35h53" stroke="#f3f5f2" stroke-width="9" stroke-linecap="round"/>
    <path d="M1015 350h1m28 0h1m28 0h1" stroke="#125d3a" stroke-width="14" stroke-linecap="round"/>
  </svg>`;
  const png = await sharp(Buffer.from(svg)).composite([{
    input: headline.data, top: Math.round(315-headline.info.height/2), left:70
  }]).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
