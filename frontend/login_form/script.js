// Material Design Login Form JavaScript
class MaterialLoginForm {
    constructor() {
        this.form = document.getElementById('loginForm');
        this.emailInput = document.getElementById('email');
        this.passwordInput = document.getElementById('password');
        this.confirmPasswordInput = document.getElementById('confirmPassword');
        this.passwordToggle = document.getElementById('passwordToggle');
        this.submitButton = document.getElementById('submitBtn');
        this.submitBtnText = document.getElementById('submitBtnText');
        this.successMessage = document.getElementById('successMessage');
        this.authSwitchLink = document.getElementById('authSwitchLink');
        this.forgotPasswordLink = document.getElementById('forgotPasswordLink');

        // Mode elements
        this.formTitle = document.getElementById('formTitle');
        this.formSubtitle = document.getElementById('formSubtitle');
        this.confirmPasswordGroup = document.getElementById('confirmPasswordGroup');
        this.passwordGroup = document.getElementById('passwordGroup');
        this.formOptions = document.getElementById('formOptions');
        this.authSwitchText = document.getElementById('authSwitchText');
        this.successTitle = document.getElementById('successTitle');
        this.successSubtitle = document.getElementById('successSubtitle');

        this.currentMode = 'signin'; // modes: signin, signup, forgot
        this.selectedRole = 'user';
        this.apiBaseUrl = '/auth'; // Adjusted for FastAPI proxy or direct hit

        this.init();
    }

    init() {
        this.bindEvents();
        this.setupPasswordToggle();
        this.setupRippleEffects();
        this.setupRoleTabs();
    }

