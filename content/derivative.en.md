## Question
How does a speedometer know the speed “right now”?

## Idea
The average rate of change is the slope of a secant. As the interval shrinks to zero it becomes the instantaneous rate, the slope of the tangent.

## Relations
- f′(x) = lim (f(x+h) − f(x))/h

## Common misconception
“We set h to zero.” h tends to zero; dividing by zero is undefined.

## Check yourself
? Derivative of x²/4 at x=2?
= One.
? What is the derivative at a peak?
= Zero.

## Limits of the model
- Only four smooth, everywhere-differentiable sample functions are available (sin x, x²/4, x³/8−x, e^(x/2)) and the exact derivative is written separately for each; sharp or discontinuous points (such as |x|) cannot be seen.
- The secant slope is the forward difference (f(x+h)−f(x))/h. The smallest h is 0.01, so “h → 0” never reaches the limit and the error stays small but non-zero; this shows convergence and does not compute a limit.
- The graph is drawn on x∈[−4, 4], and the function is clipped to [−5, 5] for display and the derivative chart to [−6, 6]; the secant and tangent segments extend only 2 units each way.

## Further reading
Any calculus textbook: “The derivative”

