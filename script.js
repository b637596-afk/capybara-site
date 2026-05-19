// Game Variables
let score = 0;
let clicks = 0;
let multiplier = 1;
let streak = 0;
let powerUpActive = false;
let powerUpMode = null;
let powerUpTime = 0;
let upgradesPurchased = {};
let lastClickTime = 0;
const COMBO_THRESHOLD = 500; // ms between clicks for combo

// Gallery Information
const capybaraInfo = {
    capybara1: {
        title: "🌊 Swimming Champion",
        description: "Capybaras are AMAZING swimmers! They can hold their breath underwater for up to 5 minutes and dive up to 5 meters deep. Their eyes, ears, and nostrils are positioned on top of their heads, making them perfect for keeping watch while submerged. They're so aquatic that they even give birth in water!"
    },
    capybara2: {
        title: "🌳 Forest Friend",
        description: "These gentle giants roam the forests and grasslands of South America, always staying near water sources. They're crepuscular (active at dawn and dusk) to avoid the intense midday heat. A capybara can eat up to 1.6 kg of grass daily - that's basically a full-time job! 🍃"
    },
    capybara3: {
        title: "👥 Social Butterfly",
        description: "Capybaras are INCREDIBLY social and live in family groups of 10-20 individuals. They communicate through grunts, whistles, barks, and even purrs! They're known for being calm and friendly - other animals love hanging out with them. Birds perch on them to eat parasites, and they seem to actually enjoy it!"
    },
    capybara4: {
        title: "😴 Chill Master",
        description: "The definition of relaxed! Capybaras rest throughout the day, especially during hot afternoons. They rarely show aggression and are essentially the coolest, most zen animals on the planet. They're so chill that other animals (including birds, monkeys, and even crocodiles) feel safe around them. True vibes. ✨"
    }
};

// Show capybara info modal
function showCapybaraInfo(id) {
    const modal = document.getElementById('info-modal');
    const modalBody = document.getElementById('modal-body');
    const info = capybaraInfo[id];
    
    if (info) {
        modalBody.innerHTML = `
            <h2>${info.title}</h2>
            <p>${info.description}</p>
        `;
        modal.style.display = 'block';
    }
}

