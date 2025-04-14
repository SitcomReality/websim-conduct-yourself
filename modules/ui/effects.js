import * as ParticleSystem from './particle_system.js'; 

const wiperArm = document.getElementById('wiper-arm'); 

export function init() {
    ParticleSystem.init(); 
    if (!wiperArm) {
        console.error("Effects: Wiper arm element not found!");
    }
}

export function triggerWipe(onComplete) {
    if (!wiperArm) return;

    wiperArm.classList.remove('wiping');
    void wiperArm.offsetWidth; 

    wiperArm.classList.add('wiping');

    const handleAnimationEnd = () => {
        wiperArm.removeEventListener('animationend', handleAnimationEnd);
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
    ParticleSystem.reset();
}

export function triggerExplosionEffect() {
    ParticleSystem.triggerExplosion();
}