# Conduct Yourself - A Trolley Problem Experience  

## Game Overview

First-person perspective from inside a speeding trolley. The dashboard features:

**Core Mechanics:**
- Player is presented with a dashboard control (large track-switch button)
- Each round begins with AI-generated images showing potential victims on each track
- Initial track is randomly randomized, subsequent rounds start on previously selected track
- Trolley accelerates toward victims (visualized via zooming imagery)
- Timer counts down 30 seconds per decision
- Player must actively choose track or accept default action occurs
- Conclude rounds with: 
  - Impact visualization (splat effect)
  - Windshield wiper transition to next scenario

**Evolutionary System:**
- Starts with basic ethical dilemmas
- Decisions cascade to influence future scenario: 
  - Examples: 
    - Choosing baby over adults → presented 10 babies
    - Preferring 10 adults → escalates to city-scale dilemmas

**Technical Architecture:**
- Modular architecture with discrete responsibility separation
- Component-based design for manageable growth
- JSON data structure for victim profiles and attributes
- Dynamic philosophical scoring algorithms that evaluate multiple ethical frameworks, allowing easy addition of new philosophies.

## Technical Implementation Notes

**Victim Datamodel:**
```json
{
  "victim_profile": {
    "id": "unique_

