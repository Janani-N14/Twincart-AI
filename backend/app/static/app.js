// API Base URL
const API_BASE = 'http://localhost:8000/api';

// Tab Management
document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        // Remove active class from all tabs and content
        document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked tab and corresponding content
        tab.classList.add('active');
        const tabId = tab.getAttribute('data-tab');
        document.getElementById(tabId).classList.add('active');
    });
});

// Utility Functions
function showLoading() {
    document.getElementById('loadingOverlay').classList.add('active');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('active');
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// Initialize Charts on Dashboard
let accuracyChart = null;

function initDashboardCharts() {
    // Accuracy Chart
    const ctx = document.getElementById('accuracyChart');
    if (ctx && !accuracyChart) {
        accuracyChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Forecast Accuracy',
                    data: [78, 82, 85, 88],
                    borderColor: '#FF6B35',
                    backgroundColor: 'rgba(255, 107, 53, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 70,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }
}

// Regional Twin Data
const regionalData = {
    'TN-01': {
        state: 'Tamil Nadu',
        sensitivity: '62%',
        temp: '29.5°C',
        festivals: 4,
        languages: ['Tamil', 'English'],
        categories: ['Apparel', 'Silver Jewelry', 'Home Textiles', 'Kitchenware']
    },
    'MH-01': {
        state: 'Maharashtra',
        sensitivity: '58%',
        temp: '27.2°C',
        festivals: 4,
        languages: ['Marathi', 'Hindi', 'English'],
        categories: ['Apparel', 'Electronics', 'Footwear', 'Beauty']
    },
    'KA-01': {
        state: 'Karnataka',
        sensitivity: '56%',
        temp: '26.5°C',
        festivals: 4,
        languages: ['Kannada', 'English', 'Hindi'],
        categories: ['Apparel', 'Electronics', 'Footwear', 'Beauty']
    },
    'GJ-01': {
        state: 'Gujarat',
        sensitivity: '60%',
        temp: '27.0°C',
        festivals: 4,
        languages: ['Gujarati', 'Hindi', 'English'],
        categories: ['Apparel', 'Footwear', 'Home Decor', 'Electronics']
    }
};

// Regional Twins - Load region data
let demandChart = null;

document.getElementById('regionSelect')?.addEventListener('change', (e) => {
    const regionId = e.target.value;
    const data = regionalData[regionId];
    
    if (data) {
        document.getElementById('regionState').textContent = data.state;
        document.getElementById('regionSensitivity').textContent = data.sensitivity;
        document.getElementById('regionTemp').textContent = data.temp;
        document.getElementById('regionFestivals').textContent = data.festivals;
        
        // Languages
        const languagesContainer = document.getElementById('regionLanguages');
        languagesContainer.innerHTML = data.languages.map(lang => 
            `<span class="tag">${lang}</span>`
        ).join('');
        
        // Categories
        const categoriesContainer = document.getElementById('regionCategories');
        categoriesContainer.innerHTML = data.categories.map(cat => 
            `<span class="tag">${cat}</span>`
        ).join('');
        
        // Update demand chart
        updateDemandChart(regionId);
    }
});

function updateDemandChart(regionId) {
    const ctx = document.getElementById('demandChart');
    if (!ctx) return;
    
    // Sample demand data
    const demandData = [65, 72, 78, 85, 88, 82, 79];
    
    if (demandChart) {
        demandChart.destroy();
    }
    
    demandChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'],
            datasets: [{
                label: 'Demand Index',
                data: demandData,
                borderColor: '#FF6B35',
                backgroundColor: 'rgba(255, 107, 53, 0.1)',
                tension: 0.4,
                fill: true,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 50,
                    max: 100
                }
            }
        }
    });
}

// Campaign Generation
let budgetChart = null;

document.getElementById('generateCampaign')?.addEventListener('click', async () => {
    const regionId = document.getElementById('campaignRegion').value;
    const segmentId = document.getElementById('campaignSegment').value || null;
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE}/campaigns/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                region_id: regionId,
                segment_id: segmentId
            })
        });
        
        if (!response.ok) throw new Error('Campaign generation failed');
        
        const data = await response.json();
        displayCampaignResults(data);
        showToast('Campaign generated successfully!');
    } catch (error) {
        showToast('Error generating campaign: ' + error.message);
        console.error(error);
    } finally {
        hideLoading();
    }
});

