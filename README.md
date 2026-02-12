# 🌌 SOLARAPHA - Personal Galaxy Simulator

A 3D spacewave/citywave-inspired space simulator where you can create your own solar system with realistic orbital mechanics.

## Features

✨ **3D Solar System with Realistic Physics**
- Full 3D rendering with Three.js and WebGL
- Realistic elliptical orbital mechanics
- Multiple body types with distinct characteristics
- Moon system with orbital dynamics
- Multi-star support with gravitational influence

🪐 **Celestial Body Types**
- **Rocky World**: Small terrestrial planets (Mars-like)
- **Super Earth**: Large terrestrial planets (Earth-like)
- **Ice Giant**: Medium gas planets (Neptune-like)
- **Gas Giant**: Massive gas planets (Jupiter-like)
- **Star**: Self-luminous stellar bodies with point lights

🌙 **Moon System**
- Add moons to any planet or gas giant
- Moons orbit their parent body
- Customizable scale and appearance
- Name each moon individually

🎨 **Spacewave Aesthetic**
- Dark synthwave-inspired color scheme
- Neon cyan, magenta, purple, and pink accents
- Glowing effects and PBR materials
- 3D starfield with colorful stars
- Pulsating stars with dynamic lighting

💫 **Interactive Camera Controls**
- **Left-drag / 1-finger**: Orbit around the system
- **Right-drag / 2-finger**: Pan the camera
- **Scroll / Pinch**: Zoom in and out (50-3000 units)
- **Spacebar**: Pause/resume orbital animation
- **Click/Tap**: Select body to view details
- Hover over bodies to see quick info
- Recenter view button

⚙️ **Customization Options**
- **Scale**: Adjust body size from 0.5x to 3.0x
- **Orbit Type**: Circular, Elliptical, or Eccentric
- **Orbit Distance**: Close, Medium, or Far
- **Color**: Auto-generated or custom colors
- **Body Type**: 5 different celestial body types

## How to Use

1. **Open the Simulator**
   - Open `index.html` in your web browser
   - No build tools or server required!

2. **Spawn a Body**
   - Click the "+ ADD BODY" button
   - Select body type (Rocky World, Super Earth, Ice Giant, Gas Giant, or Star)
   - Enter a name
   - Adjust scale with slider
   - Choose orbit type and distance
   - Optionally override color (AUTO picks realistic colors)
   - Click "SPAWN BODY"

3. **Add Moons**
   - Click on any planet or gas giant
   - Click "+ ADD MOON" in the detail panel
   - Enter moon name and adjust scale
   - Moons automatically orbit their parent body

4. **Interact with Bodies**
   - Hover over bodies to see basic info
   - Click bodies to view full details
   - Delete bodies from the detail view (except the center star)

5. **Camera Controls**
   - **Left-drag**: Rotate view around the system
   - **Right-drag**: Pan camera position
   - **Scroll**: Zoom in/out
   - **Spacebar**: Pause/resume simulation
   - **CENTER button**: Reset camera to default view

6. **Create Multiple Stars**
   - Spawn additional stars to create binary or multi-star systems
   - Each star emits its own light
   - Stars have increased gravitational influence

## Body Types Explained

### Rocky World
- Small terrestrial planets
- Brown/orange color palette
- Minimal atmospheric glow
- Good for inner system bodies

### Super Earth
- Larger terrestrial planets
- Blue color palette (water worlds)
- Moderate atmospheric glow
- Good for habitable zone

### Ice Giant
- Medium gas planets
- Light blue/cyan colors
- Noticeable atmospheric glow
- Good for outer system

### Gas Giant
- Massive gas planets
- Orange/red/gold colors
- Strong atmospheric glow
- Dominant bodies with room for many moons

### Star
- Self-luminous stellar objects
- Yellow/orange/red colors
- Pulsating animation
- Emits point light affecting other bodies
- Cannot have moons

## Technical Details

- **Three.js**: WebGL-powered 3D rendering
- **OrbitControls**: Intuitive camera manipulation
- **PBR Materials**: Physically-based rendering for realistic lighting
- **Raycasting**: Precise 3D mouse interaction
- **Point Lights**: Dynamic lighting from stars
- **LocalStorage**: Automatic saving of your system
- **Responsive**: Works on desktop and mobile (touch-enabled)

## Keyboard Shortcuts

- **Space**: Pause/resume simulation

## Customization

You can easily customize:
- **Body types**: Edit `BODY_TYPES` in `script.js` to add new types or modify existing ones
- **Colors**: Adjust color palettes for each body type
- **Orbit parameters**: Modify orbit distances and eccentricities
- **Physics**: Adjust orbital speeds and rotation rates
- **Visual effects**: Tweak glow intensity and materials

## Browser Compatibility

Works in all modern browsers with WebGL support:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Performance

- 3000 background stars
- Smooth 60fps with dozens of bodies
- Efficient rendering with proper dispose methods
- Optimized shadow mapping

## Created With

- Three.js r128 (3D WebGL library)
- OrbitControls for camera manipulation
- CSS3 (animations, gradients, glows)
- Vanilla JavaScript (ES6+)
- Google Fonts (Orbitron & Rajdhani)

---

**Build your own universe! 🌟**
