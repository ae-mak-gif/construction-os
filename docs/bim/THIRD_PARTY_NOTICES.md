# BuildFlow BIM — third-party software notices

The BIM viewer prototype uses the following third-party packages. Versions are pinned in package.json and package-lock.json.

| Package | Version | Licence | Use |
|---|---:|---|---|
| @thatopen/components | 3.6.1 | MIT | BIM scene, IFC loader and component lifecycle |
| @thatopen/fragments | 3.6.2 | MIT | Fragments model storage, loading and interaction |
| three | 0.187.0 | MIT | 3D rendering |
| web-ifc | 0.0.81 | MPL-2.0 | IFC parsing and WebAssembly runtime |
| @types/three | 0.187.0 | MIT | TypeScript declarations; development only |

The package licence files are distributed with their respective npm packages. BuildFlow must retain applicable copyright and licence notices in the product's third-party notices. No upstream package source is modified in this implementation.

Official licence texts:
- MIT: https://opensource.org/license/mit
- Mozilla Public License 2.0: https://www.mozilla.org/en-US/MPL/2.0/

The web-ifc package is MPL-2.0 licensed. Its use is limited to the unmodified package; if any MPL-covered source files are modified or redistributed, the applicable MPL source-availability requirements must be reviewed and followed.