    bindEvents() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));

        // Role toggle event delegation
        document.getElementById('roleSelector').addEventListener('click', (e) => {
            const tab = e.target.closest('.role-tab');
            if (tab) this.handleRoleChange(tab.dataset.role);
        });

        // Validation listeners
        this.emailInput.addEventListener('blur', () => this.validateField('email'));
        this.passwordInput.addEventListener('blur', () => this.validateField('password'));
        this.confirmPasswordInput.addEventListener('blur', () => this.validateField('confirmPassword'));

        this.emailInput.addEventListener('input', () => this.clearError('email'));
        this.passwordInput.addEventListener('input', () => this.clearError('password'));
        this.confirmPasswordInput.addEventListener('input', () => this.clearError('confirmPassword'));

        // Mode switches
        this.authSwitchLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggleMode(this.currentMode === 'signin' ? 'signup' : 'signin');
        });

        this.forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggleMode('forgot');
        });

        // Add Material Design input interactions
        [this.emailInput, this.passwordInput, this.confirmPasswordInput].forEach(input => {
            input.addEventListener('focus', (e) => this.handleInputFocus(e));
            input.addEventListener('blur', (e) => this.handleInputBlur(e));
        });
    }

    toggleMode(mode) {
        this.currentMode = mode;
        this.clearAllErrors();

        // Reset form
        this.form.reset();

        switch (mode) {
            case 'signin':
                this.formTitle.textContent = 'Sign in';
                this.formSubtitle.textContent = 'to continue to your account';
                this.passwordGroup.style.display = 'block';
                this.confirmPasswordGroup.style.display = 'none';
                this.formOptions.style.display = 'flex';
                this.submitBtnText.textContent = 'SIGN IN';
                this.authSwitchText.innerHTML = 'Don\'t have an account? <a href="#" class="create-account" id="authSwitchLink">Create account</a>';
                this.successTitle.textContent = 'Welcome back!';
                this.successSubtitle.textContent = 'Signing you in...';
                break;
            case 'signup':
                this.formTitle.textContent = 'Create account';
                this.formSubtitle.textContent = 'to get started with RAG Assistant';
                this.passwordGroup.style.display = 'block';
                this.confirmPasswordGroup.style.display = 'block';
                this.formOptions.style.display = 'none';
                this.submitBtnText.textContent = 'CREATE ACCOUNT';
                this.authSwitchText.innerHTML = 'Already have an account? <a href="#" class="create-account" id="authSwitchLink">Sign in instead</a>';
                this.successTitle.textContent = 'Account created!';
                this.successSubtitle.textContent = 'You can now sign in with your credentials.';
                break;
            case 'forgot':
                this.formTitle.textContent = 'Forgot password';
                this.formSubtitle.textContent = 'Enter your email to reset your password';
                this.passwordGroup.style.display = 'none';
                this.confirmPasswordGroup.style.display = 'none';
                this.formOptions.style.display = 'none';
                this.submitBtnText.textContent = 'SEND RESET LINK';
                this.authSwitchText.innerHTML = 'Remembered your password? <a href="#" class="create-account" id="authSwitchLink">Back to sign in</a>';
                this.successTitle.textContent = 'Check your email';
                this.successSubtitle.textContent = 'We\'ve sent reset instructions to your inbox.';
                break;
        }

        // Re-bind the link listener since we just replaced the innerHTML
        setTimeout(() => {
            this.authSwitchLink = document.getElementById('authSwitchLink');
            this.authSwitchLink.addEventListener('click', (e) => {
                e.preventDefault();
                if (this.currentMode === 'forgot') {
                    this.toggleMode('signin');
                } else {
                    this.toggleMode(this.currentMode === 'signin' ? 'signup' : 'signin');
                }
            });
        }, 0);
    }

    setupRoleTabs() {
        const tabs = document.querySelectorAll('.role-tab');
        tabs.forEach(tab => {
            tab.addEventListener('mouseenter', () => {
                if (!tab.classList.contains('active')) {
                    tab.style.color = '#1976d2';
                }
            });
            tab.addEventListener('mouseleave', () => {
                if (!tab.classList.contains('active')) {
                    tab.style.color = '#757575';
                }
            });
        });
    }

    handleRoleChange(role) {
        if (this.selectedRole === role) return;

        this.selectedRole = role;
        const tabs = document.querySelectorAll('.role-tab');
        tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.role === role);
        });

        // Add a subtle color pulse to the form background based on role
        const card = document.querySelector('.login-card');
        if (role === 'admin') {
            card.style.borderTop = '4px solid #1976d2';
        } else {
            card.style.borderTop = 'none';
        }
    }

    setupPasswordToggle() {
        this.passwordToggle.addEventListener('click', (e) => {
            this.createRipple(e, this.passwordToggle.querySelector('.toggle-ripple'));

            const type = this.passwordInput.type === 'password' ? 'text' : 'password';
            this.passwordInput.type = type;

            const icon = this.passwordToggle.querySelector('.toggle-icon');
            icon.classList.toggle('show-password', type === 'text');
        });
    }

    setupRippleEffects() {
        // Setup ripples for inputs
        [this.emailInput, this.passwordInput, this.confirmPasswordInput].forEach(input => {
            input.addEventListener('focus', (e) => {
                const rippleContainer = input.parentNode.querySelector('.ripple-container');
                this.createRipple(e, rippleContainer);
            });
        });

        // Setup ripple for main button
        this.submitButton.addEventListener('click', (e) => {
            this.createRipple(e, this.submitButton.querySelector('.btn-ripple'));
        });

        // Setup checkbox ripple
        const checkbox = document.querySelector('.checkbox-wrapper');
        if (checkbox) {
            checkbox.addEventListener('click', (e) => {
                const rippleContainer = checkbox.querySelector('.checkbox-ripple');
                this.createRipple(e, rippleContainer);
            });
        }
    }

    createRipple(event, container) {
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';

        container.appendChild(ripple);

        // Remove ripple after animation
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    handleInputFocus(e) {
        const inputWrapper = e.target.closest('.input-wrapper');
        if (inputWrapper) inputWrapper.classList.add('focused');
    }

    handleInputBlur(e) {
        const inputWrapper = e.target.closest('.input-wrapper');
        if (inputWrapper) inputWrapper.classList.remove('focused');
    }

    validateField(field) {
        const val = this[field + 'Input'].value;

        if (field === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!val) {
                this.showError('email', 'Email is required');
                return false;
            }
            if (!emailRegex.test(val)) {
                this.showError('email', 'Enter a valid email address');
                return false;
            }
        }

        if (field === 'password') {
            if (this.currentMode !== 'forgot') {
                if (!val) {
                    this.showError('password', 'Password is required');
                    return false;
                }
                if (val.length < 8) {
                    this.showError('password', 'Password must be at least 8 characters');
                    return false;
                }
            }
        }

        if (field === 'confirmPassword' && this.currentMode === 'signup') {
            if (val !== this.passwordInput.value) {
                this.showError('confirmPassword', 'Passwords do not match');
                return false;
            }
        }

        this.clearError(field);
        return true;
    }

    showError(field, message) {
        const input = document.getElementById(field);
        const formGroup = input.closest('.form-group');
        const errorElement = document.getElementById(`${field}Error`);

        formGroup.classList.add('error');
        errorElement.textContent = message;
        errorElement.classList.add('show');

        // Add Material Design shake animation
        input.style.animation = 'materialShake 0.4s ease-in-out';
        setTimeout(() => {
            input.style.animation = '';
        }, 400);
    }

    clearError(field) {
        const input = document.getElementById(field);
        const formGroup = input.closest('.form-group');
        const errorElement = document.getElementById(`${field}Error`);

        formGroup.classList.remove('error');
        errorElement.classList.remove('show');
        setTimeout(() => {
            errorElement.textContent = '';
        }, 200);
    }

    clearAllErrors() {
        ['email', 'password', 'confirmPassword'].forEach(field => this.clearError(field));
    }

    async handleSubmit(e) {
        e.preventDefault();

        const isEmailValid = this.validateField('email');
        let isPasswordValid = true;
        let isConfirmValid = true;

        if (this.currentMode !== 'forgot') {
            isPasswordValid = this.validateField('password');
        }
        if (this.currentMode === 'signup') {
            isConfirmValid = this.validateField('confirmPassword');
        }

        if (!isEmailValid || !isPasswordValid || !isConfirmValid) {
            this.submitButton.style.animation = 'materialPulse 0.3s ease';
            setTimeout(() => {
                this.submitButton.style.animation = '';
            }, 300);
            return;
        }

        this.setLoading(true);

        try {
            let endpoint = '';
            let body = { email: this.emailInput.value };

            if (this.currentMode === 'signin') {
                endpoint = '/login';
                body.password = this.passwordInput.value;
            } else if (this.currentMode === 'signup') {
                endpoint = '/register';
                body.password = this.passwordInput.value;
                body.role = this.selectedRole;
            } else if (this.currentMode === 'forgot') {
                endpoint = '/forgot-password';
            }

            const response = await fetch(this.apiBaseUrl + endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Something went wrong');
            }

            // For signin, verify if the returned role matches the selected role
            if (this.currentMode === 'signin' && data.user && data.user.role !== this.selectedRole) {
                throw new Error(`Unauthorized. You are registered as a ${data.user.role.toUpperCase()}.`);
            }

            // Show Material success state
            this.showMaterialSuccess();

            if (this.currentMode === 'signin') {
                // Handle redirect or storage
                localStorage.setItem('user', JSON.stringify(data.user));
            }
        } catch (error) {
            console.error('Auth error:', error);
            this.showError('email', error.message);
            // Also shake the button
            this.submitButton.style.animation = 'materialShake 0.4s ease-in-out';
        } finally {
            this.setLoading(false);
        }
    }

    setLoading(loading) {
        this.submitButton.classList.toggle('loading', loading);
        this.submitButton.disabled = loading;
    }

    showMaterialSuccess() {
        this.form.style.transform = 'translateY(-16px) scale(0.95)';
        this.form.style.opacity = '0';

        setTimeout(() => {
            this.form.style.display = 'none';
            document.getElementById('authSwitchContainer').style.display = 'none';
            document.getElementById('roleSelector').style.display = 'none';

            if (this.currentMode === 'signin') {
                this.successTitle.textContent = `Welcome back, ${this.selectedRole.charAt(0).toUpperCase() + this.selectedRole.slice(1)}!`;
            }

            this.successMessage.classList.add('show');

            const successIcon = this.successMessage.querySelector('.success-icon');
            if (this.selectedRole === 'admin') {
                successIcon.style.background = '#1976d2'; // Blue for Admin success
            } else {
                successIcon.style.background = '#4caf50'; // Green for User success
            }
            successIcon.style.animation = 'materialSuccessScale 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)';

        }, 300);

        if (this.currentMode === 'signin') {
            setTimeout(() => {
                console.log('Redirecting to dashboard...');
                // window.location.href = '/dashboard';
            }, 2500);
        } else {
            // After signup or forgot, maybe show a button to go back to signin after some time
            setTimeout(() => {
                // Option to reset view could be here
            }, 5000);
        }
    }
}

// Add Material Design specific animations (reused from previous implementation)
if (!document.querySelector('#material-keyframes')) {
    const style = document.createElement('style');
    style.id = 'material-keyframes';
    style.textContent = `
        @keyframes materialShake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-4px); }
            75% { transform: translateX(4px); }
        }
        
        @keyframes materialPulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.02); }
            100% { transform: scale(1); }
        }
        
        @keyframes materialSuccessScale {
            0% { transform: scale(0); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
    `;
    document.head.appendChild(style);
}

// Initialize the form when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MaterialLoginForm();
});

// Add Material Design specific animations
if (!document.querySelector('#material-keyframes')) {
    const style = document.createElement('style');
    style.id = 'material-keyframes';
    style.textContent = `
        @keyframes materialShake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-4px); }
            75% { transform: translateX(4px); }
        }
        
        @keyframes materialPulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.02); }
            100% { transform: scale(1); }
        }
        
        @keyframes materialSuccessScale {
            0% { transform: scale(0); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
    `;
    document.head.appendChild(style);
}

// Initialize the form when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MaterialLoginForm();
});