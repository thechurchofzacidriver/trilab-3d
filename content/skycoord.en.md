## Question
For a star with given right ascension and declination, what are its altitude and azimuth from my city, and when does it rise?

## Idea
Right ascension and declination are like longitude and latitude on the celestial sphere and turn with the stars. The hour angle (local sidereal time minus right ascension) tells how far the star is past the meridian. With the observer’s latitude, the hour angle and the declination, altitude and azimuth follow.

## Relations
- sin h = sin φ sin δ + cos φ cos δ cos H
- H = LST − α , LST = GMST + λ
- cos H₀ = −tan φ tan δ (rising and setting)
- GMST ≈ 280.46 + 360.9856 (JD − 2451545) degrees

## Common misconception
“A star rises exactly 24 hours later each day.” No; about 4 minutes earlier each day, because the sidereal day is 23 h 56 min.

## Check yourself
? About how high is Polaris?
= Nearly equal to the observer’s latitude.
? Which stars never set?
= Those whose declination exceeds 90° minus the observer’s latitude (in the northern hemisphere).

## Limits of the model
- Atmospheric refraction is ignored; near the horizon a star appears up to about half a degree higher.
- Right ascension and declination are held fixed: precession, proper motion and parallax are not included.
- Sidereal time comes from the simple mean formula (GMST) and treats UTC as UT1; the error is under a second of time. The “Right now” button uses your device clock.
- Latitude is a plain angle; the difference between geocentric and geodetic latitude (up to about 0.2°) is ignored.

## Further reading
Any spherical-astronomy text: “Coordinate systems”