function displayCampaignResults(data) {
    const resultsContainer = document.getElementById('campaignResults');
    resultsContainer.style.display = 'block';
    
    // Trends
    const trendsContainer = document.getElementById('campaignTrends');
    trendsContainer.innerHTML = data.trends.map(trend => 
        `<span class="tag">${trend}</span>`
    ).join('');
    
    // Demand Forecast
    const demandContainer = document.getElementById('campaignDemand');
    demandContainer.innerHTML = Object.entries(data.demand_forecast)
        .slice(0, 5)
        .map(([category, value]) => 
            `<div class="region-item">
                <div class="region-name">${category}</div>
                <div class="region-metric">${Math.round(value)}/100</div>
            </div>`
        ).join('');
    
    // Campaign Copy
    const copyContainer = document.getElementById('campaignCopy');
    copyContainer.innerHTML = data.campaign_copy.map(copy => 
        `<div class="campaign-copy-item">${copy}</div>`
    ).join('');
    
    // Budget Allocation
    displayBudgetChart(data.budget_allocation);
}

function displayBudgetChart(budgetData) {
    const ctx = document.getElementById('budgetChart');
    if (!ctx) return;
    
    if (budgetChart) {
        budgetChart.destroy();
    }
    
    const labels = Object.keys(budgetData).map(key => 
        key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
    );
    const values = Object.values(budgetData).map(v => (v * 100).toFixed(1));
    
    budgetChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Budget Allocation (%)',
                data: values,
                backgroundColor: [
                    '#FF6B35',
                    '#F7931E',
                    '#0284C7',
                    '#10B981',
                    '#F59E0B'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 50,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// Simulation
let revenueChart = null;

document.getElementById('runSimulation')?.addEventListener('click', async () => {
    const regionId = document.getElementById('simRegion').value;
    const budget = parseFloat(document.getElementById('simBudget').value);
    const strategy = document.getElementById('simStrategy').value;
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE}/simulation/run`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                region_id: regionId,
                segment_id: null,
                budget_usd: budget,
                campaign_strategy: strategy
            })
        });
        
        if (!response.ok) throw new Error('Simulation failed');
        
        const data = await response.json();
        displaySimulationResults(data, budget);
        showToast('Simulation completed!');
    } catch (error) {
        showToast('Error running simulation: ' + error.message);
        console.error(error);
    } finally {
        hideLoading();
    }
});

function displaySimulationResults(data, budget) {
    const resultsContainer = document.getElementById('simulationResults');
    resultsContainer.style.display = 'block';
    
    // Metrics
    document.getElementById('simConversion').textContent = (data.conversion_rate * 100).toFixed(2) + '%';
    document.getElementById('simConversionChange').textContent = '+0.8%';
    
    document.getElementById('simRevenue').textContent = '$' + data.revenue_usd.toLocaleString();
    document.getElementById('simRevenueChange').textContent = '+18%';
    
    document.getElementById('simROI').textContent = data.roi.toFixed(1) + 'x';
    document.getElementById('simROIChange').textContent = data.roi >= 5 ? 'Excellent' : 'Good';
    
    // Revenue Chart
    displayRevenueChart(budget, data.revenue_usd);
}

function displayRevenueChart(budget, revenue) {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    
    if (revenueChart) {
        revenueChart.destroy();
    }
    
    // Generate 30-day projection
    const days = Array.from({length: 30}, (_, i) => `Day ${i + 1}`);
    const revenueData = days.map((_, i) => {
        const growthFactor = Math.min(1, (i + 1) / 30);
        const randomFactor = 0.9 + Math.random() * 0.2;
        return (revenue * growthFactor * randomFactor) / 30;
    });
    
    revenueChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: days,
            datasets: [{
                label: 'Daily Revenue',
                data: revenueData,
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

// Seller Intelligence
document.getElementById('askAdvisor')?.addEventListener('click', async () => {
    const question = document.getElementById('sellerQuestion').value.trim();
    
    if (!question) {
        showToast('Please enter a question');
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE}/sellers/ask`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                question: question,
                region_id: 'TN-01'
            })
        });
        
        if (!response.ok) throw new Error('Query failed');
        
        const data = await response.json();
        displayAdvisorResponse(data.answer);
        showToast('AI analysis complete!');
    } catch (error) {
        showToast('Error: ' + error.message);
        console.error(error);
    } finally {
        hideLoading();
    }
});

function displayAdvisorResponse(answer) {
    const responseContainer = document.getElementById('sellerResponse');
    const answerContainer = document.getElementById('advisorAnswer');
    
    responseContainer.style.display = 'block';
    answerContainer.textContent = answer;
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initDashboardCharts();
    
    // Load initial region data
    if (document.getElementById('regionSelect')) {
        document.getElementById('regionSelect').dispatchEvent(new Event('change'));
    }
});
