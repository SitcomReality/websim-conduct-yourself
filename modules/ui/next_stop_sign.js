// Manages the "Next Stop" style scrolling signs.

let signContainerLeft = null;
let signContainerRight = null;
let textLeft = null;
let textRight = null;

// Reduced speed from 150 to 75 (halving the effective speed again)
const SCROLL_SPEED_PPS = 75; // Pixels per second for scrolling speed

/**
 * Initializes references to the sign elements.
 */
export function init() {
    signContainerLeft = document.getElementById('next-stop-left');
    signContainerRight = document.getElementById('next-stop-right');

    if (signContainerLeft) {
        textLeft = signContainerLeft.querySelector('.next-stop-text');
    }
    if (signContainerRight) {
        textRight = signContainerRight.querySelector('.next-stop-text');
    }

    if (!textLeft || !textRight) {
        console.error("NextStopSign: Failed to find one or more required text elements!");
    }
    if (!signContainerLeft || !signContainerRight) {
         console.error("NextStopSign: Failed to find one or more required sign container elements!");
    }
    reset(); // Set initial state
}

/**
 * Updates the text content and starts the scrolling animation for a specific sign.
 * @param {'left' | 'right'} side - Which sign to update.
 * @param {string} text - The text to display (should NOT include "Track A:" or "Track B:").
 */
export function updateSign(side, text) {
    const textElement = (side === 'left') ? textLeft : textRight;
    const signContainer = (side === 'left') ? signContainerLeft : signContainerRight;

    if (!textElement || !signContainer) return;

    // Stop any existing animation
    textElement.classList.remove('scrolling');
    textElement.style.animationDuration = '';
    textElement.style.animationName = 'none';

    // Update text content - Remove the Track prefix logic here
    const padding = " \u00A0 \u00A0 \u00A0 ";
    textElement.textContent = text + padding; // Use the provided text directly

    requestAnimationFrame(() => {
        void textElement.offsetWidth;
        const textWidth = textElement.scrollWidth; // Use scrollWidth for more accurate width including potential overflow
        const signWidth = signContainer.offsetWidth; // Get the container's current width (might be skewed)

        const scrollDistance = textWidth + signWidth; // Adjust scroll distance based on potentially wider text

        if (textWidth > signWidth && SCROLL_SPEED_PPS > 0) {
            // Calculate base duration based on the distance and PPS speed
            const baseDuration = scrollDistance / SCROLL_SPEED_PPS;
            // Apply the speed multiplier (still divide by 5 to make it faster than base, but base is now slower)
            const duration = baseDuration / 5;
            textElement.style.animationName = 'scroll-left';
            textElement.style.animationDuration = `${duration}s`;
            textElement.style.paddingLeft = '100%'; // Ensure it starts off-screen for animation
            textElement.classList.add('scrolling');
        } else {
            // If text fits, reset transform/padding and align left
            textElement.style.transform = 'translateX(0)';
            textElement.style.paddingLeft = `5px`; // Small left padding
        }
    });
}

/**
 * Updates the perspective/positioning of the sign containers based on the active track.
 * Adds the `.skewed` class to the *inactive* sign container.
 * @param {string} activeTrack - The track the trolley is heading towards ('A' or 'B').
 */
export function updateSignPerspective(activeTrack) {
     if (!signContainerLeft || !signContainerRight) return;

     console.log("NextStopSign: Updating sign perspective for active track:", activeTrack);

     if (activeTrack === 'A') {
         signContainerLeft.classList.remove('skewed');
         signContainerRight.classList.add('skewed');
     } else if (activeTrack === 'B') {
         signContainerLeft.classList.add('skewed');
         signContainerRight.classList.remove('skewed');
     } else {
         // If track is invalid (e.g., during reset), remove skew from both
         signContainerLeft.classList.remove('skewed');
         signContainerRight.classList.remove('skewed');
     }
}


/**
 * Resets both signs to an empty state and stops animations. Also resets perspective classes.
 */
export function reset() {
    if (textLeft) {
        textLeft.classList.remove('scrolling');
        textLeft.style.animationDuration = '';
        textLeft.style.animationName = 'none';
        textLeft.textContent = '';
        textLeft.style.paddingLeft = '100%'; // Reset start position
        textLeft.style.transform = 'translateX(0)';
    }
    if (textRight) {
        textRight.classList.remove('scrolling');
        textRight.style.animationDuration = '';
        textRight.style.animationName = 'none';
        textRight.textContent = '';
        textRight.style.paddingLeft = '100%'; // Reset start position
         textRight.style.transform = 'translateX(0)';
    }
    // Reset perspective by removing skewed class from both
    if (signContainerLeft) signContainerLeft.classList.remove('skewed');
    if (signContainerRight) signContainerRight.classList.remove('skewed');
}