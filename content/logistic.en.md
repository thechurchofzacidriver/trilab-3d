## Question
Can a one-line formula produce chaos?

## Idea
x is a relative population. As r grows the period doubles until the behaviour turns chaotic.

## Relations
- xₙ₊₁ = r·xₙ(1−xₙ)
- λ>0: chaos

## Common misconception
“After chaos starts there is no more order.” There are orderly windows.

## Check yourself
? What period does r=3.2 give?
= Two.
? Where is the period-three window?
= Around r=3.83.

## Limits of the model
- The bifurcation diagram uses 700 values of r between 2.5 and 4 (spacing about 0.0021) and 90 points after 300 transient iterations; periodic windows narrower than this spacing may not show.
- The Lyapunov exponent is estimated as the mean of ln|r(1−2x)| over 2000 iterations after 1000 transient ones and is a finite-time number; near bifurcations and the accumulation point (r≈3.57) its sign is not reliable.
- The orbit period is detected with tolerance 10⁻⁵ over 64 iterations and only up to period 32; near bifurcations (critical slowing down) or for longer periods the result is “chaos/long”, not a definite classification.
- This is a one-variable discrete map: no age structure, noise or space, and the result depends on discrete generations.

## Further reading
R. May, Nature (1976)

