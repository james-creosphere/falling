# Endless Scenes

A contemplative, interactive art experience featuring two beautiful scenes rendered in a charcoal sketch aesthetic, with smooth day/night cycles.

## Scenes

### 🌉 Endless Bridge
Drive a car across an infinite suspension bridge over water. The car's headlights illuminate the night, and the bridge cables sway gently as you pass towering pillars.

### 🌊 Cliff's Edge  
Walk along a windswept cliff overlooking the ocean. Watch seagulls soar overhead while waves crash against the rocks below. Your hair and clothes flutter in the coastal breeze.

## Features

- **Dynamic Day/Night Cycle**: Watch the sky transition from night to dawn to day to dusk (60-second default cycle, adjustable 10-180s)
- **Charcoal Sketch Aesthetic**: Hand-drawn visual style with textured grain overlay
- **Interactive Controls**: Speed up, slow down, and move left/right
- **Scene Switching**: Switch between scenes anytime via the settings panel
- **Background Audio**: Ambient audio loops in the background
- **Responsive Design**: Works on desktop and mobile devices

## Controls

### Desktop
- **↑ / W**: Speed up
- **↓ / S**: Slow down  
- **← / A**: Move left
- **→ / D**: Move right

### Mobile
- **Swipe Up**: Speed up
- **Swipe Down**: Slow down
- **Swipe Left**: Move left
- **Swipe Right**: Move right

## Setup

1. Open `index.html` in a web browser
2. (Optional) Add your audio file as `audio.mp3`, `audio.ogg`, or `audio.wav` in the same directory
3. Select your scene and click "Begin Journey" to start

## Settings

Click the gear icon (⚙) in the top right to access settings:
- **Scene**: Switch between Endless Bridge and Cliff's Edge
- **Day/Night Cycle**: Adjust the duration of a full cycle (10-180 seconds)
- **Volume**: Control background audio volume

## Audio

The page looks for audio files in this order:
1. `audio.mp3`
2. `audio.ogg`  
3. `audio.wav`

Place your audio file in the same directory as `index.html`.

## Technical Details

- Built with vanilla HTML5 Canvas and JavaScript
- No external dependencies (except Google Fonts)
- Runs at 60fps on modern devices
- Supports high-DPI displays (retina)
- Scene-based architecture for easy expansion

## Browser Support

Works in all modern browsers:
- Chrome/Edge
- Firefox
- Safari
- Mobile browsers (iOS Safari, Chrome for Android)

## Customization

Edit the `CONFIG` object in `script.js` to adjust:

```javascript
const CONFIG = {
    dayNightCycleDuration: 60,  // seconds for full cycle
    baseSpeed: 2,               // default movement speed
    maxSpeed: 6,                // maximum speed
    minSpeed: 0.5,              // minimum speed
    steeringSensitivity: 0.08,  // how responsive movement is
    maxSteerAngle: 0.3,         // maximum tilt/lean angle
};
```

## Adding New Scenes

The codebase uses a scene-based architecture. To add a new scene:

1. Create a new scene object with `init()` and `render(palette)` methods
2. Add it to the `scenes` object
3. Add a button in the HTML scene picker
4. Add an option to the settings dropdown

## License

Free to use and modify.
