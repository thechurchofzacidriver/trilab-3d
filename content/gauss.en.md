## Question
Why does a car’s metal body protect you from lightning?

## Idea
The electric flux through a closed surface depends only on the charge inside, not on the surface’s shape or where the charge sits.

## Relations
- Φ = ∮ E·dA
- Φ = q_in / ε₀

## Common misconception
“Zero net flux means zero field on the surface.” Inward and outward flux can cancel.

## Check yourself
? What happens to the flux if the radius doubles?
= Nothing.
? How much does an outside charge add to the net flux?
= Zero.

## Limits of the model
- A single point charge in vacuum that moves only along the x axis; the flux is computed by numerical integration of Coulomb's field over a sphere (90×120 patches) or a cube (6 faces of 60×60 patches) of radius or half side 3 m, so the values are numerical sums with a small error. Flux below 0.05 is written as zero in the panel.
- When the charge lies on the surface (closer than 0.05 to the boundary) the flux is undefined; the program nudges the charge slightly in or out and shows only one of the two cases.
- The flux chart is the step function q/ε₀ up to the surface radius and 0 beyond it (the ideal form of Gauss's law); the number of drawn lines is 20 per nanocoulomb and only symbolic. The surface colour comes from q·(r·n)/r³ with r clipped at 0.3.

## Further reading
Halliday, Resnick & Krane, Physics: “Gauss’ law”

