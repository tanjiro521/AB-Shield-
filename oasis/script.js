// =====================================================================
// == PAGE PROTECTION SCRIPT (MUST BE AT THE VERY TOP)               ==
// =====================================================================
// This code checks if the user is logged in. If not, it redirects them.
if (localStorage.getItem('isLoggedIn') !== 'true') {
    // For the main index.html, the path to the login page is direct
    if (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/')) {
         window.location.href = 'login/index.html';
    } else {
        // For pages in subdirectories (like /doctor/), the path needs to go up one level
         window.location.href = '../login/index.html';
    }
}


// =====================================================================
// == YOUR DASHBOARD JAVASCRIPT                                      ==
// =====================================================================
// This code will only run if the user is successfully logged in.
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
    if(searchBtn) searchBtn.addEventListener('click', searchPatient);
    if(patientIdInput) patientIdInput.addEventListener('keyup', (event) => { if (event.key === 'Enter') searchPatient(); });
    if(voiceBtn) voiceBtn.addEventListener('click', toggleVoiceAssistant);
    if(runScenarioBtn) runScenarioBtn.addEventListener('click', runWhatIfScenario);

    // --- Functions ---
    function searchPatient() {
        const patientId = patientIdInput.value.trim().toUpperCase();
        const patient = mockPatientData[patientId];
        
        if (patient) {
            displayPatientData(patient);
            populateWhatIfDropdown(patient);
            if(resultsPanel) resultsPanel.classList.remove('hidden');
        } else {
            if(resultsPanel) resultsPanel.classList.add('hidden');
        }
    }

    function displayPatientData(patient) {
        document.getElementById('patient-id').textContent = patient.id;
        document.getElementById('patient-age').textContent = patient.age;
        document.getElementById('patient-ward').textContent = patient.ward;
        document.getElementById('patient-pathogen').textContent = patient.pathogen;
    }

    function populateWhatIfDropdown(patient) {
        const select = document.getElementById('whatIfSelect');
        if(!select) return;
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
        const resultDiv = document.getElementById('whatIfResult');
        if(!select || !resultDiv) return;

        const selectedPrediction = select.value;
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
            setTimeout(() => { 
                patientIdInput.value = "P001";
                searchPatient();
                voiceBtn.classList.remove('listening');
                patientIdInput.placeholder = "Enter Patient ID...";
            }, 2000);
        } else {
            patientIdInput.placeholder = "Enter Patient ID...";
        }
    }

    // Chart.js Trend Forecasting Chart
    const resistanceChart = document.getElementById('resistanceChart');
    if (resistanceChart) {
        const ctx = resistanceChart.getContext('2d');
        // Your Chart.js configuration would go here
        // new Chart(ctx, { /* ... chart configuration ... */ });
    }

    // =====================================================================
    // == VIEW SWITCHER LOGIC                                            ==
    // =====================================================================
    const viewSwitch = document.getElementById('view-switcher');
    const patientLabel = document.querySelector('.patient-label');
    const doctorLabel = document.querySelector('.doctor-label');
    const currentPage = window.location.pathname;

    if (viewSwitch && patientLabel && doctorLabel) {
        // Set the initial state of the toggle based on the current page
        if (currentPage.includes('doctor/index.html')) {
            viewSwitch.checked = true;
            doctorLabel.classList.add('active-view');
            patientLabel.classList.remove('active-view');
        } else {
            viewSwitch.checked = false;
            patientLabel.classList.add('active-view');
            doctorLabel.classList.remove('active-view');
        }

        // Add listener for when the toggle is clicked
        viewSwitch.addEventListener('change', () => {
            if (viewSwitch.checked) {
                // If on the root page, go to doctor/index.html
                if(currentPage.endsWith('index.html') || currentPage.endsWith('/')) {
                    window.location.href = 'doctor/index.html';
                }
            } else {
                 // If on the doctor page, go to the root index.html
                if(currentPage.includes('doctor/index.html')) {
                    window.location.href = '../index.html';
                }
            }
        });
    }


    // =====================================================================
    // == LOGOUT BUTTON LOGIC                                            ==
    // =====================================================================
    const logoutButton = document.getElementById('logoutBtn');

    if(logoutButton) {
        logoutButton.addEventListener('click', (event) => {
            event.preventDefault(); 

            localStorage.removeItem('isLoggedIn');

            // Redirect to login page, adjusting path based on current location
            if (currentPage.includes('doctor/index.html')) {
                window.location.href = '../login/index.html';
            } else {
                window.location.href = 'login/index.html';
            }
        });
    }

});