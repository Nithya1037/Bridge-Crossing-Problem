// --- NAVIGATION ---
const navBtns = document.querySelectorAll('.nav-btn');
const gotoBtns = document.querySelectorAll('.goto-btn');
const pages = document.querySelectorAll('.page');

function navigateTo(targetId) {
    // Update buttons
    navBtns.forEach(btn => {
        if (btn.dataset.target === targetId) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Update pages
    pages.forEach(page => {
        if (page.id === targetId) {
            page.classList.add('active');
        } else {
            page.classList.remove('active');
        }
    });
}

navBtns.forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.target));
});

gotoBtns.forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.target));
});


// --- INPUT HANDLING ---
const peopleInputs = document.getElementById('people-inputs');
const addPersonBtn = document.getElementById('add-person-btn');
const solveBtn = document.getElementById('solve-btn');
let personCount = 0;

function createPersonInput(time = '') {
    personCount++;
    const id = `person-${personCount}`;
    
    const div = document.createElement('div');
    div.className = 'input-row';
    div.innerHTML = `
        <label for="${id}">Person ${personCount}</label>
        <input type="number" id="${id}" class="person-time" value="${time}" min="1" placeholder="Time (min)">
        <button class="remove-btn" onclick="this.parentElement.remove()" title="Remove person">
            <i class="fa-solid fa-trash"></i>
        </button>
    `;
    peopleInputs.appendChild(div);
}

// Preload default
[1, 2, 5, 10].forEach(time => createPersonInput(time));

addPersonBtn.addEventListener('click', () => createPersonInput(''));


// --- ALGORITHM ---
let calculatedSteps = [];
let totalOptimalTime = 0;

function solveBridgeCrossing(times) {
    // Clone and sort times
    const sorted = [...times].map(Number).sort((a, b) => a - b);
    let n = sorted.length;
    let totalTime = 0;
    const steps = [];
    
    // We will keep track of who is on the left and who is on the right for accurate logging
    let leftSide = [...sorted];
    let rightSide = [];

    // Helper to remove elements from an array by value (only one instance)
    const removeFromList = (list, vals) => {
        vals.forEach(v => {
            const idx = list.indexOf(v);
            if (idx > -1) list.splice(idx, 1);
        });
    };

    while (n > 3) {
        const p1 = sorted[0];
        const p2 = sorted[1];
        const pn1 = sorted[n - 2];
        const pn = sorted[n - 1];

        const costA = p1 + 2 * p2 + pn;
        const costB = 2 * p1 + pn1 + pn;

        if (costA < costB) {
            // Strategy A: Send p1, p2. p1 returns. Send pn1, pn. p2 returns.
            steps.push({ type: 'forward', people: [p1, p2], time: p2 });
            removeFromList(leftSide, [p1, p2]);
            rightSide.push(p1, p2);
            rightSide.sort((a,b) => a-b);
            
            steps.push({ type: 'return', people: [p1], time: p1 });
            removeFromList(rightSide, [p1]);
            leftSide.push(p1);
            leftSide.sort((a,b) => a-b);
            
            steps.push({ type: 'forward', people: [pn1, pn], time: pn });
            removeFromList(leftSide, [pn1, pn]);
            rightSide.push(pn1, pn);
            rightSide.sort((a,b) => a-b);
            
            steps.push({ type: 'return', people: [p2], time: p2 });
            removeFromList(rightSide, [p2]);
            leftSide.push(p2);
            leftSide.sort((a,b) => a-b);
            
            totalTime += costA;
        } else {
            // Strategy B: Send p1, pn. p1 returns. Send p1, pn1. p1 returns.
            steps.push({ type: 'forward', people: [p1, pn], time: pn });
            removeFromList(leftSide, [p1, pn]);
            rightSide.push(p1, pn);
            rightSide.sort((a,b) => a-b);

            steps.push({ type: 'return', people: [p1], time: p1 });
            removeFromList(rightSide, [p1]);
            leftSide.push(p1);
            leftSide.sort((a,b) => a-b);

            steps.push({ type: 'forward', people: [p1, pn1], time: pn1 });
            removeFromList(leftSide, [p1, pn1]);
            rightSide.push(p1, pn1);
            rightSide.sort((a,b) => a-b);

            steps.push({ type: 'return', people: [p1], time: p1 });
            removeFromList(rightSide, [p1]);
            leftSide.push(p1);
            leftSide.sort((a,b) => a-b);

            totalTime += costB;
        }
        
        sorted.pop();
        sorted.pop();
        n -= 2;
    }

    if (n === 3) {
        steps.push({ type: 'forward', people: [sorted[0], sorted[2]], time: sorted[2] });
        steps.push({ type: 'return', people: [sorted[0]], time: sorted[0] });
        steps.push({ type: 'forward', people: [sorted[0], sorted[1]], time: sorted[1] });
        totalTime += sorted[0] + sorted[1] + sorted[2];
    } else if (n === 2) {
        steps.push({ type: 'forward', people: [sorted[0], sorted[1]], time: sorted[1] });
        totalTime += sorted[1];
    } else if (n === 1) {
        steps.push({ type: 'forward', people: [sorted[0]], time: sorted[0] });
        totalTime += sorted[0];
    }

    return { totalTime, steps };
}

