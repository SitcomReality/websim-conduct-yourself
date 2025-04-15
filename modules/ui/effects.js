import * as ParticleSystem from './particle_system.js';

const wiperArm = document.getElementById('wiper-arm');
const bloodDripOverlay = document.getElementById('blood-drip-overlay');
const bloodDripOverlay2 = document.getElementById('blood-drip-overlay-2'); 
const WIPE_ANIMATION_DURATION_MS = 1500; 
const BLOOD_DRIP_DURATION_MS = 3000; 
const BLOOD_DRIP_DELAY_MS = BLOOD_DRIP_DURATION_MS * 0.3; 

let wipeTimeoutId = null; 
let wipePhase1TimeoutId = null; 
let dripTimeoutId = null; 
let wipeCompleteListener = null; 
let wipeCallbackCalled = false; 

export function init() {
    ParticleSystem.init();
    if (!wiperArm) console.error("Effects: Wiper arm element not found!");
    if (!bloodDripOverlay) console.error("Effects: Blood drip overlay 1 element not found!");
    if (!bloodDripOverlay2) console.error("Effects: Blood drip overlay 2 element not found!");

    resetWiper(); 
}

function triggerBloodDrip() {
    if (!bloodDripOverlay || !bloodDripOverlay2) return;
    if (dripTimeoutId) clearTimeout(dripTimeoutId); 

    console.log("Triggering blood drip effect (2 layers).");

    [bloodDripOverlay, bloodDripOverlay2].forEach(overlay => {
        overlay.classList.remove('dripping');
        overlay.style.height = '0%';
        overlay.style.opacity = '0';
    });

    void bloodDripOverlay.offsetWidth;

    bloodDripOverlay.classList.add('dripping');

    dripTimeoutId = setTimeout(() => {
        console.log("Starting second blood drip layer.");
        bloodDripOverlay2.classList.add('dripping');
        dripTimeoutId = null; 
    }, BLOOD_DRIP_DELAY_MS);
}

function hideBloodOverlay(overlay) {
    if (!overlay) return;
    overlay.classList.remove('dripping'); 
    overlay.style.opacity = '0';
    overlay.style.height = '0%'; 
}

function finalizeWipe(onComplete) {
    if (wipeCallbackCalled) return;
    wipeCallbackCalled = true;

    console.log("Effects: Finalizing wipe animation state.");

    if (wipeTimeoutId) clearTimeout(wipeTimeoutId);
    if (wipePhase1TimeoutId) clearTimeout(wipePhase1TimeoutId);
    if (dripTimeoutId) clearTimeout(dripTimeoutId); 
    wipeTimeoutId = null;
    wipePhase1TimeoutId = null;
    dripTimeoutId = null;


    if (wiperArm && wipeCompleteListener) {
        wiperArm.removeEventListener('animationend', wipeCompleteListener);
    }
    wipeCompleteListener = null;

    hideBloodOverlay(bloodDripOverlay);
    hideBloodOverlay(bloodDripOverlay2);
    requestAnimationFrame(() => {
        if (bloodDripOverlay) bloodDripOverlay.style.height = '0%';
        if (bloodDripOverlay2) bloodDripOverlay2.style.height = '0%';
    });

    if (wiperArm) {
         wiperArm.classList.remove('wiping'); 
         resetWiperStateTransform(); 
    }

    if (onComplete) {
        console.log("Effects: Calling onComplete callback.");
        onComplete();
    } else {
        console.warn("Effects: Wipe finalized but no onComplete callback provided.");
    }
}

export function triggerWipe(onComplete) {
    if (!wiperArm) {
         if (onComplete) onComplete(); 
        return;
    }

    console.log("Effects: Triggering wipe animation (2-phase blood removal).");
    resetWiperState(); 

    wipeCallbackCalled = false; 

    wiperArm.classList.add('wiping');

    wipePhase1TimeoutId = setTimeout(() => {
        console.log("Effects: Wipe Phase 1 - Hiding blood layer 1.");
        hideBloodOverlay(bloodDripOverlay); 
        wipePhase1TimeoutId = null; 
    }, (WIPE_ANIMATION_DURATION_MS / 2) + 50); 

    wipeCompleteListener = (event) => {
        if (event.target === wiperArm && event.animationName === 'wipe') {
            console.log("Effects: Wiper 'animationend' event fired for 'wipe'. Hiding layer 2 and finalizing.");
            hideBloodOverlay(bloodDripOverlay2);
            finalizeWipe(onComplete);
        }
    };

    wiperArm.addEventListener('animationend', wipeCompleteListener);

    wipeTimeoutId = setTimeout(() => {
        console.warn("Effects: Wipe animation fallback timeout triggered. Hiding layer 2 and finalizing.");
        hideBloodOverlay(bloodDripOverlay2);
        finalizeWipe(onComplete);
    }, WIPE_ANIMATION_DURATION_MS + 200);
}

function resetWiperStateTransform() {
    if (wiperArm) {
        wiperArm.style.transform = 'translateX(0%)';
        void wiperArm.offsetWidth; 
    }
}

function resetWiperState() {
    if (wipeTimeoutId) clearTimeout(wipeTimeoutId);
    if (wipePhase1TimeoutId) clearTimeout(wipePhase1TimeoutId);
    if (dripTimeoutId) clearTimeout(dripTimeoutId);
    wipeTimeoutId = null;
    wipePhase1TimeoutId = null;
    dripTimeoutId = null;

    if (wiperArm && wipeCompleteListener) {
        wiperArm.removeEventListener('animationend', wipeCompleteListener);
    }
    wipeCompleteListener = null;
    if (wiperArm) {
        wiperArm.classList.remove('wiping');
        wiperArm.style.animation = ''; 
        resetWiperStateTransform(); 
    }
    wipeCallbackCalled = false; 
}

export function resetWiper() {
    console.log("Effects: resetWiper called.");
    resetWiperState(); 

    hideBloodOverlay(bloodDripOverlay);
    hideBloodOverlay(bloodDripOverlay2);
    requestAnimationFrame(() => {
        if (bloodDripOverlay) {
             bloodDripOverlay.style.height = '0%';
             bloodDripOverlay.style.opacity = '0';
        }
        if (bloodDripOverlay2) {
             bloodDripOverlay2.style.height = '0%';
             bloodDripOverlay2.style.opacity = '0';
        }
    });

    ParticleSystem.reset(); 
}

export function triggerExplosionEffect() {
    console.log("Effects: Triggering explosion effect (blood + particles).");
    triggerBloodDrip(); 
    ParticleSystem.triggerExplosion();
}