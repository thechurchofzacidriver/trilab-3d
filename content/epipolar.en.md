## Question
Having seen a point in the first picture, where should we look for it in the second?

## Idea
The point X and the two camera centres span a plane (the epipolar plane). That plane cuts each image in a line. So the match of x₁ lies on a line l₂ in the second image, and a two-dimensional search becomes one-dimensional. All epipolar lines pass through the epipole, the image of the other camera centre. The fundamental matrix F writes this relation for pixels.

## Relations
- x̃₂ᵀ F x̃₁ = 0 and l₂ = F x̃₁ (homogeneous coordinates)
- With X₂ = R X₁ + t: the essential matrix is E = [t]ₓR and F = K₂⁻ᵀ E K₁⁻¹
- rank F = 2 and F is defined up to scale: 7 degrees of freedom
- Eight-point method: one linear equation per match; shift and scale the coordinates before solving (Hartley normalisation)

## Common misconception
“F gives the matching point.” It gives only a line; where the point sits on it depends on the depth of X.

## Check yourself
? For two parallel cameras displaced only sideways, what do the epipolar lines look like?
= Horizontal and at the same height (v₂ = v₁); the epipoles are at infinity.
? If the second camera only rotates about its own centre, what happens to F?
= t = 0, so E = 0 and there is no epipolar geometry; the two images are related by a homography.

## Limits of the model
- The cameras are pinholes without lens distortion: f = 500 px, a 640×480 image, pixel origin at the top-left corner. The second camera turns only about the vertical axis.
- Every match is correct and carries only Gaussian noise; wrong matches (outliers) and RANSAC are not modelled.
- F is estimated with the linear eight-point method from 24 matches, without non-linear refinement; the error is the median of 15 noise draws, measured on 40 separate noise-free points. The numbers belong to this scene.

## Further reading
Hartley & Zisserman, Multiple View Geometry in Computer Vision (2nd ed., 2004); R. Hartley, “In Defense of the Eight-Point Algorithm”, IEEE TPAMI 19(6), 1997
