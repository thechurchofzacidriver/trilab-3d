## Question
What is the slowest speed an aeroplane can fly at, and why does drag have a minimum?

## Idea
In level flight lift must equal weight (nW in a manoeuvre). As speed falls the required CL rises until it reaches CLmax and the wing stalls. Drag has two parts: parasite drag, which grows with V², and induced drag, which grows as speed falls.

## Relations
- L = nW = ½ρV²S·C_L
- C_D = C_D0 + C_L²/(π·AR·e)
- V_stall = √(2nW/(ρ·S·C_Lmax))
- (L/D)max = 1/(2√(C_D0·k)) with k = 1/(π·AR·e)

## Common misconception
“Stall speed is a fixed number.” It changes with weight, load factor and air density.

## Check yourself
? At the minimum-drag speed, how do parasite and induced drag compare?
= They are equal.
? If n goes from 1 to 2, by what factor does the stall speed grow?
= √2.

## Limits of the model
- The drag polar is parabolic with a fixed Oswald factor of 0.8; the change of CD0 with Mach number, shock waves and ground effect are not modelled, so it is not accurate above about Mach 0.7.
- Steady level flight is assumed; angle of attack and the dynamics of flow separation appear only as the CLmax threshold.
- Thrust is set equal to drag; propeller or engine efficiency and the change of mass with fuel are not included.

## Further reading
Anderson, Aircraft Performance and Design, chapter on drag and the drag polar
