
let currentMechanics = [];


const API_BASE_URL = window.location.origin;


const mechanicsCountElement = document.getElementById('mechanics-count');
const usersCountElement = document.getElementById('users-count');
const totalUsersElement = document.getElementById('total-users');
const totalMechanicsElement = document.getElementById('total-mechanics');
const totalRegistrationsElement = document.getElementById('total-registrations');


document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 SARA App Initializing...');
    
   
    updateStatistics();
    
    
    if (document.getElementById('login-form')) {
        initializeLogin();
    }
    
    if (document.getElementById('register-form')) {
        initializeRegistration();
    }
    
    if (document.getElementById('search-input')) {
        initializeMechanicsSearch();
    }
    
   
    addScrollProgress();
    
   
    addNavbarScrollEffect();
});


async function updateStatistics() {
    try {
        console.log('📊 Fetching statistics from API...');
        
        const response = await fetch(`${API_BASE_URL}/api/stats`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            const stats = data.data;
            
            console.log('📈 Statistics received:', stats);
            
           
            if (mechanicsCountElement) {
                mechanicsCountElement.textContent = stats.totalMechanics;
            }
            
            if (usersCountElement) {
                usersCountElement.textContent = stats.totalUsers;
            }
            
            if (totalUsersElement) {
                totalUsersElement.textContent = stats.totalUsers;
            }
            
            if (totalMechanicsElement) {
                totalMechanicsElement.textContent = stats.totalMechanics;
            }
            
            if (totalRegistrationsElement) {
                totalRegistrationsElement.textContent = stats.totalRegistrations;
            }
            
        } else {
            console.error('❌ Failed to fetch statistics:', data.error);
        }
    } catch (error) {
        console.error('❌ Error fetching statistics:', error);
      
        setFallbackStatistics();
    }
}


function setFallbackStatistics() {
    const fallbackValues = {
        mechanics: 0,
        users: 0,
        registrations: 0
    };
    
    if (mechanicsCountElement) mechanicsCountElement.textContent = fallbackValues.mechanics;
    if (usersCountElement) usersCountElement.textContent = fallbackValues.users;
    if (totalUsersElement) totalUsersElement.textContent = fallbackValues.users;
    if (totalMechanicsElement) totalMechanicsElement.textContent = fallbackValues.mechanics;
    if (totalRegistrationsElement) totalRegistrationsElement.textContent = fallbackValues.registrations;
}


function addScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.appendChild(progressBar);
    
    window.addEventListener('scroll', () => {
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight - windowHeight;
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const progress = (scrollTop / documentHeight) * 100;
        
        progressBar.style.width = `${progress}%`;
    });
}


function addNavbarScrollEffect() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Initialize Registration Functionality
function initializeRegistration() {
    const registerForm = document.getElementById('register-form');
    const roleUser = document.getElementById('role-user');
    const roleMechanic = document.getElementById('role-mechanic');
    const mechanicFields = document.getElementById('mechanic-fields');
    
    if (roleUser && roleMechanic && mechanicFields) {
        // Show/hide mechanic fields based on role selection
        function toggleMechanicFields() {
            if (roleMechanic.checked) {
                mechanicFields.style.display = 'block';
            } else {
                mechanicFields.style.display = 'none';
            }
        }
        
        roleUser.addEventListener('change', toggleMechanicFields);
        roleMechanic.addEventListener('change', toggleMechanicFields);
        
        // Initialize mechanic fields state
        toggleMechanicFields();
    }
    
    // Registration form submission
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form data
            const role = document.querySelector('input[name="role"]:checked').value;
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value
            };
            
            // Validate required fields
            if (!formData.name || !formData.email || !formData.phone) {
                showNotification('Please fill in all required fields', 'error');
                return;
            }
            
            // Add mechanic-specific data if applicable
            if (role === 'mechanic') {
                formData.businessName = document.getElementById('businessName').value;
                formData.city = document.getElementById('city').value;
                formData.address = document.getElementById('address').value;
                
                // Get selected services
                const serviceCheckboxes = document.querySelectorAll('.service-checkbox input[type="checkbox"]:checked');
                formData.services = Array.from(serviceCheckboxes).map(cb => cb.value);
                
                if (!formData.businessName || !formData.city || formData.services.length === 0) {
                    showNotification('Please fill all required mechanic fields', 'error');
                    return;
                }
            }
            
            // Show loading state
            const submitBtn = registerForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<div class="loading-spinner-small"></div> Creating Account...';
            submitBtn.disabled = true;
            
            try {
                let apiEndpoint;
                
                if (role === 'user') {
                    // Register as user
                    apiEndpoint = '/api/users/register';
                } else {
                    // Register as mechanic
                    apiEndpoint = '/api/mechanics/register';
                }
                
                console.log(`📤 Registering as ${role} at: ${apiEndpoint}`);
                
                const response = await fetch(apiEndpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });
                
                // Check if response is OK
                if (!response.ok) {
                    throw new Error(`Server returned ${response.status} status`);
                }
                
                const result = await response.json();
                
                if (result.success) {
                    showNotification(result.message, 'success');
                    
                    // Update statistics after successful registration
                    updateStatistics();
                    
                    // Redirect to appropriate page after successful registration
                    setTimeout(() => {
                        if (role === 'mechanic') {
                            window.location.href = '/mechanics';
                        } else {
                            window.location.href = '/';
                        }
                    }, 2000);
                    
                } else {
                    throw new Error(result.error || 'Registration failed');
                }
                
            } catch (error) {
                console.error('❌ Registration error:', error);
                showNotification('Registration failed. Please try again.', 'error');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
}


