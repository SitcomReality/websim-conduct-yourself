// Manages the "Next Stop" style scrolling signs.

let signLeft = null;
let signRight = null;
let textLeft = null;
let textRight = null;

const SCROLL_SPEED_PPS = 50; // Pixels per second for scrolling speed

/**
 * Initializes references to the sign elements.
 */
export function init() {
    signLeft = document.getElementById('next-stop-left');
    signRight = document.getElementById('next-stop-right');

    if (signLeft) {
        textLeft = signLeft.querySelector('.next-stop-text');
    }
    if (signRight) {
        textRight = signRight.querySelector('.next-stop-text');
    }

    if (!textLeft || !textRight) {
        console.error("NextStopSign: Failed to find one or more required text elements!");
    }
    reset(); // Set initial state
}

/**
 * Updates the text content and starts the scrolling animation for a specific sign.
 * @param {'left' | 'right'} side - Which sign to update.
 * @param {string} text - The text to display.
 */
export function updateSign(side, text) {
    const textElement = (side === 'left') ? textLeft : textRight;
    const signContainer = (side === 'left') ? signLeft : signRight;

    if (!textElement || !signContainer) return;

    // Stop any existing animation
    textElement.classList.remove('scrolling');
    textElement.style.animationDuration = ''; // Clear previous duration
    textElement.style.animationName = 'none'; // Ensure animation stops immediately


    // Update text content
    // Add padding spaces for better looping effect
    const padding = " \u00A0 \u00A0 \u00A0 "; // Use non-breaking spaces
    textElement.textContent = text + padding;


    // --- Calculate animation duration based on text width ---
    // Need a brief delay for the browser to register the new text content
    // and calculate its width correctly. Using requestAnimationFrame is safer.
    requestAnimationFrame(() => {
        // Force reflow to get updated width
        void textElement.offsetWidth;

        const textWidth = textElement.offsetWidth; // Get the width of the text itself
        const signWidth = signContainer.offsetWidth; // Get the width of the sign container

        // Calculate total scroll distance: text width + sign width (to scroll fully off screen)
        const scrollDistance = textWidth + signWidth;

        // Calculate duration based on speed
        // Only animate if text is wider than the sign container
        if (textWidth > signWidth && SCROLL_SPEED_PPS > 0) {
            const duration = scrollDistance / SCROLL_SPEED_PPS;
             // Apply animation properties
             // Re-applying the animation name triggers it
            textElement.style.animationName = 'scroll-left';
            textElement.style.animationDuration = `${duration}s`;
            textElement.classList.add('scrolling');
        } else {
            // If text fits, center it (or left-align) and don't animate
            textElement.style.transform = 'translateX(0)'; // Reset any previous transform
            textElement.style.paddingLeft = '0px'; // Remove start padding
             // Center the text roughly if it fits
            const remainingSpace = signWidth - textWidth;
            if (remainingSpace > 0) {
                 // textElement.style.paddingLeft = `${remainingSpace / 2}px`; // Approximate centering
                 // Or just keep left aligned:
                  textElement.style.paddingLeft = `5px`; // Small left padding
            }

        }
    });
}

/**
 * Resets both signs to an empty state and stops animations.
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
}