solveBtn.addEventListener('click', () => {
    const inputs = document.querySelectorAll('.person-time');
    const times = [];
    inputs.forEach(input => {
        if (input.value && !isNaN(input.value)) {
            times.push(Number(input.value));
        }
    });

    if (times.length === 0) {
        alert("Please enter at least one person's time.");
        return;
    }

    const result = solveBridgeCrossing(times);
    calculatedSteps = result.steps;
    totalOptimalTime = result.totalTime;

    // Update Result UI
    const resultContent = document.getElementById('result-content');
    resultContent.innerHTML = `
        <div class="result-summary">
            <div class="result-total">${totalOptimalTime} minutes</div>
            <div class="result-strategy">
                <strong>Strategy created:</strong> ${calculatedSteps.length} moves calculated to move ${times.length} people across the bridge. Check the Timeline and Animate tabs.
            </div>
            <button class="btn btn-outline w-100" onclick="navigateTo('animate')">Animate Solution</button>
        </div>
    `;

    // Render Timeline
    renderTimeline();
    
    // Setup Animation
    setupAnimation(times);
});

// --- TIMELINE RENDERING ---
function renderTimeline() {
    const timelineList = document.getElementById('timeline-list');
    const timelineTotalTime = document.getElementById('timeline-total-time');
    
    timelineTotalTime.textContent = totalOptimalTime;
    timelineList.innerHTML = '';

    calculatedSteps.forEach((step, index) => {
        const div = document.createElement('div');
        div.className = `timeline-step step-${step.type}`;
        div.setAttribute('data-step', index + 1);
        
        let icon = step.type === 'forward' ? 'fa-arrow-right-to-bracket' : 'fa-arrow-left';
        let actionText = step.type === 'forward' ? 'cross forward' : 'returns with flashlight';
        let peopleStr = step.people.join(' & ');

        div.innerHTML = `
            <div class="timeline-content">
                <div class="step-details">
                    <strong>Person [${peopleStr}]</strong> <i class="fa-solid ${icon}"></i> ${actionText}
                </div>
                <div class="step-time">
                    +${step.time} min
                </div>
            </div>
        `;
        
        timelineList.appendChild(div);
    });
}


// --- ANIMATION CONTROLLER ---
const leftPeopleContainer = document.getElementById('left-people');
const rightPeopleContainer = document.getElementById('right-people');
const crossingArea = document.getElementById('crossing-area');
const flashlight = document.getElementById('flashlight');
const animTimer = document.getElementById('anim-timer');
const stepIndicator = document.getElementById('step-indicator');
const currentStepDesc = document.getElementById('current-step-desc');

let currentAnimStep = 0;
let isAnimating = false;
let animTimeout = null;
let currentElapsedTimer = 0;
let domPeople = {}; // map time -> element

