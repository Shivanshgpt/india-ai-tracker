// Enhanced INDIA AI Project Tracker
// Version 2.0 - Advanced Edition

class ProjectTracker {
    constructor() {
        this.projects = JSON.parse(localStorage.getItem('projects')) || [];
        this.selectedProjects = new Set();
        this.currentView = 'cards';
        this.currentSort = { field: 'created', order: 'desc' };
        this.filters = {
            search: '',
            status: 'all',
            category: 'all',
            year: 'all',
            priority: 'all'
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initTheme();
        this.updateQuickStats();
        this.populateYearFilter();
        
        // Page-specific initialization
        if (document.body.classList.contains('dashboard-page')) {
            this.initDashboard();
        } else if (document.body.classList.contains('status-page')) {
            this.initStatusPage();
        } else if (document.body.classList.contains('analytics-page')) {
            this.initAnalytics();
        } else if (document.body.classList.contains('timeline-page')) {
            this.initTimeline();
        } else if (document.body.classList.contains('reports-page')) {
            this.initReports();
        }
    }

    setupEventListeners() {
        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle-btn');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }

        // Global keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'k':
                        e.preventDefault();
                        this.focusSearch();
                        break;
                    case 's':
                        e.preventDefault();
                        this.exportProjects();
                        break;
                    case 'n':
                        e.preventDefault();
                        if (document.body.classList.contains('dashboard-page')) {
                            this.clearForm();
                        }
                        break;
                }
            }
        });
    }

    // Theme Management
    initTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        this.updateThemeIcon(newTheme);
        
        // Smooth transition animation
        document.body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    updateThemeIcon(theme) {
        const icon = document.querySelector('#theme-toggle-btn i');
        if (icon) {
            icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }

    // Dashboard Page
    initDashboard() {
        this.setupFormTabs();
        this.setupProjectForm();
        this.setupTemplates();
        this.setupProgressSlider();
    }

    setupFormTabs() {
        const tabButtons = document.querySelectorAll('.tab-button');
        const tabContents = document.querySelectorAll('.tab-content');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetTab = button.getAttribute('data-tab');
                
                // Remove active class from all tabs and contents
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabContents.forEach(content => content.classList.remove('active'));
                
                // Add active class to clicked tab and corresponding content
                button.classList.add('active');
                document.getElementById(`${targetTab}-tab`).classList.add('active');
            });
        });
    }

    setupProjectForm() {
        const form = document.getElementById('project-form');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveProject();
        });

        // Auto-save draft
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                this.saveDraft();
            });
        });

        // Load draft if exists
        this.loadDraft();

        // Cancel button
        const cancelBtn = document.querySelector('.cancel-button');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.clearForm();
            });
        }
    }

    setupTemplates() {
        const templateCards = document.querySelectorAll('.template-card');
        templateCards.forEach(card => {
            card.addEventListener('click', () => {
                const templateType = card.getAttribute('data-template');
                this.applyTemplate(templateType);
            });
        });
    }

    setupProgressSlider() {
        const progressSlider = document.getElementById('progressPercentage');
        const progressDisplay = document.getElementById('progress-display');
        
        if (progressSlider && progressDisplay) {
            progressSlider.addEventListener('input', (e) => {
                progressDisplay.textContent = `${e.target.value}%`;
            });
        }
    }

    applyTemplate(templateType) {
        const templates = {
            research: {
                category: 'Research',
                technicalDetails: 'AI Research Project focusing on [specific research area]',
                milestones: 'Literature Review, Methodology Design, Data Collection, Analysis, Publication',
                priority: 'High',
                budgetCategory: 'Research & Development',
                estimatedDuration: 18
            },
            application: {
                category: 'Machine Learning',
                technicalDetails: 'AI Application Development for [specific use case]',
                milestones: 'Requirements Analysis, System Design, Development, Testing, Deployment',
                priority: 'Medium',
                budgetCategory: 'Research & Development',
                estimatedDuration: 12
            },
            infrastructure: {
                category: 'Infrastructure',
                technicalDetails: 'AI Infrastructure Setup and Configuration',
                milestones: 'Infrastructure Planning, Hardware Setup, Software Installation, Testing, Go-Live',
                priority: 'High',
                budgetCategory: 'Infrastructure',
                estimatedDuration: 6
            }
        };

        const template = templates[templateType];
        if (template) {
            Object.keys(template).forEach(key => {
                const element = document.getElementById(key);
                if (element) {
                    element.value = template[key];
                }
            });
        }
    }

    saveProject() {
        const formData = this.getFormData();
        
        if (!this.validateForm(formData)) {
            return;
        }

        const project = {
            id: Date.now(),
            created: new Date().toISOString(),
            ...formData
        };

        this.projects.push(project);
        this.saveToStorage();
        this.clearForm();
        this.clearDraft();
        
        this.showNotification('Project saved successfully!', 'success');
        
        // Redirect to status page after a delay
        setTimeout(() => {
            window.location.href = 'status.html';
        }, 1500);
    }

    getFormData() {
        const form = document.getElementById('project-form');
        const formData = new FormData(form);
        const data = {};

        // Get all form values
        const fields = [
            'projectName', 'category', 'year', 'quarter', 'technicalDetails', 
            'milestones', 'priority', 'outputStatus', 'financialAsk', 'fundDisbursed',
            'budgetCategory', 'fundingSource', 'startDate', 'deadlineDate',
            'estimatedDuration', 'progressPercentage', 'projectManager', 'teamSize',
            'tags', 'risks', 'dependencies'
        ];

        fields.forEach(field => {
            const element = document.getElementById(field);
            if (element) {
                data[field] = element.value;
            }
        });

        // Convert numeric fields
        data.financialAsk = parseFloat(data.financialAsk) || 0;
        data.fundDisbursed = parseFloat(data.fundDisbursed) || 0;
        data.progressPercentage = parseInt(data.progressPercentage) || 0;
        data.teamSize = parseInt(data.teamSize) || 1;
        data.estimatedDuration = parseInt(data.estimatedDuration) || 1;

        return data;
    }

    validateForm(data) {
        const required = ['projectName', 'category', 'year', 'quarter', 'technicalDetails', 'milestones', 'outputStatus', 'financialAsk', 'deadlineDate'];
        
        for (let field of required) {
            if (!data[field] || data[field].toString().trim() === '') {
                this.showNotification(`Please fill in the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`, 'error');
                return false;
            }
        }

        if (data.financialAsk <= 0) {
            this.showNotification('Financial ask must be greater than 0', 'error');
            return false;
        }

        if (data.fundDisbursed > data.financialAsk) {
            this.showNotification('Fund disbursed cannot be greater than financial ask', 'error');
            return false;
        }

        return true;
    }

    clearForm() {
        const form = document.getElementById('project-form');
        if (form) {
            form.reset();
            document.getElementById('progress-display').textContent = '0%';
        }
    }

    saveDraft() {
        const formData = this.getFormData();
        localStorage.setItem('projectDraft', JSON.stringify(formData));
    }

    loadDraft() {
        const draft = localStorage.getItem('projectDraft');
        if (draft) {
            const data = JSON.parse(draft);
            Object.keys(data).forEach(key => {
                const element = document.getElementById(key);
                if (element && data[key]) {
                    element.value = data[key];
                }
            });
            document.getElementById('progress-display').textContent = `${data.progressPercentage || 0}%`;
        }
    }

    clearDraft() {
        localStorage.removeItem('projectDraft');
    }

    // Analytics Page
    initAnalytics() {
        this.updateAnalyticsMetrics();
        this.initCharts();
        this.updateInsights();
    }

    // Timeline Page
    initTimeline() {
        this.setupTimelineControls();
        this.updateTimelineStats();
        this.renderTimelineView('gantt');
        this.setupTimelineModal();
    }

    // Reports Page
    initReports() {
        this.createTimelineProjectChart();
        this.createMilestonesQuarterChart();
        this.setupReportTemplates();
        this.setupReportBuilder();
        this.setupReportHistory();
        this.setupScheduledReports();
        this.loadReportHistory();
    }

    createTimelineProjectChart() {
        const ctx = document.getElementById('timelineProjectChart');
        if (!ctx) return;

        // Group projects by month for timeline view
        const monthlyProjects = {};
        this.projects.forEach(project => {
            const month = new Date(project.deadlineDate).toISOString().substr(0, 7);
            monthlyProjects[month] = (monthlyProjects[month] || 0) + 1;
        });

        const sortedMonths = Object.keys(monthlyProjects).sort();
        const projectCounts = sortedMonths.map(month => monthlyProjects[month]);

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: sortedMonths.map(month => {
                    const date = new Date(month + '-01');
                    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
                }),
                datasets: [{
                    label: 'Number of Projects',
                    data: projectCounts,
                    backgroundColor: '#1877f2',
                    borderColor: '#166fe5',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } }
                }
            }
        });
    }

    createMilestonesQuarterChart() {
        const ctx = document.getElementById('milestonesQuarterChart');
        if (!ctx) return;

        const quarterMilestones = {};
        this.projects.forEach(project => {
            const quarter = `${project.year} ${project.quarter}`;
            const milestoneCount = project.milestones ? 
                project.milestones.split(/[,;\n]/).filter(m => m.trim().length > 0).length : 0;
            quarterMilestones[quarter] = (quarterMilestones[quarter] || 0) + milestoneCount;
        });

        const quarters = Object.keys(quarterMilestones).sort();
        const milestoneCounts = quarters.map(quarter => quarterMilestones[quarter]);

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: quarters,
                datasets: [{
                    label: 'Total Milestones',
                    data: milestoneCounts,
                    backgroundColor: '#ff8c00',
                    borderColor: '#e67c00',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } }
                }
            }
        });
    }

    // Status Page
    initStatusPage() {
        this.setupViewControls();
        this.setupFilters();
        this.setupSorting();
        this.setupBulkActions();
        this.setupExportImport();
        this.renderProjects();
    }

    setupViewControls() {
        const viewButtons = document.querySelectorAll('.view-button');
        viewButtons.forEach(button => {
            button.addEventListener('click', () => {
                const view = button.getAttribute('data-view');
                this.switchView(view);
                
                viewButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
            });
        });
    }

    switchView(view) {
        this.currentView = view;
        
        // Hide all views
        document.querySelectorAll('.view-content').forEach(content => {
            content.classList.remove('active');
        });
        
        // Show selected view
        document.getElementById(`${view}-view`).classList.add('active');
        
        this.renderProjects();
    }

    setupFilters() {
        const searchBox = document.getElementById('search-box');
        const clearSearch = document.getElementById('clear-search');
        const filterSelects = document.querySelectorAll('#status-filter, #category-filter, #year-filter, #priority-filter');

        if (searchBox) {
            searchBox.addEventListener('input', (e) => {
                this.filters.search = e.target.value.toLowerCase();
                this.renderProjects();
            });
        }

        if (clearSearch) {
            clearSearch.addEventListener('click', () => {
                searchBox.value = '';
                this.filters.search = '';
                this.renderProjects();
            });
        }

        filterSelects.forEach(select => {
            select.addEventListener('change', (e) => {
                const filterType = e.target.id.replace('-filter', '');
                this.filters[filterType] = e.target.value;
                this.renderProjects();
            });
        });
    }

    setupSorting() {
        const sortBy = document.getElementById('sort-by');
        const sortOrder = document.getElementById('sort-order');

        if (sortBy) {
            sortBy.addEventListener('change', (e) => {
                this.currentSort.field = e.target.value;
                this.renderProjects();
            });
        }

        if (sortOrder) {
            sortOrder.addEventListener('click', () => {
                this.currentSort.order = this.currentSort.order === 'asc' ? 'desc' : 'asc';
                sortOrder.setAttribute('data-order', this.currentSort.order);
                sortOrder.innerHTML = this.currentSort.order === 'asc' ? 
                    '<i class="fas fa-sort-amount-up"></i>' : 
                    '<i class="fas fa-sort-amount-down"></i>';
                this.renderProjects();
            });
        }
    }

    setupBulkActions() {
        const bulkActionsBtn = document.getElementById('bulk-actions-btn');
        const bulkModal = document.getElementById('bulk-modal');
        const closeBulkModal = document.getElementById('close-bulk-modal');
        const selectAllCheckbox = document.getElementById('select-all');

        if (bulkActionsBtn) {
            bulkActionsBtn.addEventListener('click', () => {
                if (this.selectedProjects.size === 0) {
                    this.showNotification('Please select projects first', 'warning');
                    return;
                }
                bulkModal.style.display = 'block';
            });
        }

        if (closeBulkModal) {
            closeBulkModal.addEventListener('click', () => {
                bulkModal.style.display = 'none';
            });
        }

        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', (e) => {
                const checkboxes = document.querySelectorAll('.project-checkbox');
                checkboxes.forEach(checkbox => {
                    checkbox.checked = e.target.checked;
                    if (e.target.checked) {
                        this.selectedProjects.add(parseInt(checkbox.value));
                    } else {
                        this.selectedProjects.delete(parseInt(checkbox.value));
                    }
                });
                this.updateSelectedCount();
            });
        }

        // Bulk action buttons
        document.querySelectorAll('.bulk-action-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.getAttribute('data-action');
                this.executeBulkAction(action);
            });
        });
    }

    setupExportImport() {
        const exportBtn = document.getElementById('export-btn');
        const importBtn = document.getElementById('import-btn');
        const importFile = document.getElementById('import-file');

        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportProjects());
        }

        if (importBtn) {
            importBtn.addEventListener('click', () => importFile.click());
        }

        if (importFile) {
            importFile.addEventListener('change', (e) => this.importProjects(e));
        }
    }

    renderProjects() {
        const filteredProjects = this.getFilteredProjects();
        
        switch(this.currentView) {
            case 'cards':
                this.renderCardsView(filteredProjects);
                break;
            case 'table':
                this.renderTableView(filteredProjects);
                break;
            case 'kanban':
                this.renderKanbanView(filteredProjects);
                break;
        }
        
        this.updateResultsCount(filteredProjects.length);
    }

    getFilteredProjects() {
        let filtered = [...this.projects];

        // Apply search filter
        if (this.filters.search) {
            filtered = filtered.filter(project => 
                project.projectName?.toLowerCase().includes(this.filters.search) ||
                project.technicalDetails?.toLowerCase().includes(this.filters.search) ||
                project.milestones?.toLowerCase().includes(this.filters.search) ||
                project.tags?.toLowerCase().includes(this.filters.search)
            );
        }

        // Apply other filters
        Object.keys(this.filters).forEach(key => {
            if (key !== 'search' && this.filters[key] !== 'all') {
                filtered = filtered.filter(project => {
                    if (key === 'status') {
                        return project.outputStatus === this.filters[key];
                    }
                    return project[key] === this.filters[key];
                });
            }
        });

        // Apply sorting
        filtered.sort((a, b) => {
            let aValue = a[this.currentSort.field];
            let bValue = b[this.currentSort.field];

            // Handle different data types
            if (this.currentSort.field === 'deadline' || this.currentSort.field === 'created') {
                aValue = new Date(aValue);
                bValue = new Date(bValue);
            } else if (typeof aValue === 'string') {
                aValue = aValue.toLowerCase();
                bValue = bValue.toLowerCase();
            }

            if (this.currentSort.order === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

        return filtered;
    }

    renderCardsView(projects) {
        const container = document.getElementById('project-card-container');
        if (!container) return;

        if (projects.length === 0) {
            container.innerHTML = '<p class="no-projects-message">No projects match the current filters.</p>';
            return;
        }

        container.innerHTML = projects.map(project => this.createProjectCard(project)).join('');

        // Add event listeners to cards
        container.addEventListener('click', (e) => {
            const card = e.target.closest('.project-card');
            if (card && !e.target.classList.contains('project-checkbox')) {
                const projectId = parseInt(card.dataset.id);
                const project = this.projects.find(p => p.id === projectId);
                if (project) {
                    this.showProjectDetails(project);
                }
            }
        });

        // Add event listeners to checkboxes
        container.querySelectorAll('.project-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const projectId = parseInt(e.target.value);
                if (e.target.checked) {
                    this.selectedProjects.add(projectId);
                } else {
                    this.selectedProjects.delete(projectId);
                }
                this.updateSelectedCount();
            });
        });
    }

    createProjectCard(project) {
        const financialLeft = (project.financialAsk - project.fundDisbursed).toFixed(2);
        const progressPercent = project.progressPercentage || 0;
        const isOverdue = new Date(project.deadlineDate) < new Date() && project.outputStatus !== 'Completed';
        const statusClass = project.outputStatus.replace(/\s+/g, '-').toLowerCase();
        
        return `
            <div class="project-card card-${statusClass}" data-id="${project.id}">
                <div class="card-header">
                    <input type="checkbox" class="project-checkbox" value="${project.id}">
                    <span class="status-badge status-${project.outputStatus.replace(/\s+/g, '-')}">${project.outputStatus}</span>
                    ${project.priority ? `<span class="priority-badge priority-${project.priority.toLowerCase()}">${project.priority}</span>` : ''}
                </div>
                <h3>${project.projectName || project.technicalDetails}</h3>
                <p><strong>Category:</strong> ${project.category || 'Not specified'}</p>
                <p><strong>Year:</strong> ${project.year} | <strong>Quarter:</strong> ${project.quarter}</p>
                ${project.projectManager ? `<p><strong>Manager:</strong> ${project.projectManager}</p>` : ''}
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progressPercent}%"></div>
                    <span class="progress-text">${progressPercent}% Complete</span>
                </div>
                <p><strong>Budget:</strong> ₹${project.financialAsk.toLocaleString()}</p>
                <p><strong>Remaining:</strong> <span style="color: ${financialLeft >= 0 ? 'var(--success-color)' : 'var(--danger-color)'};">₹${financialLeft.toLocaleString()}</span></p>
                <p><strong>Deadline:</strong> ${new Date(project.deadlineDate).toLocaleDateString()}</p>
                ${isOverdue ? '<div class="overdue-badge">OVERDUE</div>' : ''}
                ${project.tags ? `<div class="tags">${project.tags.split(',').map(tag => `<span class="tag">${tag.trim()}</span>`).join('')}</div>` : ''}
            </div>
        `;
    }

    renderTableView(projects) {
        const tbody = document.getElementById('table-body');
        if (!tbody) return;

        if (projects.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" class="no-projects-message">No projects match the current filters.</td></tr>';
            return;
        }

        tbody.innerHTML = projects.map(project => this.createTableRow(project)).join('');

        // Add event listeners
        tbody.querySelectorAll('.project-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const projectId = parseInt(e.target.value);
                if (e.target.checked) {
                    this.selectedProjects.add(projectId);
                } else {
                    this.selectedProjects.delete(projectId);
                }
                this.updateSelectedCount();
            });
        });

        tbody.querySelectorAll('.view-details-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const projectId = parseInt(e.target.closest('tr').dataset.id);
                const project = this.projects.find(p => p.id === projectId);
                if (project) {
                    this.showProjectDetails(project);
                }
            });
        });
    }

    createTableRow(project) {
        const financialLeft = (project.financialAsk - project.fundDisbursed);
        const progressPercent = project.progressPercentage || 0;
        
        return `
            <tr data-id="${project.id}">
                <td><input type="checkbox" class="project-checkbox" value="${project.id}"></td>
                <td>${project.projectName || project.technicalDetails}</td>
                <td>${project.category || 'Not specified'}</td>
                <td><span class="status-badge status-${project.outputStatus.replace(/\s+/g, '-')}">${project.outputStatus}</span></td>
                <td><span class="priority-badge priority-${(project.priority || 'medium').toLowerCase()}">${project.priority || 'Medium'}</span></td>
                <td>
                    <div class="progress-bar-small">
                        <div class="progress-fill" style="width: ${progressPercent}%"></div>
                    </div>
                    ${progressPercent}%
                </td>
                <td>₹${project.financialAsk.toLocaleString()}</td>
                <td>${new Date(project.deadlineDate).toLocaleDateString()}</td>
                <td>
                    <button class="action-btn view-details-btn" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `;
    }

    renderKanbanView(projects) {
        const statuses = ['Planning', 'In Progress', 'Under Review', 'Completed'];
        
        statuses.forEach(status => {
            const container = document.getElementById(`kanban-${status.toLowerCase().replace(/\s+/g, '-')}`);
            if (!container) return;

            const statusProjects = projects.filter(p => p.outputStatus === status);
            container.innerHTML = statusProjects.map(project => this.createKanbanCard(project)).join('');
        });
    }

    createKanbanCard(project) {
        const progressPercent = project.progressPercentage || 0;
        
        return `
            <div class="kanban-card" data-id="${project.id}" onclick="projectTracker.showProjectDetails(projectTracker.projects.find(p => p.id === ${project.id}))">
                <h4>${project.projectName || project.technicalDetails}</h4>
                <p><strong>Category:</strong> ${project.category || 'Not specified'}</p>
                <p><strong>Budget:</strong> ₹${project.financialAsk.toLocaleString()}</p>
                <p><strong>Deadline:</strong> ${new Date(project.deadlineDate).toLocaleDateString()}</p>
                <div class="progress-bar-small">
                    <div class="progress-fill" style="width: ${progressPercent}%"></div>
                </div>
                <span>${progressPercent}% Complete</span>
            </div>
        `;
    }

    showProjectDetails(project) {
        const modal = document.getElementById('details-modal');
        const modalDetails = document.getElementById('modal-details');
        const modalTitle = document.getElementById('modal-project-name');
        
        if (!modal || !modalDetails) return;

        modalTitle.textContent = project.projectName || project.technicalDetails;
        
        const financialLeft = (project.financialAsk - project.fundDisbursed).toFixed(2);
        const isDeadlineNear = new Date(project.deadlineDate) - new Date() <= 30 * 24 * 60 * 60 * 1000;
        const progressPercent = project.progressPercentage || 0;
        
        modalDetails.innerHTML = `
            <div class="project-details-grid">
                <div class="detail-section">
                    <h4><i class="fas fa-info-circle"></i> Basic Information</h4>
                    <p><strong>Project Name:</strong> ${project.projectName || 'Not specified'}</p>
                    <p><strong>Category:</strong> ${project.category || 'Not specified'}</p>
                    <p><strong>Year:</strong> ${project.year}</p>
                    <p><strong>Quarter:</strong> ${project.quarter}</p>
                    <p><strong>Status:</strong> <span class="status-badge status-${project.outputStatus.replace(/\s+/g, '-')}">${project.outputStatus}</span></p>
                    <p><strong>Priority:</strong> <span class="priority-badge priority-${(project.priority || 'medium').toLowerCase()}">${project.priority || 'Medium'}</span></p>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-tasks"></i> Progress</h4>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progressPercent}%"></div>
                        <span class="progress-text">${progressPercent}% Complete</span>
                    </div>
                    ${project.projectManager ? `<p><strong>Project Manager:</strong> ${project.projectManager}</p>` : ''}
                    ${project.teamSize ? `<p><strong>Team Size:</strong> ${project.teamSize} members</p>` : ''}
                </div>
                
                <div class="detail-section full-width">
                    <h4><i class="fas fa-clipboard-list"></i> Technical Details</h4>
                    <p>${project.technicalDetails}</p>
                </div>
                
                <div class="detail-section full-width">
                    <h4><i class="fas fa-flag-checkered"></i> Milestones</h4>
                    <p>${project.milestones}</p>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-money-bill-wave"></i> Financial Information</h4>
                    <p><strong>Total Budget:</strong> ₹${project.financialAsk.toLocaleString()}</p>
                    <p><strong>Disbursed:</strong> ₹${project.fundDisbursed.toLocaleString()}</p>
                    <p><strong>Remaining:</strong> <span style="color: ${financialLeft >= 0 ? 'var(--success-color)' : 'var(--danger-color)'};">₹${financialLeft.toLocaleString()}</span></p>
                    ${project.budgetCategory ? `<p><strong>Budget Category:</strong> ${project.budgetCategory}</p>` : ''}
                    ${project.fundingSource ? `<p><strong>Funding Source:</strong> ${project.fundingSource}</p>` : ''}
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-calendar-alt"></i> Timeline</h4>
                    ${project.startDate ? `<p><strong>Start Date:</strong> ${new Date(project.startDate).toLocaleDateString()}</p>` : ''}
                    <p><strong>Deadline:</strong> ${new Date(project.deadlineDate).toLocaleDateString()}</p>
                    ${project.estimatedDuration ? `<p><strong>Duration:</strong> ${project.estimatedDuration} months</p>` : ''}
                    ${isDeadlineNear ? '<p class="deadline-warning"><i class="fas fa-exclamation-triangle"></i> Deadline approaching!</p>' : ''}
                </div>
                
                ${project.tags ? `
                <div class="detail-section full-width">
                    <h4><i class="fas fa-tags"></i> Tags</h4>
                    <div class="tags">
                        ${project.tags.split(',').map(tag => `<span class="tag">${tag.trim()}</span>`).join('')}
                    </div>
                </div>
                ` : ''}
                
                ${project.risks ? `
                <div class="detail-section full-width">
                    <h4><i class="fas fa-exclamation-triangle"></i> Risks & Mitigation</h4>
                    <p>${project.risks}</p>
                </div>
                ` : ''}
                
                ${project.dependencies ? `
                <div class="detail-section full-width">
                    <h4><i class="fas fa-link"></i> Dependencies</h4>
                    <p>${project.dependencies}</p>
                </div>
                ` : ''}
            </div>
        `;
        
        modal.style.display = 'block';
        
        // Setup modal action buttons
        this.setupModalActions(project);
    }

    setupModalActions(project) {
        const editBtn = document.getElementById('edit-project');
        const duplicateBtn = document.getElementById('duplicate-project');
        const deleteBtn = document.getElementById('delete-project');
        const closeBtn = document.querySelector('.close-button');
        const modal = document.getElementById('details-modal');

        if (editBtn) {
            editBtn.onclick = () => {
                modal.style.display = 'none';
                this.editProject(project);
            };
        }

        if (duplicateBtn) {
            duplicateBtn.onclick = () => {
                modal.style.display = 'none';
                this.duplicateProject(project);
            };
        }

        if (deleteBtn) {
            deleteBtn.onclick = () => {
                if (confirm('Are you sure you want to delete this project?')) {
                    this.deleteProject(project.id);
                    modal.style.display = 'none';
                }
            };
        }

        if (closeBtn) {
            closeBtn.onclick = () => {
                modal.style.display = 'none';
            };
        }

        window.onclick = (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        };
    }

    setupTimelineControls() {
        const viewButtons = document.querySelectorAll('.timeline-view-btn');
        const filterSelects = document.querySelectorAll('#timeline-filter, #time-range');

        viewButtons.forEach(button => {
            button.addEventListener('click', () => {
                const view = button.getAttribute('data-view');
                this.switchTimelineView(view);
                
                viewButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
            });
        });

        filterSelects.forEach(select => {
            select.addEventListener('change', () => {
                const activeView = document.querySelector('.timeline-view.active').id.replace('-view', '');
                this.renderTimelineView(activeView);
            });
        });
    }

    switchTimelineView(view) {
        // Hide all timeline views
        document.querySelectorAll('.timeline-view').forEach(content => {
            content.classList.remove('active');
        });
        
        // Show selected view
        document.getElementById(`${view}-view`).classList.add('active');
        
        this.renderTimelineView(view);
    }

    renderTimelineView(view) {
        switch(view) {
            case 'gantt':
                this.renderGanttChart();
                break;
            case 'calendar':
                this.renderCalendarView();
                break;
            case 'roadmap':
                this.renderRoadmapView();
                break;
        }
        this.updateCriticalDates();
    }

    renderGanttChart() {
        const projectsList = document.getElementById('gantt-projects-list');
        const timelineHeader = document.getElementById('gantt-timeline-header');
        const timelineContent = document.getElementById('gantt-timeline-content');
        
        if (!projectsList || !timelineHeader || !timelineContent) return;

        const filteredProjects = this.getTimelineFilteredProjects();
        
        // Generate timeline header (months)
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - 1);
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + 12);
        
        let headerHTML = '';
        let currentDate = new Date(startDate);
        
        while (currentDate <= endDate) {
            const monthWidth = 100; // pixels per month
            headerHTML += `<div class="gantt-month" style="width: ${monthWidth}px; min-width: ${monthWidth}px;">${currentDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })}</div>`;
            currentDate.setMonth(currentDate.getMonth() + 1);
        }
        
        timelineHeader.innerHTML = headerHTML;
        
        // Generate project rows
        let projectsHTML = '';
        let timelineHTML = '';
        
        filteredProjects.forEach((project, index) => {
            projectsHTML += `
                <div class="gantt-project-item" data-id="${project.id}">
                    <div class="project-name">${project.projectName || project.technicalDetails}</div>
                    <div class="project-status">
                        <span class="status-badge status-${project.outputStatus.replace(/\s+/g, '-')}">${project.outputStatus}</span>
                    </div>
                </div>
            `;
            
            // Calculate timeline bar position and width
            const projectStart = project.startDate ? new Date(project.startDate) : new Date();
            const projectEnd = new Date(project.deadlineDate);
            const totalTimelineWidth = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24 * 30)) * 100;
            
            const startOffset = Math.max(0, (projectStart - startDate) / (1000 * 60 * 60 * 24 * 30)) * 100;
            const barWidth = Math.max(20, (projectEnd - projectStart) / (1000 * 60 * 60 * 24 * 30)) * 100;
            
            const statusColors = {
                'Planning': '#9b59b6',
                'Not Started': '#e74c3c',
                'In Progress': '#f1c40f',
                'On Hold': '#95a5a6',
                'Under Review': '#3498db',
                'Completed': '#2ecc71',
                'Cancelled': '#34495e'
            };
            
            timelineHTML += `
                <div class="gantt-bar" 
                     style="left: ${startOffset}px; width: ${barWidth}px; top: ${index * 40 + 10}px; background-color: ${statusColors[project.outputStatus] || '#3498db'}"
                     data-id="${project.id}"
                     onclick="projectTracker.showTimelineDetails(${project.id})">
                    ${project.projectName || project.technicalDetails}
                </div>
            `;
        });
        
        projectsList.innerHTML = projectsHTML;
        timelineContent.innerHTML = timelineHTML;
    }

    renderCalendarView() {
        const calendarDays = document.getElementById('calendar-days');
        const currentMonthEl = document.getElementById('current-month');
        
        if (!calendarDays || !currentMonthEl) return;

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        
        currentMonthEl.textContent = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        let calendarHTML = '';
        let currentDate = new Date(startDate);
        
        for (let i = 0; i < 42; i++) { // 6 weeks
            const dayEvents = this.projects.filter(project => {
                const deadline = new Date(project.deadlineDate);
                return deadline.toDateString() === currentDate.toDateString();
            });
            
            const isToday = currentDate.toDateString() === now.toDateString();
            const isOtherMonth = currentDate.getMonth() !== month;
            
            calendarHTML += `
                <div class="calendar-day ${isToday ? 'today' : ''} ${isOtherMonth ? 'other-month' : ''}">
                    <div class="day-number">${currentDate.getDate()}</div>
                    ${dayEvents.map(event => `
                        <div class="calendar-event" style="background-color: ${this.getStatusColor(event.outputStatus)}"
                             onclick="projectTracker.showTimelineDetails(${event.id})">
                            ${event.projectName || event.technicalDetails}
                        </div>
                    `).join('')}
                </div>
            `;
            
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        calendarDays.innerHTML = calendarHTML;
    }

    renderRoadmapView() {
        const roadmapContent = document.getElementById('roadmap-content');
        const groupingSelect = document.getElementById('roadmap-grouping');
        
        if (!roadmapContent) return;

        const groupBy = groupingSelect ? groupingSelect.value : 'category';
        const groupedProjects = this.groupProjectsBy(groupBy);
        
        let roadmapHTML = '';
        
        Object.keys(groupedProjects).forEach(groupKey => {
            const projects = groupedProjects[groupKey].sort((a, b) => new Date(a.deadlineDate) - new Date(b.deadlineDate));
            
            roadmapHTML += `
                <div class="roadmap-group">
                    <h4 class="roadmap-group-title">${groupKey}</h4>
                    <div class="roadmap-timeline">
                        ${projects.map(project => `
                            <div class="roadmap-item" onclick="projectTracker.showTimelineDetails(${project.id})">
                                <h5>${project.projectName || project.technicalDetails}</h5>
                                <p><strong>Status:</strong> <span class="status-badge status-${project.outputStatus.replace(/\s+/g, '-')}">${project.outputStatus}</span></p>
                                <p><strong>Deadline:</strong> ${new Date(project.deadlineDate).toLocaleDateString()}</p>
                                <p><strong>Progress:</strong> ${project.progressPercentage || 0}%</p>
                                ${project.priority ? `<p><strong>Priority:</strong> <span class="priority-badge priority-${project.priority.toLowerCase()}">${project.priority}</span></p>` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        });
        
        roadmapContent.innerHTML = roadmapHTML;
    }

    updateTimelineStats() {
        const now = new Date();
        const oneMonthFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        
        const overdueCount = this.projects.filter(p => 
            p.outputStatus !== 'Completed' && new Date(p.deadlineDate) < now
        ).length;
        
        const upcomingCount = this.projects.filter(p => 
            p.outputStatus !== 'Completed' && 
            new Date(p.deadlineDate) >= now && 
            new Date(p.deadlineDate) <= oneMonthFromNow
        ).length;
        
        const progressCount = this.projects.filter(p => p.outputStatus === 'In Progress').length;
        const completedCount = this.projects.filter(p => p.outputStatus === 'Completed').length;
        
        this.updateElement('overdue-count', overdueCount);
        this.updateElement('upcoming-count', upcomingCount);
        this.updateElement('progress-count', progressCount);
        this.updateElement('completed-count', completedCount);
    }

    updateCriticalDates() {
        const criticalDatesGrid = document.getElementById('critical-dates-grid');
        if (!criticalDatesGrid) return;

        const now = new Date();
        const criticalProjects = this.projects.filter(p => {
            const deadline = new Date(p.deadlineDate);
            const daysDiff = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
            return p.outputStatus !== 'Completed' && daysDiff <= 30;
        }).sort((a, b) => new Date(a.deadlineDate) - new Date(b.deadlineDate));

        if (criticalProjects.length === 0) {
            criticalDatesGrid.innerHTML = '<p class="no-critical-dates">No critical deadlines in the next 30 days.</p>';
            return;
        }

        criticalDatesGrid.innerHTML = criticalProjects.map(project => {
            const deadline = new Date(project.deadlineDate);
            const daysDiff = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
            const isOverdue = daysDiff < 0;
            
            return `
                <div class="critical-date-item ${isOverdue ? 'overdue' : ''}" onclick="projectTracker.showTimelineDetails(${project.id})">
                    <h5>${project.projectName || project.technicalDetails}</h5>
                    <p><strong>${isOverdue ? 'Overdue by' : 'Due in'}:</strong> ${Math.abs(daysDiff)} day${Math.abs(daysDiff) !== 1 ? 's' : ''}</p>
                    <p><strong>Deadline:</strong> ${deadline.toLocaleDateString()}</p>
                    <p><strong>Status:</strong> <span class="status-badge status-${project.outputStatus.replace(/\s+/g, '-')}">${project.outputStatus}</span></p>
                </div>
            `;
        }).join('');
    }

    setupTimelineModal() {
        const modal = document.getElementById('timeline-modal');
        const closeBtn = document.getElementById('close-timeline-modal');

        if (closeBtn) {
            closeBtn.onclick = () => {
                modal.style.display = 'none';
            };
        }

        window.onclick = (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        };
    }

    showTimelineDetails(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        if (!project) return;

        const modal = document.getElementById('timeline-modal');
        const modalTitle = document.getElementById('timeline-modal-title');
        const modalBody = document.getElementById('timeline-modal-body');

        modalTitle.textContent = project.projectName || project.technicalDetails;
        
        const startDate = project.startDate ? new Date(project.startDate).toLocaleDateString() : 'Not specified';
        const deadline = new Date(project.deadlineDate).toLocaleDateString();
        const daysRemaining = Math.ceil((new Date(project.deadlineDate) - new Date()) / (1000 * 60 * 60 * 24));
        
        modalBody.innerHTML = `
            <div class="timeline-detail-grid">
                <div class="timeline-detail-section">
                    <h4>Timeline Information</h4>
                    <p><strong>Start Date:</strong> ${startDate}</p>
                    <p><strong>Deadline:</strong> ${deadline}</p>
                    <p><strong>Days Remaining:</strong> <span style="color: ${daysRemaining < 0 ? 'var(--danger-color)' : daysRemaining < 30 ? 'var(--warning-color)' : 'var(--success-color)'}">${daysRemaining > 0 ? daysRemaining : `Overdue by ${Math.abs(daysRemaining)}`} days</span></p>
                    <p><strong>Duration:</strong> ${project.estimatedDuration || 'Not specified'} months</p>
                </div>
                <div class="timeline-detail-section">
                    <h4>Progress & Status</h4>
                    <p><strong>Status:</strong> <span class="status-badge status-${project.outputStatus.replace(/\s+/g, '-')}">${project.outputStatus}</span></p>
                    <p><strong>Progress:</strong> ${project.progressPercentage || 0}%</p>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${project.progressPercentage || 0}%"></div>
                    </div>
                    ${project.priority ? `<p><strong>Priority:</strong> <span class="priority-badge priority-${project.priority.toLowerCase()}">${project.priority}</span></p>` : ''}
                </div>
                <div class="timeline-detail-section full-width">
                    <h4>Project Details</h4>
                    <p><strong>Category:</strong> ${project.category || 'Not specified'}</p>
                    <p><strong>Technical Details:</strong> ${project.technicalDetails}</p>
                    <p><strong>Milestones:</strong> ${project.milestones}</p>
                </div>
                <div class="timeline-detail-section">
                    <h4>Financial Information</h4>
                    <p><strong>Budget:</strong> ₹${project.financialAsk.toLocaleString()}</p>
                    <p><strong>Disbursed:</strong> ₹${project.fundDisbursed.toLocaleString()}</p>
                    <p><strong>Remaining:</strong> ₹${(project.financialAsk - project.fundDisbursed).toLocaleString()}</p>
                </div>
                <div class="timeline-detail-section">
                    <h4>Team Information</h4>
                    ${project.projectManager ? `<p><strong>Manager:</strong> ${project.projectManager}</p>` : ''}
                    ${project.teamSize ? `<p><strong>Team Size:</strong> ${project.teamSize} members</p>` : ''}
                    ${project.dependencies ? `<p><strong>Dependencies:</strong> ${project.dependencies}</p>` : ''}
                </div>
            </div>
        `;

        modal.style.display = 'block';
    }

    setupReportTemplates() {
        const templateCards = document.querySelectorAll('.report-template-card');
        
        templateCards.forEach(card => {
            const actionBtn = card.querySelector('.template-action-btn');
            const template = card.getAttribute('data-template');
            
            if (actionBtn) {
                actionBtn.addEventListener('click', () => {
                    if (template === 'custom') {
                        this.showCustomReportBuilder();
                    } else {
                        this.generateReport(template);
                    }
                });
            }
        });
    }

    setupReportBuilder() {
        const builderModal = document.getElementById('custom-report-builder');
        const closeBuilderBtn = document.getElementById('close-builder-btn');
        const previewBtn = document.getElementById('preview-custom-report');
        const generateBtn = document.getElementById('generate-custom-report');
        const saveTemplateBtn = document.getElementById('save-template');

        if (closeBuilderBtn) {
            closeBuilderBtn.addEventListener('click', () => {
                builderModal.style.display = 'none';
            });
        }

        if (previewBtn) {
            previewBtn.addEventListener('click', () => {
                this.previewCustomReport();
            });
        }

        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                this.generateCustomReport();
            });
        }

        if (saveTemplateBtn) {
            saveTemplateBtn.addEventListener('click', () => {
                this.saveCustomTemplate();
            });
        }

        // Populate category checkboxes
        this.populateCategoryCheckboxes();
    }

    setupReportHistory() {
        const historyFilter = document.getElementById('apply-history-filter');
        
        if (historyFilter) {
            historyFilter.addEventListener('click', () => {
                this.filterReportHistory();
            });
        }
    }

    setupScheduledReports() {
        const scheduleBtn = document.getElementById('schedule-report-btn');
        const addScheduleBtn = document.getElementById('add-schedule-btn');
        const scheduleModal = document.getElementById('schedule-modal');
        const closeScheduleModal = document.getElementById('close-schedule-modal');
        const saveScheduleBtn = document.getElementById('save-schedule');

        if (scheduleBtn || addScheduleBtn) {
            const showScheduleModal = () => {
                scheduleModal.style.display = 'block';
            };
            
            if (scheduleBtn) scheduleBtn.addEventListener('click', showScheduleModal);
            if (addScheduleBtn) addScheduleBtn.addEventListener('click', showScheduleModal);
        }

        if (closeScheduleModal) {
            closeScheduleModal.addEventListener('click', () => {
                scheduleModal.style.display = 'none';
            });
        }

        if (saveScheduleBtn) {
            saveScheduleBtn.addEventListener('click', () => {
                this.saveScheduledReport();
            });
        }
    }

    showCustomReportBuilder() {
        const builderModal = document.getElementById('custom-report-builder');
        if (builderModal) {
            builderModal.style.display = 'block';
        }
    }

    generateReport(template) {
        const reportPreview = document.getElementById('report-preview');
        const reportContent = document.getElementById('report-content');
        
        let content = '';
        
        switch(template) {
            case 'executive':
                content = this.generateExecutiveSummary();
                break;
            case 'detailed':
                content = this.generateDetailedReport();
                break;
            case 'financial':
                content = this.generateFinancialReport();
                break;
            case 'performance':
                content = this.generatePerformanceReport();
                break;
            case 'risk':
                content = this.generateRiskAssessment();
                break;
        }
        
        if (reportContent) {
            reportContent.innerHTML = content;
        }
        if (reportPreview) {
            reportPreview.style.display = 'block';
            
            // Add to history
            this.addToReportHistory(template, content);
            
            // Scroll to preview
            reportPreview.scrollIntoView({ behavior: 'smooth' });
        }
    }

    generateExecutiveSummary() {
        const totalProjects = this.projects.length;
        const activeProjects = this.projects.filter(p => p.outputStatus === 'In Progress').length;
        const completedProjects = this.projects.filter(p => p.outputStatus === 'Completed').length;
        const totalBudget = this.projects.reduce((sum, p) => sum + p.financialAsk, 0);
        const totalDisbursed = this.projects.reduce((sum, p) => sum + p.fundDisbursed, 0);
        const completionRate = totalProjects > 0 ? (completedProjects / totalProjects * 100).toFixed(1) : 0;

        return `
            <div class="report-executive">
                <h1>Executive Summary Report</h1>
                <p class="report-date">Generated on: ${new Date().toLocaleDateString()}</p>
                
                <div class="executive-overview">
                    <h2>Portfolio Overview</h2>
                    <div class="overview-grid">
                        <div class="overview-item">
                            <h3>${totalProjects}</h3>
                            <p>Total Projects</p>
                        </div>
                        <div class="overview-item">
                            <h3>${activeProjects}</h3>
                            <p>Active Projects</p>
                        </div>
                        <div class="overview-item">
                            <h3>${completedProjects}</h3>
                            <p>Completed Projects</p>
                        </div>
                        <div class="overview-item">
                            <h3>${completionRate}%</h3>
                            <p>Completion Rate</p>
                        </div>
                    </div>
                </div>

                <div class="financial-summary">
                    <h2>Financial Summary</h2>
                    <p><strong>Total Budget Allocation:</strong> ₹${totalBudget.toLocaleString()}</p>
                    <p><strong>Total Disbursed:</strong> ₹${totalDisbursed.toLocaleString()}</p>
                    <p><strong>Remaining Budget:</strong> ₹${(totalBudget - totalDisbursed).toLocaleString()}</p>
                    <p><strong>Budget Utilization:</strong> ${totalBudget > 0 ? (totalDisbursed / totalBudget * 100).toFixed(1) : 0}%</p>
                </div>

                <div class="key-insights">
                    <h2>Key Insights</h2>
                    <ul>
                        ${this.generateKeyInsights().map(insight => `<li>${insight}</li>`).join('')}
                    </ul>
                </div>

                <div class="recommendations">
                    <h2>Strategic Recommendations</h2>
                    <ul>
                        ${this.generateRecommendations().map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    }

    generateDetailedReport() {
        const categoryGroups = this.groupProjectsBy('category');
        
        let content = `
            <div class="report-detailed">
                <h1>Detailed Project Report</h1>
                <p class="report-date">Generated on: ${new Date().toLocaleDateString()}</p>
                
                <div class="projects-by-category">
        `;

        Object.keys(categoryGroups).forEach(category => {
            const projects = categoryGroups[category];
            const categoryBudget = projects.reduce((sum, p) => sum + p.financialAsk, 0);
            const categoryDisbursed = projects.reduce((sum, p) => sum + p.fundDisbursed, 0);
            
            content += `
                <div class="category-section">
                    <h2>${category}</h2>
                    <div class="category-summary">
                        <p><strong>Projects:</strong> ${projects.length}</p>
                        <p><strong>Total Budget:</strong> ₹${categoryBudget.toLocaleString()}</p>
                        <p><strong>Disbursed:</strong> ₹${categoryDisbursed.toLocaleString()}</p>
                    </div>
                    
                    <div class="projects-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Project Name</th>
                                    <th>Status</th>
                                    <th>Progress</th>
                                    <th>Budget</th>
                                    <th>Deadline</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${projects.map(project => `
                                    <tr>
                                        <td>${project.projectName || project.technicalDetails}</td>
                                        <td><span class="status-badge status-${project.outputStatus.replace(/\s+/g, '-')}">${project.outputStatus}</span></td>
                                        <td>${project.progressPercentage || 0}%</td>
                                        <td>₹${project.financialAsk.toLocaleString()}</td>
                                        <td>${new Date(project.deadlineDate).toLocaleDateString()}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        });

        content += `
                </div>
            </div>
        `;

        return content;
    }

    generateFinancialReport() {
        const totalBudget = this.projects.reduce((sum, p) => sum + p.financialAsk, 0);
        const totalDisbursed = this.projects.reduce((sum, p) => sum + p.fundDisbursed, 0);
        const budgetByCategory = {};
        const disbursedByCategory = {};

        this.projects.forEach(project => {
            const category = project.category || 'Uncategorized';
            budgetByCategory[category] = (budgetByCategory[category] || 0) + project.financialAsk;
            disbursedByCategory[category] = (disbursedByCategory[category] || 0) + project.fundDisbursed;
        });

        return `
            <div class="report-financial">
                <h1>Financial Analysis Report</h1>
                <p class="report-date">Generated on: ${new Date().toLocaleDateString()}</p>
                
                <div class="financial-overview">
                    <h2>Financial Overview</h2>
                    <div class="financial-metrics">
                        <div class="metric">
                            <h3>₹${totalBudget.toLocaleString()}</h3>
                            <p>Total Budget Allocated</p>
                        </div>
                        <div class="metric">
                            <h3>₹${totalDisbursed.toLocaleString()}</h3>
                            <p>Total Disbursed</p>
                        </div>
                        <div class="metric">
                            <h3>₹${(totalBudget - totalDisbursed).toLocaleString()}</h3>
                            <p>Remaining Budget</p>
                        </div>
                        <div class="metric">
                            <h3>${totalBudget > 0 ? (totalDisbursed / totalBudget * 100).toFixed(1) : 0}%</h3>
                            <p>Budget Utilization</p>
                        </div>
                    </div>
                </div>

                <div class="budget-by-category">
                    <h2>Budget Allocation by Category</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th>Allocated</th>
                                <th>Disbursed</th>
                                <th>Remaining</th>
                                <th>Utilization %</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${Object.keys(budgetByCategory).map(category => {
                                const allocated = budgetByCategory[category];
                                const disbursed = disbursedByCategory[category] || 0;
                                const remaining = allocated - disbursed;
                                const utilization = allocated > 0 ? (disbursed / allocated * 100).toFixed(1) : 0;
                                
                                return `
                                    <tr>
                                        <td>${category}</td>
                                        <td>₹${allocated.toLocaleString()}</td>
                                        <td>₹${disbursed.toLocaleString()}</td>
                                        <td>₹${remaining.toLocaleString()}</td>
                                        <td>${utilization}%</td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>

                <div class="financial-insights">
                    <h2>Financial Insights</h2>
                    <ul>
                        <li>Overall budget utilization is ${totalBudget > 0 ? (totalDisbursed / totalBudget * 100).toFixed(1) : 0}%</li>
                        <li>Remaining budget of ₹${(totalBudget - totalDisbursed).toLocaleString()} available for allocation</li>
                        <li>Average project budget: ₹${this.projects.length > 0 ? (totalBudget / this.projects.length).toLocaleString() : 0}</li>
                    </ul>
                </div>
            </div>
        `;
    }

    generatePerformanceReport() {
        const completedProjects = this.projects.filter(p => p.outputStatus === 'Completed');
        const onTimeProjects = completedProjects.filter(p => new Date(p.deadlineDate) >= new Date());
        const avgProgress = this.projects.reduce((sum, p) => sum + (p.progressPercentage || 0), 0) / this.projects.length;

        return `
            <div class="report-performance">
                <h1>Performance Analysis Report</h1>
                <p class="report-date">Generated on: ${new Date().toLocaleDateString()}</p>
                
                <div class="performance-metrics">
                    <h2>Key Performance Indicators</h2>
                    <div class="kpi-grid">
                        <div class="kpi-item">
                            <h3>${this.projects.filter(p => p.outputStatus === 'Completed').length}</h3>
                            <p>Projects Completed</p>
                        </div>
                        <div class="kpi-item">
                            <h3>${completedProjects.length > 0 ? (onTimeProjects.length / completedProjects.length * 100).toFixed(1) : 0}%</h3>
                            <p>On-Time Delivery Rate</p>
                        </div>
                        <div class="kpi-item">
                            <h3>${avgProgress.toFixed(1)}%</h3>
                            <p>Average Progress</p>
                        </div>
                        <div class="kpi-item">
                            <h3>${this.projects.filter(p => p.outputStatus === 'In Progress').length}</h3>
                            <p>Active Projects</p>
                        </div>
                    </div>
                </div>

                <div class="performance-by-status">
                    <h2>Projects by Status</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Status</th>
                                <th>Count</th>
                                <th>Percentage</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.getStatusDistribution().map(status => `
                                <tr>
                                    <td><span class="status-badge status-${status.name.replace(/\s+/g, '-')}">${status.name}</span></td>
                                    <td>${status.count}</td>
                                    <td>${status.percentage}%</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>

                <div class="performance-insights">
                    <h2>Performance Insights</h2>
                    <ul>
                        ${this.generatePerformanceInsights().map(insight => `<li>${insight}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    }

    generateRiskAssessment() {
        const now = new Date();
        const riskProjects = this.projects.filter(p => {
            const deadline = new Date(p.deadlineDate);
            const daysToDeadline = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
            const budgetUtilization = p.financialAsk > 0 ? (p.fundDisbursed / p.financialAsk) : 0;
            
            return p.outputStatus !== 'Completed' && (
                daysToDeadline < 30 || 
                budgetUtilization > 0.8 || 
                (p.progressPercentage || 0) < 25
            );
        });

        return `
            <div class="report-risk">
                <h1>Risk Assessment Report</h1>
                <p class="report-date">Generated on: ${new Date().toLocaleDateString()}</p>
                
                <div class="risk-summary">
                    <h2>Risk Overview</h2>
                    <p><strong>High Risk Projects:</strong> ${riskProjects.length}</p>
                    <p><strong>Total Projects Assessed:</strong> ${this.projects.length}</p>
                    <p><strong>Risk Percentage:</strong> ${this.projects.length > 0 ? (riskProjects.length / this.projects.length * 100).toFixed(1) : 0}%</p>
                </div>

                <div class="risk-projects">
                    <h2>High Risk Projects</h2>
                    ${riskProjects.length > 0 ? `
                        <table>
                            <thead>
                                <tr>
                                    <th>Project</th>
                                    <th>Risk Factors</th>
                                    <th>Status</th>
                                    <th>Days to Deadline</th>
                                    <th>Progress</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${riskProjects.map(project => {
                                    const deadline = new Date(project.deadlineDate);
                                    const daysToDeadline = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
                                    const budgetUtilization = project.financialAsk > 0 ? (project.fundDisbursed / project.financialAsk * 100) : 0;
                                    const progress = project.progressPercentage || 0;
                                    
                                    const riskFactors = [];
                                    if (daysToDeadline < 0) riskFactors.push('Overdue');
                                    else if (daysToDeadline < 30) riskFactors.push('Deadline Risk');
                                    if (budgetUtilization > 80) riskFactors.push('Budget Risk');
                                    if (progress < 25) riskFactors.push('Progress Risk');
                                    
                                    return `
                                        <tr>
                                            <td>${project.projectName || project.technicalDetails}</td>
                                            <td>${riskFactors.join(', ')}</td>
                                            <td><span class="status-badge status-${project.outputStatus.replace(/\s+/g, '-')}">${project.outputStatus}</span></td>
                                            <td>${daysToDeadline}</td>
                                            <td>${progress}%</td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    ` : '<p>No high-risk projects identified.</p>'}
                </div>

                <div class="mitigation-strategies">
                    <h2>Recommended Mitigation Strategies</h2>
                    <ul>
                        <li>Implement weekly progress reviews for projects with < 30 days to deadline</li>
                        <li>Establish budget monitoring alerts at 75% utilization</li>
                        <li>Create contingency plans for projects showing low progress</li>
                        <li>Consider resource reallocation for critical projects</li>
                        <li>Enhanced stakeholder communication for at-risk initiatives</li>
                    </ul>
                </div>
            </div>
        `;
    }

    // Utility Methods for Reports
    generateKeyInsights() {
        const insights = [];
        const totalProjects = this.projects.length;
        const completedProjects = this.projects.filter(p => p.outputStatus === 'Completed').length;
        const overdueProjects = this.projects.filter(p => 
            p.outputStatus !== 'Completed' && new Date(p.deadlineDate) < new Date()
        ).length;

        if (completedProjects / totalProjects > 0.7) {
            insights.push('Strong project completion rate indicates effective project management.');
        }

        if (overdueProjects > 0) {
            insights.push(`${overdueProjects} projects are overdue and require immediate attention.`);
        }

        const avgProgress = this.projects.reduce((sum, p) => sum + (p.progressPercentage || 0), 0) / totalProjects;
        if (avgProgress > 60) {
            insights.push('Overall portfolio progress is on track with good momentum.');
        }

        return insights.length > 0 ? insights : ['Portfolio analysis shows standard performance metrics.'];
    }

    generateRecommendations() {
        const recommendations = [];
        const totalBudget = this.projects.reduce((sum, p) => sum + p.financialAsk, 0);
        const totalDisbursed = this.projects.reduce((sum, p) => sum + p.fundDisbursed, 0);
        const utilization = totalBudget > 0 ? (totalDisbursed / totalBudget) : 0;

        if (utilization < 0.5) {
            recommendations.push('Consider accelerating project timelines to improve budget utilization.');
        }

        if (utilization > 0.9) {
            recommendations.push('Monitor budget closely as utilization is approaching limits.');
        }

        const overdueCount = this.projects.filter(p => 
            p.outputStatus !== 'Completed' && new Date(p.deadlineDate) < new Date()
        ).length;

        if (overdueCount > 0) {
            recommendations.push('Implement recovery plans for overdue projects to minimize impact.');
        }

        recommendations.push('Continue regular portfolio reviews to maintain performance standards.');

        return recommendations;
    }

    generatePerformanceInsights() {
        const insights = [];
        const totalProjects = this.projects.length;
        const completedProjects = this.projects.filter(p => p.outputStatus === 'Completed').length;
        
        if (totalProjects > 0) {
            const completionRate = (completedProjects / totalProjects) * 100;
            insights.push(`Project completion rate is ${completionRate.toFixed(1)}%`);
        }

        const avgProgress = this.projects.reduce((sum, p) => sum + (p.progressPercentage || 0), 0) / totalProjects;
        insights.push(`Average project progress across portfolio is ${avgProgress.toFixed(1)}%`);

        const inProgressProjects = this.projects.filter(p => p.outputStatus === 'In Progress').length;
        insights.push(`${inProgressProjects} projects are currently active and in progress`);

        return insights;
    }

    getStatusDistribution() {
        const statusCounts = {};
        this.projects.forEach(project => {
            statusCounts[project.outputStatus] = (statusCounts[project.outputStatus] || 0) + 1;
        });

        return Object.keys(statusCounts).map(status => ({
            name: status,
            count: statusCounts[status],
            percentage: ((statusCounts[status] / this.projects.length) * 100).toFixed(1)
        }));
    }

    addToReportHistory(type, content) {
        const history = JSON.parse(localStorage.getItem('reportHistory')) || [];
        const report = {
            id: Date.now(),
            type: type,
            name: `${type.charAt(0).toUpperCase() + type.slice(1)} Report`,
            content: content,
            generatedDate: new Date().toISOString(),
            generatedBy: 'System',
            size: `${Math.round(content.length / 1024)}KB`
        };

        history.unshift(report);
        
        // Keep only last 50 reports
        if (history.length > 50) {
            history.splice(50);
        }

        localStorage.setItem('reportHistory', JSON.stringify(history));
        this.loadReportHistory();
    }

    loadReportHistory() {
        const history = JSON.parse(localStorage.getItem('reportHistory')) || [];
        const tableBody = document.getElementById('history-table-body');
        
        if (!tableBody) return;

        if (history.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" class="no-reports">No reports generated yet</td></tr>';
            return;
        }

        tableBody.innerHTML = history.map(report => `
            <tr>
                <td>${report.name}</td>
                <td>${report.type}</td>
                <td>${new Date(report.generatedDate).toLocaleDateString()}</td>
                <td>${report.generatedBy}</td>
                <td>${report.size}</td>
                <td>
                    <button class="action-btn" onclick="projectTracker.viewReport(${report.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn" onclick="projectTracker.downloadReport(${report.id})">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="action-btn" onclick="projectTracker.deleteReport(${report.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    viewReport(reportId) {
        const history = JSON.parse(localStorage.getItem('reportHistory')) || [];
        const report = history.find(r => r.id === reportId);
        
        if (report) {
            const reportPreview = document.getElementById('report-preview');
            const reportContent = document.getElementById('report-content');
            
            if (reportContent) {
                reportContent.innerHTML = report.content;
            }
            if (reportPreview) {
                reportPreview.style.display = 'block';
                reportPreview.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }

    downloadReport(reportId) {
        const history = JSON.parse(localStorage.getItem('reportHistory')) || [];
        const report = history.find(r => r.id === reportId);
        
        if (report) {
            const blob = new Blob([report.content], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${report.name.replace(/\s+/g, '-')}-${new Date(report.generatedDate).toISOString().split('T')[0]}.html`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    }

    deleteReport(reportId) {
        if (confirm('Are you sure you want to delete this report?')) {
            const history = JSON.parse(localStorage.getItem('reportHistory')) || [];
            const updatedHistory = history.filter(r => r.id !== reportId);
            localStorage.setItem('reportHistory', JSON.stringify(updatedHistory));
            this.loadReportHistory();
            this.showNotification('Report deleted successfully', 'success');
        }
    }

    populateCategoryCheckboxes() {
        const container = document.getElementById('category-checkboxes');
        if (!container) return;

        const categories = [...new Set(this.projects.map(p => p.category).filter(c => c))];
        
        container.innerHTML = categories.map(category => `
            <label><input type="checkbox" value="${category}" checked> ${category}</label>
        `).join('');
    }

    saveScheduledReport() {
        const reportType = document.getElementById('schedule-report-type')?.value;
        const frequency = document.getElementById('schedule-frequency')?.value;
        const email = document.getElementById('schedule-email')?.value;
        const time = document.getElementById('schedule-time')?.value;

        if (!email) {
            this.showNotification('Please enter email recipients', 'error');
            return;
        }

        const scheduled = JSON.parse(localStorage.getItem('scheduledReports')) || [];
        const newSchedule = {
            id: Date.now(),
            reportType,
            frequency,
            email,
            time,
            created: new Date().toISOString(),
            active: true
        };

        scheduled.push(newSchedule);
        localStorage.setItem('scheduledReports', JSON.stringify(scheduled));

        const scheduleModal = document.getElementById('schedule-modal');
        if (scheduleModal) {
            scheduleModal.style.display = 'none';
        }
        
        this.showNotification('Report scheduled successfully!', 'success');
        
        // Reset form
        const scheduleEmail = document.getElementById('schedule-email');
        if (scheduleEmail) {
            scheduleEmail.value = '';
        }
    }

    // Helper Methods
    getTimelineFilteredProjects() {
        const timelineFilter = document.getElementById('timeline-filter');
        const timeRange = document.getElementById('time-range');
        
        let filtered = [...this.projects];

        // Apply timeline filter
        if (timelineFilter) {
            const filter = timelineFilter.value;
            switch(filter) {
                case 'active':
                    filtered = filtered.filter(p => p.outputStatus === 'In Progress');
                    break;
                case 'upcoming':
                    const now = new Date();
                    const future = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
                    filtered = filtered.filter(p => 
                        p.outputStatus !== 'Completed' && 
                        new Date(p.deadlineDate) >= now && 
                        new Date(p.deadlineDate) <= future
                    );
                    break;
                case 'overdue':
                    filtered = filtered.filter(p => 
                        p.outputStatus !== 'Completed' && 
                        new Date(p.deadlineDate) < new Date()
                    );
                    break;
                case 'completed':
                    filtered = filtered.filter(p => p.outputStatus === 'Completed');
                    break;
            }
        }

        return filtered;
    }

    groupProjectsBy(field) {
        const groups = {};
        this.projects.forEach(project => {
            const key = project[field] || 'Uncategorized';
            if (!groups[key]) {
                groups[key] = [];
            }
            groups[key].push(project);
        });
        return groups;
    }

    getStatusColor(status) {
        const colors = {
            'Planning': '#9b59b6',
            'Not Started': '#e74c3c',
            'In Progress': '#f1c40f',
            'On Hold': '#95a5a6',
            'Under Review': '#3498db',
            'Completed': '#2ecc71',
            'Cancelled': '#34495e'
        };
        return colors[status] || '#3498db';
    }

    updateAnalyticsMetrics() {
        const totalProjects = this.projects.length;
        const activeProjects = this.projects.filter(p => p.outputStatus === 'In Progress').length;
        const completedProjects = this.projects.filter(p => p.outputStatus === 'Completed').length;
        const totalBudget = this.projects.reduce((sum, p) => sum + p.financialAsk, 0);
        const completionRate = totalProjects > 0 ? (completedProjects / totalProjects * 100).toFixed(1) : 0;
        
        // Calculate on-time delivery
        const completedOnTime = this.projects.filter(p => 
            p.outputStatus === 'Completed' && 
            new Date(p.deadlineDate) >= new Date()
        ).length;
        const onTimeDelivery = completedProjects > 0 ? (completedOnTime / completedProjects * 100).toFixed(1) : 0;
        
        // Calculate at-risk projects
        const atRiskProjects = this.projects.filter(p => 
            p.outputStatus !== 'Completed' && 
            new Date(p.deadlineDate) - new Date() <= 30 * 24 * 60 * 60 * 1000
        ).length;

        // Update DOM elements
        this.updateElement('total-projects-metric', totalProjects);
        this.updateElement('active-projects-metric', activeProjects);
        this.updateElement('total-budget-metric', `₹${totalBudget.toLocaleString()}`);
        this.updateElement('completion-rate', `${completionRate}%`);
        this.updateElement('on-time-delivery', `${onTimeDelivery}%`);
        this.updateElement('at-risk-projects', atRiskProjects);
    }

    initCharts() {
        this.createStatusChart();
        this.createBudgetChart();
        this.createTimelineChart();
        this.createCategoryChart();
        this.createProgressChart();
        this.createFinancialChart();
    }

    createStatusChart() {
        const ctx = document.getElementById('statusChart');
        if (!ctx) return;

        const statusCounts = {};
        this.projects.forEach(project => {
            statusCounts[project.outputStatus] = (statusCounts[project.outputStatus] || 0) + 1;
        });

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(statusCounts),
                datasets: [{
                    data: Object.values(statusCounts),
                    backgroundColor: [
                        '#9b59b6', '#e74c3c', '#f1c40f', '#95a5a6', 
                        '#3498db', '#2ecc71', '#34495e'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createBudgetChart() {
        const ctx = document.getElementById('budgetChart');
        if (!ctx) return;

        const quarterlyBudget = {};
        this.projects.forEach(project => {
            const key = `${project.year} ${project.quarter}`;
            quarterlyBudget[key] = (quarterlyBudget[key] || 0) + project.financialAsk;
        });

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(quarterlyBudget),
                datasets: [{
                    label: 'Budget Allocation',
                    data: Object.values(quarterlyBudget),
                    backgroundColor: '#3498db',
                    borderColor: '#2980b9',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    createTimelineChart() {
        const ctx = document.getElementById('timelineChart');
        if (!ctx) return;

        const monthlyData = {};
        this.projects.forEach(project => {
            const month = new Date(project.deadlineDate).toISOString().substr(0, 7);
            monthlyData[month] = (monthlyData[month] || 0) + 1;
        });

        const sortedMonths = Object.keys(monthlyData).sort();
        
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: sortedMonths,
                datasets: [{
                    label: 'Project Deadlines',
                    data: sortedMonths.map(month => monthlyData[month]),
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    createCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;

        const categoryCounts = {};
        this.projects.forEach(project => {
            const category = project.category || 'Uncategorized';
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
        });

        new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(categoryCounts),
                datasets: [{
                    data: Object.values(categoryCounts),
                    backgroundColor: [
                        '#ff8c00', '#3498db', '#2ecc71', '#e74c3c',
                        '#9b59b6', '#f1c40f', '#95a5a6', '#34495e'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createProgressChart() {
        const ctx = document.getElementById('progressChart');
        if (!ctx) return;

        const progressRanges = {
            '0-25%': 0,
            '26-50%': 0,
            '51-75%': 0,
            '76-100%': 0
        };

        this.projects.forEach(project => {
            const progress = project.progressPercentage || 0;
            if (progress <= 25) progressRanges['0-25%']++;
            else if (progress <= 50) progressRanges['26-50%']++;
            else if (progress <= 75) progressRanges['51-75%']++;
            else progressRanges['76-100%']++;
        });

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(progressRanges),
                datasets: [{
                    label: 'Number of Projects',
                    data: Object.values(progressRanges),
                    backgroundColor: ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    createFinancialChart() {
        const ctx = document.getElementById('financialChart');
        if (!ctx) return;

        const quarterlyData = {};
        this.projects.forEach(project => {
            const key = `${project.year} ${project.quarter}`;
            if (!quarterlyData[key]) {
                quarterlyData[key] = { allocated: 0, disbursed: 0 };
            }
            quarterlyData[key].allocated += project.financialAsk;
            quarterlyData[key].disbursed += project.fundDisbursed;
        });

        const labels = Object.keys(quarterlyData).sort();
        
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Budget Allocated',
                    data: labels.map(key => quarterlyData[key].allocated),
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                }, {
                    label: 'Funds Disbursed',
                    data: labels.map(key => quarterlyData[key].disbursed),
                    borderColor: '#2ecc71',
                    backgroundColor: 'rgba(46, 204, 113, 0.1)',
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    updateInsights() {
        const upcomingDeadlines = this.projects.filter(p => 
            p.outputStatus !== 'Completed' && 
            new Date(p.deadlineDate) - new Date() <= 30 * 24 * 60 * 60 * 1000
        ).length;

        this.updateElement('deadline-insight', 
            `${upcomingDeadlines} projects have deadlines within the next 30 days. Review timelines.`);

        const overBudgetProjects = this.projects.filter(p => 
            p.fundDisbursed > p.financialAsk * 0.8
        ).length;

        this.updateElement('budget-insight', 
            `${overBudgetProjects} projects are approaching budget limits. Monitor spending.`);
    }

    // Utility Functions
    updateQuickStats() {
        const totalProjects = this.projects.length;
        const activeProjects = this.projects.filter(p => p.outputStatus === 'In Progress').length;
        const completedProjects = this.projects.filter(p => p.outputStatus === 'Completed').length;
        const totalBudget = this.projects.reduce((sum, p) => sum + p.financialAsk, 0);

        this.updateElement('total-projects', totalProjects);
        this.updateElement('active-projects', activeProjects);
        this.updateElement('completed-projects', completedProjects);
        this.updateElement('total-budget', `₹${totalBudget.toLocaleString()}`);
    }

    populateYearFilter() {
        const yearFilter = document.getElementById('year-filter');
        if (!yearFilter) return;

        const years = [...new Set(this.projects.map(p => p.year))].sort();
        years.forEach(year => {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            yearFilter.appendChild(option);
        });
    }

    updateResultsCount(count) {
        this.updateElement('results-count', `${count} project${count !== 1 ? 's' : ''}`);
    }

    updateSelectedCount() {
        this.updateElement('selected-count', `${this.selectedProjects.size} selected`);
    }

    updateElement(id, content) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = content;
        }
    }

    focusSearch() {
        const searchBox = document.getElementById('search-box');
        if (searchBox) {
            searchBox.focus();
        }
    }

    // Data Management
    saveToStorage() {
        localStorage.setItem('projects', JSON.stringify(this.projects));
    }

    exportProjects() {
        const data = {
            projects: this.projects,
            exportDate: new Date().toISOString(),
            version: '2.0'
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `india-ai-projects-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification('Projects exported successfully!', 'success');
    }

    importProjects(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.projects && Array.isArray(data.projects)) {
                    const importedCount = data.projects.length;
                    
                    // Merge or replace projects
                    if (confirm(`Import ${importedCount} projects? This will merge with existing projects.`)) {
                        data.projects.forEach(project => {
                            project.id = Date.now() + Math.random(); // Ensure unique IDs
                        });
                        
                        this.projects.push(...data.projects);
                        this.saveToStorage();
                        this.renderProjects();
                        this.updateQuickStats();
                        
                        this.showNotification(`${importedCount} projects imported successfully!`, 'success');
                    }
                } else {
                    throw new Error('Invalid file format');
                }
            } catch (error) {
                this.showNotification('Error importing projects. Please check the file format.', 'error');
            }
        };
        
        reader.readAsText(file);
        event.target.value = ''; // Reset file input
    }

    editProject(project) {
        // Redirect to dashboard with project data
        sessionStorage.setItem('editProject', JSON.stringify(project));
        window.location.href = 'dashboard.html';
    }

    duplicateProject(project) {
        const duplicate = { ...project };
        duplicate.id = Date.now();
        duplicate.projectName = `${duplicate.projectName || duplicate.technicalDetails} (Copy)`;
        duplicate.outputStatus = 'Planning';
        duplicate.progressPercentage = 0;
        duplicate.fundDisbursed = 0;
        
        this.projects.push(duplicate);
        this.saveToStorage();
        this.renderProjects();
        this.updateQuickStats();
        
        this.showNotification('Project duplicated successfully!', 'success');
    }

    deleteProject(projectId) {
        this.projects = this.projects.filter(p => p.id !== projectId);
        this.selectedProjects.delete(projectId);
        this.saveToStorage();
        this.renderProjects();
        this.updateQuickStats();
        
        this.showNotification('Project deleted successfully!', 'success');
    }

    executeBulkAction(action) {
        const selectedIds = Array.from(this.selectedProjects);
        
        switch(action) {
            case 'delete':
                if (confirm(`Delete ${selectedIds.length} selected projects?`)) {
                    this.projects = this.projects.filter(p => !selectedIds.includes(p.id));
                    this.selectedProjects.clear();
                    this.showNotification(`${selectedIds.length} projects deleted`, 'success');
                }
                break;
            case 'status':
                const newStatus = prompt('Enter new status:');
                if (newStatus) {
                    this.projects.forEach(p => {
                        if (selectedIds.includes(p.id)) {
                            p.outputStatus = newStatus;
                        }
                    });
                    this.showNotification(`Status updated for ${selectedIds.length} projects`, 'success');
                }
                break;
            case 'priority':
                const newPriority = prompt('Enter new priority (Low/Medium/High/Critical):');
                if (newPriority) {
                    this.projects.forEach(p => {
                        if (selectedIds.includes(p.id)) {
                            p.priority = newPriority;
                        }
                    });
                    this.showNotification(`Priority updated for ${selectedIds.length} projects`, 'success');
                }
                break;
            case 'export':
                const selectedProjects = this.projects.filter(p => selectedIds.includes(p.id));
                const data = {
                    projects: selectedProjects,
                    exportDate: new Date().toISOString(),
                    version: '2.0'
                };
                
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `selected-projects-${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                
                this.showNotification(`${selectedIds.length} projects exported`, 'success');
                break;
        }
        
        this.saveToStorage();
        this.renderProjects();
        this.updateQuickStats();
        const bulkModal = document.getElementById('bulk-modal');
        if (bulkModal) {
            bulkModal.style.display = 'none';
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Trigger animation
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.projectTracker = new ProjectTracker();
    
    // Check for edit project data
    const editData = sessionStorage.getItem('editProject');
    if (editData && document.body.classList.contains('dashboard-page')) {
        const project = JSON.parse(editData);
        
        // Populate form with project data
        Object.keys(project).forEach(key => {
            const element = document.getElementById(key);
            if (element && key !== 'id' && key !== 'created') {
                element.value = project[key];
            }
        });
        
        // Update progress display
        const progressDisplay = document.getElementById('progress-display');
        if (progressDisplay) {
            progressDisplay.textContent = `${project.progressPercentage || 0}%`;
        }
        
        // Clear session storage
        sessionStorage.removeItem('editProject');
    }
});

// Add notification styles
const notificationStyles = `
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    padding: 15px 20px;
    border-radius: 10px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    display: flex;
    align-items: center;
    gap: 10px;
    transform: translateX(400px);
    transition: transform 0.3s ease;
    z-index: 10000;
    max-width: 300px;
}

.notification.show {
    transform: translateX(0);
}

.notification.success {
    border-left: 4px solid var(--success-color);
    color: var(--success-color);
}

.notification.error {
    border-left: 4px solid var(--danger-color);
    color: var(--danger-color);
}

.notification.warning {
    border-left: 4px solid var(--warning-color);
    color: var(--warning-color);
}

.notification.info {
    border-left: 4px solid var(--info-color);
    color: var(--info-color);
}

.notification i {
    font-size: 1.2rem;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
}

.priority-badge {
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    color: white;
}

.priority-low { background-color: #95a5a6; }
.priority-medium { background-color: #3498db; }
.priority-high { background-color: #f39c12; }
.priority-critical { background-color: #e74c3c; }

.progress-bar {
    width: 100%;
    height: 20px;
    background-color: var(--border-color);
    border-radius: 10px;
    overflow: hidden;
    margin: 10px 0;
    position: relative;
}

.progress-fill {
    height: 100%;
    background: linear-gradient(45deg, var(--primary-color), var(--accent-color));
    transition: width 0.3s ease;
}

.progress-text {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 0.8rem;
    font-weight: 600;
    color: white;
    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.progress-bar-small {
    width: 60px;
    height: 8px;
    background-color: var(--border-color);
    border-radius: 4px;
    overflow: hidden;
    display: inline-block;
    margin-right: 10px;
}

.overdue-badge {
    position: absolute;
    top: 10px;
    right: 10px;
    background: var(--danger-color);
    color: white;
    padding: 5px 10px;
    border-radius: 5px;
    font-size: 0.7rem;
    font-weight: bold;
    animation: pulse 1.5s infinite;
}

.tags {
    margin-top: 10px;
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
}

.tag {
    background: var(--primary-color);
    color: white;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 0.7rem;
    font-weight: 500;
}

.project-details-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
}

.detail-section {
    background: var(--hover-bg);
    padding: 20px;
    border-radius: 10px;
}

.detail-section.full-width {
    grid-column: 1 / -1;
}

.detail-section h4 {
    color: var(--primary-color);
    margin-bottom: 15px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.deadline-warning {
    color: var(--danger-color);
    font-weight: 600;
}

.action-btn {
    background: var(--primary-color);
    color: white;
    border: none;
    padding: 5px 10px;
    border-radius: 5px;
    cursor: pointer;
    transition: all 0.3s ease;
}

.action-btn:hover {
    background: #166fe5;
    transform: scale(1.05);
}
`;

// Inject notification styles
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);