/**
 * TwinCart AI - Enterprise Frontend
 * Preserves all existing backend integrations
 */

// ===== CONFIGURATION =====
const API_BASE = 'http://localhost:8000/api';

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Setup event listeners
    setupNavigation();
    setupSidebar();
    initializeCharts();
    setupFormHandlers();
    
    // Load initial data
    loadRegions();
});

// ===== NAVIGATION =====
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = item.getAttribute('data-page');
            navigateToPage(pageId);
        });
    });
}

function navigateToPage(pageId) {
    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-page="${pageId}"]`).classList.add('active');
    
    // Update page content
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(`page-${pageId}`).classList.add('active');
    
    // Update page title
    const titles = {
        'overview': 'Overview',
        'regional-twins': 'Regional Twins',
        'campaign-studio': 'Campaign Studio',
        'simulation': 'What-If Simulation',
        'seller-intelligence': 'Seller Intelligence'
    };
    document.getElementById('currentPageTitle').textContent = titles[pageId] || pageId;
    
    // Reinitialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// ===== SIDEBAR =====
function setupSidebar() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
    const sidebar = document.getElementById('sidebar');
    
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }
    
    if (mobileSidebarToggle) {
        mobileSidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }
}

// ===== UTILITY FUNCTIONS =====
function showLoading() {
    document.getElementById('loadingOverlay').classList.add('active');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('active');
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = toast.querySelector('.toast-message');
    toastMessage.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== CHARTS =====
let charts = {
    accuracy: null,
    demand: null,
    budget: null,
    revenue: null
};

function initializeCharts() {
    initAccuracyChart();
}

function initAccuracyChart() {
    const ctx = document.getElementById('accuracyChart');
    if (!ctx) return;
    
    if (charts.accuracy) {
        charts.accuracy.destroy();
    }
    
    charts.accuracy = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [{
                label: 'Forecast Accuracy',
                data: [78, 82, 85, 88],
                borderColor: '#F97316',
                backgroundColor: 'rgba(249, 115, 22, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1F2937',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    padding: 12,
                    borderColor: '#E5E7EB',
                    borderWidth: 1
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
                    },
                    grid: {
                        color: '#F3F4F6'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// ===== REGIONAL TWINS =====
let regionalData = {};

async function loadRegions() {
    try {
        const response = await fetch(`${API_BASE}/twins/regions`);
        if (!response.ok) throw new Error('Failed to load regions');
        
        const regions = await response.json();
        regionalData = {};
        
        regions.forEach(region => {
            regionalData[region.region_id] = region;
        });
        
        console.log('Loaded regions:', Object.keys(regionalData).length);
    } catch (error) {
        console.error('Error loading regions:', error);
    }
}

document.getElementById('regionSelect')?.addEventListener('change', async (e) => {
    const regionId = e.target.value;
    if (!regionId) {
        document.getElementById('regionDataContainer').style.display = 'none';
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE}/twins/regions/${regionId}`);
        if (!response.ok) throw new Error('Failed to load region data');
        
        const data = await response.json();
        displayRegionData(data);
        document.getElementById('regionDataContainer').style.display = 'block';
    } catch (error) {
        console.error('Error loading region:', error);
        showToast('Error loading region data', 'error');
    } finally {
        hideLoading();
    }
});

function displayRegionData(data) {
    // Update metrics
    document.getElementById('regionState').textContent = data.state;
    document.getElementById('regionSensitivity').textContent = (data.price_sensitivity * 100).toFixed(0) + '%';
    document.getElementById('regionTemp').textContent = data.avg_temperature_c.toFixed(1) + '°C';
    document.getElementById('regionFestivals').textContent = data.active_festivals.length;
    
    // Sensitivity label
    const sensitivity = data.price_sensitivity;
    const sensitivityLabel = document.getElementById('regionSensitivityLabel');
    if (sensitivity > 0.7) {
        sensitivityLabel.textContent = 'Very high';
        sensitivityLabel.className = 'metric-change negative';
    } else if (sensitivity > 0.6) {
        sensitivityLabel.textContent = 'High';
        sensitivityLabel.className = 'metric-change';
    } else {
        sensitivityLabel.textContent = 'Moderate';
        sensitivityLabel.className = 'metric-change positive';
    }
    
    // Languages
    const languagesContainer = document.getElementById('regionLanguages');
    languagesContainer.innerHTML = data.languages.map(lang => 
        `<span class="tag">${lang}</span>`
    ).join('');
    
    // Categories
    const categoriesContainer = document.getElementById('regionCategories');
    categoriesContainer.innerHTML = data.top_categories.map(cat => 
        `<span class="tag">${cat}</span>`
    ).join('');
    
    // Update demand chart
    updateDemandChart(data.region_id);
}

