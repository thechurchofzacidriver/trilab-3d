## Question
If the corresponding points of two scans are unknown, how do we lay one on the other?

## Idea
ICP assumes each source point corresponds to its nearest target point, finds the best rigid motion for those matches, and repeats. The error falls at every iteration, but only down to a local minimum, so starting near the answer matters.

## Relations
- H = Σ (pᵢ − p̄)(qᵢ − q̄)ᵀ and t = q̄ − R·p̄
- Horn: R is the quaternion given by the eigenvector of the largest eigenvalue of a 4×4 matrix built from H
- Equivalent SVD form: if H = UΣVᵀ then R = V·diag(1, 1, det(VUᵀ))·Uᵀ
- Goal: minimise Σ ‖R·pᵢ + t − qᵢ‖²

## Common misconception
“ICP always finds the right answer.” In this scene it does from a 55° start, but from 60° it stays in a local minimum with about 26.6° error.

## Check yourself
? If the matches are known, how many iterations are needed?
= One; Horn's formula or the SVD gives the optimal motion directly.
? If the data are mirrored, what is the risk of the plain SVD?
= It can return a matrix with det = −1 (a reflection); the sign of the last column must be fixed. Horn's method always returns a proper rotation.

## Limits of the model
- Matches come from an exhaustive O(N²) search; real clouds use a k-d tree.
- Source and target are exactly the same 70 points; real scans overlap only partly and contain outliers that break plain ICP.
- The 60° threshold depends on this body and this rotation axis and is not a general rule.
- Noise is added uniformly to the source; the final RMSE settles at that noise level instead of reaching zero.

## Further reading
Besl & McKay, A method for registration of 3-D shapes (IEEE TPAMI, 1992); B. K. P. Horn, Closed-form solution of absolute orientation using unit quaternions (JOSA A, 1987); W. Kabsch (Acta Cryst. A, 1976)
