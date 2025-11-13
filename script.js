// =============================================
// GLOBAL VARIABLES AND INITIALIZATION
// =============================================

let exams = JSON.parse(localStorage.getItem('exams')) || {};
let users = JSON.parse(localStorage.getItem('users')) || {};
let results = JSON.parse(localStorage.getItem('results')) || {};
let notifications = JSON.parse(localStorage.getItem('notifications')) || {};
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// =============================================
// CORE DATA MANAGEMENT
// =============================================

function initializeData() {
    console.log("Initializing data...");
    
    // Only initialize if no users exist
    if (Object.keys(users).length === 0) {
        console.log("Creating default users...");
        
        users = {
            'admin': {
                password: 'admin123',
                role: 'admin',
                name: 'System Administrator',
                email: 'admin@limkokwing.ac.ls',
                phone: '+26650123456',
                address: 'Limkokwing University, Lesotho',
                profilePicture: '',
                registrationDate: new Date().toISOString(),
                course: 'Administration'
            },
            'webdesign_examiner': {
                password: 'web123',
                role: 'examiner',
                subject: 'web-design',
                name: 'Web Design Examiner',
                email: 'webdesign@limkokwing.ac.ls',
                phone: '+26650123457',
                address: 'Limkokwing University, Lesotho',
                profilePicture: '',
                registrationDate: new Date().toISOString(),
                course: 'Web Design'
            },
            'business_mgmt_examiner': {
                password: 'bmg123',
                role: 'examiner', 
                subject: 'business-management',
                name: 'Business Management Examiner',
                email: 'business@limkokwing.ac.ls',
                phone: '+26660123456',
                address: 'Limkokwing University, Lesotho',
                profilePicture: '',
                registrationDate: new Date().toISOString(),
                course: 'Business Management'
            },
            'student1': {
                password: 'student123',
                role: 'student',
                name: 'Test Student',
                email: 'student@limkokwing.ac.ls',
                phone: '+26650123458',
                address: 'Limkokwing University, Lesotho',
                studentId: '901234567',
                course: 'bscit',
                dob: '2000-01-01',
                profilePicture: '',
                registrationDate: new Date().toISOString()
            }
        };

        // Create sample exams
        const today = new Date();
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        exams = {
            "web-design-fundamentals": {
                id: "web-design-fundamentals",
                title: "Web Design Fundamentals",
                subject: "web-design",
                date: today.toISOString().split('T')[0],
                startTime: "09:00",
                endTime: "11:00",
                duration: 120,
                examiner: "webdesign_examiner",
                status: "active",
                created: today.toISOString(),
                questions: [
                    { 
                        id: 1,
                        question: "What does HTML stand for?", 
                        options: [
                            "Hyper Text Markup Language", 
                            "Home Tool Markup Language", 
                            "Hyperlinks and Text Markup Language",
                            "Hyper Transfer Markup Language"
                        ], 
                        answer: "Hyper Text Markup Language" 
                    },
                    { 
                        id: 2,
                        question: "Which CSS property controls text color?", 
                        options: ["font-color", "text-color", "color", "text-style"], 
                        answer: "color" 
                    }
                ]
            }
        };

        // Initialize notifications
        notifications = {
            'student1': [
                {
                    id: 'notif-1',
                    type: 'exam_created',
                    title: 'New Exam Available',
                    message: 'Web Design Fundamentals exam is now available for taking.',
                    examId: 'web-design-fundamentals',
                    timestamp: new Date().toISOString(),
                    read: false
                }
            ]
        };

        saveData();
        console.log("Default data created successfully");
    } else {
        console.log("Data already exists, skipping initialization");
    }
}

function saveData() {
    try {
        localStorage.setItem('exams', JSON.stringify(exams));
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('results', JSON.stringify(results));
        localStorage.setItem('notifications', JSON.stringify(notifications));
        if (currentUser) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
        
        if (currentUser) {
            const sessionData = {
                username: currentUser.username,
                role: currentUser.role,
                loginTime: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
            };
            localStorage.setItem('userSession', JSON.stringify(sessionData));
        }
    } catch (error) {
        console.error("Error saving data:", error);
        showAlert('Error saving data. Please try again.', 'error');
    }
}

