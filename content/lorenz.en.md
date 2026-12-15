## Question
Why is weather hard to forecast a month ahead?

## Idea
Three simple equations make a path that never repeats and is very sensitive to where it starts.

## Relations
- dx/dt = σ(y−x)
- dy/dt = x(ρ−z)−y
- dz/dt = xy−βz

## Common misconception
“The butterfly effect means a butterfly makes a storm.” It means a small error grows.

## Check yourself
? Where does the path stay?
= On the attractor.
? Two nearby starts?
= They separate.

## Limits of the model
- The equations are integrated with the midpoint method (second order) and a fixed step of 0.005. Because the system is chaotic, an exact trajectory is trustworthy only for a short time and long-time details depend on method and step; the overall attractor shape is robust.
- The number of steps per frame is fixed (about 6 times “speed”) rather than tied to real time, so the simulation speed varies with the device's frame rate.
- The twin starts 0.0001 apart in x; the separation grows exponentially but saturates at the size of the attractor. The “butterfly kick” only shifts x and y randomly by up to ±0.6.
- The trail keeps at most 6000 points and coordinates are scaled and shifted for display (x and y divided by 6, z minus 25). Notes play at each sign change of x, at least 0.15 s apart.

## Further reading
S. Strogatz, Nonlinear Dynamics and Chaos

