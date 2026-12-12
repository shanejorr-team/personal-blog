import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { parseArgs } from 'node:util';
import { IMAGES_BASE } from './shared/validation';
import { webJPEG } from './shared/web-photo';

async function prepare() {
  const { positionals: files, values } = parseArgs({
    options: { hero: { type: 'boolean' } },
    allowPositionals: true,
  });
  if (!files.length || (values.hero && files.length !== 1)) {
    throw new Error('Usage: npm run photo:prepare -- [--hero] /path/to/photo.jpg [more.jpg ...]');
  }

  const staging = join(IMAGES_BASE, '_staging');
  await mkdir(staging, { recursive: true });
  for (const file of files) {
    if (!/\.jpe?g$/i.test(file)) throw new Error(`Expected a JPEG filename: ${file}`);
    const name = basename(file).replace(/\.jpe?g$/i, ext => ext.toLowerCase());
    const output = await webJPEG(await readFile(file), values.hero);
    // Never overwrite an original or an existing staged export.
    await writeFile(join(staging, name), output, { flag: 'wx' });
    console.log(`Staged ${name} (${(output.length / 1048576).toFixed(2)} MiB)`);
  }
}

prepare().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
