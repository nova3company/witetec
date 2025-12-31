document.addEventListener('DOMContentLoaded', () => {
    // Hardcoded credentials
    const VALID_EMAIL = 'juanbenedito157@gmail.com';
    const VALID_PASS = 'Ks306060@';
    const VALID_2FA = '752639';

    // Login logic
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const pass = document.getElementById('password').value;
            const errorDiv = document.getElementById('login-error');
            const submitBtn = loginForm.querySelector('button');
            const originalBtnContent = submitBtn.innerHTML;

            if (email === VALID_EMAIL && pass === VALID_PASS) {
                // Show loading state
                submitBtn.classList.add('btn-loading');
                submitBtn.innerHTML = 'Entrando...';
                submitBtn.disabled = true;

                setTimeout(() => {
                    // Store state (pseudo auth)
                    localStorage.setItem('auth_step', '2fa');
                    window.location.href = '2fa.html';
                }, 1500); // 1.5s loading
            } else {
                showToast('Erro no login', 'Invalid email or password', 'fa-xmark');
            }
        });

        // Toggle Password visibility
        const togglePass = document.getElementById('toggle-password');
        const passInput = document.getElementById('password');
        if (togglePass) {
            togglePass.addEventListener('click', () => {
                const type = passInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passInput.setAttribute('type', type);
                togglePass.classList.toggle('fa-eye');
                togglePass.classList.toggle('fa-eye-slash');
            });
        }
    }

    // Toast helper
    function showToast(title, message, iconClass) {
        // Remove existing toast if any
        const existing = document.querySelector('.toast-container');
        if (existing) existing.remove();

        const toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container';
        toastContainer.innerHTML = `
            <div class="toast error" id="auth-toast">
                <div class="toast-icon">
                    <i class="fa-solid ${iconClass}"></i>
                </div>
                <div class="toast-content">
                    <h4>${title}</h4>
                    <p>${message}</p>
                </div>
            </div>
        `;
        document.body.appendChild(toastContainer);

        setTimeout(() => {
            const t = document.getElementById('auth-toast');
            if (t) t.classList.add('show');
        }, 50);

        setTimeout(() => {
            const t = document.getElementById('auth-toast');
            if (t) {
                t.classList.remove('show');
                setTimeout(() => toastContainer.remove(), 400);
            }
        }, 4000);
    }

    // 2FA logic
    const twoFaForm = document.getElementById('two-fa-form');
    if (twoFaForm) {
        const inputs = document.querySelectorAll('.code-input');

        // Auto-focus logic
        inputs.forEach((input, index) => {
            input.addEventListener('input', (e) => {
                if (e.target.value.length === 1 && index < inputs.length - 1) {
                    inputs[index + 1].focus();
                }
            });

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && e.target.value.length === 0 && index > 0) {
                    inputs[index - 1].focus();
                }
            });
        });

        twoFaForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const code = Array.from(inputs).map(i => i.value).join('');
            const submitBtn = twoFaForm.querySelector('button');

            if (code === VALID_2FA) {
                submitBtn.classList.add('btn-loading');
                submitBtn.innerHTML = '';
                submitBtn.disabled = true;

                setTimeout(() => {
                    localStorage.setItem('auth_step', 'authenticated');
                    localStorage.setItem('show_login_success', 'true');
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                showToast('Erro de Verificação', 'Código de segurança inválido.', 'fa-shield-halved');
            }
        });
    }
});
