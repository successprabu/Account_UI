// Vite writes the site to dist/. Hostinger's Node.js deploy checks whichever folder its
// "Output Directory" setting names, which has been both dist and build, so the same files
// are copied to build/ as well and the deploy finds its output under either setting.
import { cpSync, rmSync } from 'node:fs';

rmSync('build', { recursive: true, force: true });
cpSync('dist', 'build', { recursive: true });
console.log('Copied dist/ to build/');