function createPersonElement(time) {
    const p = document.createElement('div');
    p.className = 'person';
    p.textContent = time;
    p.id = `anim-person-${time}`;
    // Generate a slightly different color based on time
    const hue = (time * 30) % 360;
    p.style.backgroundColor = `hsl(${hue}, 70%, 95%)`;
    p.style.border = `2px solid hsl(${hue}, 70%, 50%)`;
    return p;
}

function setupAnimation(times) {
    // Reset state
    clearTimeout(animTimeout);
    isAnimating = false;
    currentAnimStep = 0;
    currentElapsedTimer = 0;
    animTimer.textContent = '0';
    updateStepIndicator();
    
    // Clear DOM
    leftPeopleContainer.innerHTML = '';
    rightPeopleContainer.innerHTML = '';
    crossingArea.innerHTML = ''; // this will remove flashlight
    crossingArea.appendChild(flashlight); // put it back
    
    domPeople = {};
    
    // Create elements
    times.forEach((time, index) => {
        // Handle duplicate times by adding a slight decimal for uniqueness in IDs if needed, 
        // but for simplicity in this demo, let's just make them unique if they clash.
        let uniqueTime = time;
        while(domPeople[uniqueTime]) {
            uniqueTime += 0.001; // Tiny offset to make keys unique
        }
        
        const el = createPersonElement(Math.floor(uniqueTime));
        el.dataset.originalTime = time; // keep original integer time
        el.dataset.uniqueKey = uniqueTime;
        
        domPeople[uniqueTime] = el;
        leftPeopleContainer.appendChild(el);
    });
    
    flashlight.classList.remove('hidden');
    flashlight.style.left = '0';
    flashlight.style.position = 'absolute';
    
    currentStepDesc.textContent = "Ready to start simulation.";
    
    // Reset buttons
    document.getElementById('anim-play').innerHTML = '<i class="fa-solid fa-play"></i> Play';
}

function updateStepIndicator() {
    stepIndicator.textContent = `Step ${currentAnimStep} / ${calculatedSteps.length}`;
}

function movePerson(element, targetContainer) {
    targetContainer.appendChild(element);
}

// Find the DOM element that matches the time and is in the source container
function findPersonEl(time, isReturning) {
    for (let key in domPeople) {
        const el = domPeople[key];
        if (parseFloat(el.dataset.originalTime) === time) {
            // If it's returning, it must be on the right shore. If forward, on the left shore.
            // But visually, we can just grab the element.
            // To handle duplicates safely, we grab one that isn't already "crossing"
            if (!el.classList.contains('crossing')) {
                const parentId = el.parentElement.id;
                if ((isReturning && parentId === 'right-people') || (!isReturning && parentId === 'left-people')) {
                    return el;
                }
            }
        }
    }
    return null;
}