// =============================================
// VALIDATION FUNCTIONS
// =============================================

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validateLesothoPhone(phone) {
    if (!phone) return false;
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    const phoneRegex = /^(\+?266|0)?[56]\d{7}$/;
    
    if (!phoneRegex.test(cleanPhone)) {
        return false;
    }
    
    let normalizedPhone = cleanPhone;
    if (normalizedPhone.startsWith('0')) {
        normalizedPhone = '+266' + normalizedPhone.substring(1);
    } else if (normalizedPhone.startsWith('266') && !normalizedPhone.startsWith('+266')) {
        normalizedPhone = '+' + normalizedPhone;
    } else if (/^[56]\d{7}$/.test(normalizedPhone)) {
        normalizedPhone = '+266' + normalizedPhone;
    }
    
    return normalizedPhone;
}

// =============================================
// UI UTILITY FUNCTIONS
// =============================================

function showAlert(message, type = 'info') {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.custom-alert');
    existingAlerts.forEach(alert => alert.remove());
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `custom-alert alert-${type}`;
    alertDiv.innerHTML = `
        <div class="alert-content">
            <span class="alert-message">${message}</span>
            <button class="alert-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#alert-styles')) {
        const style = document.createElement('style');
        style.id = 'alert-styles';
        style.textContent = `
            .custom-alert {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                min-width: 300px;
                max-width: 500px;
                animation: slideInRight 0.3s ease;
            }
            .alert-content {
                padding: 1rem 1.5rem;
                border-radius: 8px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            }
            .alert-success .alert-content {
                background: #d4edda;
                color: #155724;
                border: 1px solid #c3e6cb;
            }
            .alert-error .alert-content {
                background: #f8d7da;
                color: #721c24;
                border: 1px solid #f5c6cb;
            }
            .alert-info .alert-content {
                background: #cce7ff;
                color: #004085;
                border: 1px solid #b3d7ff;
            }
            .alert-close {
                background: none;
                border: none;
                font-size: 1.2rem;
                cursor: pointer;
                margin-left: 1rem;
            }
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(alertDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

// =============================================
// NAVIGATION AND UI FUNCTIONS
// =============================================

function initializeHamburgerMenu() {
    const hamburgerBtn = document.querySelector('.hamburger-btn');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburgerBtn && navMenu) {
        hamburgerBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const spans = hamburgerBtn.querySelectorAll('span');
            if (navMenu.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });

        document.addEventListener('click', (e) => {
            if (!hamburgerBtn.contains(e.target) && !navMenu.contains(e.target)) {
                navMenu.classList.remove('active');
                const spans = hamburgerBtn.querySelectorAll('span');
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }
}

function initializeFormToggles() {
    console.log("Initializing form toggles...");
    
    // Admin form toggle
    const showAdminRegister = document.getElementById('showAdminRegister');
    const adminRegisterSection = document.getElementById('adminRegisterSection');
    const adminLoginSection = document.getElementById('adminLoginSection');
    const backToAdminLogin = document.getElementById('backToAdminLogin');

    if (showAdminRegister && adminRegisterSection && adminLoginSection) {
        showAdminRegister.addEventListener('click', (e) => {
            e.preventDefault();
            adminLoginSection.style.display = 'none';
            adminRegisterSection.style.display = 'block';
        });
    }

    if (backToAdminLogin && adminRegisterSection && adminLoginSection) {
        backToAdminLogin.addEventListener('click', (e) => {
            e.preventDefault();
            adminRegisterSection.style.display = 'none';
            adminLoginSection.style.display = 'block';
        });
    }

    // Examiner form toggle
    const showExaminerRegister = document.getElementById('showExaminerRegister');
    const examinerRegisterSection = document.getElementById('examinerRegisterSection');
    const examinerLoginSection = document.getElementById('examinerLoginSection');
    const backToExaminerLogin = document.getElementById('backToExaminerLogin');

    if (showExaminerRegister && examinerRegisterSection && examinerLoginSection) {
        showExaminerRegister.addEventListener('click', (e) => {
            e.preventDefault();
            examinerLoginSection.style.display = 'none';
            examinerRegisterSection.style.display = 'block';
        });
    }

    if (backToExaminerLogin && examinerRegisterSection && examinerLoginSection) {
        backToExaminerLogin.addEventListener('click', (e) => {
            e.preventDefault();
            examinerRegisterSection.style.display = 'none';
            examinerLoginSection.style.display = 'block';
        });
    }

    // Student form toggle
    const showStudentRegister = document.getElementById('showStudentRegister');
    const studentRegisterSection = document.getElementById('studentRegisterSection');
    const studentLoginSection = document.getElementById('studentLoginSection');
    const backToStudentLogin = document.getElementById('backToStudentLogin');

    if (showStudentRegister && studentRegisterSection && studentLoginSection) {
        showStudentRegister.addEventListener('click', (e) => {
            e.preventDefault();
            studentLoginSection.style.display = 'none';
            studentRegisterSection.style.display = 'block';
        });
    }

    if (backToStudentLogin && studentRegisterSection && studentLoginSection) {
        backToStudentLogin.addEventListener('click', (e) => {
            e.preventDefault();
            studentRegisterSection.style.display = 'none';
            studentLoginSection.style.display = 'block';
        });
    }
}

function disableAutofill() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.setAttribute('autocomplete', 'off');
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.setAttribute('autocomplete', 'off');
            input.setAttribute('autocorrect', 'off');
            input.setAttribute('autocapitalize', 'off');
            input.setAttribute('spellcheck', 'false');
        });
    });
}

