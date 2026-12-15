## Question
How does a video game rotate and stretch a shape?

## Idea
Every 2×2 matrix is a linear transformation. Its columns give the new places of î and ĵ, and the rest of the plane is built from those two.

## Relations
- det A: area scale factor (negative means orientation flips)
- Av = λv

## Common misconception
“Every matrix has a real eigenvector.” A 90° rotation has none.

## Check yourself
? What does det=0 mean?
= The plane collapses onto a line or point.
? What does an eigenvector do under the transformation?
= It stays on its own line.

## Limits of the model
- Only real 2×2 matrices and plane transformations with entries between −2 and 2 (step 0.1) are available; the grid is drawn only from −4 to 4.
- The “from identity to A” animation moves the entries linearly from the identity matrix to A rather than along the true path of the transformation. For a 90° rotation, for example, the in-between states are not pure rotations and the square shrinks (det=0.5 halfway).
- Real eigenvalues are shown; for a matrix with complex eigenvalues (such as a rotation) there is no real eigenvector and only the trace and determinant appear. For non-diagonalisable matrices (such as a shear) two identical eigenvectors are drawn although only one independent direction exists.

## Further reading
Any linear algebra textbook: linear transformations and eigenvalues

