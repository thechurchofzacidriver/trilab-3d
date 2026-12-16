## Question
How many numbers say where a planet is and what orbit it follows?

## Idea
Position and velocity in three dimensions are six numbers. Six orbital elements carry the same information: a and e give size and shape, i and Ω the orientation of the plane, ω the direction of the ellipse in it, and ν the place of the body. In two-body motion the first five stay fixed and only ν changes.

## Relations
- r = a(1−e²)/(1+e cos ν)
- h = r × v , cos i = h_z/|h|
- n = ẑ × h , Ω = atan2(n_y, n_x)
- T = 2π√(a³/GM☉)

## Common misconception
“Every orbit has all six elements.” An orbit lying in the reference plane has no node, so Ω is undefined; a circle has no periapsis, so ω and ν are undefined. Combined angles are used instead.

## Check yourself
? Does changing Ω change the speed?
= No; Ω only turns the whole orbit.
? What does an inclination above 90° mean?
= The body goes round against the reference direction (retrograde orbit).

## Limits of the model
- Two-body only: no other planets, no oblateness, no relativity; real elements drift slowly.
- μ = GM☉ and the planet’s mass is neglected; Jupiter’s period comes out about 2 days long.
- Planet elements are JPL approximate values at J2000 (for Earth, the Earth–Moon barycentre with zero inclination); not good enough for precise observing.
- Elliptic orbits only (e up to 0.9); no parabolas or hyperbolas. Balls are not to scale and every orbit is fitted to the view.

## Further reading
Any orbital mechanics text: “Orbital elements”; JPL, Approximate Positions of the Planets
