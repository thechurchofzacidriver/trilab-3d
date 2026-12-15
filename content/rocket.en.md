## Question
Why is most of a rocket's mass fuel if it is to reach orbit?

## Idea
A rocket accelerates by throwing mass backwards. The gain in speed depends on the exhaust speed and the logarithm of the mass ratio, so the mass needed grows exponentially with the Δv required. While burning, gravity also takes speed away (gravity loss).

## Relations
- Δv = I_sp·g₀·ln(m₀/m_f)
- ṁ = F/(I_sp·g₀)
- TWR = F/(m₀·g₀)

## Common misconception
“A rocket pushes against the air or the ground.” It works in a vacuum too; thrust comes from the momentum of the exhaust.

## Check yourself
? If the final mass is halved, does Δv double?
= No; it only gains ve·ln 2.
? What happens if TWR is below 1?
= The rocket stays on the pad.

## Limits of the model
- The launch is vertical and air drag, Earth's rotation, nozzle back-pressure and staging are not included, so speed and apogee differ from a real rocket that has drag.
- Gravity varies as g₀(R/(R+h))² and the path is integrated with RK4; the simulation stops at a height of 1000 km.
- Exhaust speed and thrust are constant and the mass falls linearly during the burn.

## Further reading
Sutton & Biblarz, Rocket Propulsion Elements, chapter on the rocket equation
