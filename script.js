// === Loading Effect Utility ===
function applyLoadingEffect(elements, duration = 800) {
    elements.forEach(el => {
        if (!el) return;
        el.classList.add('loading-blur');
        setTimeout(() => {
            el.classList.remove('loading-blur');
            el.classList.add('fade-in');
            setTimeout(() => el.classList.remove('fade-in'), 500);
        }, duration);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // === Authentication Check ===
    const authStep = localStorage.getItem('auth_step');
    const isLoginPage = window.location.pathname.includes('login.html') || window.location.pathname.includes('2fa.html');

    if (authStep !== 'authenticated' && !isLoginPage) {
        window.location.href = 'login.html';
        return;
    }

    // === Success Toast Logic ===
    if (localStorage.getItem('show_login_success') === 'true') {
        localStorage.removeItem('show_login_success');

        const toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container';
        toastContainer.innerHTML = `
            <div class="toast" id="login-toast">
                <div class="toast-icon">
                    <i class="fa-solid fa-check"></i>
                </div>
                <div class="toast-content">
                    <h4>Login realizado com sucesso!</h4>
                    <p>Bem-vindo de volta, Juan Benedito !</p>
                </div>
            </div>
        `;
        document.body.appendChild(toastContainer);

        setTimeout(() => {
            document.getElementById('login-toast').classList.add('show');
        }, 100);

        setTimeout(() => {
            const toast = document.getElementById('login-toast');
            if (toast) {
                toast.classList.remove('show');
                setTimeout(() => toastContainer.remove(), 500);
            }
        }, 4000);
    }

    // Initial data loading simulation for elements with .variable-data.loading
    setTimeout(() => {
        const loadingElements = document.querySelectorAll('.variable-data.loading');
        loadingElements.forEach(el => {
            el.classList.remove('loading');
        });
    }, 1000); // 1 second delay

    // === Disputas Page Functionality ===
    const dispTableBody = document.getElementById('disputes-table-body');
    const dispLoading = document.getElementById('disputas-loading');
    const dispEmpty = document.getElementById('disputas-empty-state');
    const tabDisputas = document.getElementById('tab-disputas');
    const tabChargeback = document.getElementById('tab-chargeback');
    const pcLabel = document.getElementById('pc-label');
    const pcValue = document.getElementById('pc-value');
    const dispSearchInput = document.getElementById('disputes-search-input');
    const dispApplyBtn = document.getElementById('disputes-apply-btn');

    if (dispTableBody) {
        // Generate disputes data
        const allDisputes = [];
        const amounts = ["117,90", "149,90", "137,70"];

        // Date range: 13/05/2025 to 15/08/2025 (94 days)
        const startDate = new Date(2025, 4, 13);
        const endDate = new Date(2025, 7, 15);
        const dayRange = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));

        const getRandomDate = () => {
            const randomDays = Math.floor(Math.random() * dayRange);
            const d = new Date(startDate);
            d.setDate(d.getDate() + randomDays);
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const year = d.getFullYear();
            const hours = String(8 + Math.floor(Math.random() * 10)).padStart(2, '0');
            const mins = String(Math.floor(Math.random() * 60)).padStart(2, '0');
            return `${day}/${month}/${year}, ${hours}:${mins}`;
        };

        // 584 Disputes (4.8% of 12,171)
        for (let i = 0; i < 584; i++) {
            const statusRand = Math.random();
            let status, statusLabel;
            if (statusRand < 0.5) { status = 'won'; statusLabel = 'Ganha'; }
            else { status = 'lost'; statusLabel = 'Perdida'; }

            allDisputes.push({
                id: 'TRX-D' + String(100000 + i).substr(1) + Math.random().toString(36).substr(2, 3).toUpperCase(),
                type: 'dispute',
                typeLabel: 'Disputa',
                status: status,
                statusLabel: statusLabel,
                amount: amounts[Math.floor(Math.random() * amounts.length)],
                date: getRandomDate()
            });
        }

        // 389 Chargebacks (3.2% of 12,171)
        for (let i = 0; i < 389; i++) {
            allDisputes.push({
                id: 'TRX-C' + String(100000 + i).substr(1) + Math.random().toString(36).substr(2, 3).toUpperCase(),
                type: 'chargeback',
                typeLabel: 'Chargeback',
                status: 'confirmed',
                statusLabel: 'Confirmado',
                amount: amounts[Math.floor(Math.random() * amounts.length)],
                date: getRandomDate()
            });
        }

        let currentFilter = 'dispute';
        let searchTerm = '';
        let currentPage = 1;
        const itemsPerPage = 20;

        const renderDisputes = (isRefresh = false) => {
            if (isRefresh) {
                applyLoadingEffect([dispTableBody.parentElement], 800);
            }
            dispTableBody.innerHTML = '';

            let filtered = allDisputes.filter(d => d.type === currentFilter);
            if (searchTerm) {
                filtered = filtered.filter(d => d.id.toLowerCase().includes(searchTerm.toLowerCase()));
            }

            if (filtered.length === 0) {
                if (dispEmpty) dispEmpty.style.display = 'flex';
                const pagination = document.getElementById('disputes-pagination');
                if (pagination) pagination.innerHTML = '';
                return;
            }
            if (dispEmpty) dispEmpty.style.display = 'none';

            // Pagination
            const totalPages = Math.ceil(filtered.length / itemsPerPage);
            if (currentPage > totalPages) currentPage = 1;
            const startIdx = (currentPage - 1) * itemsPerPage;
            const pageData = filtered.slice(startIdx, startIdx + itemsPerPage);

            pageData.forEach(d => {
                const row = document.createElement('tr');
                let badgeStyle = 'background: #fef3c7; color: #92400e;'; // pending (orange)
                if (d.status === 'won') badgeStyle = 'background: #dcfce7; color: #166534;'; // won (green)
                if (d.status === 'lost' || d.status === 'confirmed') badgeStyle = 'background: #fee2e2; color: #991b1b;'; // lost/confirmed (red)

                let typeStyle = d.type === 'dispute' ? 'background: #fef3c7; color: #92400e;' : 'background: #fee2e2; color: #991b1b;';

                row.innerHTML = `
                    <td class="fw-500">${d.id}</td>
                    <td><span class="status-badge" style="${typeStyle}">${d.typeLabel}</span></td>
                    <td><span class="status-badge" style="${badgeStyle}">${d.statusLabel}</span></td>
                    <td>${d.date}</td>
                    <td style="font-weight: 500;">R$ ${d.amount}</td>
                `;
                dispTableBody.appendChild(row);
            });

            // Pagination Controls
            const pagination = document.getElementById('disputes-pagination');
            if (pagination && totalPages > 1) {
                pagination.innerHTML = '';
                const createPageBtn = (num) => {
                    const btn = document.createElement('button');
                    btn.className = `page-number ${num === currentPage ? 'active' : ''}`;
                    btn.textContent = num;
                    btn.addEventListener('click', () => { currentPage = num; renderDisputes(); });
                    return btn;
                };
                const createEllipsis = () => {
                    const s = document.createElement('span');
                    s.textContent = '...';
                    s.style.padding = '0 8px';
                    s.style.color = '#666';
                    return s;
                };

                const prevBtn = document.createElement('button');
                prevBtn.className = 'page-nav-btn';
                prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
                prevBtn.disabled = currentPage === 1;
                prevBtn.addEventListener('click', () => { currentPage--; renderDisputes(); });
                pagination.appendChild(prevBtn);

                pagination.appendChild(createPageBtn(1));
                if (currentPage > 4) pagination.appendChild(createEllipsis());
                for (let i = Math.max(2, currentPage - 2); i <= Math.min(totalPages - 1, currentPage + 2); i++) {
                    pagination.appendChild(createPageBtn(i));
                }
                if (currentPage < totalPages - 3) pagination.appendChild(createEllipsis());
                if (totalPages > 1) pagination.appendChild(createPageBtn(totalPages));

                const nextBtn = document.createElement('button');
                nextBtn.className = 'page-nav-btn';
                nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
                nextBtn.disabled = currentPage === totalPages;
                nextBtn.addEventListener('click', () => { currentPage++; renderDisputes(); });
                pagination.appendChild(nextBtn);
            }
        };

        // Tab switching
        if (tabDisputas && tabChargeback) {
            tabDisputas.addEventListener('click', () => {
                tabDisputas.classList.add('active');
                tabChargeback.classList.remove('active');
                currentFilter = 'dispute';
                currentPage = 1;
                searchTerm = '';
                if (dispSearchInput) dispSearchInput.value = '';
                if (pcLabel) pcLabel.textContent = 'Porcentagem em disputa';
                if (pcValue) pcValue.textContent = '4,8%';
                renderDisputes(true);
            });

            tabChargeback.addEventListener('click', () => {
                tabChargeback.classList.add('active');
                tabDisputas.classList.remove('active');
                currentFilter = 'chargeback';
                currentPage = 1;
                searchTerm = '';
                if (dispSearchInput) dispSearchInput.value = '';
                if (pcLabel) pcLabel.textContent = 'Taxa de Chargeback';
                if (pcValue) pcValue.textContent = '3,2%';
                renderDisputes(true);
            });
        }

        // Search functionality
        if (dispApplyBtn && dispSearchInput) {
            dispApplyBtn.addEventListener('click', () => {
                searchTerm = dispSearchInput.value.trim();
                currentPage = 1;
                renderDisputes();
            });
        }

        // Initial render with effects
        const statCards = document.querySelectorAll('.stat-card div[id*="value"], .stat-card div[id*="count"], #pc-value');
        applyLoadingEffect(statCards, 1200);
        applyLoadingEffect([dispTableBody.parentElement], 1500);

        renderDisputes();
    }

    // === Integrações Loader ===
    const intLoading = document.getElementById('integracoes-loading');
    const intTable = document.getElementById('api-table-container');

    if (intLoading && intTable) {
        setTimeout(() => {
            intLoading.style.display = 'none';
            intTable.style.display = 'block';

            // Blur effect for API keys
            const keys = document.querySelectorAll('.api-key-cell');
            applyLoadingEffect(keys, 1000);
        }, 800);
    }



    // === Dashboard Logic ===
    const btnUpdate = document.getElementById('btn-update');
    const btnTogglePrivacy = document.getElementById('btn-privacy');

    // Select all sensitive data elements
    const sensitiveElements = document.querySelectorAll('.sensitive');
    let isHidden = false;
    let originalValues = new Map();

    // Store original values
    sensitiveElements.forEach((el, index) => {
        el.dataset.index = index;
        originalValues.set(index, el.textContent);
    });

    // Toggle Privacy Function
    function togglePrivacy() {
        isHidden = !isHidden;

        // Global Privacy Button (if exists)
        if (btnTogglePrivacy) {
            const btnText = btnTogglePrivacy.querySelector('span');
            const btnIcon = btnTogglePrivacy.querySelector('i');

            if (isHidden) {
                btnText.textContent = 'Mostrar dados';
                btnIcon.className = 'fa-regular fa-eye';
            } else {
                btnText.textContent = 'Ocultar dados';
                btnIcon.className = 'fa-regular fa-eye-slash';
            }
        }

        // Handle sensitive elements
        if (isHidden) {
            sensitiveElements.forEach(el => {
                el.textContent = '●●●●●';
                el.classList.add('blurred');
            });
            // Update local card buttons
            document.querySelectorAll('.card-toggle-btn').forEach(btn => {
                btn.innerHTML = '<i class="fa-regular fa-eye"></i> Mostrar';
            });
        } else {
            sensitiveElements.forEach(el => {
                const index = parseInt(el.dataset.index);
                el.textContent = originalValues.get(index);
                el.classList.remove('blurred');
            });
            // Update local card buttons
            document.querySelectorAll('.card-toggle-btn').forEach(btn => {
                btn.innerHTML = '<i class="fa-regular fa-eye-slash"></i> Ocultar';
            });
        }
    }

    // Update/Refresh Function
    function refreshData() {
        if (!btnUpdate) return;

        const icon = btnUpdate.querySelector('i');
        icon.classList.add('fa-spin');
        btnUpdate.style.pointerEvents = 'none';
        btnUpdate.style.opacity = '0.7';

        setTimeout(() => {
            icon.classList.remove('fa-spin');
            btnUpdate.style.pointerEvents = 'auto';
            btnUpdate.style.opacity = '1';

            if (!isHidden) {
                sensitiveElements.forEach(el => {
                    el.style.opacity = '0.5';
                    setTimeout(() => el.style.opacity = '1', 300);
                });
            }
        }, 1000);
    }

    // Event Listeners for Dashboard
    if (btnTogglePrivacy) btnTogglePrivacy.addEventListener('click', togglePrivacy);
    if (btnUpdate) btnUpdate.addEventListener('click', refreshData);

    document.querySelectorAll('.card-toggle-btn').forEach(btn => {
        btn.addEventListener('click', togglePrivacy);
    });

    // === Logout Functionality ===
    const logoutIcon = document.querySelector('.logout-icon');
    if (logoutIcon) {
        logoutIcon.addEventListener('click', () => {
            localStorage.removeItem('auth_step');
            window.location.href = 'login.html';
        });
    }


    // === Generic Tab Logic ===
    const tabGroups = document.querySelectorAll('.tabs-line');

    tabGroups.forEach(group => {
        const tabs = group.querySelectorAll('.tab-btn');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // Remove active class from siblings
                tabs.forEach(t => t.classList.remove('active'));
                // Add active class to clicked
                tab.classList.add('active');

                // If it's a tab with data-targets, handle generic content switching
                if (tab.dataset.target) {
                    const targetId = tab.dataset.target;
                    const targetContent = document.getElementById(targetId);

                    if (targetContent) {
                        // Find all siblings of the target content to hide them
                        // We assume the parent of targetContent contains only these tab-panels
                        const parent = targetContent.parentElement;
                        const siblings = parent.querySelectorAll('.tab-content');

                        siblings.forEach(sib => {
                            if (sib.parentElement === parent) { // Ensure direct children
                                sib.style.display = 'none';
                                sib.classList.remove('active');
                            }
                        });

                        targetContent.style.display = 'block';
                        targetContent.classList.add('active');
                    }
                }
            });
        });
    });

    // === Withdrawal Buttons ===
    const withdrawalBtns = document.querySelectorAll('.dark-btn');
    withdrawalBtns.forEach(btn => {
        if (btn.textContent.includes('Saque')) {
            btn.addEventListener('click', () => {
                alert('Funcionalidade de saque em breve!');
            });
        }
    });

    // === Custom Dropdown Logic ===
    const customSelects = document.querySelectorAll('.custom-select:not(#wh-event-select)');

    customSelects.forEach(select => {
        const trigger = select.querySelector('.select-trigger');
        const triggerText = trigger.querySelector('.trigger-text');
        const options = select.querySelectorAll('.option');

        // Toggle dropdown
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            // Close other dropdowns
            customSelects.forEach(otherSelect => {
                if (otherSelect !== select) {
                    otherSelect.classList.remove('open');
                }
            });
            select.classList.toggle('open');
        });

        // Handle option click
        options.forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();

                // Remove selected class from siblings
                options.forEach(opt => opt.classList.remove('selected'));
                // Add selected to clicked
                option.classList.add('selected');

                // Update trigger text
                const text = option.querySelector('span').textContent;
                triggerText.textContent = text;

                // Close dropdown
                select.classList.remove('open');
            });
        });
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        customSelects.forEach(select => {
            if (!select.contains(e.target)) {
                select.classList.remove('open');
            }
        });
    });

    // (Disputas tab logic moved to top of file)

    // === API Modal Logic ===
    const addApiBtn = document.querySelector('.add-api-btn');
    const apiModal = document.getElementById('api-modal');
    const closeBtns = document.querySelectorAll('.close-modal, .close-modal-btn');

    if (addApiBtn && apiModal) {
        // Open
        addApiBtn.addEventListener('click', () => {
            apiModal.classList.add('active');
        });

        // Close functions
        const closeModal = () => {
            apiModal.classList.remove('active');
        };

        closeBtns.forEach(btn => btn.addEventListener('click', closeModal));

        // Close on backdrop click
        apiModal.addEventListener('click', (e) => {
            if (e.target === apiModal) {
                closeModal();
            }
        });

        // Create Key Logic
        const createBtn = document.getElementById('create-api-btn');
        const keyNameInput = document.getElementById('api-key-name');
        const tableBody = document.querySelector('.api-table tbody');

        if (createBtn && keyNameInput && tableBody) {
            createBtn.addEventListener('click', () => {
                const name = keyNameInput.value.trim();
                if (!name) return; // Validation

                // Generate fake data
                const randomId = Math.random().toString(36).substring(2, 10);
                const secretKey = `sk_live_${randomId}...`;
                const now = new Date();
                const formattedDate = now.toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });

                // Create new row
                const newRow = document.createElement('tr');
                newRow.innerHTML = `
                    <td class="fw-500">${name}</td>
                    <td class="api-key-cell">
                        ${secretKey}
                        <i class="fa-regular fa-copy copy-icon"></i>
                    </td>
                    <td>${formattedDate}</td>
                    <td><span class="status-badge active">Ativo</span></td>
                    <td><span class="env-badge prod">Produção</span></td>
                    <td>
                        <button class="icon-action-btn delete">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </td>
                `;

                // Add to table
                tableBody.appendChild(newRow);

                // Cleanup
                keyNameInput.value = '';
                closeModal();

                // Re-attach delete listeners (optional, simple implementation)
                newRow.querySelector('.delete').addEventListener('click', function () {
                    this.closest('tr').remove();
                });
            });
        }

        // Initial delete listener
        document.querySelectorAll('.delete').forEach(btn => {
            btn.addEventListener('click', function () {
                this.closest('tr').remove();
            });
        });
    }


    // === Extrato Mock Data Generation & Filtering ===
    const transactionsTableBody = document.getElementById('transactions-table-body');
    const statusFilter = document.getElementById('status-filter');
    const methodFilter = document.getElementById('method-filter');
    const applyFiltersBtn = document.querySelector('.filter-btn.dark');

    if (transactionsTableBody) {
        let allTransactions = [];
        const amounts = ["117,90", "149,90", "137,70"];
        const startDate = new Date(2025, 4, 13, 6, 10); // May 13, 2025
        let currentDate = new Date(startDate);
        const totalTransactions = 136;

        // Static First 10 Transactions (Fixed IDs and Amounts) - Day 1
        const staticFirst10 = [
            { id: 'TRX-9821812', amount: '117,90' },
            { id: 'TRX-1293812', amount: '149,90' },
            { id: 'TRX-8371923', amount: '137,70' },
            { id: 'TRX-1928371', amount: '117,90' },
            { id: 'TRX-9182736', amount: '149,90' },
            { id: 'TRX-5647382', amount: '137,70' },
            { id: 'TRX-3748291', amount: '117,90' },
            { id: 'TRX-8473625', amount: '149,90' },
            { id: 'TRX-1029384', amount: '137,70' },
            { id: 'TRX-5748392', amount: '117,90' }
        ];

        // Add static first 10
        staticFirst10.forEach(item => {
            const day = String(currentDate.getDate()).padStart(2, '0');
            const month = String(currentDate.getMonth() + 1).padStart(2, '0');
            const year = currentDate.getFullYear();
            const hours = String(currentDate.getHours()).padStart(2, '0');
            const minutes = String(currentDate.getMinutes()).padStart(2, '0');
            const dateStr = `${day}/${month}/${year}, ${hours}:${minutes}`;

            allTransactions.push({
                id: item.id,
                method: 'credit_card',
                status: 'approved',
                methodLabel: 'Cartão de Crédito',
                statusLabel: 'Aprovado',
                amount: item.amount,
                date: dateStr
            });
            currentDate.setMinutes(currentDate.getMinutes() + 5);
        });

        // Generate remaining transactions for Day 1 (160 more = 170 total for day 1)
        // Day 1 will have: 128 approved (75%), 29 failed (17%), 13 refunded (8%)
        const generateDayTransactions = (numApproved, numFailed, numRefunded) => {
            const dayTransactions = [];
            for (let i = 0; i < numApproved; i++) dayTransactions.push('approved');
            for (let i = 0; i < numFailed; i++) dayTransactions.push('failed');
            for (let i = 0; i < numRefunded; i++) dayTransactions.push('refunded');
            // Shuffle
            for (let i = dayTransactions.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [dayTransactions[i], dayTransactions[j]] = [dayTransactions[j], dayTransactions[i]];
            }
            return dayTransactions;
        };

        const getStatusInfo = (status) => {
            if (status === 'approved') return { statusLabel: 'Aprovado', status: 'approved' };
            if (status === 'failed') return { statusLabel: 'Falhou', status: 'failed' };
            return { statusLabel: 'Estornado', status: 'refunded' };
        };

        // Day 1: 160 remaining (since 10 static already added)
        // ~75% approved, ~17% failed, ~8% refunded for 160 = 120 + 27 + 13
        const day1Remaining = generateDayTransactions(120, 27, 13);
        day1Remaining.forEach(status => {
            const amount = amounts[Math.floor(Math.random() * amounts.length)];
            const id = 'TRX-' + Math.random().toString(36).substr(2, 9).toUpperCase();
            const day = String(currentDate.getDate()).padStart(2, '0');
            const month = String(currentDate.getMonth() + 1).padStart(2, '0');
            const year = currentDate.getFullYear();
            const hours = String(currentDate.getHours()).padStart(2, '0');
            const minutes = String(currentDate.getMinutes()).padStart(2, '0');
            const dateStr = `${day}/${month}/${year}, ${hours}:${minutes}`;
            const info = getStatusInfo(status);

            allTransactions.push({
                id: id,
                method: 'credit_card',
                status: info.status,
                methodLabel: 'Cartão de Crédito',
                statusLabel: info.statusLabel,
                amount: amount,
                date: dateStr
            });
            currentDate.setMinutes(currentDate.getMinutes() + 5);
        });

        // Days 2-30 (29 more days): 170 transactions each
        // Per day: 127 approved (75%), 29 failed (17%), 14 refunded (8%) = 170
        for (let dayNum = 2; dayNum <= 30; dayNum++) {
            // Advance to next day
            currentDate = new Date(2025, 4, 12 + dayNum, 6, 10); // May 13 + dayNum - 1

            const dayTransactions = generateDayTransactions(127, 29, 14);
            dayTransactions.forEach(status => {
                const amount = amounts[Math.floor(Math.random() * amounts.length)];
                const id = 'TRX-' + Math.random().toString(36).substr(2, 9).toUpperCase();
                const day = String(currentDate.getDate()).padStart(2, '0');
                const month = String(currentDate.getMonth() + 1).padStart(2, '0');
                const year = currentDate.getFullYear();
                const hours = String(currentDate.getHours()).padStart(2, '0');
                const minutes = String(currentDate.getMinutes()).padStart(2, '0');
                const dateStr = `${day}/${month}/${year}, ${hours}:${minutes}`;
                const info = getStatusInfo(status);

                allTransactions.push({
                    id: id,
                    method: 'credit_card',
                    status: info.status,
                    methodLabel: 'Cartão de Crédito',
                    statusLabel: info.statusLabel,
                    amount: amount,
                    date: dateStr
                });
                currentDate.setMinutes(currentDate.getMinutes() + 5);
            });
        }

        // Pagination State
        let currentPage = 1;
        const itemsPerPage = 20;

        // Render Function
        const renderTransactions = (filterStatus = 'all', filterMethod = 'all') => {
            const paginationContainer = document.getElementById('pagination-controls');
            transactionsTableBody.innerHTML = ''; // Clear table
            if (paginationContainer) paginationContainer.innerHTML = ''; // Clear pagination

            const filtered = allTransactions.filter(t => {
                const statusMatch = filterStatus === 'all' || t.status === filterStatus;
                const methodMatch = filterMethod === 'all' || t.method === filterMethod;
                return statusMatch && methodMatch;
            });

            if (filtered.length === 0) {
                transactionsTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 20px;">Nenhuma transação encontrada com os filtros selecionados.</td></tr>';
                return;
            }

            // Paginate
            const totalPages = Math.ceil(filtered.length / itemsPerPage);
            if (currentPage > totalPages) currentPage = 1;
            if (currentPage < 1) currentPage = 1;

            const startIndex = (currentPage - 1) * itemsPerPage;
            const pageData = filtered.slice(startIndex, startIndex + itemsPerPage);

            pageData.forEach(t => {
                const row = document.createElement('tr');
                let badgeStyle = 'background: #dcfce7; color: #166534;'; // approved (green)
                if (t.status === 'failed') badgeStyle = 'background: #fee2e2; color: #991b1b;'; // failed (red)
                if (t.status === 'refunded') badgeStyle = 'background: #fef3c7; color: #92400e;'; // refunded (orange)
                row.innerHTML = `
                    <td class="fw-500">${t.id}</td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <i class="fa-regular fa-credit-card" style="color: #666;"></i>
                            <span>${t.methodLabel}</span>
                        </div>
                    </td>
                    <td><span class="status-badge" style="${badgeStyle}">${t.statusLabel}</span></td>
                    <td>${t.date}</td>
                    <td style="font-weight: 500;">R$ ${t.amount}</td>
                `;
                transactionsTableBody.appendChild(row);
            });

            // Pagination Controls
            if (paginationContainer && totalPages > 1) {
                const prevBtn = document.createElement('button');
                prevBtn.className = 'page-nav-btn';
                prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
                prevBtn.disabled = currentPage === 1;
                prevBtn.addEventListener('click', () => { currentPage--; renderTransactions(filterStatus, filterMethod); });
                paginationContainer.appendChild(prevBtn);

                // Smart pagination: show 1, 2, ..., current-1, current, current+1, ..., last-1, last
                const createPageBtn = (pageNum) => {
                    const pageLink = document.createElement('button');
                    pageLink.className = `page-number ${pageNum === currentPage ? 'active' : ''}`;
                    pageLink.textContent = pageNum;
                    pageLink.addEventListener('click', () => { currentPage = pageNum; renderTransactions(filterStatus, filterMethod); });
                    return pageLink;
                };

                const createEllipsis = () => {
                    const span = document.createElement('span');
                    span.className = 'page-ellipsis';
                    span.textContent = '...';
                    span.style.padding = '0 8px';
                    span.style.color = '#666';
                    return span;
                };

                // Always show first page
                paginationContainer.appendChild(createPageBtn(1));

                // Show ellipsis if current page is far from start
                if (currentPage > 4) {
                    paginationContainer.appendChild(createEllipsis());
                }

                // Show pages around current
                for (let i = Math.max(2, currentPage - 2); i <= Math.min(totalPages - 1, currentPage + 2); i++) {
                    paginationContainer.appendChild(createPageBtn(i));
                }

                // Show ellipsis if current page is far from end
                if (currentPage < totalPages - 3) {
                    paginationContainer.appendChild(createEllipsis());
                }

                // Always show last page
                if (totalPages > 1) {
                    paginationContainer.appendChild(createPageBtn(totalPages));
                }

                const nextBtn = document.createElement('button');
                nextBtn.className = 'page-nav-btn';
                nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
                nextBtn.disabled = currentPage === totalPages;
                nextBtn.addEventListener('click', () => { currentPage++; renderTransactions(filterStatus, filterMethod); });
                paginationContainer.appendChild(nextBtn);
            }
        };

        // Initial Render
        renderTransactions();

        // Filter Logic
        const searchInput = document.getElementById('transaction-search');
        const clearFiltersBtn = document.getElementById('clear-filters-btn');

        if (applyFiltersBtn && statusFilter && methodFilter) {
            applyFiltersBtn.addEventListener('click', () => {
                // Get selected values from custom dropdowns
                const getSelectedValue = (dropdown) => {
                    const selected = dropdown.querySelector('.option.selected');
                    return selected ? selected.getAttribute('data-value') : 'all';
                };

                const sValue = getSelectedValue(statusFilter);
                const mValue = getSelectedValue(methodFilter);
                const searchValue = searchInput ? searchInput.value.trim().toLowerCase() : '';

                currentPage = 1; // Reset to first page on filter apply
                renderTransactionsWithSearch(sValue, mValue, searchValue);
            });
        }

        // Clear Filters
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                // Reset search input
                if (searchInput) searchInput.value = '';

                // Reset dropdowns to "all"
                const resetDropdown = (dropdown, defaultText) => {
                    const options = dropdown.querySelectorAll('.option');
                    options.forEach(opt => opt.classList.remove('selected'));
                    const allOpt = dropdown.querySelector('.option[data-value="all"]');
                    if (allOpt) allOpt.classList.add('selected');
                    const trigger = dropdown.querySelector('.trigger-text');
                    if (trigger) trigger.textContent = defaultText;
                };

                if (statusFilter) resetDropdown(statusFilter, 'Todos os status');
                if (methodFilter) resetDropdown(methodFilter, 'Todos os métodos');

                currentPage = 1;
                renderTransactions();
            });
        }

        // Render with Search
        function renderTransactionsWithSearch(filterStatus, filterMethod, searchTerm) {
            const paginationContainer = document.getElementById('pagination-controls');
            transactionsTableBody.innerHTML = '';
            if (paginationContainer) paginationContainer.innerHTML = '';

            let filtered = allTransactions.filter(t => {
                const statusMatch = filterStatus === 'all' || t.status === filterStatus;
                const methodMatch = filterMethod === 'all' || t.method === filterMethod;
                const searchMatch = !searchTerm || t.id.toLowerCase().includes(searchTerm);
                return statusMatch && methodMatch && searchMatch;
            });

            if (filtered.length === 0) {
                transactionsTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 20px;">Nenhuma transação encontrada.</td></tr>';
                return;
            }

            const totalPages = Math.ceil(filtered.length / itemsPerPage);
            if (currentPage > totalPages) currentPage = 1;
            const startIndex = (currentPage - 1) * itemsPerPage;
            const pageData = filtered.slice(startIndex, startIndex + itemsPerPage);

            pageData.forEach(t => {
                const row = document.createElement('tr');
                let badgeStyle = 'background: #dcfce7; color: #166534;'; // approved (green)
                if (t.status === 'failed') badgeStyle = 'background: #fee2e2; color: #991b1b;'; // failed (red)
                if (t.status === 'refunded') badgeStyle = 'background: #fef3c7; color: #92400e;'; // refunded (orange)
                row.innerHTML = `
                    <td class="fw-500">${t.id}</td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <i class="fa-regular fa-credit-card" style="color: #666;"></i>
                            <span>${t.methodLabel}</span>
                        </div>
                    </td>
                    <td><span class="status-badge" style="${badgeStyle}">${t.statusLabel}</span></td>
                    <td>${t.date}</td>
                    <td style="font-weight: 500;">R$ ${t.amount}</td>
                `;
                transactionsTableBody.appendChild(row);
            });

            if (paginationContainer && totalPages > 1) {
                const prevBtn = document.createElement('button');
                prevBtn.className = 'page-nav-btn';
                prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
                prevBtn.disabled = currentPage === 1;
                prevBtn.addEventListener('click', () => { currentPage--; renderTransactionsWithSearch(filterStatus, filterMethod, searchTerm); });
                paginationContainer.appendChild(prevBtn);

                const createPageBtn = (pageNum) => {
                    const pageLink = document.createElement('button');
                    pageLink.className = `page-number ${pageNum === currentPage ? 'active' : ''}`;
                    pageLink.textContent = pageNum;
                    pageLink.addEventListener('click', () => { currentPage = pageNum; renderTransactionsWithSearch(filterStatus, filterMethod, searchTerm); });
                    return pageLink;
                };

                const createEllipsis = () => {
                    const span = document.createElement('span');
                    span.className = 'page-ellipsis';
                    span.textContent = '...';
                    span.style.padding = '0 8px';
                    span.style.color = '#666';
                    return span;
                };

                paginationContainer.appendChild(createPageBtn(1));
                if (currentPage > 4) paginationContainer.appendChild(createEllipsis());
                for (let i = Math.max(2, currentPage - 2); i <= Math.min(totalPages - 1, currentPage + 2); i++) {
                    paginationContainer.appendChild(createPageBtn(i));
                }
                if (currentPage < totalPages - 3) paginationContainer.appendChild(createEllipsis());
                if (totalPages > 1) paginationContainer.appendChild(createPageBtn(totalPages));

                const nextBtn = document.createElement('button');
                nextBtn.className = 'page-nav-btn';
                nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
                nextBtn.disabled = currentPage === totalPages;
                nextBtn.addEventListener('click', () => { currentPage++; renderTransactionsWithSearch(filterStatus, filterMethod, searchTerm); });
                paginationContainer.appendChild(nextBtn);
            }
        }
    }

    // === Webhooks Logic (Isolated Block) ===
    function initWebhooks() {
        const whTableBody = document.querySelector('.wh-table tbody');
        const newWhBtn = document.querySelector('.new-webhook-btn');
        const whModal = document.getElementById('webhook-modal');

        if (!whTableBody || !newWhBtn || !whModal) return;

        let selectedWhEvent = null;

        // Loading states
        const whStats = document.querySelectorAll('.stat-card-wh');
        setTimeout(() => {
            applyLoadingEffect([whTableBody, ...whStats], 800);
        }, 100);

        // Delete Logic
        whTableBody.addEventListener('click', (e) => {
            const btnDelete = e.target.closest('.btn-delete');
            if (btnDelete) {
                const row = btnDelete.closest('tr');
                if (confirm('Deseja realmente excluir este Webhook?')) {
                    applyLoadingEffect([row], 500);
                    setTimeout(() => {
                        row.remove();
                        const activeCountValue = document.querySelector('.stat-card-wh.blue .value');
                        if (activeCountValue) {
                            const current = parseInt(activeCountValue.textContent) || 0;
                            activeCountValue.textContent = Math.max(0, current - 1);
                        }
                    }, 500);
                }
            }
        });

        // Modal Controls
        const closeFunc = () => {
            whModal.classList.remove('active');
            // Reset
            const urlInput = document.getElementById('wh-url');
            const descInput = document.getElementById('wh-desc');
            const triggerText = document.getElementById('trigger-text');
            const eventSelect = document.getElementById('wh-event-select');

            if (urlInput) urlInput.value = '';
            if (descInput) descInput.value = '';
            if (triggerText) triggerText.textContent = 'Selecione o tipo de evento';
            if (eventSelect) eventSelect.classList.remove('active');
            selectedWhEvent = null;
        };

        newWhBtn.addEventListener('click', () => whModal.classList.add('active'));

        whModal.querySelectorAll('.close-modal, .btn-cancel').forEach(btn => {
            btn.addEventListener('click', closeFunc);
        });

        whModal.addEventListener('click', (e) => {
            if (e.target === whModal) closeFunc();
        });

        // Custom Select
        const eventSelect = document.getElementById('wh-event-select');
        if (eventSelect) {
            const trigger = eventSelect.querySelector('.select-trigger');
            const optionsContainer = eventSelect.querySelector('.select-options');
            const triggerText = eventSelect.querySelector('#trigger-text'); // Local search

            trigger?.addEventListener('click', (e) => {
                e.stopPropagation();
                eventSelect.classList.toggle('active');
            });

            optionsContainer?.addEventListener('click', (e) => {
                const option = e.target.closest('.option');
                if (option) {
                    e.stopPropagation();
                    const value = option.dataset.value || option.textContent.trim();
                    selectedWhEvent = value;

                    if (triggerText) triggerText.textContent = value;

                    // Visual feedback
                    optionsContainer.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
                    option.classList.add('selected');

                    eventSelect.classList.remove('active');
                }
            });

            document.addEventListener('click', () => eventSelect.classList.remove('active'));
        }

        // Create Calculation
        const confirmBtn = document.getElementById('btn-create-webhook');
        confirmBtn?.addEventListener('click', () => {
            const url = document.getElementById('wh-url')?.value.trim();
            const desc = document.getElementById('wh-desc')?.value.trim();

            if (!url || !desc || !selectedWhEvent) {
                let msg = 'Por favor, preencha:';
                if (!url) msg += ' URL';
                if (!desc) msg += ' Descrição';
                if (!selectedWhEvent) msg += ' Tipo de Evento';
                alert(msg);
                return;
            }

            // Create Row
            const now = new Date();
            const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="url-cell">${url}</td>
                <td>${desc}</td>
                <td><span class="badge badge-event">${selectedWhEvent}</span></td>
                <td><span class="badge badge-status">Ativo</span></td>
                <td>${dateStr}</td>
                <td>
                    <button class="btn-delete"><i class="fa-regular fa-trash-can"></i></button>
                </td>
            `;

            whTableBody.appendChild(tr);
            if (typeof applyLoadingEffect === 'function') applyLoadingEffect([tr], 600);

            // Update Active Stats
            const activeCount = document.querySelector('.stat-card-wh.blue .value');
            if (activeCount) {
                activeCount.textContent = (parseInt(activeCount.textContent) || 0) + 1;
            }

            closeFunc();
        });
    }

    initWebhooks();
});