// =============================================
// AUTHENTICATION FUNCTIONS
// =============================================

function handleSuccessfulLogin(username, userData) {
    console.log("Login successful for:", username);
    currentUser = { username, ...userData };
    saveData();
    
    showAlert('Login successful! Redirecting...', 'success');
    
    setTimeout(() => {
        if (currentUser.role === 'admin') {
            window.location.href = 'admin-dashboard.html';
        } else if (currentUser.role === 'examiner') {
            window.location.href = 'examiner-dashboard.html';
        } else {
            window.location.href = 'student-dashboard.html';
        }
    }, 1000);
}

function initializeAdminLogin() {
    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
        console.log("Initializing admin login...");
        adminLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log("Admin login form submitted");
            
            const username = document.getElementById('adminUsername').value.trim();
            const password = document.getElementById('adminPassword').value;

            if (!username || !password) {
                showAlert('Please fill in all fields', 'error');
                return;
            }

            console.log("Checking user:", username);
            const user = users[username];
            
            if (user && user.password === password && user.role === 'admin') {
                console.log("Admin login successful");
                handleSuccessfulLogin(username, user);
            } else {
                console.log("Admin login failed");
                showAlert('Invalid admin credentials! Try: admin / admin123', 'error');
            }
        });
    }
}

function initializeAdminRegistration() {
    const adminRegisterForm = document.getElementById('adminRegisterForm');
    if (adminRegisterForm) {
        console.log("Initializing admin registration...");
        adminRegisterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log("Admin registration form submitted");
            
            const name = document.getElementById('regAdminName').value.trim();
            const email = document.getElementById('regAdminEmail').value.trim();
            const username = document.getElementById('regAdminUsername').value.trim();
            const password = document.getElementById('regAdminPassword').value;
            const address = document.getElementById('regAdminAddress').value.trim();
            const phone = document.getElementById('regAdminPhone').value.trim();

            // Validation
            if (!name || !email || !username || !password) {
                showAlert('Please fill in all required fields', 'error');
                return;
            }

            if (!validateEmail(email)) {
                showAlert('Please enter a valid email address', 'error');
                return;
            }

            if (password.length < 6) {
                showAlert('Password must be at least 6 characters long', 'error');
                return;
            }

            if (phone && !validateLesothoPhone(phone)) {
                showAlert('Please enter a valid Lesotho phone number (+266 followed by 8 digits starting with 5 or 6)', 'error');
                return;
            }

            if (users[username]) {
                showAlert('Username already exists!', 'error');
                return;
            }

            // Normalize phone number
            let normalizedPhone = phone;
            if (phone) {
                normalizedPhone = validateLesothoPhone(phone);
            }

            // Create admin user
            users[username] = {
                password: password,
                role: 'admin',
                name: name,
                email: email,
                phone: normalizedPhone,
                address: address,
                profilePicture: '',
                course: 'Administration',
                registrationDate: new Date().toISOString()
            };

            saveData();
            showAlert('Admin registration successful! Please login.', 'success');
            
            setTimeout(() => {
                const adminRegisterSection = document.getElementById('adminRegisterSection');
                const adminLoginSection = document.getElementById('adminLoginSection');
                if (adminRegisterSection && adminLoginSection) {
                    adminRegisterSection.style.display = 'none';
                    adminLoginSection.style.display = 'block';
                    adminRegisterForm.reset();
                }
            }, 1500);
        });
    }
}

