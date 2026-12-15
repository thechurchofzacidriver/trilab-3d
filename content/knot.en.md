## Question
Can every knot be undone without cutting?

## Idea
A (p,q) curve winds around a torus. If gcd(p,q)=1 it is one knot, otherwise several linked loops.

## Relations
- Number of components = gcd(p,q)

## Common misconception
“Every complicated curve is knotted.” (1,q) can be undone.

## Check yourself
? How many loops has (2,4)?
= Two.
? The simplest true knot?
= The trefoil (2,3).

## Limits of the model
- The curve is built from 240 points as a closed CatmullRom spline and wrapped in a tube. Tube self-intersection is not checked; with a thick tube the strands can pass through each other.
- “Knot” only means gcd(p,q)=1. When p or q equals 1 the curve is the trivial knot (unknot) yet is still labelled “Knot”; nontrivial knots need p,q ≥ 2.
- The vertical extent is stretched 1.15 times the horizontal, so the shape differs slightly from the standard torus; the topological type is unchanged.
- Colours, spin and the pulse are decorative.

## Further reading
C. Adams, The Knot Book

