# Paintbox

A five-color palette generator with a live website preview. These terms name what a person works with.

## Language

**Palette**:
Five **Slot** colors together with one **Harmony mode**. It is the unit that is generated, shared and restored.
_Avoid_: scheme, theme, color set

**Slot**:
One of the five fixed positions in a **Palette**. Each holds a color and may be **Locked**.
_Avoid_: index, cell, column

**Swatch**:
How a **Slot** appears on screen, where its color can be locked, copied or edited.
_Avoid_: card, tile

**Lock**:
A mark on a **Slot** that keeps its color unchanged when a new **Palette** is generated.
_Avoid_: pin, freeze

**Harmony mode**:
The rule relating the hues of the five **Slots**: random, monochrome, analogous, complementary or triadic.
_Avoid_: scheme type, generation mode

**Anchor hue**:
The hue that a **Harmony mode**'s offsets are measured from. **Locked** colors vote for it.
_Avoid_: base color, seed hue

**Reference palette**:
The **Palette** shown on a first visit, and shown again whenever a **Palette link** cannot be read.
_Avoid_: default theme

**Palette link**:
A share URL carrying a **Palette**'s colors, **Locks** and **Harmony mode**. Opening it restores that **Palette**.
_Avoid_: permalink, state URL

**History**:
The undoable sequence of **Palette** edits in the current session, up to fifty steps each way.
_Avoid_: timeline, log

**Preview**:
A sample website styled with the **Palette**, in a light or dark theme, used to judge the colors in context.
_Avoid_: mockup, demo page