// Close modal
function closeModal() {
    document.getElementById('info-modal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('info-modal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

// Game Functions
function clickCapybara(event) {
    const btn = document.getElementById('capybara-btn');
    clicks++;
    
    // Calculate points
    let points = multiplier;
    
    // Apply power-ups
    if (powerUpMode === 'double') {
        points *= 2;
    } else if (powerUpMode === 'frenzy') {
        points *= 3;
    }
    
    score += points;
    
    // Check for combo
    const currentTime = Date.now();
    if (currentTime - lastClickTime < COMBO_THRESHOLD && clicks > 1) {
        streak++;
        if (streak > 1) {
            createFloatingPoints(event, `🔥 ${streak}x COMBO!`, true);
        }
    } else {
        streak = 0;
    }
    lastClickTime = currentTime;
    
    // Update display
    updateScore();
    updateClicks();
    updateStreak();
    
    // Visual feedback
    btn.style.transform = 'scale(0.9) rotate(5deg)';
    setTimeout(() => {
        btn.style.transform = 'scale(1) rotate(0deg)';
    }, 100);
    
    // Create floating points
    createFloatingPoints(event, `+${points}`, false);
    
    // Update upgrade buttons
    updateUpgradeButtons();
}

function createFloatingPoints(event, text, isCombo) {
    const points = document.createElement('div');
    points.className = isCombo ? 'floating-points combo' : 'floating-points regular';
    points.textContent = text;
    
    const btn = document.getElementById('capybara-btn');
    const rect = btn.getBoundingClientRect();
    
    points.style.left = (rect.left + rect.width / 2 - 20) + 'px';
    points.style.top = (rect.top - 20) + 'px';
    
    document.body.appendChild(points);
    
    setTimeout(() => {
        points.remove();
    }, 1000);
}

function updateScore() {
    document.getElementById('score').textContent = score.toLocaleString();
    updateComboDisplay();
}

function updateClicks() {
    document.getElementById('clicks').textContent = clicks;
}

function updateStreak() {
    document.getElementById('streak').textContent = streak > 1 ? streak + 'x' : 0;
}

function updateComboDisplay() {
    const display = document.getElementById('combo-display');
    if (streak > 3) {
        display.textContent = `🔥 ${streak}x COMBO! 🔥`;
        display.style.animation = 'pulse 0.3s ease';
    } else {
        display.textContent = '';
    }
}

function updateMultiplier() {
    document.getElementById('multiplier').textContent = multiplier + 'x';
}

function buyUpgrade(upgradeIndex, cost, newMultiplier, index) {
    if (score >= cost && multiplier < newMultiplier) {
        score -= cost;
        multiplier = newMultiplier;
        updateScore();
        updateMultiplier();
        showGameMessage(`✨ Purchased! Multiplier now ${newMultiplier}x!`);
        updateUpgradeButtons();
    } else if (multiplier >= newMultiplier) {
        showGameMessage(`Already have this upgrade!`);
    } else {
        showGameMessage(`💰 Need ${cost - score} more points!`);
    }
}

function activatePowerUp(type) {
    if (powerUpActive) {
        showGameMessage('Power-up already active!');
        return;
    }
    
    const costs = { 'double': 20, 'frenzy': 40 };
    const durations = { 'double': 15, 'frenzy': 10 };
    
    if (score >= costs[type]) {
        score -= costs[type];
        powerUpActive = true;
        powerUpMode = type;
        powerUpTime = durations[type];
        
        const messages = {
            'double': '✖️ DOUBLE POINTS ACTIVATED! 15 seconds!',
            'frenzy': '⚡ FRENZY MODE! Click like crazy! 10 seconds!'
        };
        
        showGameMessage(messages[type]);
        updateScore();
        updateUpgradeButtons();
        
        // Add visual effect
        document.body.style.animation = 'none';
        setTimeout(() => {
            document.body.style.animation = 'powerUpPulse 0.3s ease';
        }, 10);
        
        // Countdown
        const countdown = setInterval(() => {
            powerUpTime--;
            if (powerUpTime <= 0) {
                clearInterval(countdown);
                powerUpActive = false;
                powerUpMode = null;
                showGameMessage('Power-up ended!');
                updateUpgradeButtons();
            }
        }, 1000);
    } else {
        showGameMessage(`💰 Need ${costs[type] - score} more points!`);
    }
}

function showGameMessage(message) {
    const messageEl = document.getElementById('game-message');
    messageEl.textContent = message;
    messageEl.style.opacity = '1';
    
    setTimeout(() => {
        messageEl.style.opacity = '0';
    }, 2500);
}

function resetGame() {
    if (confirm('Are you sure? All progress will be lost!')) {
        score = 0;
        clicks = 0;
        multiplier = 1;
        streak = 0;
        powerUpActive = false;
        powerUpMode = null;
        upgradesPurchased = {};
        updateScore();
        updateClicks();
        updateMultiplier();
        updateStreak();
        updateUpgradeButtons();
        showGameMessage('🔄 Game reset! Ready to click again?');
    }
}

function updateUpgradeButtons() {
    const buttons = document.querySelectorAll('.upgrade-btn');
    buttons.forEach((btn, index) => {
        const costs = [5, 15, 30, 50];
        const multipliers = [1.5, 2, 3, 5];
        btn.disabled = score < costs[index] || multiplier >= multipliers[index];
    });
    
    const powerUpButtons = document.querySelectorAll('.power-up-btn');
    powerUpButtons.forEach((btn, index) => {
        const costs = [20, 40];
        btn.disabled = score < costs[index] || powerUpActive;
    });
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes powerUpPulse {
        0%, 100% { background: linear-gradient(135deg, #f8f5f0 0%, #e8dcc8 50%, #d9c89f 100%); }
        50% { background: linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FFD700 100%); }
    }
`;
document.head.appendChild(style);

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    updateUpgradeButtons();
});

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});