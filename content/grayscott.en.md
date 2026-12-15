## Question
Can stripes and spots appear by themselves?

## Idea
When two substances react and diffuse at different rates, tiny unevenness can grow into lasting patterns.

## Relations
- Dᵤ and Dᵥ: diffusion coefficients
- f: feed rate
- k: removal rate

## Common misconception
“Diffusion always evens everything out.” Together with reaction it can create patterns.

## Check yourself
? What happens with no seed?
= The state stays uniform.
? Which parameters set the pattern type?
= f and k.

## Limits of the model
- The mathematical Gray–Scott model with Dᵤ=1 and Dᵥ=0.5 is solved on a 96×96 grid with periodic boundaries (a torus) and time step 1 by explicit Euler; the Laplacian uses 9 points and the time and space units are arbitrary.
- Only three (f, k) pairs are provided (coral, dividing spots, maze) and the pattern depends on the seeds and initial noise; the full map of possible patterns is not on this page.
- The number of iterations per frame is fixed (the “speed” slider), so the speed at which patterns form changes with the device's frame rate. “Patterned area” is the share of cells with v>0.15, an arbitrary threshold.
- This model does not simulate any real chemical reaction; it shows the structure of Turing patterns.

## Further reading
A. Turing, The Chemical Basis of Morphogenesis (1952)

