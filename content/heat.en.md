## Question
Why does a hot spoon cool at one end while its handle warms?

## Idea
Heat flows from a hotter point to its cooler neighbour. The rate of temperature change depends on the curvature of the temperature profile.

## Relations
- u: temperature
- D: diffusivity
- ∇²u: difference from the neighbours’ average

## Common misconception
“Peak temperature and total heat are the same thing.” With insulated edges the peak falls but the total is constant.

## Check yourself
? Final state with insulated edges?
= A uniform temperature.
? With edges held at zero?
= Zero everywhere.

## Limits of the model
- The heat equation is solved on a 64×64 grid with an explicit first-order scheme in time (4 substeps per frame). The grid spacing is 1 and time, length and temperature have arbitrary units; the effective diffusivity is 12D so the speed is visible.
- For stability the coefficient r is clipped at 0.24. When D·dt exceeds 0.08 (for example D=4 at frame rates below 50 per second) this clip acts and diffusion no longer speeds up with D, so the diffusion speed depends on the frame rate.
- The “insulated” boundary has zero flux and the total heat stays constant; the “cold” boundary holds zero temperature one cell outside the grid. Adding heat by clicking caps the temperature at 1, so heat is not conserved for an already hot spot.
- The diffusivity is uniform and the material homogeneous; there is no convection or radiation. The surface height is 5 times the temperature and is only for viewing.

## Further reading
Halliday, Resnick & Krane, Physics: the heat chapters

