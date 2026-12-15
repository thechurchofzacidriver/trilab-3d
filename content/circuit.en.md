## Question
How does a radio receiver pick one station out of many?

## Idea
A capacitor stores energy in an electric field and a coil in a magnetic field. Energy swings between them while resistance turns it into heat.

## Relations
- ω₀ = 1/√(LC)
- ζ = (R/2)√(C/L)
- V_R + V_L + V_C = V

## Common misconception
“The resistor uses up current.” Current is the same everywhere in a series loop; it is energy that is converted.

## Check yourself
? With small R and a battery, what does V_C do?
= It oscillates around the battery voltage and settles.
? When is the current largest?
= When the source frequency equals f₀.

## Limits of the model
- A series RLC circuit with ideal components and no coil resistance, stray capacitance, core saturation or skin effect. The equation is solved with RK4 at a step of at most 0.002 s. R, L and C are larger than usual components so the oscillation can be seen by eye.
- “Off” sets the source to 0 V and does not open the circuit; like a short circuit, the capacitor and inductor discharge through R. The DC source is a 10 V step from time zero and the AC source is a 10 V sine.
- The damping ratio ζ = (R/2)√(C/L) and f₀ = 1/(2π√(LC)) are theoretical. The motion of the yellow dots (∝ current) and the resistor glow (∝ i²R) are scaled for display, not real power.

## Further reading
Halliday, Resnick & Krane, Physics: the circuits and electromagnetic oscillation chapters

