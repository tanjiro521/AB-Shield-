document.addEventListener('DOMContentLoaded', function() {

    // --- MOCK DATA ---
    const mockPatientData = {
        "P001": {
            id: "P001", age: 68, ward: "ICU", pathogen: "Pseudomonas aeruginosa",
            recommendations: [
                { drug: "Meropenem", prediction: "Susceptible", confidence: 0.92, xai: ["Low hospital-wide resistance", "No recent carbapenem exposure"] },
                { drug: "Piperacillin/Tazobactam", prediction: "Intermediate", confidence: 0.65, xai: ["Patient has kidney disease (+20% risk)", "Moderate resistance in ICU"] },
                { drug: "Ciprofloxacin", prediction: "Resistant", confidence: 0.98, xai: ["Patient received Ciprofloxacin 2 months ago (+60% risk)", "High community resistance rate for P. aeruginosa"] }
            ]
        },
        "P002": {
            id: "P002", age: 45, ward: "General Medicine", pathogen: "E. coli",
            recommendations: [
                { drug: "Ceftriaxone", prediction: "Susceptible", confidence: 0.88, xai: ["No recent antibiotic use", "Community-acquired infection"] },
                { drug: "Amoxicillin/Clavulanate", prediction: "Susceptible", confidence: 0.82, xai: ["Low risk profile", "Effective for common urinary pathogens"] },
                { drug: "Trimethoprim/Sulfa", prediction: "Resistant", confidence: 0.95, xai: ["Very high local resistance rates for E. coli (>40%)", "Not recommended empirically"] }
            ]
        }
    };

    // --- DOM Elements ---
    const searchBtn = document.getElementById('searchBtn');
    const voiceBtn = document.getElementById('voiceBtn');
    const patientIdInput = document.getElementById('patientIdInput');
    const resultsPanel = document.getElementById('results-panel');
    const runScenarioBtn = document.getElementById('runScenarioBtn');

    // --- Event Listeners ---
    searchBtn.addEventListener('click', searchPatient);
    patientIdInput.addEventListener('keyup', (event) => { if (event.key === 'Enter') searchPatient(); });
    voiceBtn.addEventListener('click', toggleVoiceAssistant);
    runScenarioBtn.addEventListener('click', runWhatIfScenario);

    // --- Functions ---
    function searchPatient() {
        const patientId = patientIdInput.value.trim().toUpperCase();
        const patient = mockPatientData[patientId];
        
        if (patient) {
            displayPatientData(patient);
            populateWhatIfDropdown(patient);
            resultsPanel.classList.remove('hidden');
        } else {
            resultsPanel.classList.add('hidden');
        }
    }

    function displayPatientData(patient) {
        // This function populates patient details and recommendations table
        // (Copied from previous version, no changes needed)
        document.getElementById('patient-id').textContent = patient.id;
        document.getElementById('patient-age').textContent = patient.age;
        document.getElementById('patient-ward').textContent = patient.ward;
        document.getElementById('patient-pathogen').textContent = patient.pathogen;
    }

    function populateWhatIfDropdown(patient) {
        const select = document.getElementById('whatIfSelect');
        select.innerHTML = '';
        patient.recommendations.forEach(rec => {
            const option = document.createElement('option');
            option.value = rec.prediction;
            option.textContent = rec.drug;
            select.appendChild(option);
        });
    }

    function runWhatIfScenario() {
        const select = document.getElementById('whatIfSelect');
        const selectedPrediction = select.value;
        const resultDiv = document.getElementById('whatIfResult');
        resultDiv.classList.remove('hidden', 'outcome-good', 'outcome-bad');

        if (selectedPrediction === 'Susceptible') {
            resultDiv.textContent = 'Predicted Outcome: High likelihood of treatment success.';
            resultDiv.classList.add('outcome-good');
        } else if (selectedPrediction === 'Intermediate') {
             resultDiv.textContent = 'Predicted Outcome: Uncertain efficacy. Consider alternative or combination therapy.';
            resultDiv.classList.add('outcome-bad');
        } else {
            resultDiv.textContent = 'Predicted Outcome: High risk of treatment failure due to predicted resistance.';
            resultDiv.classList.add('outcome-bad');
        }
    }

    function toggleVoiceAssistant() {
        voiceBtn.classList.toggle('listening');
        if (voiceBtn.classList.contains('listening')) {
            patientIdInput.placeholder = "Listening...";
            // In a real app, you would start voice recognition here
            setTimeout(() => { // Simulate finding a patient via voice
                patientIdInput.value = "P001";
                searchPatient();
                voiceBtn.classList.remove('listening');
                patientIdInput.placeholder = "Enter Patient ID...";
            }, 2000);
        } else {
            patientIdInput.placeholder = "Enter Patient ID...";
            // In a real app, you would stop voice recognition here
        }
    }

    // Chart.js Trend Forecasting Chart (no changes)
    const ctx = document.getElementById('resistanceChart').getContext('2d');
    new Chart(ctx, { /* ... chart configuration from previous version ... */ });
});