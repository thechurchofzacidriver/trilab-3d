## Question
Why does a stereo pair suddenly become inaccurate for distant objects?

## Idea
For two parallel cameras, the disparity d = u_L − u_R is inversely proportional to depth: the farther the object, the smaller d. Since Z = fB/d, a one-pixel error in a small d makes a large depth error, and that error grows roughly with the square of the distance.

## Relations
- u_L = f(X + B/2)/Z and u_R = f(X − B/2)/Z, so d = fB/Z
- Z = fB/d and X = u_L·Z/f − B/2
- A δ-pixel error in d gives ΔZ ≈ Z²·δ/(fB) (exactly fB/(d + δ) − Z)

## Common misconception
“Disparity is depth.” They are inversely related: halve d and Z doubles.

## Check yourself
? With f = 800 px, B = 0.12 m and d = 24 px, what is the depth, and with d = 12 px?
= 4 m and 8 m.
? By how much does a 1 px error change the depth at Z = 4 m?
= About 0.16 m (exactly 4 − 3.84); the linear formula gives 0.167.

## Limits of the model
- The cameras are parallel and distortion-free; real lens distortion and misalignment add further error.
- The error δ is a constant you choose; in practice it comes from pixel matching and depends on image texture.
- The lateral axis is stretched ×3 and the depth axis ×0.6, so the ray angles on screen are not true.
- The image is assumed 1280 px wide with its centre at u = 0; a point outside the frame is still computed, but its marker sticks to the strip edge.

## Further reading
Hartley & Zisserman, Multiple View Geometry in Computer Vision (2nd ed., 2004); R. Szeliski, Computer Vision: Algorithms and Applications (2nd ed., 2022)
