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
Ball motion is illustrative; collision physics is not computed.

## Further reading
Any probability textbook: “The binomial distribution”

