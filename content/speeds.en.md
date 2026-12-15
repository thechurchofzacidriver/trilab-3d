## Question
Why does the speed the pilot reads differ from the aircraft's true speed?

## Idea
The airspeed indicator really measures dynamic pressure. In thinner air the same pressure needs a higher true speed, so TAS grows larger than EAS and CAS. Mach number is TAS divided by the local speed of sound.

## Relations
- EAS = TAS·√(ρ/ρ₀)
- M = TAS/a
- CAS = a₀·√{5[(q_c/p₀ + 1)^(2/7) − 1]}, where q_c comes from the pitot tube and the compressible relation (Rayleigh's formula above Mach 1)

## Common misconception
“The airspeed indicator shows speed over the ground.” It does not; it shows speed through the air, based on pitot pressure.

## Check yourself
? At sea level on a standard day, how are CAS and TAS related?
= They are equal (below Mach 1).
? At high altitude, for the same TAS, which is smaller, EAS or CAS?
= EAS; CAS is slightly larger than EAS because of the compressibility correction.

## Limits of the model
- Instrument error and pitot position error are ignored; CAS is an ideal value.
- There is no wind; every speed is relative to the air, not to the ground.
- The Mach cone is only an illustration with half-angle arcsin(1/M); real shock waves and wave drag are not modelled.

## Further reading
Anderson, Introduction to Flight, section on airspeed measurement
