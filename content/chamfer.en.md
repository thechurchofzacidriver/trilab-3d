## Question
Why can one wrong point multiply the Chamfer distance while the F-score hardly moves?

## Idea
Chamfer is the mean squared distance from each point to the nearest point of the other set, in both directions. Because the distance is squared, a point at distance D adds about D² to the sum. The F-score only counts how many points lie within the threshold τ, so that same point lowers precision by just one part in N + 1.

## Relations
- CD(X, Y) = (1/|X|)·Σₓ min‖x − y‖² + (1/|Y|)·Σᵧ min‖y − x‖²
- If every other point matches exactly and one outlier sits at distance D: CD = D²/(N + 1)
- P = N/(N + 1), R = 1 and F = 2PR/(P + R)

## Common misconception
“A lower Chamfer means the whole surface is better.” One outlier can ruin Chamfer while 99% of the surface is exactly right.

## Check yourself
? With N = 200, s = 0 and D = 5, what is the Chamfer distance?
= 25/201 ≈ 0.124.
? In that case, what is the F-score at τ = 0.2?
= P = 200/201 and R = 1, so F ≈ 0.9975.

## Limits of the model
- The truth is a 200-point sphere and the prediction a shifted copy; the errors of real networks are more complex.
- The formula D²/(N + 1) is exact only when every other point matches exactly (s = 0); with a shift it is an approximation.
- The outlier sits along the outward normal of one surface point so that its nearest neighbour is known.
- Papers sometimes use plain distance or average the two directions instead of summing squares, so numbers are not directly comparable between papers.

## Further reading
Fan, Su & Guibas, A point set generation network for 3D object reconstruction from a single image (CVPR 2017); Tatarchenko et al., What do single-view 3D reconstruction networks learn? (CVPR 2019)
