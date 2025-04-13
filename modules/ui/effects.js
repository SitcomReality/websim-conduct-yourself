const splatEffect = document.getElementById('splat-effect');
const wiperArm = document.getElementById('wiper');

export function triggerSplat() {
    if (!splatEffect) return;
    splatEffect.classList.remove('hidden');
    splatEffect.classList.add('visible');

    // Hide after a delay
    setTimeout(() => {
        splatEffect.classList.remove('visible');
         // Add hidden back after transition ends if needed, but wiper will cover
    }, 600); // Duration of splat visibility
}

export function triggerWipe(onComplete) {
     if (!wiperArm) return;

     // Ensure animation restarts if triggered again quickly
     wiperArm.classList.remove('wiping');
     void wiperArm.offsetWidth; // Trigger reflow to restart animation

     wiperArm.classList.add('wiping');

     // Use event listener for accurate completion callback
     const handleAnimationEnd = () => {
         wiperArm.removeEventListener('animationend', handleAnimationEnd);
         // Don't remove 'wiping' class immediately if we want it to stay in the end position
         // wiperArm.classList.remove('wiping');
         if (onComplete) {
             onComplete();
         }
     };
     wiperArm.addEventListener('animationend', handleAnimationEnd);
}

// Optional: Function to reset wiper to start position if needed
export function resetWiper() {
    if (wiperArm) {
        wiperArm.classList.remove('wiping');
    }
}