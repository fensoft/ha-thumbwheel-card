# Thumbwheel Card

A customizable vertical volume wheel for Home Assistant: precise **1-percentage-point increments**, animated ridges, numeric readout, and touch, mouse and keyboard support. No dependencies or build step.

![Interactive demo](screenshots/demo.png)

## Start here

- **[Complete user manual](docs/USER_GUIDE.md)** — installation, configuration, styling and troubleshooting.
- **[Live demo](https://fensoft.github.io/ha-thumbwheel-card/demo.html)** — try the wheel directly in your browser.

## Installation

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=fensoft&repository=ha-thumbwheel-card&category=plugin)

Click the button, select your Home Assistant instance, then download the card in HACS. HACS must already be installed.

Add `https://github.com/fensoft/ha-thumbwheel-card` to HACS as a custom repository, category **Dashboard**, then download Thumbwheel Card. Verify the JavaScript module resource `/hacsfiles/ha-thumbwheel-card/thumbwheel-card.js` and reload your browser.

Manual installation is covered in the [user manual](docs/USER_GUIDE.md#installation).

## Quick configuration

```yaml
type: custom:thumbwheel-card
entity: media_player.living_room
name: Volume
width: 40
height: 176
ridges: 11
pixels_per_percent: 20
max_volume: 100
```

Supports `media_player` with absolute volume and percentage-based `number` / `input_number` entities. Higher `pixels_per_percent` means slower dragging; fewer `ridges` means wider visual spacing. Actual device precision can differ from the requested 1-point increments.


## Audio activity

Choose an activity dot, side level meter, glowing ridges or mini equalizer with `activity_style`. Set `activity_entity` to your audio signal source. [Configuration and examples](docs/USER_GUIDE.md#audio-activity). Try the style selector in the [live demo](https://fensoft.github.io/ha-thumbwheel-card/demo.html).
