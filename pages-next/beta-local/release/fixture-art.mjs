// CI-only placeholder, not personal Hoot artwork. Never ship as a public game.
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const out=process.argv[2];if(!out||!out.endsWith('hoot-ci-fixture-art'))throw Error('Choose isolated fixture path.');
const files=['cottage-detail.webp','garden-detail.webp','greenhouse-detail.webp','troopers-detail.webp','hoot-runtime-atlas.webp','hoot-original-profile.webp','toast.webp','bell-ball.webp','plush-collection-m4.webp','seasonal-wear-m4.webp','sleeping-plushies-m4.webp'];
await mkdir(out,{recursive:true});for(const f of files)await writeFile(join(out,f),Buffer.from('UklGRh4AAABXRUJQVlA4TBEAAAAvD8ADAAfQrMoVqf+BiOh/AAA=','base64'));
