/**
 * Interface: Office Configuration Centre (App.Qrew.com/office config)
 */
(() => {
  const Qrew = window.Qrew;

  Qrew.registerInterface({
    id: 'office-config',
    brandHome: 'platform',

    getDomainBadge: ({ view }) => {
      const subPath = view ? `/${view}` : '';
      return {
        text: `app.qrew.com/office-config${subPath}`,
        dotColor: 'var(--panel-accent)'
      };
    },

    getSidebarConfig: ({ state, view, tenant, office }) => {
      const tenantId = tenant ? tenant.id : state.currentTenantId;
      const officeId = office ? office.id : state.currentOfficeId;
      const allOffices = [];
      QrewStore.getTenants().forEach(t => {
        QrewStore.getOfficesByTenant(t.id).forEach(o => {
          allOffices.push({ ...o, tenantName: t.name });
        });
      });

      return {
        logoText: '⚙',
        logoBg: 'var(--panel-accent, var(--color-accent))',
        brandName: office ? office.name : 'Office Config',
        brandBadge: 'Configuration Centre',
        brandTitle: 'Go to Platform Landing Page (qrew.com)',
        picker: {
          label: '',
          optionsHtml: allOffices.map(o => `
            <option value="${o.id}" ${office && o.id === office.id ? 'selected' : ''}>${QrewUI.escapeHtml(o.name)}</option>
          `).join(''),
          onChange: (e) => {
            Qrew.state.currentOfficeId = e.target.value;
            const targetOffice = QrewStore.getOfficeById(Qrew.state.currentOfficeId);
            if (targetOffice) Qrew.state.currentTenantId = targetOffice.tenantId;
            Qrew.navigateTo(`#office-config?tenantId=${Qrew.state.currentTenantId}&officeId=${Qrew.state.currentOfficeId}`);
          }
        },
        navHtml: `
          <div class="nav-section">
            <a class="nav-item ${view === 'overview' ? 'active' : ''}" href="#office-config/overview?tenantId=${tenantId}&officeId=${officeId}">
              <span class="nav-icon">${QrewUI.getIcon('overview')}</span>
              <span class="nav-label">Overview</span>
            </a>

            <div class="nav-divider"></div>

            <a class="nav-item ${view === 'invoice-templates' ? 'active' : ''}" href="#office-config/invoice-templates?tenantId=${tenantId}&officeId=${officeId}">
              <span class="nav-icon">${QrewUI.getIcon('invoice')}</span>
              <span class="nav-label">Invoice Templates</span>
            </a>
            <a class="nav-item ${view === 'roles-permissions' || view === 'roles' ? 'active' : ''}" href="#office-config/roles-permissions?tenantId=${tenantId}&officeId=${officeId}">
              <span class="nav-icon">${QrewUI.getIcon('shield')}</span>
              <span class="nav-label">Roles and Permissions</span>
            </a>

            <div class="nav-divider"></div>

            <a class="nav-item ${view === 'customize-fields' ? 'active' : ''}" href="#office-config/customize-fields?tenantId=${tenantId}&officeId=${officeId}">
              <span class="nav-icon">${QrewUI.getIcon('settings')}</span>
              <span class="nav-label">Customize fields</span>
            </a>
            <a class="nav-item ${view === 'plans-entitlements' || view === 'plans' ? 'active' : ''}" href="#office-config/plans-entitlements?tenantId=${tenantId}&officeId=${officeId}">
              <span class="nav-icon">${QrewUI.getIcon('layers')}</span>
              <span class="nav-label">Plans and Entitlement</span>
            </a>
          </div>
        `,
        footerHtml: `
          <a class="footer-action-link" href="#platform/overview" title="Back to Platform Admin" data-tooltip="Platform Admin">
            <span class="footer-action-icon">${QrewUI.getIcon('chevronLeft')}</span>
            <span class="footer-action-label">&larr; Platform Admin</span>
          </a>
        `
      };
    },

    render: (view, ctx) => {
      const officeId = (ctx && ctx.params && ctx.params.officeId) || (ctx && ctx.office && ctx.office.id) || Qrew.state.currentOfficeId;
      const tenantId = (ctx && ctx.params && ctx.params.tenantId) || (ctx && ctx.tenant && ctx.tenant.id) || Qrew.state.currentTenantId;

      if (view !== 'invoice-templates') {
        if (Qrew.dom && Qrew.dom.mainContent) {
          Qrew.dom.mainContent.classList.remove('studio-mode');
        }
      }

      switch (view) {
        case 'overview': {
          Qrew.renderBlankTitledPage('Overview');
          const office = QrewStore.getOfficeById(officeId);
          const officeName = office ? QrewUI.escapeHtml(office.name) : 'your office';
          const isLocalPreview = ['localhost', '127.0.0.1'].includes(window.location.hostname);
          const workflowBuilderHref = isLocalPreview ? 'http://localhost:3001/' : './qrewflow/';
          Qrew.dom.mainContent.insertAdjacentHTML('beforeend', `
            <section class="office-config-workflow-card" aria-labelledby="office-config-workflow-title">
              <div class="office-config-workflow-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="8" height="8" x="3" y="3" rx="2"></rect>
                  <path d="M7 11v4a2 2 0 0 0 2 2h4"></path>
                  <rect width="8" height="8" x="13" y="13" rx="2"></rect>
                </svg>
              </div>
              <div class="office-config-workflow-copy">
                <p class="office-config-workflow-eyebrow">Workflow tools</p>
                <h2 id="office-config-workflow-title">QrewFlow Workflow Builder</h2>
                <p>Design, validate, and simulate state-based workflows for ${officeName}.</p>
              </div>
              <a class="btn btn-purple office-config-workflow-link" href="${workflowBuilderHref}" target="_blank" rel="noopener noreferrer" aria-label="Open QrewFlow workflow builder">
                <span class="office-config-workflow-link-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="8" height="8" x="3" y="3" rx="2"></rect>
                    <path d="M7 11v4a2 2 0 0 0 2 2h4"></path>
                    <rect width="8" height="8" x="13" y="13" rx="2"></rect>
                  </svg>
                </span>
                <span>Open QrewFlow</span>
                ${QrewUI.getIcon('arrowRight')}
              </a>
            </section>
          `);
          return;
        }
        case 'invoice-templates':
          if (Qrew.views['office-config'] && Qrew.views['office-config'].renderInvoiceTemplates) {
            return Qrew.views['office-config'].renderInvoiceTemplates(officeId, tenantId, ctx);
          }
          return Qrew.renderBlankTitledPage('Invoice Templates');
        case 'roles-permissions':
        case 'roles':
          return Qrew.renderBlankTitledPage('Roles and Permissions');
        case 'customize-fields':
          return Qrew.renderBlankTitledPage('Customize fields');
        case 'plans-entitlements':
        case 'plans':
          return Qrew.renderBlankTitledPage('Plans and Entitlement');
        default:
          return Qrew.renderBlankTitledPage('Overview');
      }
    }
  });
})();
