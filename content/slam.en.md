## Question
A robot knows neither exactly where it is nor what the map looks like. How can it find both together?

## Idea
Every robot pose and every landmark is an unknown. Each measurement (the motion between two steps, or the range and bearing of a landmark) is a constraint between them. Graph SLAM finds the values that minimise the weighted sum of squared disagreements. When the robot recognises an old landmark (loop closure), the accumulated error of the whole path is corrected.

## Relation
- x* = argmin Σ ‖f(xₖ, xₖ₊₁) − uₖ‖²_Ω + Σ ‖h(xₖ, mⱼ) − zₖⱼ‖²_Ω
- f: relative motion of two poses; h: range and bearing of a landmark seen from a pose; Ω: inverse noise variance
- Gauss–Newton: (JᵀΩJ) Δx = −JᵀΩr, repeated until Δx is negligible
- The first pose is held fixed, because relative measurements have no absolute origin

## Common misconception
“With a slightly better motion sensor, loop closure is not needed.” However small it is, the dead-reckoning error accumulates with path length; only more slowly.

## Check yourself
? Why do duplicate landmarks appear when loop closure is off?
= A landmark seen again is no longer matched with its old copy, so a new one is created and no constraint closes the path.
? What do a very small and a very large matching gate do?
= Small: one landmark enters the map several times. Large: two different landmarks are taken as one, and one wrong constraint bends the whole map.

## Limits of the model
- The world is planar and landmarks are points; no camera or lidar is simulated, the sensor returns range and bearing directly.
- The noise is independent Gaussian and the optimiser is told its variance; a real robot has to estimate it.
- Matching is nearest neighbour with a fixed gate and no robust kernel; a single wrong match can damage the map (watch the “wrong matches” count).

## Further reading
G. Grisetti, R. Kümmerle, C. Stachniss, W. Burgard, “A Tutorial on Graph-Based SLAM”, IEEE Intelligent Transportation Systems Magazine 2(4), 2010
