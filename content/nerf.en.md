## Question
How can a few photographs give the picture from an angle that was never photographed?

## Idea
A NeRF treats the scene as a function giving density and colour at every point, and stores that function in a neural network. Each pixel is made by sampling along its ray and blending the samples. The blend is differentiable, so the gap between the pixel and the real photograph corrects the network weights. Raw (x, y) inputs learn sharp detail poorly; positional encoding adds sines and cosines of several frequencies. Holes or irregular interiors are expected: no camera sees inside an opaque body, so no data determines it.

## Relation
- C(r) = Σ Tᵢ αᵢ cᵢ, αᵢ = 1 − e^(−σᵢδ), Tᵢ = Π_{j<i}(1 − αⱼ)
- γ(p) = (p, sin(2ᵏπp/2), cos(2ᵏπp/2)) for k = 0…L−1
- Loss = mean ‖C(r) − C*(r)‖² over random rays
- PSNR = −10 log₁₀ MSE (colours between 0 and 1)

## Common misconception
“A high PSNR on the training pictures means the scene is reconstructed.” With few cameras the network reproduces them almost perfectly yet fails from a new angle.

## Check yourself
? What happens with L = 0?
= The network sees only (x, y) and the edges stay blurred.
? Why is a very large L not always better?
= High frequencies let the network invent patterns between cameras; the unseen PSNR can drop.

## Limits of the model
- The world is 2D and the images are 1D (48 pixels); the principle is the same but the original NeRF is 3D.
- Surfaces look the same from every angle (no reflections), so the view direction is not a network input.
- The network is small enough to run live (two layers of 32, 32 samples per ray) and has no coarse-to-fine sampling.

## Further reading
B. Mildenhall et al., “NeRF: Representing Scenes as Neural Radiance Fields for View Synthesis”, ECCV 2020