async function playStep(stepIndex) {
    if (stepIndex >= calculatedSteps.length) {
        isAnimating = false;
        document.getElementById('anim-play').innerHTML = '<i class="fa-solid fa-rotate-right"></i> Restart';
        currentStepDesc.textContent = "Simulation complete!";
        return;
    }

    const step = calculatedSteps[stepIndex];
    const isForward = step.type === 'forward';
    
    // Update text
    let actionText = isForward ? 'cross forward' : 'returns';
    currentStepDesc.innerHTML = `Step ${stepIndex + 1}: Person(s) [<strong>${step.people.join(', ')}</strong>] ${actionText} taking <strong>${step.time}</strong> min.`;
    
    // Get elements
    const elsToMove = step.people.map(p => findPersonEl(p, !isForward)).filter(el => el !== null);
    
    // Position elements for crossing
    elsToMove.forEach((el, i) => {
        const rect = el.getBoundingClientRect();
        const crossingRect = crossingArea.getBoundingClientRect();
        
        // Detach and move to crossing area
        el.style.left = isForward ? '0' : 'calc(100% - 40px)';
        el.style.top = `${10 + (i * 10)}px`; // stagger slightly
        el.classList.add('crossing');
        crossingArea.appendChild(el);
    });
    
    // Move flashlight
    flashlight.style.left = isForward ? '0' : 'calc(100% - 24px)';
    
    // Force reflow
    void crossingArea.offsetWidth;
    
    // Animate across
    const moveDuration = 1000; // 1 second real time
    elsToMove.forEach(el => {
        el.style.left = isForward ? 'calc(100% - 40px)' : '0';
    });
    flashlight.style.left = isForward ? 'calc(100% - 24px)' : '0';
    
    // Timer animation
    const startTime = Date.now();
    const startTimer = currentElapsedTimer;
    const endTimer = startTimer + step.time;
    
    return new Promise(resolve => {
        const updateTimer = () => {
            const now = Date.now();
            const progress = Math.min((now - startTime) / moveDuration, 1);
            animTimer.textContent = Math.floor(startTimer + (step.time * progress));
            
            if (progress < 1) {
                requestAnimationFrame(updateTimer);
            } else {
                currentElapsedTimer = endTimer;
                animTimer.textContent = endTimer;
                
                // Finish move
                elsToMove.forEach(el => {
                    el.classList.remove('crossing');
                    el.style.left = '';
                    el.style.top = '';
                    if (isForward) {
                        rightPeopleContainer.appendChild(el);
                    } else {
                        leftPeopleContainer.appendChild(el);
                    }
                });
                
                currentAnimStep++;
                updateStepIndicator();
                resolve();
            }
        };
        requestAnimationFrame(updateTimer);
    });
}

document.getElementById('anim-play').addEventListener('click', async function() {
    if (calculatedSteps.length === 0) {
        alert("Please go to the Input page and click Solve first!");
        navigateTo('input');
        return;
    }
    
    if (isAnimating) {
        // Pause
        isAnimating = false;
        this.innerHTML = '<i class="fa-solid fa-play"></i> Play';
        return;
    }
    
    if (currentAnimStep >= calculatedSteps.length) {
        // Full Restart
        document.getElementById('anim-restart').click();
    }
    
    isAnimating = true;
    this.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
    
    while (isAnimating && currentAnimStep < calculatedSteps.length) {
        await playStep(currentAnimStep);
        if (isAnimating) {
            // Small pause between steps
            await new Promise(r => setTimeout(r, 500));
        }
    }
});

document.getElementById('anim-restart').addEventListener('click', () => {
    if (calculatedSteps.length === 0) return;
    const inputs = Array.from(document.querySelectorAll('.person-time'))
                       .map(i => Number(i.value))
                       .filter(v => v);
    setupAnimation(inputs);
});

document.getElementById('anim-next').addEventListener('click', async () => {
    if (isAnimating || currentAnimStep >= calculatedSteps.length) return;
    await playStep(currentAnimStep);
});

document.getElementById('anim-prev').addEventListener('click', () => {
    // To go backward easily without complex reverse logic, we just rebuild and fast-forward to currentStep - 1
    if (isAnimating || currentAnimStep === 0) return;
    
    const targetStep = currentAnimStep - 1;
    document.getElementById('anim-restart').click();
    
    // Quick fast forward without animations
    fastForwardTo(targetStep);
});

function fastForwardTo(targetStepIndex) {
    if (targetStepIndex <= 0) return;
    
    for (let i = 0; i < targetStepIndex; i++) {
        const step = calculatedSteps[i];
        const isForward = step.type === 'forward';
        
        const elsToMove = step.people.map(p => findPersonEl(p, !isForward)).filter(el => el !== null);
        
        elsToMove.forEach(el => {
            if (isForward) {
                rightPeopleContainer.appendChild(el);
            } else {
                leftPeopleContainer.appendChild(el);
            }
        });
        
        currentElapsedTimer += step.time;
    }
    
    animTimer.textContent = currentElapsedTimer;
    currentAnimStep = targetStepIndex;
    updateStepIndicator();
    
    // Flashlight position
    const lastStep = calculatedSteps[targetStepIndex - 1];
    if (lastStep.type === 'forward') {
        flashlight.style.left = 'calc(100% - 24px)';
    } else {
        flashlight.style.left = '0';
    }
}
