# Third-party notices

## MakeHuman base mesh

The body in `assets/body.bin` is built from the MakeHuman base mesh by `tools/build_mesh.py`
(body and eyeballs kept, helper geometry removed, scaled to metres). The MakeHuman base mesh is released under CC0 1.0
(public domain dedication) by the MakeHuman team. http://www.makehumancommunity.org/

Checked on 8 December 2026: MakeHuman's `LICENSE.md` puts "the base mesh and proxies" under CC0 1.0, and
`assets/body.bin` rebuilt from `makehuman/data/3dobjs/base.obj` (base mesh hm08) is byte for byte the file here.

## three.js

`vendor/three.module.min.js` is three.js r160, copyright 2010-2023 three.js authors, MIT License.
https://github.com/mrdoob/three.js

    Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
    documentation files (the "Software"), to deal in the Software without restriction, including without limitation
    the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and
    to permit persons to whom the Software is furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all copies or substantial portions of
    the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
    THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
    CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
    DEALINGS IN THE SOFTWARE.

## Point locations

Point locations follow "WHO Standard Acupuncture Point Locations in the Western Pacific Region" (World Health
Organization, 2008). The descriptions in this app are written in our own words. Yintang, Taiyang and Anmian are
extra points outside that standard. The check of every line is in `docs/point-audit.md`.
