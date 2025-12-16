
// Database of Symptoms
const symptoms = [
    { id: 'fever', name: 'Fever', icon: 'fa-temperature-high' },
    { id: 'cough', name: 'Cough', icon: 'fa-lungs' },
    { id: 'headache', name: 'Headache', icon: 'fa-brain' },
    { id: 'fatigue', name: 'Fatigue', icon: 'fa-battery-quarter' },
    { id: 'sore_throat', name: 'Sore Throat', icon: 'fa-head-side-cough' },
    { id: 'nausea', name: 'Nausea', icon: 'fa-face-dizzy' },
    { id: 'chills', name: 'Chills', icon: 'fa-snowflake' },
    { id: 'body_ache', name: 'Body Aches', icon: 'fa-person-dots-from-line' },
    { id: 'runny_nose', name: 'Runny Nose', icon: 'fa-box-tissue' }
];

// Simple Logic Engine
const conditions = {
    'flu': {
        name: 'Seasonal Flu (Influenza)',
        symptoms: ['fever', 'cough', 'fatigue', 'body_ache', 'chills'],
        advice: ['Rest and sleep to boost the immune system', 'Drink plenty of fluids', 'Take over-the-counter pain relievers if needed'],
        baseCost: 50,
        severityBase: 2
    },
    'cold': {
        name: 'Common Cold',
        symptoms: ['runny_nose', 'sore_throat', 'cough', 'sneezing'],
        advice: ['Stay hydrated', 'Rest', 'Gargle with salt water', 'Use decongestants'],
        baseCost: 20,
        severityBase: 1
    },
    'migraine': {
        name: 'Migraine / Tension Headache',
        symptoms: ['headache', 'nausea', 'sensitivity_to_light'],
        advice: ['Rest in a quiet, dark room', 'Apply hot or cold compresses', 'Hydrate well'],
        baseCost: 100,
        severityBase: 2
    },
    'fatigue': {
        name: 'General Fatigue / Dehydration',
        symptoms: ['fatigue', 'headache', 'dizziness'],
        advice: ['Drink water immediately', 'Eat a banana or salty snack', 'Rest'],
        baseCost: 0,
        severityBase: 1
    }
};

// Initialize UI
document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('symptomGrid');

    symptoms.forEach(sym => {
        const div = document.createElement('div');
        div.innerHTML = `
            <input type="checkbox" id="${sym.id}" class="symptom-checkbox" value="${sym.id}">
            <label for="${sym.id}" class="symptom-label">
                <i class="fa-solid ${sym.icon}"></i> ${sym.name}
            </label>
        `;
        grid.appendChild(div);
    });

    document.getElementById('analyzeBtn').addEventListener('click', analyzeSymptoms);
    document.getElementById('resetBtn').addEventListener('click', resetDiagnosis);
});

function analyzeSymptoms() {
    const selectedOptions = document.querySelectorAll('.symptom-checkbox:checked');
    const selectedIds = Array.from(selectedOptions).map(cb => cb.value);

    if (selectedIds.length === 0) {
        alert('Please select at least one symptom.');
        return;
    }

    // Logic: Find best match
    // Score each condition based on how many selected symptoms match it
    let bestMatch = null;
    let maxScore = 0;

    for (const [key, cond] of Object.entries(conditions)) {
        let score = 0;
        selectedIds.forEach(id => {
            if (cond.symptoms.includes(id)) score++;
        });

        // Simple normalization
        let matchPercentage = score / cond.symptoms.length;

        if (score > 0 && matchPercentage > maxScore) {
            maxScore = matchPercentage;
            bestMatch = cond;
        }
    }

    // Fallback
    if (!bestMatch || maxScore < 0.3) {
        bestMatch = {
            name: 'Undetermined Viral Infection',
            advice: ['Monitor symptoms', 'See a doctor if symptoms persist'],
            baseCost: 50,
            severityBase: 1
        };
    }

    displayResults(bestMatch, selectedIds.length);
}

