# Hub Coder

Block coding in the web browser for the **LEGO® Education WeDo 2.0 Smart Hub**, made so the
kit can still be used now that the official software is no longer supported.

It's one file, `index.html`, with nothing to install and no internet needed once you have it.

> Not made by or connected with the LEGO Group. LEGO and WeDo are trademarks of the LEGO Group.

## Getting started

1. Download [`index.html`](index.html) (or the whole repository as a ZIP).
2. Open it in **Google Chrome** or **Microsoft Edge** on Windows 10/11, a Mac, a Chromebook or
   an Android tablet. Firefox and Safari can't use Bluetooth. On an iPad, try the free
   **Bluefy** browser app.
3. Put fresh batteries in the Smart Hub.
4. Click **🔗 Connect hub**, press the green button on the hub, pick it from the list and click
   **Pair**. The hub light turns green.
5. Drag blocks under **▶ when Play is clicked** and press **▶ Play**. **■ Stop** (or Esc)
   stops everything.

## What it can do

| Group | Blocks |
| --- | --- |
| Start | when Play is clicked · when the hub button is pressed · when something is closer than _n_ · when tilted _direction_ |
| Motor | motor A / B / both turn this way or that way at a power, for some seconds, or stop |
| Light | hub light in a named colour, a random colour, or red / green / blue numbers |
| Sound | play a note or a beep on the hub · the computer reads words out loud |
| Sensors | distance (0 = touching, 100 = far) · tilted? · tilt angle · hub button pressed? · timer |
| Wait & Repeat | wait seconds · wait until · repeat · forever · repeat while · stop everything |
| If, Numbers, Variables | if / else, comparisons, maths, random numbers, text and variables |
| Screen | show words or numbers on the big on-screen display |

The side panel also has:

- live readings from the sensors
- a **remote control** with sliders for motors A and B, light colours and notes
- **Save to file** and **Open file** for programs (work is also saved automatically in the browser)
- an example program to start from

Without a hub connected, programs still run and beeps come out of the computer's speakers, so
you can practise anywhere.

## For developers

The app is plain HTML and JavaScript using [Blockly](https://developers.google.com/blockly). It
talks to the hub with [Web Bluetooth](https://developer.mozilla.org/docs/Web/API/Web_Bluetooth_API).

- `src/app.html` is the source to edit.
- `build.py` puts Blockly inside it and writes the single-file `index.html`.

```sh
npm install      # fetches Blockly
npm run build    # writes index.html
npm test         # runs the app in a headless browser against a simulated hub (needs Playwright)
```

### Smart Hub Bluetooth protocol (as used here)

| What | UUID |
| --- | --- |
| Device service | `00001523-1212-efde-1523-785feabcd123` |
| ↳ Button (notify) | `00001526-…` |
| ↳ Attached devices (notify) | `00001527-…` (`[port, attached, hubIndex, type]`) |
| Input/output service | `00004f0e-1212-efde-1523-785feabcd123` |
| ↳ Sensor values (notify) | `00001560-…` (`[rev, port, value…]`) |
| ↳ Input format command | `00001563-…` (`[1, 2, port, type, mode, delta(u32 LE), unit, notify]`) |
| ↳ Output command | `00001565-…` (`[port, command, length, payload…]`) |

Device types: 1 = motor, 22 = buzzer, 23 = RGB light, 34 = tilt sensor, 35 = motion
(distance) sensor. Output commands: 1 = motor power (signed byte), 2 = play tone
(frequency u16, ms u16), 3 = stop tone, 4 = set RGB light.
