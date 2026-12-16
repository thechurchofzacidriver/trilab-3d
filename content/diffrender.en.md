## Question
Can the difference between two images tell us which way to move the vertices of a shape?

## Idea
An ordinary rasteriser gives each pixel 0 or 1. A small vertex move changes no pixel (until it jumps), so the gradient is zero almost everywhere. A soft rasteriser makes the coverage of a pixel a continuous function of its distance to the edge; the image error then has a derivative and the vertices can follow it.

## Relation
- α(p) = sigmoid(d(p)/τ); d is the signed distance to the edge (positive inside)
- E = Σ (α − α*)² / A; A is the target area in pixels
- For the closest point q on edge ab with parameter t: ∂|p−q|/∂a = −(1−t) n and ∂|p−q|/∂b = −t n
- The vertices are updated with Adam

## Common misconception
“The softer the edge, the better.” A large τ carries the gradient further, but the minimum of the soft error no longer coincides with the hard target triangle.

## Check yourself
? Why does the hard rasteriser not move?
= Its output is a step function of the vertices; the derivative is zero almost everywhere, so the gradient points nowhere.
? Why does the gradient matter only near edges?
= Far from an edge the sigmoid is saturated (0 or 1) and α(1−α) is almost zero.

## Limits of the model
- A single flat, one-colour triangle; no depth, occlusion between surfaces, lighting or texture.
- The softening is a sigmoid of distance; other differentiable renderers use other methods (for example edge sampling).
- With a large τ the final estimate is biased, because the target is hard and the output is soft.

## Further reading
S. Liu, T. Li, W. Chen, H. Li, “Soft Rasterizer: A Differentiable Renderer for Image-based 3D Reasoning”, ICCV 2019