function initializeExaminerLogin() {
    const examinerLoginForm = document.getElementById('examinerLoginForm');
    if (examinerLoginForm) {
        console.log("Initializing examiner login...");
        examinerLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log("Examiner login form submitted");
            
            const username = document.getElementById('examinerUsername').value.trim();
            const password = document.getElementById('examinerPassword').value;
            const subject = document.getElementById('examinerSubject').value;

            if (!username || !password || !subject) {
                showAlert('Please fill in all fields', 'error');
                return;
            }

            console.log("Checking examiner:", username);
            const user = users[username];
            
            if (user && user.password === password && user.role === 'examiner') {
                if (user.subject !== subject) {
                    showAlert('Subject mismatch! Please select the correct subject.', 'error');
                    return;
                }
                
                console.log("Examiner login successful");
                handleSuccessfulLogin(username, user);
            } else {
                console.log("Examiner login failed");
                showAlert('Invalid examiner credentials! Try: webdesign_examiner / web123 (Web Design)', 'error');
            }
        });
    }
}

function initializeExaminerRegistration() {
    const examinerRegisterForm = document.getElementById('examinerRegisterForm');
    if (examinerRegisterForm) {
        console.log("Initializing examiner registration...");
        examinerRegisterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log("Examiner registration form submitted");
            
            const name = document.getElementById('regExaminerName').value.trim();
            const email = document.getElementById('regExaminerEmail').value.trim();
            const username = document.getElementById('regExaminerUsername').value.trim();
            const password = document.getElementById('regExaminerPassword').value;
            const subject = document.getElementById('regExaminerSubject').value;
            const address = document.getElementById('regExaminerAddress').value.trim();
            const phone = document.getElementById('regExaminerPhone').value.trim();

            // Validation
            if (!name || !email || !username || !password || !subject) {
                showAlert('Please fill in all required fields', 'error');
                return;
            }

            if (!validateEmail(email)) {
                showAlert('Please enter a valid email address', 'error');
                return;
            }

            if (password.length < 6) {
                showAlert('Password must be at least 6 characters long', 'error');
                return;
            }

            if (phone && !validateLesothoPhone(phone)) {
                showAlert('Please enter a valid Lesotho phone number (+266 followed by 8 digits starting with 5 or 6)', 'error');
                return;
            }

            if (users[username]) {
                showAlert('Username already exists!', 'error');
                return;
            }

            // Normalize phone number
            let normalizedPhone = phone;
            if (phone) {
                normalizedPhone = validateLesothoPhone(phone);
            }

            // Create examiner user
            users[username] = {
                password: password,
                role: 'examiner',
                subject: subject,
                name: name,
                email: email,
                phone: normalizedPhone,
                address: address,
                profilePicture: '',
                course: subject,
                registrationDate: new Date().toISOString()
            };

            saveData();
            showAlert('Examiner registration successful! Please login.', 'success');
            
            setTimeout(() => {
                const examinerRegisterSection = document.getElementById('examinerRegisterSection');
                const examinerLoginSection = document.getElementById('examinerLoginSection');
                if (examinerRegisterSection && examinerLoginSection) {
                    examinerRegisterSection.style.display = 'none';
                    examinerLoginSection.style.display = 'block';
                    examinerRegisterForm.reset();
                }
            }, 1500);
        });
    }
}

function initializeStudentLogin() {
    const studentLoginForm = document.getElementById('studentLoginForm');
    if (studentLoginForm) {
        console.log("Initializing student login...");
        studentLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log("Student login form submitted");
            
            const username = document.getElementById('studentUsername').value.trim();
            const password = document.getElementById('studentPassword').value;

            if (!username || !password) {
                showAlert('Please fill in all fields', 'error');
                return;
            }

            console.log("Checking student:", username);
            const user = users[username];
            
            if (user && user.password === password && user.role === 'student') {
                console.log("Student login successful");
                handleSuccessfulLogin(username, user);
            } else {
                console.log("Student login failed");
                showAlert('Invalid student credentials! Try: student1 / student123', 'error');
            }
        });
    }
}

