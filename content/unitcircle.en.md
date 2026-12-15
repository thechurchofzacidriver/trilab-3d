## Question
Why do waves, wheels and triangles lead to the same function?

## Idea
On a circle of radius one, the point at angle θ has coordinates cos θ and sin θ. As it turns, these values trace waves.

## Relations
- sin²θ + cos²θ = 1
- The period of sin(ωθ) is 2π/ω

## Common misconception
“Sine is only for angles of right triangles.” The circle defines it for every angle.

## Check yourself
? What is sin 150°?
= One half.
? Where is cos θ negative?
= In the second and third quadrants.

## Limits of the model
- With the default values (A=1, ω=1, φ=0) the point on the wave has the same height as the point on the circle. When you change A, ω or φ the curve becomes A·sin(ωθ+φ) and the joining line links the circle point to a different wave point; they are no longer at the same height.
- ω takes only the integer values 1 to 3 and φ moves in 15° steps; the wave is drawn for θ ∈ [0, 2π]. tan θ is written as “—” within about 0.6° of 90° and 270° (|cos θ| < 0.01), even though the true value is very large.
- The values are computed with the browser's Math.sin and Math.cos (double-precision floating point) and shown to a few digits; angles are shown in degrees and radians, and exact values such as √2/2 are not shown symbolically.

## Further reading
Any trigonometry textbook: “Circular functions”

