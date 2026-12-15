## Question
Can random points give the value of π?

## Idea
The chance a point lands in the quarter circle equals its area over the square’s, π/4.

## Relations
- π ≈ 4 N_in/N
- error ∝ 1/√N

## Common misconception
“The error falls with every new point.” It fluctuates and falls only on average.

## Check yourself
? To halve the error, N must grow?
= Four times.
? Do two runs give the same answer?
= Usually not.

## Limits of the model
- The estimate π = 4·(points inside the quarter circle)/N uses uniform points from the browser's Math.random; every run gives a different random result. Only the last 20 thousand points are drawn although all N points are counted, and the simulation stops at 10⁶ points.
- The error chart is one run and can lie above or below the 1.6/√N guide; this guide is the typical standard deviation of the estimate, not a guaranteed bound. Convergence with √N is slow: one more decimal digit needs about 100 times more points.
- The method is for learning the Monte Carlo idea, not an efficient way to estimate π; and a point on the circle boundary (x²+y²=1) counts as inside.

## Further reading
Any probability textbook: “The law of large numbers”

