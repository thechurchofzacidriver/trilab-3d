## Question
Why does doubling the resolution make a voxel grid 8 times heavier while the surface itself grows only about 4 times?

## Idea
A dense grid stores every cell, empty ones included: n³ cells. A surface is two-dimensional, so the number of occupied cells grows like n². Sparse storage and octrees keep only occupied cells, and a point cloud keeps only points.

## Relations
- Dense memory = n³·b (b bytes per cell)
- Occupied cells of a spherical shell ≈ 4π·(0.45 n)² ∝ n²
- Each octree level holds about a quarter of the nodes of the level below
- A 2.5× resolution makes dense memory 2.5³ = 15.625 times larger

## Common misconception
“More voxels means more detail, so memory grows linearly.” Dense memory grows with the cube, whether the cells are empty or full.

## Check yourself
? How much memory does a 128³ float32 grid need?
= 2,097,152 × 4 = 8,388,608 bytes = 8 MiB (about 8.4 MB).
? And the same grid with uint8?
= 2,097,152 bytes = 2 MiB (about 2.1 MB).

## Limits of the model
- The spherical shell uses the rule "cell centre within half a cell of the surface"; another rule changes the count by a few percent.
- The sparse memory model is simple (4-byte index plus value); the octree is given only as a node count, because the bytes per node depend on the implementation.
- The point cloud has one point per occupied cell; a real point cloud has any density you like.
- The 3D view goes up to n = 64; the chart goes up to n = 128.

## Further reading
D. Meagher, Geometric modeling using octree encoding (Computer Graphics and Image Processing, 1982); Riegler, Ulusoy & Geiger, OctNet: Learning Deep 3D Representations at High Resolutions (CVPR 2017)
