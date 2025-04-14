import * as ParticleSystem from './particle_system.js';

const wiperArm = document.getElementById('wiper-arm');
const bloodDripOverlay = document.getElementById('blood-drip-overlay'); 

export function init() {
    ParticleSystem.init(); 
    if (!wiperArm) {
        console.error("Effects: Wiper arm element not found!");
    }
    if (!bloodDripOverlay) {
        console.error("Effects: Blood drip overlay element not found!");
    } else {
        bloodDripOverlay.style.height = '0%';
        bloodDripOverlay.style.opacity = '0';
    }
}

function triggerBloodDrip() {
    if (!bloodDripOverlay) return;

    console.log("Triggering blood drip effect.");
    bloodDripOverlay.classList.remove('dripping');
    bloodDripOverlay.style.animation = 'none';
    void bloodDripOverlay.offsetWidth; 

    bloodDripOverlay.style.height = '0%'; 
    bloodDripOverlay.style.opacity = '0.8'; 

    bloodDripOverlay.classList.add('dripping');
}

export function triggerWipe(onComplete) {
    if (!wiperArm) return;

    wiperArm.classList.remove('wiping');
    void wiperArm.offsetWidth; 

    wiperArm.classList.add('wiping');

    const handleAnimationEnd = () => {
        wiperArm.removeEventListener('animationend', handleAnimationEnd);
        if (bloodDripOverlay) {
            bloodDripOverlay.style.opacity = '0'; 
            bloodDripOverlay.style.height = '0%'; 
            bloodDripOverlay.classList.remove('dripping'); 
        }
        if (onComplete) {
            onComplete();
        }
    };
    wiperArm.addEventListener('animationend', handleAnimationEnd);
}

export function resetWiper() {
    if (wiperArm) {
        wiperArm.classList.remove('wiping');
        wiperArm.style.animation = 'none'; 
        wiperArm.style.transform = 'translateX(-50%) rotate(-60deg)'; 
        void wiperArm.offsetWidth;
    }
    if (bloodDripOverlay) {
        bloodDripOverlay.classList.remove('dripping');
        bloodDripOverlay.style.animation = 'none';
        bloodDripOverlay.style.height = '0%';
        bloodDripOverlay.style.opacity = '0';
        void bloodDripOverlay.offsetWidth; 
    }
    ParticleSystem.reset();
}

export function triggerExplosionEffect() {
    triggerBloodDrip(); 
    ParticleSystem.triggerExplosion(); 
}