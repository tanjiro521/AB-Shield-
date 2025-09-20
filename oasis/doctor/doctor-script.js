// doctor-script.js

/*
// =====================================================================
// == PAGE PROTECTION SCRIPT (Temporarily Disabled for Development)    ==
// =====================================================================
// This script is commented out so you can work on this page directly.
// Uncomment it when you want to re-enable the login requirement.
if (localStorage.getItem('isLoggedIn') !== 'true') {
    window.location.href = '../login/index.html';
}
*/


document.addEventListener('DOMContentLoaded', () => {
    // --- 1. MOCK DATA ---
    const mockPatients = [
        { id: 1, name: 'Sarah Johnson', age: 45, ward: 'ICU', condition: 'Pneumonia', riskLevel: 'high' },
        { id: 2, name: 'Michael Chen', age: 62, ward: 'General Medicine', condition: 'UTI', riskLevel: 'medium' },
        { id: 3, name: 'Emma Davis', age: 28, ward: 'Emergency', condition: 'Sepsis', riskLevel: 'high' },
        { id: 4, name: 'David Wilson', age: 78, ward: 'Cardiology', condition: 'Endocarditis', riskLevel: 'high' },
        { id: 5, name: 'Linda Rodriguez', age: 55, ward: 'General Medicine', condition: 'Cellulitis', riskLevel: 'low' },
    ];

    const resistanceTrends = [
        { month: 'May', resistance: 15 }, { month: 'Jun', resistance: 18 },
        { month: 'Jul', resistance: 22 }, { month: 'Aug', resistance: 19 }, { month: 'Sep', resistance: 25 }
    ];

    const pathogenData = [
        { pathogen: 'E. coli', resistance: 35 }, { pathogen: 'S. aureus', resistance: 28 },
        { pathogen: 'K. pneumoniae', resistance: 42 }, { pathogen: 'P. aeruginosa', resistance: 38 }
    ];

    // --- 2. STATE MANAGEMENT ---
    let selectedPatient = mockPatients[0];
    let searchTerm = '';
    
    // --- 3. DOM ELEMENT REFERENCES ---
    const patientListContainer = document.getElementById('patient-list-container');
    const searchInput = document.getElementById('search-input');
    const patientDetailsContainer = document.getElementById('patient-details-container');
    const resistanceChartCtx = document.getElementById('resistance-trends-chart');
    const pathogenChartCtx = document.getElementById('pathogen-chart');

    // --- 4. CORE LOGIC ---
    const getRecommendations = (patient) => {
        // This function simulates the AI model's output
        if (patient.condition === 'Pneumonia') {
            return [
                { antibiotic: 'Ceftriaxone', efficacy: 85, resistance: 15, recommended: true, reasoning: 'Low resistance rate in ICU, good penetration for pneumonia.' },
                { antibiotic: 'Levofloxacin', efficacy: 72, resistance: 28, recommended: false, reasoning: 'High resistance trend for this pathogen in your ward.' }
            ];
        }
        if (patient.condition === 'UTI'){
            return [
                { antibiotic: 'Nitrofurantoin', efficacy: 92, resistance: 8, recommended: true, reasoning: 'Excellent efficacy for uncomplicated UTIs with low resistance.' },
                { antibiotic: 'Ciprofloxacin', efficacy: 65, resistance: 35, recommended: false, reasoning: 'Significant regional resistance noted for E. coli.' }
            ];
        }
        return [
            { antibiotic: 'Vancomycin', efficacy: 88, resistance: 12, recommended: true, reasoning: 'Broad coverage for suspected gram-positive infections.' }
        ];
    };

    // --- 5. RENDER FUNCTIONS ---
    
    /** Renders the list of patients based on the current search term */
    const renderPatientList = () => {
        patientListContainer.innerHTML = ''; // Clear previous list
        const filteredPatients = mockPatients.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

        filteredPatients.forEach(patient => {
            const isSelected = selectedPatient.id === patient.id;
            const riskBadgeClass = patient.riskLevel === 'high' ? 'bg-red-500/80 text-white' : 'bg-gray-600 text-gray-200';
            
            const patientDiv = document.createElement('div');
            patientDiv.className = `p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                isSelected 
                ? 'bg-blue-500/20 border-blue-500/50 neon-glow' 
                : 'hover:bg-gray-700/30 border-gray-700/30'
            }`;
            patientDiv.innerHTML = `
                <div class="flex justify-between items-start">
                    <div>
                        <p class="font-medium text-white">${patient.name}</p>
                        <p class="text-sm text-gray-400">${patient.condition}</p>
                        <p class="text-xs text-gray-500">${patient.ward}</p>
                    </div>
                    <span class="px-2 py-1 text-xs font-semibold rounded-full ${riskBadgeClass}">
                        ${patient.riskLevel}
                    </span>
                </div>
            `;
            // Add event listener to handle patient selection
            patientDiv.addEventListener('click', () => {
                selectedPatient = patient;
                renderAll(); // Re-render everything on selection change
            });
            patientListContainer.appendChild(patientDiv);
        });
    };
    
    /** Renders the details and AI recommendations for the selected patient */
    const renderPatientDetails = () => {
        const recommendations = getRecommendations(selectedPatient);
        
        patientDetailsContainer.innerHTML = `
            <div class="flex items-center space-x-4 mb-6">
                <img src="https://i.pravatar.cc/64?u=${selectedPatient.id}" alt="Patient" class="w-16 h-16 rounded-full object-cover border-2 border-blue-400">
                <div>
                    <h3 class="text-xl text-white font-semibold">${selectedPatient.name}</h3>
                    <p class="text-gray-400">Age ${selectedPatient.age} • ${selectedPatient.ward}</p>
                    <p class="text-sm text-gray-400">Condition: <strong>${selectedPatient.condition}</strong></p>
                </div>
            </div>
            <div class="space-y-4">
                <h4 class="font-medium flex items-center space-x-2 text-white">
                    <i data-lucide="brain-circuit" class="w-5 h-5 text-blue-400"></i>
                    <span>AI Recommendations</span>
                </h4>
                ${recommendations.map(rec => `
                    <div class="p-4 border rounded-lg glass-effect ${rec.recommended ? 'border-blue-500/50' : 'border-red-500/50'}">
                        <div class="flex justify-between items-center mb-3">
                            <div class="flex items-center space-x-3">
                                <h5 class="font-medium text-white">${rec.antibiotic}</h5>
                                ${rec.recommended 
                                    ? '<i data-lucide="check-circle" class="w-5 h-5 text-cyan-400"></i>' 
                                    : '<i data-lucide="alert-triangle" class="w-5 h-5 text-red-400"></i>'
                                }
                            </div>
                            <span class="px-2 py-1 text-xs font-bold rounded-full ${rec.recommended ? 'bg-cyan-500/80 text-white neon-glow-cyan' : 'bg-red-500/80 text-white'}">
                                ${rec.recommended ? 'Recommended' : 'Caution'}
                            </span>
                        </div>
                        
                        <div class="grid grid-cols-2 gap-4 mb-3">
                            <div>
                                <p class="text-sm text-gray-400">Predicted Efficacy</p>
                                <div class="progress-bar mt-1">
                                    <div class="progress-bar-inner" style="width: ${rec.efficacy}%; background: linear-gradient(90deg, var(--primary-color), var(--accent-color));"></div>
                                </div>
                                <p class="text-xs text-gray-500 mt-1">${rec.efficacy}%</p>
                            </div>
                            <div>
                                <p class="text-sm text-gray-400">Resistance Risk</p>
                                <div class="progress-bar mt-1">
                                    <div class="progress-bar-inner" style="width: ${rec.resistance}%; background: linear-gradient(90deg, #f87171, #ef4444);"></div>
                                </div>
                                <p class="text-xs text-gray-500 mt-1">${rec.resistance}%</p>
                            </div>
                        </div>
                        
                        <div class="bg-blue-900/20 border border-blue-800/30 p-3 rounded mt-2">
                            <p class="text-sm text-white">
                                <strong class="text-blue-300">AI Reasoning:</strong> ${rec.reasoning}
                            </p>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    };

    /** Initializes and renders the charts using Chart.js */
    const renderCharts = () => {
        // Chart.js global defaults
        Chart.defaults.color = '#8b949e';
        Chart.defaults.borderColor = 'rgba(79, 172, 254, 0.2)';

        // Resistance Trends Line Chart
        new Chart(resistanceChartCtx, {
            type: 'line',
            data: {
                labels: resistanceTrends.map(d => d.month),
                datasets: [{
                    label: 'Resistance %',
                    data: resistanceTrends.map(d => d.resistance),
                    borderColor: 'rgba(79, 172, 254, 1)',
                    backgroundColor: 'rgba(79, 172, 254, 0.2)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#00f2fe',
                    pointBorderColor: '#fff',
                    pointHoverRadius: 6,
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });

        // Pathogen Bar Chart
        const barGradient = pathogenChartCtx.getContext('2d').createLinearGradient(0, 0, 0, 300);
        barGradient.addColorStop(0, 'rgba(0, 242, 254, 0.8)');
        barGradient.addColorStop(1, 'rgba(79, 172, 254, 0.8)');

        new Chart(pathogenChartCtx, {
            type: 'bar',
            data: {
                labels: pathogenData.map(d => d.pathogen),
                datasets: [{
                    label: 'Resistance %',
                    data: pathogenData.map(d => d.resistance),
                    backgroundColor: barGradient,
                    borderRadius: 4,
                    borderColor: 'rgba(0, 242, 254, 1)',
                    borderWidth: 1,
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } } } }
        });
    };

    /** A helper function to call all necessary render functions */
    const renderAll = () => {
        renderPatientList();
        renderPatientDetails();
        // This function from the Lucide library must be called after new icons are added to the DOM
        lucide.createIcons();
    }

    // --- 6. EVENT LISTENERS ---
    searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        renderPatientList();
    });

    // --- 7. INITIAL RENDER ---
    renderAll();
    renderCharts();
});