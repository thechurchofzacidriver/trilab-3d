## Question
Why does "rotate, then translate" not give the same result as "translate, then rotate"?

## Idea
A rigid transform preserves distances and is built from a rotation R and a translation t. R is an orthogonal matrix with determinant +1. Matrix products do not commute, so Rp + t differs from R(p + t) = Rp + Rt. A unit quaternion writes the same rotation with four numbers, and q and −q are the same rotation.

## Relations
- Rotate first: p′ = Rp + t; translate first: p′ = R(p + t)
- The gap between the two orders is (I − R)t, of size 2|t⊥|·sin(|θ|/2) (t⊥ is the part of t perpendicular to the axis)
- R ∈ SO(3) means RᵀR = I and det R = +1; the angle comes from θ = arccos((tr R − 1)/2)
- q = (cos θ/2, n·sin θ/2) for a rotation about the unit axis n

## Common misconception
“You can rotate and translate in either order.” The result agrees only when t is parallel to the rotation axis or θ is a multiple of 360°.

## Check yourself
? Rotate the point (1, 2, 1) by 90 degrees about Z and then translate by (2, 0, 0). What results, and what if the order is swapped?
= Rotate first: (0, 1, 1). Translate first: (−2, 3, 1).
? When do the two orders agree?
= When the part of t perpendicular to the axis is zero, that is, when t is parallel to the axis.

## Limits of the model
- Only rigid transforms are modelled; scaling, shear and reflection (det = −1) are absent.
- Rotation is about four fixed axes, so Euler angles and gimbal lock do not appear.
- The point p is fixed at (1, 2, 1); coordinates carry no physical unit and the "object" is only an axis triad with one point.
- Close to 180° the arccos formula for the angle from the trace becomes ill-conditioned and loses accuracy.

## Further reading
Hartley & Zisserman, Multiple View Geometry in Computer Vision (2nd ed., 2004); J. B. Kuipers, Quaternions and Rotation Sequences (1999)