function displayResults(condition, symptomCount) {
    const panel = document.getElementById('resultsPanel');
    const title = document.getElementById('conditionTitle');
    const desc = document.getElementById('conditionDesc');
    const sevFill = document.getElementById('severityFill');
    const sevText = document.getElementById('severityText');
    const costText = document.getElementById('costText');
    const adviceList = document.getElementById('adviceList');
    const badge = document.getElementById('conditionBadge');

    panel.classList.remove('hidden');

    // Animate scroll
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });

    title.innerText = condition.name;
    desc.innerText = `Based on your symptoms, this is a likely possibility.`;

    // Severity Calculation (Rule-based)
    // If lots of symptoms selected OR condition is severe
    let severityLevel = condition.severityBase;
    if (symptomCount > 4) severityLevel += 1;

    let severityPercent = 33;
    let severityLabel = 'Mild';
    let color = 'var(--success)';

    if (severityLevel >= 3) {
        severityPercent = 100;
        severityLabel = 'Severe';
        color = 'var(--danger)';
    } else if (severityLevel === 2) {
        severityPercent = 66;
        severityLabel = 'Moderate';
        color = 'var(--warning)';
    }

    sevFill.style.width = `${severityPercent}%`;
    sevFill.style.backgroundColor = color;
    sevText.innerText = severityLabel;
    badge.innerText = severityLabel;
    badge.style.backgroundColor = color;
    badge.style.color = '#000';

    // Cost Calculation
    let cost = condition.baseCost;
    if (severityLabel === 'Serious') cost *= 2;
    costText.innerText = `$${cost} - $${cost * 1.5}`;

    // Health Score Calculation
    // Base 100, minus 10 per symptom, minus extra for severity
    let currentScore = 100;
    currentScore -= (symptomCount * 10);
    if (severityLabel === 'Moderate') currentScore -= 15;
    if (severityLabel === 'Severe') currentScore -= 25;
    if (currentScore < 0) currentScore = 0;

    const scoreText = document.getElementById('healthScoreText');
    const scoreCircle = document.querySelector('.score-circle');

    scoreText.innerText = currentScore;

    // Dynamic Color for Score
    if (currentScore > 80) scoreCircle.style.borderColor = 'var(--success)';
    else if (currentScore > 50) scoreCircle.style.borderColor = 'var(--warning)';
    else scoreCircle.style.borderColor = 'var(--danger)';

    // Advice
    adviceList.innerHTML = '';
    condition.advice.forEach(item => {
        const li = document.createElement('li');
        li.innerText = item;
        adviceList.appendChild(li);
    });
}

function resetDiagnosis() {
    document.querySelectorAll('.symptom-checkbox').forEach(cb => cb.checked = false);
    document.getElementById('resultsPanel').classList.add('hidden');
}

// BMI Calculator
function calculateBMI() {
    const h = parseFloat(document.getElementById('bmiHeight').value);
    const w = parseFloat(document.getElementById('bmiWeight').value);
    const resDiv = document.getElementById('bmiResult');

    if (!h || !w) return;

    // BMI = kg / (m^2)
    const bmi = w / ((h / 100) ** 2);
    let status = '';
    let color = '';

    if (bmi < 18.5) { status = 'Underweight'; color = '#facc15'; }
    else if (bmi < 25) { status = 'Healthy'; color = '#4ade80'; }
    else if (bmi < 30) { status = 'Overweight'; color = '#facc15'; }
    else { status = 'Obese'; color = '#f87171'; }

    resDiv.innerHTML = `BMI: <b>${bmi.toFixed(1)}</b> <span style="color:${color}">(${status})</span>`;
}

function calculateCalories() {
    // Simple placeholder logic for demo
    // Usually requires Age/Gender, assuming average adult male for simple rule-based demo
    const activity = parseFloat(document.getElementById('activityLevel').value);
    // BMR approx
    const bmr = 1800;
    const tdee = Math.round(bmr * activity);

    document.getElementById('calorieResult').innerText = `Approx. Daily Needs: ${tdee} kcal`;
}
