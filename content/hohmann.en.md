## Question
Why does a craft heading for Mars not simply aim at it, and what is the cheapest route?

## Idea
The craft starts with the Earth’s own orbital speed. A small push along its motion puts it on an ellipse whose near point touches the Earth’s orbit and whose far point touches the target orbit; half a turn later a second push circularises it there. This costs the least fuel of all two-burn transfers.

## Relations
- a_t = (r₁ + r₂)/2
- v = √(μ(2/r − 1/a))
- Δv₁ = |v_ellipse(r₁) − v_circ(r₁)| , Δv₂ = |v_circ(r₂) − v_ellipse(r₂)|
- t = π √(a_t³/μ)

## Common misconception
“To reach an outer planet you aim at it.” No; you speed up along your orbit and raise the ellipse out to the target orbit. The target meets the craft half a turn later.

## Check yourself
? What is the semi-major axis of the transfer ellipse?
= The mean of the two orbital radii.
? About how long does an Earth–Mars transfer take?
= About 259 days, with a total Δv near 5.6 km/s relative to the Sun.

## Limits of the model
- The planets’ orbits are taken as circular and coplanar. Mars has an eccentricity near 0.09 and an inclination of about 1.9°, so real Δv and times differ from the model by a few percent.
- The engine fires in an instant. A real engine burns for minutes and part of its work fights gravity.
- Only the star’s gravity is counted. The Δv values are relative to the Sun and leave out leaving the Earth’s gravity well or entering orbit at the target.
- Planet phasing (the launch window) is not modelled; the target is assumed to be in the right place.

## Further reading
Any orbital-mechanics text: “Two-impulse transfers”