function updateDemandChart(regionId) {
    const ctx = document.getElementById('demandChart');
    if (!ctx) return;
    
    // Sample demand data - in production this would come from the API
    const demandData = [65, 72, 78, 85, 88, 82, 79];
    
    if (charts.demand) {
        charts.demand.destroy();
    }
    
    charts.demand = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'],
            datasets: [{
                label: 'Demand Index',
                data: demandData,
                borderColor: '#F97316',
                backgroundColor: 'rgba(249, 115, 22, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2,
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
                },
                tooltip: {
                    backgroundColor: '#1F2937',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    padding: 12,
                    borderColor: '#E5E7EB',
                    borderWidth: 1
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 50,
                    max: 100,
                    grid: {
                        color: '#F3F4F6'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// ===== CAMPAIGN STUDIO =====
function setupFormHandlers() {
    // Campaign Generation
    document.getElementById('generateCampaign')?.addEventListener('click', generateCampaign);
    
    // Simulation
    document.getElementById('runSimulation')?.addEventListener('click', runSimulation);
    
    // Seller Intelligence
    document.getElementById('askAdvisor')?.addEventListener('click', askSellerAdvisor);
    
    // Dashboard refresh
    document.getElementById('refreshDashboard')?.addEventListener('click', () => {
        showToast('Dashboard refreshed');
        initializeCharts();
    });
}

async function generateCampaign() {
    const regionId = document.getElementById('campaignRegion').value;
    const segmentId = document.getElementById('campaignSegment').value || null;
    
    if (!regionId) {
        showToast('Please select a region', 'error');
        return;
    }
    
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
        showToast('Error generating campaign: ' + error.message, 'error');
        console.error(error);
    } finally {
        hideLoading();
    }
}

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
    const demandEntries = Object.entries(data.demand_forecast)
        .slice(0, 5)
        .sort((a, b) => b[1] - a[1]);
    
    demandContainer.innerHTML = demandEntries.map(([category, value]) => `
        <div class="demand-item">
            <span style="font-weight: 600; color: var(--gray-900); text-transform: capitalize;">${category}</span>
            <span style="font-weight: 700; color: var(--accent);">${Math.round(value)}/100</span>
        </div>
    `).join('');
    
    // Campaign Copy
    const copyContainer = document.getElementById('campaignCopy');
    copyContainer.innerHTML = data.campaign_copy.map((copy, index) => `
        <div class="campaign-copy-item">
            ${copy}
        </div>
    `).join('');
    
    // Budget Allocation
    displayBudgetChart(data.budget_allocation);
}

function displayBudgetChart(budgetData) {
    const ctx = document.getElementById('budgetChart');
    if (!ctx) return;
    
    if (charts.budget) {
        charts.budget.destroy();
    }
    
    const labels = Object.keys(budgetData).map(key => 
        key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
    );
    const values = Object.values(budgetData).map(v => (v * 100).toFixed(1));
    
    charts.budget = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Budget Allocation (%)',
                data: values,
                backgroundColor: [
                    '#F97316',
                    '#EA580C',
                    '#2563EB',
                    '#10B981',
                    '#F59E0B'
                ],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1F2937',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    padding: 12,
                    borderColor: '#E5E7EB',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            return context.parsed.y + '%';
                        }
                    }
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
                    },
                    grid: {
                        color: '#F3F4F6'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// ===== SIMULATION =====
async function runSimulation() {
    const regionId = document.getElementById('simRegion').value;
    const budget = parseFloat(document.getElementById('simBudget').value);
    const strategy = document.getElementById('simStrategy').value;
    
    if (!regionId) {
        showToast('Please select a region', 'error');
        return;
    }
    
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
        showToast('Simulation completed successfully!');
    } catch (error) {
        showToast('Error running simulation: ' + error.message, 'error');
        console.error(error);
    } finally {
        hideLoading();
    }
}

function displaySimulationResults(data, budget) {
    const resultsContainer = document.getElementById('simulationResults');
    resultsContainer.style.display = 'block';
    
    // Metrics
    document.getElementById('simConversion').textContent = (data.conversion_rate * 100).toFixed(2) + '%';
    document.getElementById('simConversionChange').textContent = '+0.8%';
    
    document.getElementById('simRevenue').textContent = '$' + data.revenue_usd.toLocaleString();
    document.getElementById('simRevenueChange').textContent = '+18%';
    
    const roi = data.roi;
    document.getElementById('simROI').textContent = roi.toFixed(1) + 'x';
    
    const roiLabel = document.getElementById('simROILabel');
    if (roi >= 7) {
        roiLabel.textContent = 'Excellent';
        roiLabel.className = 'metric-change positive';
    } else if (roi >= 5) {
        roiLabel.textContent = 'Good';
        roiLabel.className = 'metric-change positive';
    } else if (roi >= 3) {
        roiLabel.textContent = 'Moderate';
        roiLabel.className = 'metric-change';
    } else {
        roiLabel.textContent = 'Low';
        roiLabel.className = 'metric-change negative';
    }
    
    // Cost per acquisition (estimated)
    const cpa = budget / (data.revenue_usd * data.conversion_rate);
    document.getElementById('simCPA').textContent = '$' + cpa.toFixed(2);
    
    // Revenue Chart
    displayRevenueChart(budget, data.revenue_usd);
}

function displayRevenueChart(budget, revenue) {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    
    if (charts.revenue) {
        charts.revenue.destroy();
    }
    
    // Generate 30-day projection
    const days = Array.from({length: 30}, (_, i) => `Day ${i + 1}`);
    const revenueData = days.map((_, i) => {
        const growthFactor = Math.min(1, (i + 1) / 30);
        const randomFactor = 0.9 + Math.random() * 0.2;
        return (revenue * growthFactor * randomFactor) / 30;
    });
    
    charts.revenue = new Chart(ctx, {
        type: 'line',
        data: {
            labels: days,
            datasets: [{
                label: 'Daily Revenue',
                data: revenueData,
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1F2937',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    padding: 12,
                    borderColor: '#E5E7EB',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            return '$' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    },
                    grid: {
                        color: '#F3F4F6'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// ===== SELLER INTELLIGENCE =====
async function askSellerAdvisor() {
    const question = document.getElementById('sellerQuestion').value.trim();
    
    if (!question) {
        showToast('Please enter a question', 'error');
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
        showToast('Error: ' + error.message, 'error');
        console.error(error);
    } finally {
        hideLoading();
    }
}

function displayAdvisorResponse(answer) {
    const responseContainer = document.getElementById('sellerResponse');
    const answerContainer = document.getElementById('advisorAnswer');
    
    responseContainer.style.display = 'block';
    answerContainer.textContent = answer;
}
