## Question
How does a regular shape emerge from small accidents?

## Idea
Each ball makes several independent random choices in a row. The number of “rights” is binomial and approaches a normal curve as rows are added.

## Relations
- P(k) = C(n,k) pᵏ(1−p)ⁿ⁻ᵏ
- μ = np
- σ = √(np(1−p))

## Common misconception
“After several lefts, a right is due.” Each bounce is independent of the last.

## Check yourself
? With n=10 and p=0.5, what is the mean?
= Five.
? Why are the middle bins fuller?
= More paths lead there.

## Limits of the model
- Each ball independently goes right with probability p at every row; physical collisions with pegs, ball size and friction are not simulated, so the result is always binomial B(n,p) and the animation path is only a picture of that random choice.
- The number of rows is between 4 and 14. The normal approximation (central limit theorem) is weak for small n or p near 0 or 1, and the binomial shape stays skewed. Randomness comes from the browser's Math.random, not a generator with guaranteed statistical quality.
- The standard deviation of the observed data is computed with division by N and compared with the theoretical √(np(1−p)); for small N sampling fluctuations are large, and column heights are scaled by the larger of the theoretical or observed maximum.

## Further reading
Any probability textbook: “The binomial distribution”