function initializeMechanicsSearch() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const serviceFilter = document.getElementById('service-filter');
    const cityFilter = document.getElementById('city-filter');
    const mechanicsList = document.getElementById('mechanics-list');
    
    let currentFilters = {
        query: '',
        service: '',
        city: ''
    };
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
 
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    if (serviceFilter) {
        serviceFilter.addEventListener('change', function() {
            currentFilters.service = this.value;
            performSearch();
        });
    }
    
    if (cityFilter) {
        cityFilter.addEventListener('change', function() {
            currentFilters.city = this.value;
            performSearch();
        });
    }
    
 
    async function performSearch() {
        if (searchInput) {
            currentFilters.query = searchInput.value;
        }
        
    
        if (mechanicsList) {
            mechanicsList.innerHTML = `
                <div class="loading-state">
                    <div class="loading-spinner"></div>
                    <p>Searching for mechanics...</p>
                </div>
            `;
        }
        
        try {
            
            const queryParams = new URLSearchParams();
            Object.keys(currentFilters).forEach(key => {
                if (currentFilters[key]) {
                    queryParams.append(key, currentFilters[key]);
                }
            });
            
            const response = await fetch(`/api/mechanics?${queryParams}`);
            const result = await response.json();
            
            if (result.success) {
                currentMechanics = result.mechanics;
                displayMechanics(result.mechanics);
            } else {
                throw new Error(result.error);
            }
            
        } catch (error) {
            console.error('❌ Search error:', error);
            if (mechanicsList) {
                mechanicsList.innerHTML = `
                    <div class="error-state">
                        <div class="error-icon">❌</div>
                        <h3>Search Failed</h3>
                        <p>${error.message}</p>
                    </div>
                `;
            }
        }
    }
    
    // Display mechanics function - FIXED PHONE ERROR
    function displayMechanics(mechanics) {
        if (!mechanicsList) return;
        
        if (mechanics.length === 0) {
            mechanicsList.innerHTML = `
                <div class="no-mechanics-section" style="display: block;">
                    <div class="no-mechanics-content">
                        <div class="no-mechanics-icon">🔧</div>
                        <h3>No Mechanics Found</h3>
                        <p>We couldn't find any mechanics matching your search criteria.</p>
                        <div class="no-mechanics-actions">
                            <a href="/register" class="btn btn-outline">Become a Mechanic</a>
                        </div>
                    </div>
                </div>
            `;
            return;
        }
        
        mechanicsList.innerHTML = mechanics.map(mechanic => `
            <div class="mechanic-card">
                <div class="mechanic-header">
                    <h3>${mechanic.businessName || 'Auto Service'}</h3>
                    <div class="mechanic-badge">${mechanic.isAvailable ? 'Available' : 'Busy'}</div>
                </div>
                
                <div class="mechanic-info">
                    <p><strong>👤 ${mechanic.name || 'Mechanic'}</strong></p>
                    <p>📞 ${formatPhoneNumber(mechanic.phone)}</p>
                    <p>📍 ${mechanic.address ? mechanic.address + ', ' : ''}${mechanic.city || 'Unknown City'}</p>
                </div>
                
                <div class="mechanic-services">
                    <strong>Services Offered:</strong>
                    <div class="services-tags">
                        ${(mechanic.services || ['general']).map(service => `
                            <span class="service-tag">${getServiceDisplayName(service)}</span>
                        `).join('')}
                    </div>
                </div>
                
                <div class="mechanic-actions">
                    <a href="tel:${mechanic.phone || ''}" class="btn btn-call" ${!mechanic.phone ? 'onclick="return false;" style="opacity: 0.6; cursor: not-allowed;"' : ''}>
                        <span class="btn-icon">📞</span>
                        Call
                    </a>
                    <a href="${getWhatsAppLink(mechanic.phone)}" class="btn btn-whatsapp" ${!mechanic.phone ? 'onclick="return false;" style="opacity: 0.6; cursor: not-allowed;"' : ''} target="_blank">
                        <span class="btn-icon">💬</span>
                        WhatsApp
                    </a>
                </div>
            </div>
        `).join('');
    }
    
  
    function formatPhoneNumber(phone) {
        if (!phone) return 'No phone';
       
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.length === 10) {
            return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
        }
        return phone;
    }
    
 
    function getWhatsAppLink(phone) {
        if (!phone) return '#';
        try {
            const cleanedPhone = phone.replace('+', '').replace(/\s/g, '');
            return `https://wa.me/${cleanedPhone}`;
        } catch (error) {
            console.error('Error creating WhatsApp link:', error);
            return '#';
        }
    }
    

    function getServiceDisplayName(service) {
        const serviceNames = {
            'flat_tire': '🚗 Flat Tire',
            'battery': '🔋 Battery',
            'fuel': '⛽ Fuel',
            'towing': '🚛 Towing',
            'lockout': '🔒 Lockout',
            'engine': '⚙️ Engine',
            'general': '🔧 General'
        };
        return serviceNames[service] || service;
    }
    

    performSearch();
}

function showNotification(message, type = 'info') {
    
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span class="notification-icon">${getNotificationIcon(type)}</span>
        <span class="notification-message">${message}</span>
    `;
    
    document.body.appendChild(notification);
    

    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    return icons[type] || 'ℹ️';
}


const additionalStyles = `
    .loading-spinner-small {
        width: 16px;
        height: 16px;
        border: 2px solid #f3f3f3;
        border-top: 2px solid #dc2626;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        display: inline-block;
        margin-right: 8px;
    }
`;


const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

window.performSearch = performSearch;
window.updateStatistics = updateStatistics;

console.log('✅ SARA App Initialized Successfully!');