## Question
Can a system with exact laws be unpredictable?

## Idea
The double pendulum is deterministic, yet at high energy a tiny initial difference grows quickly.

## Relations
- The equations follow from the Lagrangian L = T − V

## Common misconception
“Chaos means randomness.” The laws are not random.

## Check yourself
? What must be conserved?
= Mechanical energy.
? Behaviour at small amplitude?
= Regular.

## Limits of the model
- Two massless rods and two point masses moving in one plane are assumed. The equations are solved with RK4 at step 0.004 and the energy drift is shown in the panel; without damping it is small but not zero.
- “Damping” is not physical pivot friction: each step multiplies the velocities by (1−damping×0.004). The reference energy is reset when mass, length or g change and at every kick, so the drift afterwards is measured from the new reference.
- At most 40 steps (0.16 s of simulated time) are taken per frame; on a very slow device the simulation falls behind real time.
- The twin differs by 0.001 rad in θ₁. Since the motion is chaotic, how fast the paths separate depends on the initial values and the numerical step, and the notes are decorative.

## Further reading
Halliday, Resnick & Krane, Physics: the oscillation chapter

