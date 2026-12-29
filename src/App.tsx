import { useMemo, useState } from 'react';
import {
  ARCHITECTURE_CHANNELS,
  BUYER_ROLES,
  SOLUTIONS,
  type BuyerRole,
} from './data/solutions';

export default function App() {
  const [selectedRole, setSelectedRole] = useState<BuyerRole>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSolutions = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return SOLUTIONS.filter((solution) => {
      const matchesRole =
        selectedRole === 'All' || solution.buyerRoles.includes(selectedRole);

      if (!matchesRole) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const haystack = [
        solution.name,
        solution.subdomain,
        solution.category,
        solution.summary,
        solution.trigger,
        ...solution.artifacts,
        ...solution.buyerRoles,
        ...solution.channels,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [selectedRole, searchQuery]);

  const handleResetFilters = () => {
    setSelectedRole('All');
    setSearchQuery('');
  };

  return (
    <div className="page-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <a className="brand-mark" href="#top" aria-label="Velatrix home (velatrix.io)">
            <span className="brand-emblem" aria-hidden="true">
              V
            </span>
            <span className="brand-text">
              <span className="brand-name">Velatrix</span>
              <span className="brand-domain">velatrix.io</span>
            </span>
          </a>

          <nav className="primary-nav" aria-label="Primary navigation">
            <a href="#solutions">Solutions</a>
            <a href="#architecture">Architecture</a>
            <a href="#deployment">Deployment</a>
          </nav>

          <a className="btn btn-primary btn-sm" href="#solutions">
            Launch Platform
          </a>
        </div>
      </header>

      <main id="main-content">
        <section id="top" className="hero-section" aria-labelledby="hero-heading">
          <div className="container">
            <p className="eyebrow">VELATRIX ENTERPRISE SUITE | VELATRIX.IO</p>
            <h1 id="hero-heading" className="hero-title">
              Deterministic Enterprise Audit, Compliance, and Cost-Recovery Platforms.
            </h1>
            <p className="hero-subtitle">
              Zero-data-egress BYOC or managed HTTPS portals across 6 specialized domains.
              Every platform delivers repeatable, evidence-backed outputs across CLI, Cognito
              web portals, CI/CD SARIF gates, and JSON-RPC 2.0 MCP servers.
            </p>

            <div className="hero-actions">
              <a className="btn btn-primary" href="#solutions">
                Explore All 6 Platforms
              </a>
              <a className="btn btn-secondary" href="#architecture">
                Inspect 4-Channel Architecture
              </a>
            </div>

            <dl className="hero-metrics" aria-label="Platform suite specifications">
              <div className="metric-item">
                <dt>Specialized Platforms</dt>
                <dd>6 Domains</dd>
              </div>
              <div className="metric-item">
                <dt>Delivery Channels</dt>
                <dd>4 Unified Interfaces</dd>
              </div>
              <div className="metric-item">
                <dt>Data Residency</dt>
                <dd>Zero-Data-Egress BYOC</dd>
              </div>
              <div className="metric-item">
                <dt>Transport Security</dt>
                <dd>TLS 1.3 + CloudFront OAC</dd>
              </div>
            </dl>
          </div>
        </section>

        <section
          id="solutions"
          className="section-block"
          aria-labelledby="solutions-heading"
        >
          <div className="container">
            <div className="section-header">
              <div>
                <p className="section-kicker">UNIFIED SUITE LAUNCHER</p>
                <h2 id="solutions-heading" className="section-title">
                  6 Enterprise Platforms Under velatrix.io
                </h2>
                <p className="section-description">
                  Filter by buyer role or search by regulation, evidence artifact, or
                  subdomain to launch the target workspace directly.
                </p>
              </div>
              <div className="results-counter" role="status" aria-live="polite">
                Showing <strong>{filteredSolutions.length}</strong> of{' '}
                <strong>{SOLUTIONS.length}</strong> platforms
              </div>
            </div>

            <div className="launcher-controls">
              <div
                className="role-filter-group"
                role="group"
                aria-label="Filter platforms by buyer role"
              >
                {BUYER_ROLES.map((role) => {
                  const isActive = selectedRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      className={`filter-pill${isActive ? ' is-active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => setSelectedRole(role)}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>

              <div className="search-field">
                <label htmlFor="platform-search" className="sr-only">
                  Search platforms, regulations, or evidence artifacts
                </label>
                <input
                  id="platform-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search CBOM, WCAG, CAM, NCCI, CBAM, SPDX..."
                  autoComplete="off"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="clear-search-btn"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {filteredSolutions.length === 0 ? (
              <div className="empty-state" role="status">
                <p>No Velatrix platforms matched the current role filter and search query.</p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleResetFilters}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="solutions-grid">
                {filteredSolutions.map((solution) => (
                  <article key={solution.id} className="solution-card">
                    <div className="card-top">
                      <div>
                        <span className="category-label">{solution.category}</span>
                        <h3 className="card-title">{solution.name}</h3>
                      </div>
                      <span className="subdomain-badge">{solution.subdomain}</span>
                    </div>

                    <p className="card-summary">{solution.summary}</p>

                    <div className="card-detail-block">
                      <h4 className="detail-heading">Regulatory / Financial Trigger</h4>
                      <p className="detail-text">{solution.trigger}</p>
                    </div>

                    <div className="card-detail-block">
                      <h4 className="detail-heading">Key Evidence Artifacts</h4>
                      <ul className="artifact-list">
                        {solution.artifacts.map((artifact) => (
                          <li key={artifact}>{artifact}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="card-detail-block">
                      <h4 className="detail-heading">Delivery Channels</h4>
                      <ul className="channel-badge-list" aria-label="Supported delivery channels">
                        {solution.channels.map((channel) => (
                          <li key={channel} className="channel-badge">
                            {channel}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="card-footer">
                      <a
                        className="btn btn-primary btn-full"
                        href={solution.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Launch {solution.subdomain}
                        <span className="external-arrow" aria-hidden="true">
                          -&gt;
                        </span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <section
          id="architecture"
          className="section-block section-alt"
          aria-labelledby="architecture-heading"
        >
          <div className="container">
            <div className="section-header">
              <div>
                <p className="section-kicker">SHARED 4-CHANNEL ARCHITECTURE</p>
                <h2 id="architecture-heading" className="section-title">
                  One Deterministic Core Across Every Platform
                </h2>
                <p className="section-description">
                  All 6 Velatrix platforms run identical deterministic rule engines and emit
                  auditable evidence packages through four standardized enterprise channels.
                </p>
              </div>
            </div>

            <div className="architecture-grid">
              {ARCHITECTURE_CHANNELS.map((channel) => (
                <article key={channel.id} className="architecture-card">
                  <span className="channel-step-badge">{channel.badge}</span>
                  <h3 className="architecture-title">{channel.title}</h3>
                  <p className="architecture-summary">{channel.summary}</p>
                  <ul className="capability-list">
                    {channel.capabilities.map((capability) => (
                      <li key={capability}>{capability}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="deployment"
          className="section-block"
          aria-labelledby="deployment-heading"
        >
          <div className="container">
            <div className="section-header">
              <div>
                <p className="section-kicker">DEPLOYMENT MODELS</p>
                <h2 id="deployment-heading" className="section-title">
                  Zero-Data-Egress BYOC or Managed HTTPS Portals
                </h2>
                <p className="section-description">
                  Deploy the umbrella portal and individual platform stacks directly inside
                  your AWS account using CloudFormation, or consume managed HTTPS portals
                  under velatrix.io.
                </p>
              </div>
            </div>

            <div className="deployment-grid">
              <article className="deployment-card">
                <h3>BYOC AWS CloudFormation</h3>
                <p>
                  Private S3 origin with Origin Access Control (OAC), CloudFront HTTP/2 and
                  HTTP/3 delivery, TLSv1.3_2025 minimum protocol, and strict security response
                  headers (HSTS, CSP, X-Frame-Options DENY, Referrer-Policy).
                </p>
                <ul className="capability-list">
                  <li>Optional Route 53 alias records or external Cloudflare DNS</li>
                  <li>Dual env-var and interactive deploy/teardown shell scripts</li>
                  <li>Zero external runtime dependencies or third-party trackers</li>
                </ul>
              </article>

              <article className="deployment-card">
                <h3>Managed velatrix.io Subdomains</h3>
                <p>
                  Each specialized domain runs isolated on its dedicated subdomain while
                  sharing a unified authentication, evidence schema, and governance posture.
                </p>
                <ul className="subdomain-link-list">
                  {SOLUTIONS.map((solution) => (
                    <li key={solution.id}>
                      <a
                        href={solution.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="mono">{solution.subdomain}</span>
                        <span className="muted-inline">({solution.name})</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <p className="footer-title">Velatrix (velatrix.io)</p>
            <p className="footer-meta">
              Deterministic Enterprise Audit, Compliance, and Cost-Recovery Platforms.
              Apache-2.0 License.
            </p>
          </div>

          <nav className="footer-links" aria-label="Velatrix platform subdomains">
            {SOLUTIONS.map((solution) => (
              <a
                key={solution.id}
                href={solution.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {solution.name} ({solution.subdomain})
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