function initializeStudentRegistration() {
    const studentRegisterForm = document.getElementById('studentRegisterForm');
    if (studentRegisterForm) {
        console.log("Initializing student registration...");
        studentRegisterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log("Student registration form submitted");
            
            const name = document.getElementById('regStudentName').value.trim();
            const email = document.getElementById('regStudentEmail').value.trim();
            const username = document.getElementById('regStudentUsername').value.trim();
            const password = document.getElementById('regStudentPassword').value;
            const course = document.getElementById('regStudentCourse').value;
            const studentId = document.getElementById('regStudentID').value.trim();
            const address = document.getElementById('regStudentAddress').value.trim();
            const dob = document.getElementById('regStudentDOB').value;
            const phone = document.getElementById('regStudentPhone').value.trim();

            // Validation
            if (!name || !email || !username || !password || !course || !studentId || !address || !dob || !phone) {
                showAlert('Please fill in all required fields', 'error');
                return;
            }

            // Validate student ID
            if (!/^90[0-9]{7}$/.test(studentId)) {
                showAlert('Student ID must be 9 digits starting with 90!', 'error');
                return;
            }

            if (!validateEmail(email)) {
                showAlert('Please enter a valid email address', 'error');
                return;
            }

            if (password.length < 6) {
                showAlert('Password must be at least 6 characters long', 'error');
                return;
            }

            if (!validateLesothoPhone(phone)) {
                showAlert('Please enter a valid Lesotho phone number (+266 followed by 8 digits starting with 5 or 6)', 'error');
                return;
            }

            if (users[username]) {
                showAlert('Username already exists!', 'error');
                return;
            }

            // Check if student ID already exists
            const existingStudent = Object.values(users).find(user => 
                user.role === 'student' && user.studentId === studentId
            );
            if (existingStudent) {
                showAlert('Student ID already registered!', 'error');
                return;
            }

            // Normalize phone number
            const normalizedPhone = validateLesothoPhone(phone);

            // Create student user
            users[username] = {
                password: password,
                role: 'student',
                name: name,
                email: email,
                course: course,
                studentId: studentId,
                address: address,
                dob: dob,
                phone: normalizedPhone,
                profilePicture: '',
                registrationDate: new Date().toISOString()
            };

            saveData();
            showAlert('Registration successful! Please login.', 'success');
            
            setTimeout(() => {
                const studentRegisterSection = document.getElementById('studentRegisterSection');
                const studentLoginSection = document.getElementById('studentLoginSection');
                if (studentRegisterSection && studentLoginSection) {
                    studentRegisterSection.style.display = 'none';
                    studentLoginSection.style.display = 'block';
                    studentRegisterForm.reset();
                }
            }, 1500);
        });
    }
}

// =============================================
// PERSISTENT LOGIN SYSTEM
// =============================================

function checkExistingSession() {
    const sessionData = localStorage.getItem('userSession');
    
    if (sessionData) {
        try {
            const session = JSON.parse(sessionData);
            const expiresAt = new Date(session.expiresAt);
            const now = new Date();
            
            if (now < expiresAt && users[session.username]) {
                currentUser = { 
                    username: session.username, 
                    ...users[session.username] 
                };
                saveData();
                autoRedirectToDashboard();
                return true;
            } else {
                clearSession();
            }
        } catch (error) {
            console.error('Error parsing session data:', error);
            clearSession();
        }
    }
    return false;
}

