#!/bin/sh
# Makes three/three.c again: three.js from its npm package, only the parts in entry.js, minified, as one C string.
# Needs npm and the network. Only for a new version of three.js or a change to entry.js: games are built from three.c.
set -e
cd "$(dirname "$0")"
three=0.188.0
# What `npm view three@$three dist.integrity` said when this version was chosen.
integrity=sha512-GaivmqgAanchd5Jcw3qV2BY6HwWjkJsYDIuG7MHFNAiVFqrJJjgUtZR+wfCNNIfoWb7pFGcI5nywzfeyvCamYg==
esbuild=0.28.2
tmp=$(mktemp -d)
trap 'rm -r "$tmp"' EXIT
(cd "$tmp" && echo '{"private":true}' > package.json && npm install --silent --ignore-scripts "three@$three" "esbuild@$esbuild")
(cd "$tmp" && node -p 'require("./package-lock.json").packages["node_modules/three"].integrity') > "$tmp/got"
[ "$(cat "$tmp/got")" = "$integrity" ] || { echo "three@$three is not the package it was"; exit 1; }
cp entry.js "$tmp/entry.js"
(cd "$tmp" && node node_modules/esbuild/bin/esbuild entry.js --bundle --minify --format=iife --global-name=THREE \
  --charset=ascii --target=safari16 --legal-comments=none --log-level=warning --outfile=three.js)
cp "$tmp/node_modules/three/LICENSE" LICENSE
# The license stands in the string too, so every game carries it.
node - "$tmp/three.js" LICENSE "$three" > "$tmp/three.c" <<'JS'
const [, , file, license, version] = process.argv, read = f => require('fs').readFileSync(f, 'utf8');
const js = `/*! three.js ${version}, https://threejs.org\n${read(license).replace(/©/g, '(c)').trim()}\n*/\n${read(file)}`;
if (/<\/script|<!--/i.test(js)) throw new Error('three.js cannot stand in a <script> as it is');
const quote = s => '"' + s.replace(/[\\"]/g, '\\$&').replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(/\?/g, '\\?') + '"';
const lines = js.match(/[^]{1,110}/g).map(quote);
console.log(`/* Made by three/build.sh; do not edit.
   three.js ${version}, https://threejs.org, Copyright 2010-2026 three.js authors, MIT License: see three/LICENSE. */
const char *leegame_three(void) {
  return
${lines.join('\n')};
}`);
JS
mv "$tmp/three.c" three.c
wc -c three.c
