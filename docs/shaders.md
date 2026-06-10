# Solar System Scrollytelling - Shader Library

This document outlines the mathematics and GLSL algorithms used to procedurally render celestial bodies in real time.

## 1. Sun Convection Shader (`SunShader`)
Bubbling plasma granulation is computed procedurally using a combination of dynamic 3D Simplex noise layers:
- **Convective Cells**: Two noise coordinate layers scroll in opposite directions, blended over time to simulate plasma convection cells.
- **Coronal Glow**: A Fresnel edge calculation determines the rim brightness:
  $$I_{\text{fresnel}} = (1.0 - \vec{N} \cdot \vec{V})^{2.5}$$
  This is added as an emissive overlay to produce a bright glowing outer star corona.

## 2. Atmospheric Rayleigh Scattering (`AtmosphereShader`)
Rayleigh scattering is approximated using a Fresnel term that glows brightly at extreme grazing angles relative to the camera look direction:
- The vertex shader computes the normal ($\vec{N}$) and the camera view vector ($\vec{V}$).
- The fragment shader computes intensity:
  $$\text{Intensity} = (1.0 - \max(\vec{N} \cdot \vec{V}, 0.0))^{3.0} \times \text{thickness}$$
- This creates the visual effect of a delicate glowing atmospheric envelope surrounding Earth (cyan) and Mars (orange-red).

## 3. Earth Day/Night Terminator (`PlanetShader`)
The Earth shader dynamically transitions between daytime terrain and golden night city lights:
- **Illumination Angle**: Evaluates the dot product between the surface world normal ($\vec{N}$) and the vector pointing to the Sun ($\vec{L}$):
  $$I_{\text{diffuse}} = \vec{N} \cdot \vec{L}$$
- **Day/Night Blend**: A smooth terminator mask is created using a smoothstep:
  $$\text{Mask}_{\text{terminator}} = \text{smoothstep}(-0.2, 0.1, I_{\text{diffuse}})$$
- **City Lights**: When $\text{Mask}_{\text{terminator}}$ approaches $0.0$ (shadow side), a high-frequency grid noise function lights up golden pixels on land areas representing cities.

## 4. Saturn Rings Shader (`RingShader`)
Saturn's rings are rendered onto flat geometry:
- Radial distance ($r = \sqrt{x^2 + y^2}$) is computed in local space.
- A high-frequency sine wave maps the distance to alternating translucent bands, simulating gaps and concentric ice ring density:
  $$\text{Density} = \sin(r \times 120.0) \times 0.5 + 0.5$$
- Transparency is modulated by noise values to mimic particulate dust scattering.
