'use strict'
const fs=require('node:fs')
const apps=process.argv.slice(2)
if(!apps.length||apps.some(x=>!fs.existsSync(x+'/study.cjs')||!/^[a-z][a-z0-9-]+$/.test(x)))throw Error('Supply exact study directories')
fs.writeFileSync('.github/workflows/lab.yml',`name: App studies
on:
  push:
    paths: ['.github/workflows/lab.yml']
  workflow_dispatch:
permissions:
  contents: read
jobs:
  review:
    runs-on: ubuntu-24.04
    timeout-minutes: 12
    strategy:
      fail-fast: false
      max-parallel: 4
      matrix:
        slug: [${apps.join(', ')}]
    steps:
      - uses: actions/checkout@v5
        with:
          persist-credentials: false
      - uses: actions/setup-node@v5
        with:
          node-version: 24
      - run: bash shared/linux.sh node shared/run.cjs \${{ matrix.slug }}
      - uses: actions/upload-artifact@v4
        with:
          name: evidence-\${{ matrix.slug }}
          path: results/*.json
`)