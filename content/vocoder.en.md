## How a Channel Vocoder Works
A channel vocoder combines two signals: a modulator (such as speech or a periodic engine cycle) and a carrier (a harmonically rich sawtooth wave). Both pass through matched bandpass filters. The measured energy of each modulator band shapes the gain of the corresponding carrier band.

? Why not use a sine wave as the carrier?
= A sine wave contains only one frequency, so almost every filter band would receive zero energy. A sawtooth wave supplies dense harmonics across the entire spectrum.

## The Physics of Each Bar: Quality Factor Q
Every bandpass filter obeys the same damped-driven harmonic oscillator equation. The quality factor Q = fᵢ / Δf controls how narrow and resonant each band is.

- At low Q (around 3), bands overlap broadly, yielding a warm, soft spectrum.
- At high Q (above 20), each band rings like glass or metal, producing the classic robotic vocoder timbre.

## Offline Modulators (No Mic Required)
When running offline (`file://`) without microphone permissions, three built-in synthetic modulators drive the same filterbank: Engine / pulse (cyclic harmonic sweep), Vowel formants (smooth A-E-I-O-U morph), and Coloured noise (ideal for inspecting Q).

## Limits of the model
- Band energy is measured by filters only in microphone mode. The engine, vowel and noise modes compute each band envelope from a synthetic formula.
- The filterbank has at most 12 bands (120 to 4200 Hz before formant shift), so resynthesised speech is hard to understand.
- Each band is a second-order (biquad) filter and neighbouring bands overlap. Bar heights are illustrative, not calibrated decibels.
