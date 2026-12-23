# vanitascaesar1.github.io

Chakravarthi Chintapatla's portfolio: a sunlit table seen from straight above, with something I made on every part of it. The pointer is the sun. Pick an object up, turn it, and it does what the project does.

The source is a Next.js app in `web/` (Tailwind, Radix Dialog, and three.js for the table). It is exported as static files and copied to the repo root, which GitHub Pages serves (branch `main`, folder `/`). The files at the root other than `web/`, `scripts/` and this README are generated: edit `web/`, not them.

- `web/lib/content.ts`: every word on the page
- `web/lib/table/`: the table. `stage.ts` draws it, `rigs.ts` moves the parts of an object, `layout.ts` says where each one lies, `sound.ts` and `tune.ts` make the sounds, `prints.ts` paints on objects
- `web/components/table/`: picking up, putting back, and what you can do with each object
- `web/public/table/`: the models. `<id>.glb` lies on the table, `<id>-hand.glb` has finer textures and all of its triangles, and loads when it is picked up, `<id>.webp` is its picture for the first second and for browsers without 3D
- `web/public/work/`: pictures of the websites
- `web/app/resume/`: the resume

Without WebGL, JavaScript or with data saver on, the page is a table of pictures with the same words.

Work on it:

```sh
cd web && npm install && npm run dev        # http://localhost:3000
node scripts/build-site.mjs                 # before committing: refresh the root
```

Keep it current:

```sh
node scripts/update-contributions.mjs       # a year of GitHub, for the back of my picture
cd web && node ../scripts/shoot-sites.mjs   # photograph the live websites again
cd web && node ../scripts/shoot-table.mjs http://localhost:3000        # after changing a model or the layout
swift scripts/resume-pdf.swift http://localhost:3000/resume web/public/Chakravarthi_Chintapatla_Resume.pdf
```

Credits: the drill, tin, frame, bust, elephant and controller are from [Poly Haven](https://polyhaven.com) and the bread from [ambientCG](https://ambientcg.com), all CC0. Everything else on the table was modelled for this page in Blender. Anek Latin is under the SIL Open Font License.