function autoRedirectToDashboard() {
    if (!currentUser) return;
    
    const currentPage = window.location.pathname.split('/').pop();
    
    // Don't redirect if already on the correct dashboard page
    if (
        (currentUser.role === 'admin' && currentPage === 'admin-dashboard.html') ||
        (currentUser.role === 'examiner' && currentPage === 'examiner-dashboard.html') ||
        (currentUser.role === 'student' && currentPage === 'student-dashboard.html') ||
        currentPage.includes('profile.html')
    ) {
        return;
    }
    
    // Show welcome message on home page instead of redirecting
    if (currentPage === 'index.html' || currentPage === '') {
        showWelcomeMessage();
        return;
    }
    
    // Redirect to login pages if already logged in
    if (
        currentPage === 'admin.html' || 
        currentPage === 'examiner.html' || 
        currentPage === 'student.html'
    ) {
        showWelcomeMessage();
        setTimeout(() => {
            if (currentUser.role === 'admin') {
                window.location.href = 'admin-dashboard.html';
            } else if (currentUser.role === 'examiner') {
                window.location.href = 'examiner-dashboard.html';
            } else if (currentUser.role === 'student') {
                window.location.href = 'student-dashboard.html';
            }
        }, 2000);
        return;
    }
    
    // Redirect to appropriate dashboard
    setTimeout(() => {
        if (currentUser.role === 'admin') {
            window.location.href = 'admin-dashboard.html';
        } else if (currentUser.role === 'examiner') {
            window.location.href = 'examiner-dashboard.html';
        } else if (currentUser.role === 'student') {
            window.location.href = 'student-dashboard.html';
        }
    }, 100);
}

function showWelcomeMessage() {
    const welcomeSection = document.getElementById('welcomeSection');
    const welcomeUserName = document.getElementById('welcomeUserName');
    const heroSection = document.querySelector('.hero');
    const authSection = document.querySelector('.auth');
    
    if (welcomeSection && welcomeUserName) {
        welcomeUserName.textContent = currentUser.name || currentUser.username;
        welcomeSection.style.display = 'block';
        
        // Hide other sections
        if (heroSection) heroSection.style.display = 'none';
        if (authSection) authSection.style.display = 'none';
    }
}

function clearSession() {
    localStorage.removeItem('userSession');
    currentUser = null;
    localStorage.removeItem('currentUser');
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        clearSession();
        window.location.href = 'index.html';
    }
}

function showForgotPassword() {
    const role = prompt('Enter your role (admin/examiner/student):');
    if (!role) return;
    
    const username = prompt('Enter your username:');
    if (!username) return;
    
    const user = users[username];
    if (!user || user.role !== role) {
        alert('User not found or role mismatch!');
        return;
    }
    
    let securityCheck = false;
    
    if (role === 'student') {
        const studentId = prompt('Enter your Student ID:');
        const email = prompt('Enter your registered email:');
        const dob = prompt('Enter your Date of Birth (YYYY-MM-DD):');
        
        if (user.studentId === studentId && user.email === email && user.dob === dob) {
            securityCheck = true;
        }
    } else {
        const email = prompt('Enter your registered email:');
        const phone = prompt('Enter your registered phone number:');
        
        if (user.email === email && user.phone === phone) {
            securityCheck = true;
        }
    }
    
    if (securityCheck) {
        const newPassword = prompt('Enter new password (min 6 characters):');
        if (newPassword && newPassword.length >= 6) {
            users[username].password = newPassword;
            saveData();
            alert('Password reset successfully! You can now login with your new password.');
        } else {
            alert('Password must be at least 6 characters long.');
        }
    } else {
        alert('Security verification failed! Please check your information.');
    }
}

// =============================================
// MAIN INITIALIZATION
// =============================================

function initializeApp() {
    console.log("Starting application initialization...");
    
    // Initialize data first
    initializeData();
    
    // Initialize UI components
    initializeHamburgerMenu();
    initializeFormToggles();
    disableAutofill();
    
    // Check for existing session
    const hasActiveSession = checkExistingSession();
    console.log("Active session found:", hasActiveSession);
    
    // Initialize login forms regardless of session status
    console.log("Initializing login forms...");
    initializeAdminLogin();
    initializeAdminRegistration();
    initializeExaminerLogin();
    initializeExaminerRegistration();
    initializeStudentLogin();
    initializeStudentRegistration();
    
    console.log("Application initialization complete");
}

// =============================================
// GLOBAL FUNCTION EXPORTS
// =============================================

// Make functions globally available
window.logout = logout;
window.showForgotPassword = showForgotPassword;
window.goToDashboard = function() {
    if (currentUser && currentUser.role === 'admin') {
        window.location.href = 'admin-dashboard.html';
    } else if (currentUser && currentUser.role === 'examiner') {
        window.location.href = 'examiner-dashboard.html';
    } else if (currentUser) {
        window.location.href = 'student-dashboard.html';
    }
};

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM fully loaded, initializing app...");
    initializeApp();
});