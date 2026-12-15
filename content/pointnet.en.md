## Question
Why does the order of points in a point-cloud file not matter, yet rotating the cloud changes the feature?

## Idea
PointNet maps each point separately to a feature vector with one shared MLP, then takes the maximum over all points for every channel. A maximum does not depend on order, so the output is permutation-invariant. Each channel depends only on the point that holds its maximum; these are the critical points, and deleting all the others leaves the output unchanged. Rotation changes each point's coordinates, and the MLP is not invariant to that.

## Relations
- f(X) = maxᵢ h(xᵢ) per channel, with h the shared MLP
- f(π(X)) = f(X) for every permutation π
- The number of critical points is at most the number of channels
- f(RX) ≠ f(X) in general

## Common misconception
“Permutation invariance means rotation invariance.” The two are unrelated; a rotation changes the input coordinates themselves.

## Check yourself
? Feed a random permutation. What is the largest change over the 32 channels?
= Exactly zero, because the maximum is taken over the same set of values.
? Can two different clouds have the same feature?
= Yes; in this scene only 21 of the 128 points are critical, and those alone give exactly the same feature.

## Limits of the model
- The weights are random and fixed, not trained; you see the max-pool structure, not the quality of a trained network.
- A real PointNet has a T-Net and up to 1024 channels; here there are only two layers and 32 channels.
- In practice rotation robustness comes from data augmentation or alignment of the cloud; here only the feature change under rotation is shown.
- The N² pairs for full attention are only a count; real running time depends on the architecture and hardware.

## Further reading
Qi, Su, Mo & Guibas, PointNet: Deep Learning on Point Sets for 3D Classification and Segmentation (CVPR 2017)
