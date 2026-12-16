## Question
Can a scene be built with no neural network, from blobs that find their own place and shape?

## Idea
The scene is a set of Gaussians. For each camera the image centre and width of every Gaussian follow from the linearised perspective (Jacobian J); the Gaussians are then blended in depth order. Everything has a derivative, so the image error corrects position, size, angle, colour and opacity. “Split and prune” removes nearly transparent Gaussians and doubles those under the most pull. The Gaussians gather mostly on the disc boundaries, because the inside of an opaque body appears in no picture.

## Relation
- σ²_u = J Σ Jᵀ + 0.25 (the second term is a one-pixel filter)
- αᵢ(u) = oᵢ e^(−(u−μᵢ)²/2σ²ᵢ)
- C(u) = Σ cᵢ αᵢ Π_{j<i}(1 − αⱼ), near to far
- Σ = R diag(s₁², s₂²) Rᵀ, so it always stays valid

## Common misconception
“More Gaussians always give a more correct scene.” The training pictures improve, but with few cameras a new angle can stay very poor.

## Check yourself
? What is the main difference from NeRF?
= A NeRF is an implicit function held in network weights; here the scene is an explicit list of shapes that can be seen and edited.
? Why does depth order matter?
= Alpha blending does not commute: a nearer Gaussian reduces the share of those behind it.

## Limits of the model
- The world is 2D and the images are 1D; the original method is 3D and has view-dependent colour (spherical harmonics), which is not needed here with non-reflecting surfaces.
- Each Gaussian is projected with a linear perspective approximation and sorted by the depth of its centre, the same approximation as the original.
- The start is random (not an SfM point cloud) and the splitting rule is simpler than in the paper; results depend on the start and the count.

## Further reading
B. Kerbl, G. Kopanas, T. Leimkühler, G. Drettakis, “3D Gaussian Splatting for Real-Time Radiance Field Rendering”, ACM Transactions on Graphics 42(4), 2023
