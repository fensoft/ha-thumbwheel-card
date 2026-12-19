# Thumbwheel Card — Complete User Manual

[Back to project](../README.md)

## Contents

- [Overview](#overview)
- [Installation](#installation)
- [First card](#first-card)
- [Controls](#controls)
- [Configuration reference](#configuration-reference)
- [Numeric entities](#numeric-entities)
- [Audio activity](#audio-activity)
- [Multiple wheels](#multiple-wheels)
- [Appearance and layout](#appearance-and-layout)
- [State and command behavior](#state-and-command-behavior)
- [Troubleshooting](#troubleshooting)
- [Updates and removal](#updates-and-removal)
- [Support](#support)

## Overview

Thumbwheel Card is a Lovelace dashboard card with a vertically dragged roller, animated ridges, a label and a percentage readout.

![Demo with simulated volume](../screenshots/demo.png)

One step changes 32% to 33%. Use your existing Home Assistant volume entities for speakers, Windows or individual applications.

### Requirements

Use a modern browser supporting custom elements, Shadow DOM and pointer events, a dashboard you can edit, and an existing supported entity. HACS is optional; card-mod is only required for the optional styling example.

| Domain | Expected data | Action sent |
| --- | --- | --- |
| `media_player` | Numeric `volume_level` from 0 to 1, with absolute-volume support | `media_player.volume_set` |
| `number` | Numeric percentage state | `number.set_value` |
| `input_number` | Numeric percentage state | `input_number.set_value` |

For numeric entities, use a 0–100 percentage scale and step 1.

## Installation

### HACS custom repository

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=fensoft&repository=ha-thumbwheel-card&category=plugin)

Click the button to open this repository in your Home Assistant instance, then download it. HACS must already be installed. You can also add it manually:

1. Open HACS and choose **Custom repositories** from its menu.
2. Add `https://github.com/fensoft/ha-thumbwheel-card`, category **Dashboard**.
3. Find **Thumbwheel Card** and download it.
4. Verify that dashboard resources contain `/hacsfiles/ha-thumbwheel-card/thumbwheel-card.js`, type **JavaScript Module**. Add it manually if not registered automatically.
5. Fully reload your browser.

### Manual installation

1. Download the raw [JavaScript file](../thumbwheel-card.js), not the GitHub HTML page.
2. Copy it to `/config/www/thumbwheel-card.js`; create `www` if necessary.
3. In **Settings → Dashboards → Resources**, add `/local/thumbwheel-card.js?v=1` as a JavaScript Module. Depending on your HA version, Resources may be in the dashboard menu; enable Advanced mode in your profile if needed.
4. Fully reload the browser.

For YAML-managed resources, merge this into your existing configuration; do not create a duplicate `lovelace` key:

```yaml
lovelace:
  resources:
    - url: /local/thumbwheel-card.js?v=1
      type: module
```

Use one installation method and one resource entry. Do not load manual and HACS copies together.

## First card

1. Find the target entity in Developer Tools → States and inspect its volume attribute or numeric state.
2. Edit the dashboard, add a **Manual** card and paste:

```yaml
type: custom:thumbwheel-card
entity: media_player.living_room
name: Living room
```

3. Replace the example entity and save. The card displays its current value without changing it.
4. When ready, test one increment and check actual device response and state feedback.

Configure the card using the YAML options below.

## Controls

| Input | Result |
| --- | --- |
| Drag upward / downward | Increase / decrease volume |
| Mouse wheel upward / downward | Increase / decrease one point per nonzero wheel event |
| Arrow Up or Right | Increase one point |
| Arrow Down or Left | Decrease one point |
| Release pointer | Keep reached value |

Focus the roller for keyboard controls. Touch and mouse use relative dragging. A simple touch does not change volume. Small movements accumulate until the configured distance is reached. Ridges visually follow the drag direction.

Trackpads can emit several wheel events per gesture; use dragging or arrow keys for fine adjustments.

## Configuration reference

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

| Option | Default | Allowed values and purpose |
| --- | --- | --- |
| `type` | Required | Exactly `custom:thumbwheel-card` |
| `entity` | Required | Supported entity ID |
| `name` | Entity friendly name | Plain-text label; use `""` for an empty label |
| `width` | 40 | Number, 24–200 px, roller only |
| `height` | 176 | Number, 80–600 px, roller only |
| `ridges` | 11 | Integer 4–40, approximate visible ridge count |
| `pixels_per_percent` | 20 | Number, 1–200 px dragged per percentage point |
| `max_volume` | 100 | Integer 1–100, card-side increase ceiling |

Use YAML numbers, not quoted strings, for numeric settings. Width and height may be fractional; ridge count and maximum must be integers. Invalid values produce a configuration error.

### Sensitivity

| Setting | Distance for 5 percentage points |
| --- | --- |
| 10 | 50 px |
| 20 | 100 px |
| 40 | 200 px |

Larger sensitivity values mean slower dragging. Ridge spacing is purely visual and does not change volume increments. Mouse-wheel events and arrow keys always request one point.

`max_volume` is not a global device limit: other controls can exceed it. If the reported volume is already above this ceiling, the card displays it, prevents further increases and allows gradual decreases.

## Numeric entities

Control volume through a Home Assistant `number` entity:

```yaml
type: custom:thumbwheel-card
entity: number.desktop_volume
name: Desktop
pixels_per_percent: 30
```

Select your existing volume entity in `entity`. Home Assistant sends the requested value to the device and reports its current volume back to the card.

Numeric entity minimum and maximum attributes are respected within the card's percentage range. A helper also works:

```yaml
type: custom:thumbwheel-card
entity: input_number.volume_target
name: Volume target
```

Set the helper range to 0–100, step 1, and connect it to your device using an automation or integration.

## Audio activity

Choose one of four indicators independently of the volume setting:

| `activity_style` | Appearance |
| --- | --- |
| `none` | Default, standard volume card |
| `dot` | Discreet activity light |
| `meter` | Thin vertical level meter next to the roller |
| `ridges` | Ridges light up with the signal level |
| `equalizer` | Four animated bars below the readout |

```yaml
type: custom:thumbwheel-card
entity: number.desktop_volume
name: Windows
activity_style: meter
activity_entity: sensor.desktop_audio_peak
activity_max: 100
```

Replace `activity_entity` with your actual audio-level or activity entity. The volume target and activity source are independent. Changing volume alone does not light the indicator.

| Option | Default | Description |
| --- | --- | --- |
| `activity_style` | `none` | `dot`, `meter`, `ridges`, `equalizer` or `none` |
| `activity_entity` | Unset | Entity reporting audio level or activity |
| `activity_attribute` | Unset | Optional attribute to read instead of the entity state |
| `activity_max` | `100` | Positive numeric full-scale value; use `1` for a 0–1 peak signal |

Numeric levels are normalized to 0–1 and clamped at full scale. Use a nonnegative linear level source. A binary source uses `on` / `off`; a media-player state uses `playing` / `paused` / `idle`. With a playback-state source, the indicator represents playback status; use an audio-level sensor to detect actual sound and silence.

```yaml
activity_style: dot
activity_entity: binary_sensor.desktop_audio_active
```

To read a numeric attribute:

```yaml
activity_style: ridges
activity_entity: sensor.desktop_audio
activity_attribute: peak
activity_max: 1
```

The indicator follows the latest value supplied by Home Assistant. Missing, invalid, unknown or unavailable values turn it off. Hover over the card for its activity status. The equalizer is a decorative activity animation, not a frequency spectrum; reduced-motion preferences disable its animation. Indicator updates never send volume commands.

Try all styles and simulated silence in the [live demo](https://fensoft.github.io/ha-thumbwheel-card/demo.html).

## Multiple wheels

Each card has independent settings. Replace these placeholder IDs with your own existing entities:

```yaml
type: grid
columns: 2
square: false
cards:
  - type: custom:thumbwheel-card
    entity: number.desktop_volume
    name: Windows
    width: 40
    height: 176
    pixels_per_percent: 20
  - type: custom:thumbwheel-card
    entity: number.voice_chat_volume
    name: Discord
    width: 40
    height: 176
    pixels_per_percent: 30
```

## Appearance and layout

![Wheel detail](../screenshots/wheel.png)

The card follows theme text colors, primary color and card background. Outer radius follows `--ha-card-border-radius` if your theme supplies it.

`width` and `height` resize the **roller**, not its outer card. Overall card width comes from the dashboard layout; height also includes the label, value, roller frame and padding. Use a narrow layout column for compact cards.

### Compact rounded frame with optional card-mod

Install card-mod separately before using this example. The roller remains unchanged:

```yaml
type: custom:thumbwheel-card
entity: media_player.living_room
name: Volume
width: 40
height: 176
card_mod:
  style: |
    ha-card {
      border: 0 !important;
      border-radius: 20px !important;
      box-shadow: none !important;
      padding-top: 10px !important;
      padding-bottom: 4px !important;
    }
```

Keep space for labels, percentages and errors. Exact height depends on theme and font. Fixed heights copied from another dashboard may clip content.

## State and command behavior

- The readout updates immediately during interaction.
- Unsent changes are coalesced; service calls are serialized with a 120 ms scheduling interval. This limits traffic, not device response time.
- Media-player percentages are converted to 0–1 values; numeric entities receive percentages directly.
- After the final request completes, a 1.5-second settling timer reconciles the display with reported state.
- Unknown/unavailable entities, invalid volume data or unsupported player volume control disable input.
- A service failure shows **Unable to set volume.** and restores the last reported value.
- Removing a card cancels unsent work, but cannot recall an already dispatched action.

The card uses your current Home Assistant session to control the selected entity.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Custom element does not exist: thumbwheel-card | Resource URL, module type, successful JavaScript download and full browser reload. |
| Resource returns 404 | `/local/` maps to `/config/www/`; HACS uses `/hacsfiles/`. Check the file really exists. |
| Old appearance after updating | Clear frontend cache or change the manual resource version query; remove duplicate resource entries. |
| Volume unavailable | Exact entity ID, state, volume attribute and absolute-volume support. |
| Numeric volume shows 0 or 1 | Provide a percentage entity, not a 0–1 numeric scale. |
| Value changes then jumps back | Device did not report the requested state, rounded it, or another automation overwrote it. |
| Unable to set volume | Verify permissions, connectivity and the same action in Developer Tools. |
| Dragging too fast | Increase `pixels_per_percent`. |
| Trackpad changes several points | Multiple wheel events are emitted; use dragging or arrow keys. |
| Ridges too dense | Reduce `ridges`. |
| Outer card too tall | Reduce padding with card-mod, not roller `height`. |
| Square corners | Check theme radius or override outer `ha-card` radius. |
| Missing from HACS search | Add the repository as a custom Dashboard repository first. |

## Updates and removal

With HACS, download the update and fully reload each browser/tablet. With manual installation, replace the JavaScript file and increment the resource query, such as `?v=1` to `?v=2`. A frontend-only update does not normally need an HA restart.

Back up dashboard YAML before editing. To roll back, restore the previous JavaScript and reload. To uninstall, remove the cards and resource entry, then remove the HACS installation or copied file. Existing volume entities are preserved.

## Support


Open the [live demo](https://fensoft.github.io/ha-thumbwheel-card/demo.html) to try the wheel in your browser. For real-device testing, start at a suitable volume and verify a single step and feedback.

Report [issues](https://github.com/fensoft/ha-thumbwheel-card/issues) with your HA version, browser, installation method, sanitized card YAML, expected result and actual result. Add a screenshot and console error where useful. Never include passwords or tokens.