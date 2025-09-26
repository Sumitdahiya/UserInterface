import React, { useState } from 'react';

interface ModuleConfig {
  [key: string]: any;
}

interface DynamicField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea' | 'checkbox' | 'range' | 'multiselect' | 'file' | 'url' | 'email' | 'iprange';
  required: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
  description?: string;
  validation?: (value: any) => boolean;
  defaultValue?: any;
  group?: string;
  dependencies?: string[]; // Field IDs this field depends on
}

const SimplePenetrationTesting: React.FC = () => {
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [moduleConfigs, setModuleConfigs] = useState<Record<string, ModuleConfig>>({});
  const [configExpanded, setConfigExpanded] = useState<boolean>(false);

  const handleModuleSelect = (moduleId: string) => {
    setSelectedModules(prev => {
      if (prev.includes(moduleId)) {
        // Remove module and its config
        const newConfigs = { ...moduleConfigs };
        delete newConfigs[moduleId];
        setModuleConfigs(newConfigs);
        return prev.filter(id => id !== moduleId);
      } else {
        // Add module and initialize default config
        const module = pentestModules.find(m => m.id === moduleId);
        if (module) {
          const defaultConfig: ModuleConfig = {};
          module.dynamicFields.forEach(field => {
            defaultConfig[field.id] = field.defaultValue || '';
          });
          setModuleConfigs(prev => ({
            ...prev,
            [moduleId]: defaultConfig
          }));
        }
        return [...prev, moduleId];
      }
    });
  };

  const updateModuleConfig = (moduleId: string, fieldId: string, value: any) => {
    setModuleConfigs(prev => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        [fieldId]: value
      }
    }));
  };

  // Helper function to get group icons
  const getGroupIcon = (groupName: string): string => {
    const icons: Record<string, string> = {
      targeting: '🎯',
      methodology: '🔬',
      options: '⚙️',
      safety: '🛡️',
      authentication: '🔐',
      filtering: '🔍',
      compliance: '📋',
      output: '📊',
      presentation: '🎨',
      privacy: '🔒',
      general: '📋'
    };
    return icons[groupName] || '⚙️';
  };

  // Helper function to render dynamic fields
  const renderDynamicField = (field: DynamicField, value: any, onChange: (value: any) => void) => {
    const baseStyle = {
      width: '100%',
      padding: '0.75rem',
      border: '2px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '0.875rem',
      background: 'white',
      color: '#374151',
      outline: 'none',
      transition: 'all 0.3s ease'
    };

    const focusStyle = (e: any) => {
      e.target.style.borderColor = '#3b82f6';
      e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
    };

    const blurStyle = (e: any) => {
      e.target.style.borderColor = '#e2e8f0';
      e.target.style.boxShadow = 'none';
    };

    switch (field.type) {
      case 'text':
      case 'url':
      case 'email':
        return (
          <input
            type={field.type === 'url' ? 'url' : field.type === 'email' ? 'email' : 'text'}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            style={baseStyle}
            onFocus={focusStyle}
            onBlur={blurStyle}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            min={field.min}
            max={field.max}
            step={field.step}
            style={baseStyle}
            onFocus={focusStyle}
            onBlur={blurStyle}
          />
        );

      case 'textarea':
        return (
          <textarea
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            rows={4}
            style={{
              ...baseStyle,
              resize: 'vertical',
              minHeight: '100px',
              fontFamily: 'monospace'
            }}
            onFocus={focusStyle}
            onBlur={blurStyle}
          />
        );

      case 'select':
        return (
          <select
            value={value || field.defaultValue || ''}
            onChange={(e) => onChange(e.target.value)}
            style={{
              ...baseStyle,
              cursor: 'pointer',
              appearance: 'none',
              backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 4 5\'><path fill=\'%23666\' d=\'M2 0L0 2h4zm0 5L0 3h4z\'/></svg>")',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 0.75rem center',
              backgroundSize: '12px',
              paddingRight: '2.5rem'
            }}
            onFocus={focusStyle}
            onBlur={blurStyle}
          >
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'multiselect':
        const selectedValues = Array.isArray(value) ? value : (field.defaultValue || []);
        return (
          <div style={{
            border: '2px solid #e2e8f0',
            borderRadius: '8px',
            padding: '0.75rem',
            background: 'white',
            maxHeight: '150px',
            overflowY: 'auto'
          }}>
            {field.options?.map((option) => (
              <label
                key={option.value}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 0',
                  cursor: 'pointer',
                  fontSize: '0.875rem'
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedValues.includes(option.value)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      onChange([...selectedValues, option.value]);
                    } else {
                      onChange(selectedValues.filter((v: any) => v !== option.value));
                    }
                  }}
                  style={{ marginRight: '0.5rem' }}
                />
                {option.label}
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            cursor: 'pointer',
            padding: '0.75rem',
            background: '#f8fafc',
            borderRadius: '8px',
            border: '2px solid #e2e8f0',
            transition: 'all 0.3s ease'
          }}>
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => onChange(e.target.checked)}
              style={{
                width: '20px',
                height: '20px',
                cursor: 'pointer'
              }}
            />
            <span style={{ fontSize: '0.875rem', color: '#374151' }}>
              Enable this option
            </span>
          </label>
        );

      case 'range':
        return (
          <div>
            <input
              type="range"
              value={value || field.defaultValue || field.min || 0}
              onChange={(e) => onChange(parseInt(e.target.value))}
              min={field.min}
              max={field.max}
              step={field.step}
              style={{
                width: '100%',
                height: '8px',
                borderRadius: '4px',
                background: '#e2e8f0',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '0.5rem',
              fontSize: '0.75rem',
              color: '#6b7280'
            }}>
              <span>{field.min}</span>
              <span style={{
                background: '#3b82f6',
                color: 'white',
                padding: '0.25rem 0.5rem',
                borderRadius: '4px',
                fontWeight: '600'
              }}>
                {value || field.defaultValue || field.min}
              </span>
              <span>{field.max}</span>
            </div>
          </div>
        );

      case 'file':
        return (
          <input
            type="file"
            onChange={(e) => onChange(e.target.files?.[0])}
            style={{
              ...baseStyle,
              padding: '0.5rem'
            }}
          />
        );

      default:
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            style={baseStyle}
            onFocus={focusStyle}
            onBlur={blurStyle}
          />
        );
    }
  };

  const handleCardClick = (event: React.MouseEvent<HTMLDivElement>, moduleId: string) => {
    // Create ripple effect
    const ripple = document.createElement('div');
    const rect = event.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      left: ${x}px;
      top: ${y}px;
      background: radial-gradient(circle, rgba(220, 38, 38, 0.3) 0%, transparent 70%);
      border-radius: 50%;
      transform: scale(0);
      animation: ripple 0.6s ease-out;
      pointer-events: none;
      z-index: 1;
    `;
    
    event.currentTarget.style.position = 'relative';
    event.currentTarget.style.overflow = 'hidden';
    event.currentTarget.appendChild(ripple);
    
    setTimeout(() => {
      ripple.remove();
    }, 600);
    
    // Toggle selection
    handleModuleSelect(moduleId);
  };

  const handleButtonClick = (action: string) => {
    console.log('Action clicked:', action);
    alert(`${action} functionality coming soon!`);
  };

  const handleStartSelectedScans = () => {
    if (selectedModules.length > 0) {
      const moduleNames = selectedModules.map(moduleId => {
        const module = pentestModules.find(m => m.id === moduleId);
        return module ? module.title : moduleId;
      }).join(', ');
      
      // Validate required fields for all selected modules
      const missingFields: string[] = [];
      selectedModules.forEach(moduleId => {
        const module = pentestModules.find(m => m.id === moduleId);
        const config = moduleConfigs[moduleId] || {};
        
        if (module) {
          module.dynamicFields.forEach(field => {
            if (field.required && (!config[field.id] || config[field.id] === '')) {
              missingFields.push(`${module.title}: ${field.label}`);
            }
          });
        }
      });
      
      if (missingFields.length > 0) {
        alert(`⚠️ Missing Required Configuration Fields:\n\n${missingFields.join('\n')}\n\nPlease complete all required fields before starting the scan.`);
        return;
      }
      
      // In a real application, this would trigger the actual scans with configuration
      const configSummary = selectedModules.map(moduleId => {
        const module = pentestModules.find(m => m.id === moduleId);
        const config = moduleConfigs[moduleId] || {};
        
        if (module && Object.keys(config).length > 0) {
          const configEntries = Object.entries(config)
            .filter(([_, value]) => value !== '' && value !== false)
            .map(([key, value]) => {
              const field = module.dynamicFields.find(f => f.id === key);
              return `  • ${field?.label || key}: ${value}`;
            });
          
          return configEntries.length > 0 
            ? `${module.title}:\n${configEntries.join('\n')}`
            : `${module.title}: Default configuration`;
        }
        return `${module?.title}: Default configuration`;
      }).join('\n\n');
      
      alert(`🚀 Advanced Security Scan Initiated!\n\nSelected Modules:\n${moduleNames}\n\nConfiguration Applied:\n${configSummary}\n\nScan will begin with your custom parameters. You'll receive detailed notifications as each module completes.\n\nEstimated completion time: 1-3 hours (based on configuration)`);
      
      // Reset selections after starting scans
      setSelectedModules([]);
      setModuleConfigs({});
    } else {
      alert('Please select at least one testing module before starting the scan.');
    }
  };

  const handleSelectAll = () => {
    if (selectedModules.length === pentestModules.length) {
      setSelectedModules([]);
    } else {
      setSelectedModules(pentestModules.map(m => m.id));
    }
  };

  const pentestModules = [
    {
      id: 'recon',
      title: 'Reconnaissance',
      icon: '🔍',
      description: 'Information gathering and target enumeration',
      features: ['Network Discovery', 'Service Enumeration', 'OSINT Collection'],
      color: '#3b82f6',
      status: 'Ready',
      dynamicFields: [
        {
          id: 'target_scope',
          label: 'Target IP Range/Domain',
          type: 'text' as const,
          required: true,
          placeholder: 'e.g., 192.168.1.0/24 or example.com',
          description: 'Define the scope of reconnaissance (IP ranges, domains, or specific hosts)',
          group: 'targeting'
        },
        {
          id: 'recon_depth',
          label: 'Reconnaissance Depth',
          type: 'select' as const,
          required: true,
          options: [
            { value: 'passive', label: '🔍 Passive Only - OSINT & DNS queries' },
            { value: 'active', label: '🎯 Active - Network scanning included' },
            { value: 'aggressive', label: '⚡ Aggressive - Full enumeration' }
          ],
          defaultValue: 'passive',
          description: 'Choose how intrusive the reconnaissance should be',
          group: 'methodology'
        },
        {
          id: 'dns_enumeration',
          label: 'DNS Enumeration',
          type: 'checkbox' as const,
          required: false,
          defaultValue: true,
          description: 'Perform comprehensive DNS record enumeration',
          group: 'options'
        },
        {
          id: 'subdomain_discovery',
          label: 'Subdomain Discovery',
          type: 'checkbox' as const,
          required: false,
          defaultValue: true,
          description: 'Discover subdomains using multiple techniques',
          group: 'options'
        },
        {
          id: 'port_discovery',
          label: 'Port Discovery Range',
          type: 'select' as const,
          required: false,
          options: [
            { value: 'top100', label: 'Top 100 Ports (Fast)' },
            { value: 'top1000', label: 'Top 1000 Ports (Balanced)' },
            { value: 'all', label: 'All 65535 Ports (Thorough)' }
          ],
          defaultValue: 'top1000',
          description: 'Define port scanning scope',
          group: 'options'
        },
        {
          id: 'social_media_osint',
          label: 'Social Media OSINT',
          type: 'checkbox' as const,
          required: false,
          defaultValue: false,
          description: 'Gather intelligence from social media platforms',
          group: 'options'
        }
      ]
    },
    {
      id: 'vuln-scan',
      title: 'Vulnerability Scanning',
      icon: '🎯',
      description: 'Automated vulnerability detection and assessment',
      features: ['CVE Detection', 'Misconfiguration Analysis', 'Weakness Identification'],
      color: '#f59e0b',
      status: 'Ready',
      dynamicFields: [
        {
          id: 'scan_targets',
          label: 'Scan Targets',
          type: 'textarea' as const,
          required: true,
          placeholder: 'Enter IP addresses or hostnames (one per line)\ne.g.:\n192.168.1.1\nexample.com\n192.168.1.0/24',
          description: 'Specify hosts to scan for vulnerabilities',
          group: 'targeting'
        },
        {
          id: 'scan_intensity',
          label: 'Scan Intensity',
          type: 'select' as const,
          required: true,
          options: [
            { value: 'light', label: '🟢 Light - Safe checks only' },
            { value: 'normal', label: '🟡 Normal - Standard vulnerability checks' },
            { value: 'intense', label: '🟠 Intense - Comprehensive scanning' },
            { value: 'insane', label: '🔴 Maximum - All possible checks (use with caution)' }
          ],
          defaultValue: 'normal',
          description: 'Higher intensity may cause service disruption',
          group: 'methodology'
        },
        {
          id: 'cve_year_filter',
          label: 'CVE Year Filter',
          type: 'select' as const,
          required: false,
          options: [
            { value: 'all', label: 'All CVEs (Comprehensive)' },
            { value: 'recent', label: 'Last 3 Years (Recent)' },
            { value: 'critical', label: 'Critical CVEs Only' },
            { value: 'custom', label: 'Custom Year Range' }
          ],
          defaultValue: 'recent',
          description: 'Filter CVEs by publication year',
          group: 'filtering'
        },
        {
          id: 'exclude_dos',
          label: 'Exclude DoS Checks',
          type: 'checkbox' as const,
          required: false,
          defaultValue: true,
          description: 'Skip potentially disruptive DoS vulnerability checks',
          group: 'safety'
        },
        {
          id: 'authenticated_scan',
          label: 'Authenticated Scanning',
          type: 'checkbox' as const,
          required: false,
          defaultValue: false,
          description: 'Perform authenticated scans (requires credentials)',
          group: 'options'
        },
        {
          id: 'scan_credentials',
          label: 'Scan Credentials (if authenticated)',
          type: 'textarea' as const,
          required: false,
          placeholder: 'Format: username:password@host or provide SSH keys',
          description: 'Provide credentials for authenticated scanning',
          group: 'authentication',
          dependencies: ['authenticated_scan']
        }
      ]
    },
    {
      id: 'web-testing',
      title: 'Web Application Testing',
      icon: '🌐',
      description: 'OWASP Top 10 and web security assessment',
      features: ['SQL Injection', 'XSS Testing', 'Authentication Bypass'],
      color: '#ef4444',
      status: 'Ready',
      dynamicFields: [
        {
          id: 'web_targets',
          label: 'Web Application URLs',
          type: 'textarea' as const,
          required: true,
          placeholder: 'Enter URLs (one per line):\nhttps://example.com\nhttps://app.example.com/login\nhttps://api.example.com',
          description: 'Specify web applications to test',
          group: 'targeting'
        },
        {
          id: 'spider_depth',
          label: 'Crawling Depth',
          type: 'range' as const,
          required: false,
          min: 1,
          max: 10,
          step: 1,
          defaultValue: 3,
          description: 'How deep to crawl the web application',
          group: 'methodology'
        },
        {
          id: 'owasp_categories',
          label: 'OWASP Top 10 Categories',
          type: 'multiselect' as const,
          required: false,
          options: [
            { value: 'injection', label: 'A01 - Injection Flaws' },
            { value: 'broken_auth', label: 'A02 - Broken Authentication' },
            { value: 'sensitive_exposure', label: 'A03 - Sensitive Data Exposure' },
            { value: 'xxe', label: 'A04 - XML External Entities' },
            { value: 'broken_access', label: 'A05 - Broken Access Control' },
            { value: 'security_misconfig', label: 'A06 - Security Misconfigurations' },
            { value: 'xss', label: 'A07 - Cross Site Scripting' },
            { value: 'insecure_deserialization', label: 'A08 - Insecure Deserialization' },
            { value: 'components', label: 'A09 - Vulnerable Components' },
            { value: 'logging', label: 'A10 - Insufficient Logging' }
          ],
          defaultValue: ['injection', 'xss', 'broken_auth'],
          description: 'Select OWASP categories to test',
          group: 'methodology'
        },
        {
          id: 'custom_payloads',
          label: 'Custom Payloads',
          type: 'checkbox' as const,
          required: false,
          defaultValue: false,
          description: 'Include custom payload testing',
          group: 'options'
        },
        {
          id: 'session_management',
          label: 'Session Management Testing',
          type: 'checkbox' as const,
          required: false,
          defaultValue: true,
          description: 'Test session handling and management',
          group: 'options'
        },
        {
          id: 'api_testing',
          label: 'API Security Testing',
          type: 'checkbox' as const,
          required: false,
          defaultValue: false,
          description: 'Include REST/GraphQL API security testing',
          group: 'options'
        },
        {
          id: 'auth_credentials',
          label: 'Test Credentials',
          type: 'textarea' as const,
          required: false,
          placeholder: 'username:password (one per line)\ntestuser:password123\nadmin:admin',
          description: 'Provide test accounts for authenticated testing',
          group: 'authentication'
        }
      ]
    },
    {
      id: 'network-testing',
      title: 'Network Penetration',
      icon: '🔌',
      description: 'Network infrastructure security testing',
      features: ['Port Scanning', 'Service Exploitation', 'Lateral Movement'],
      color: '#8b5cf6',
      status: 'Ready',
      dynamicFields: [
        {
          id: 'network_scope',
          label: 'Network Scope',
          type: 'textarea' as const,
          required: true,
          placeholder: 'Enter network ranges:\n192.168.1.0/24\n10.0.0.0/16\n172.16.1.0/24',
          description: 'Define the network ranges to test',
          group: 'targeting'
        },
        {
          id: 'scan_type',
          label: 'Scan Type',
          type: 'select' as const,
          required: true,
          options: [
            { value: 'tcp_connect', label: 'TCP Connect (Reliable)' },
            { value: 'syn_stealth', label: 'SYN Stealth (Stealthy)' },
            { value: 'udp_scan', label: 'UDP Scan (Comprehensive)' },
            { value: 'comprehensive', label: 'Comprehensive (TCP + UDP)' }
          ],
          defaultValue: 'syn_stealth',
          description: 'Choose scanning technique',
          group: 'methodology'
        },
        {
          id: 'timing_template',
          label: 'Timing Template',
          type: 'select' as const,
          required: false,
          options: [
            { value: 'paranoid', label: 'T0 - Paranoid (Very Slow)' },
            { value: 'sneaky', label: 'T1 - Sneaky (Slow)' },
            { value: 'polite', label: 'T2 - Polite (Normal)' },
            { value: 'normal', label: 'T3 - Normal (Default)' },
            { value: 'aggressive', label: 'T4 - Aggressive (Fast)' },
            { value: 'insane', label: 'T5 - Insane (Very Fast)' }
          ],
          defaultValue: 'normal',
          description: 'Adjust scan timing and aggressiveness',
          group: 'methodology'
        },
        {
          id: 'service_detection',
          label: 'Service Version Detection',
          type: 'checkbox' as const,
          required: false,
          defaultValue: true,
          description: 'Detect service versions and banners',
          group: 'options'
        },
        {
          id: 'os_detection',
          label: 'OS Detection',
          type: 'checkbox' as const,
          required: false,
          defaultValue: true,
          description: 'Attempt to identify operating systems',
          group: 'options'
        },
        {
          id: 'script_scan',
          label: 'NSE Script Scanning',
          type: 'checkbox' as const,
          required: false,
          defaultValue: false,
          description: 'Run Nmap Script Engine (NSE) scripts',
          group: 'options'
        },
        {
          id: 'firewall_evasion',
          label: 'Firewall Evasion',
          type: 'checkbox' as const,
          required: false,
          defaultValue: false,
          description: 'Use firewall evasion techniques',
          group: 'options'
        }
      ]
    },
    {
      id: 'social-eng',
      title: 'Social Engineering',
      icon: '👤',
      description: 'Human factor security assessment',
      features: ['Phishing Simulation', 'Pretexting', 'Physical Security'],
      color: '#06b6d4',
      status: 'Ready',
      dynamicFields: [
        {
          id: 'target_emails',
          label: 'Target Email List',
          type: 'textarea' as const,
          required: true,
          placeholder: 'Enter email addresses (one per line):\nuser@example.com\nadmin@example.com\nmanager@example.com',
          description: 'Email addresses for phishing simulation',
          group: 'targeting'
        },
        {
          id: 'campaign_type',
          label: 'Campaign Type',
          type: 'select' as const,
          required: true,
          options: [
            { value: 'credential_harvest', label: '🎣 Credential Harvesting' },
            { value: 'malware_delivery', label: '💣 Malware Delivery Simulation' },
            { value: 'awareness_test', label: '📚 Security Awareness Test' },
            { value: 'spear_phishing', label: '🎯 Spear Phishing Campaign' }
          ],
          defaultValue: 'awareness_test',
          description: 'Type of social engineering test',
          group: 'methodology'
        },
        {
          id: 'template_theme',
          label: 'Email Template Theme',
          type: 'select' as const,
          required: false,
          options: [
            { value: 'urgent_security', label: '⚡ Urgent Security Alert' },
            { value: 'it_support', label: '🔧 IT Support Request' },
            { value: 'hr_notice', label: '👔 HR Notice' },
            { value: 'finance_invoice', label: '💰 Finance/Invoice' },
            { value: 'delivery_notice', label: '📦 Package Delivery' },
            { value: 'social_media', label: '📱 Social Media Notification' }
          ],
          defaultValue: 'urgent_security',
          description: 'Choose email template theme',
          group: 'methodology'
        },
        {
          id: 'landing_page',
          label: 'Custom Landing Page',
          type: 'checkbox' as const,
          required: false,
          defaultValue: false,
          description: 'Use custom landing page for credential capture',
          group: 'options'
        },
        {
          id: 'training_mode',
          label: 'Training Mode',
          type: 'checkbox' as const,
          required: false,
          defaultValue: true,
          description: 'Provide security training after simulation',
          group: 'options'
        },
        {
          id: 'anonymize_results',
          label: 'Anonymize Results',
          type: 'checkbox' as const,
          required: false,
          defaultValue: true,
          description: 'Anonymize individual user results in reports',
          group: 'privacy'
        }
      ]
    },
    {
      id: 'reporting',
      title: 'Reporting & Analysis',
      icon: '📊',
      description: 'Comprehensive security assessment reports',
      features: ['Executive Summary', 'Technical Details', 'Remediation Guide'],
      color: '#10b981',
      status: 'Ready',
      dynamicFields: [
        {
          id: 'report_format',
          label: 'Report Format',
          type: 'multiselect' as const,
          required: true,
          options: [
            { value: 'executive', label: '📊 Executive Summary' },
            { value: 'technical', label: '🔧 Technical Report' },
            { value: 'compliance', label: '📋 Compliance Report' },
            { value: 'remediation', label: '🔨 Remediation Guide' },
            { value: 'metrics', label: '📈 Security Metrics' }
          ],
          defaultValue: ['executive', 'technical'],
          description: 'Select report types to generate',
          group: 'output'
        },
        {
          id: 'compliance_frameworks',
          label: 'Compliance Frameworks',
          type: 'multiselect' as const,
          required: false,
          options: [
            { value: 'nist', label: 'NIST Cybersecurity Framework' },
            { value: 'iso27001', label: 'ISO 27001' },
            { value: 'pci_dss', label: 'PCI DSS' },
            { value: 'hipaa', label: 'HIPAA' },
            { value: 'sox', label: 'SOX' },
            { value: 'gdpr', label: 'GDPR' }
          ],
          defaultValue: ['nist'],
          description: 'Map findings to compliance frameworks',
          group: 'compliance'
        },
        {
          id: 'severity_threshold',
          label: 'Minimum Severity Level',
          type: 'select' as const,
          required: false,
          options: [
            { value: 'info', label: '🟦 Info (All findings)' },
            { value: 'low', label: '🟢 Low and above' },
            { value: 'medium', label: '🟡 Medium and above' },
            { value: 'high', label: '🟠 High and above' },
            { value: 'critical', label: '🔴 Critical only' }
          ],
          defaultValue: 'low',
          description: 'Filter findings by severity level',
          group: 'filtering'
        },
        {
          id: 'include_screenshots',
          label: 'Include Screenshots',
          type: 'checkbox' as const,
          required: false,
          defaultValue: true,
          description: 'Include proof-of-concept screenshots',
          group: 'options'
        },
        {
          id: 'remediation_priority',
          label: 'Prioritize Remediation',
          type: 'checkbox' as const,
          required: false,
          defaultValue: true,
          description: 'Include remediation priority matrix',
          group: 'options'
        },
        {
          id: 'custom_branding',
          label: 'Custom Branding',
          type: 'checkbox' as const,
          required: false,
          defaultValue: false,
          description: 'Apply custom company branding to reports',
          group: 'presentation'
        }
      ]
    }
  ];

  return (
    <>
      <style>
        {`
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateY(-20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes fadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }
          
          @keyframes ripple {
            0% {
              transform: scale(0);
              opacity: 0.6;
            }
            100% {
              transform: scale(1);
              opacity: 0;
            }
          }
        `}
      </style>
    <div style={{ 
      padding: '2rem 0',
      fontFamily: 'system-ui, sans-serif'
    }}>
      {/* Header Section */}
      <section style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          fontWeight: 'bold', 
          color: '#dc2626',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem'
        }}>
          🔒 <span>Penetration Testing Suite</span>
        </h1>
        <p style={{ 
          fontSize: '1.2rem', 
          color: '#64748b',
          maxWidth: '800px',
          margin: '0 auto 2rem',
          lineHeight: '1.6'
        }}>
          Select security testing modules below, then launch comprehensive scans with a single click. Our automated assessment platform provides detailed vulnerability analysis and compliance reporting.
        </p>
        
        {/* Status Bar with Selection Info */}
        <div style={{
          background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
          color: 'white',
          padding: '1rem 2rem',
          borderRadius: '12px',
          maxWidth: '800px',
          margin: '0 auto 2rem',
          boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>System Status</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>🟢 All Testing Modules Operational</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>Selected Modules</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{selectedModules.length} of {pentestModules.length}</div>
            </div>
          </div>
        </div>

        {/* Selection Controls */}
        <div style={{
          display: 'flex',
          gap: '1rem',
          justifyContent: 'center',
          flexWrap: 'wrap',
          marginBottom: '2rem'
        }}>
          <button
            onClick={handleSelectAll}
            style={{
              background: selectedModules.length === pentestModules.length ? '#dc2626' : 'white',
              color: selectedModules.length === pentestModules.length ? 'white' : '#dc2626',
              border: '2px solid #dc2626',
              borderRadius: '8px',
              padding: '0.875rem 1.5rem',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              fontSize: '0.875rem',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
            onMouseEnter={(e) => {
              if (selectedModules.length !== pentestModules.length) {
                e.currentTarget.style.background = '#dc2626';
                e.currentTarget.style.color = 'white';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedModules.length !== pentestModules.length) {
                e.currentTarget.style.background = 'white';
                e.currentTarget.style.color = '#dc2626';
              }
            }}
          >
            {selectedModules.length === pentestModules.length ? (
              <>🔄 Deselect All</>
            ) : (
              <>📋 Select All Modules</>
            )}
          </button>
          
          <button
            onClick={handleStartSelectedScans}
            disabled={selectedModules.length === 0}
            style={{
              background: selectedModules.length > 0 ? 'linear-gradient(135deg, #059669 0%, #047857 100%)' : '#9ca3af',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '0.875rem 2rem',
              cursor: selectedModules.length > 0 ? 'pointer' : 'not-allowed',
              transition: 'all 0.3s ease',
              fontSize: '0.875rem',
              fontWeight: '600',
              boxShadow: selectedModules.length > 0 ? '0 4px 12px rgba(5, 150, 105, 0.3)' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
            onMouseEnter={(e) => {
              if (selectedModules.length > 0) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(5, 150, 105, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedModules.length > 0) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(5, 150, 105, 0.3)';
              }
            }}
          >
            🚀 Launch Security Scan
            {selectedModules.length > 0 && (
              <span style={{
                background: 'rgba(255,255,255,0.2)',
                padding: '0.25rem 0.5rem',
                borderRadius: '12px',
                fontSize: '0.75rem'
              }}>
                {selectedModules.length}
              </span>
            )}
          </button>
        </div>
      </section>

      {/* Advanced Dynamic Scan Configuration */}
      {selectedModules.length > 0 && (
        <section style={{ marginBottom: '2rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            borderRadius: '12px',
            padding: '2rem',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            border: '2px solid #3b82f6',
            maxWidth: '100%',
            margin: '0 auto',
            animation: 'slideIn 0.3s ease-out'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.5rem'
            }}>
              <h3 style={{
                fontSize: '1.5rem',
                fontWeight: 'bold',
                color: '#1e293b',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                margin: 0
              }}>
                ⚙️ Advanced Configuration
                <span style={{
                  background: '#3b82f6',
                  color: 'white',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '16px',
                  fontSize: '0.875rem',
                  fontWeight: '600'
                }}>
                  {selectedModules.length} Module{selectedModules.length > 1 ? 's' : ''} Selected
                </span>
              </h3>
              <button
                onClick={() => setConfigExpanded(!configExpanded)}
                style={{
                  background: configExpanded ? '#dc2626' : '#059669',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.5rem 1rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
              >
                {configExpanded ? '🔺 Collapse' : '🔻 Expand Configuration'}
              </button>
            </div>

            <div style={{
              background: 'rgba(59, 130, 246, 0.1)',
              padding: '1rem',
              borderRadius: '8px',
              marginBottom: '1.5rem',
              border: '1px solid rgba(59, 130, 246, 0.2)'
            }}>
              <p style={{
                margin: 0,
                color: '#1e40af',
                fontSize: '0.925rem',
                lineHeight: '1.5',
                fontWeight: '500'
              }}>
                🎯 <strong>Dynamic Configuration:</strong> Each selected module has specific configuration options. 
                Required fields are marked with an asterisk (*). Your configuration will be passed directly to the AI agents for execution.
              </p>
            </div>

            {configExpanded && (
              <div style={{
                animation: 'fadeIn 0.3s ease-out'
              }}>
                {selectedModules.map((moduleId, index) => {
                  const module = pentestModules.find(m => m.id === moduleId);
                  const config = moduleConfigs[moduleId] || {};
                  
                  if (!module) return null;

                  // Group fields by category
                  const groupedFields = module.dynamicFields.reduce((groups, field) => {
                    const group = field.group || 'general';
                    if (!groups[group]) groups[group] = [];
                    groups[group].push(field);
                    return groups;
                  }, {} as Record<string, any[]>);

                  return (
                    <div
                      key={moduleId}
                      style={{
                        background: 'white',
                        borderRadius: '12px',
                        padding: '1.5rem',
                        marginBottom: index < selectedModules.length - 1 ? '1.5rem' : '0',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                        border: `2px solid ${module.color}30`
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        marginBottom: '1.5rem',
                        paddingBottom: '1rem',
                        borderBottom: `2px solid ${module.color}20`
                      }}>
                        <div style={{
                          fontSize: '1.5rem',
                          background: `${module.color}15`,
                          padding: '0.5rem',
                          borderRadius: '8px',
                          border: `2px solid ${module.color}30`
                        }}>
                          {module.icon}
                        </div>
                        <div>
                          <h4 style={{
                            fontSize: '1.25rem',
                            fontWeight: 'bold',
                            color: '#1e293b',
                            margin: '0 0 0.25rem 0'
                          }}>
                            {module.title} Configuration
                          </h4>
                          <p style={{
                            color: '#64748b',
                            fontSize: '0.875rem',
                            margin: 0
                          }}>
                            {module.description}
                          </p>
                        </div>
                      </div>

                      {Object.entries(groupedFields).map(([groupName, fields]) => (
                        <div key={groupName} style={{ marginBottom: '1.5rem' }}>
                          <h5 style={{
                            fontSize: '1rem',
                            fontWeight: '600',
                            color: '#374151',
                            marginBottom: '1rem',
                            textTransform: 'capitalize',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}>
                            {getGroupIcon(groupName)} {groupName.replace('_', ' ')}
                          </h5>
                          
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                            gap: '1rem'
                          }}>
                            {fields.map((field: any) => {
                              // Check dependencies
                              const shouldShow = !field.dependencies || field.dependencies.some((dep: string) => 
                                config[dep] === true || config[dep] === 'true' || (config[dep] && config[dep] !== '')
                              );

                              if (!shouldShow) return null;

                              return (
                                <div key={field.id} style={{ marginBottom: '0.5rem' }}>
                                  <label style={{
                                    fontSize: '0.875rem',
                                    fontWeight: '600',
                                    color: '#374151',
                                    marginBottom: '0.5rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.25rem'
                                  }}>
                                    {field.label}
                                    {field.required && <span style={{ color: '#dc2626' }}>*</span>}
                                    {field.description && (
                                      <span
                                        title={field.description}
                                        style={{
                                          background: '#6b7280',
                                          color: 'white',
                                          borderRadius: '50%',
                                          width: '16px',
                                          height: '16px',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          fontSize: '10px',
                                          cursor: 'help',
                                          marginLeft: '0.25rem'
                                        }}
                                      >
                                        ?
                                      </span>
                                    )}
                                  </label>
                                  {renderDynamicField(field, config[field.id], (value) => updateModuleConfig(moduleId, field.id, value))}
                                  {field.description && (
                                    <p style={{
                                      fontSize: '0.75rem',
                                      color: '#6b7280',
                                      margin: '0.25rem 0 0 0',
                                      lineHeight: '1.3'
                                    }}>
                                      {field.description}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Global Scan Settings */}
      <section style={{ marginBottom: '2rem' }}>
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          border: '1px solid #e2e8f0',
          maxWidth: '900px',
          margin: '0 auto'
        }}>
          <h3 style={{
            fontSize: '1.25rem',
            fontWeight: 'bold',
            color: '#1e293b',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            🌐 Global Scan Settings
          </h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem'
          }}>
            <div>
              <label style={{
                fontSize: '0.875rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '0.5rem',
                display: 'block'
              }}>
                Scan Priority
              </label>
              <select style={{
                width: '100%',
                padding: '0.75rem',
                border: '2px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '0.875rem',
                background: 'white',
                color: '#374151',
                outline: 'none',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                appearance: 'none',
                backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 4 5\'><path fill=\'%23666\' d=\'M2 0L0 2h4zm0 5L0 3h4z\'/></svg>")',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 0.75rem center',
                backgroundSize: '12px',
                paddingRight: '2.5rem'
              }} defaultValue="normal" onFocus={(e) => e.target.style.borderColor = '#3b82f6'} onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}>
                <option value="low">🔍 Low Priority (Background)</option>
                <option value="normal">⚡ Normal Priority (Balanced)</option>
                <option value="high">� High Priority (Fast Execution)</option>
              </select>
            </div>
            
            <div>
              <label style={{
                fontSize: '0.875rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '0.5rem',
                display: 'block'
              }}>
                Target Environment
              </label>
              <select style={{
                width: '100%',
                padding: '0.75rem',
                border: '2px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '0.875rem',
                background: 'white',
                color: '#374151',
                outline: 'none',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                appearance: 'none',
                backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 4 5\'><path fill=\'%23666\' d=\'M2 0L0 2h4zm0 5L0 3h4z\'/></svg>")',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 0.75rem center',
                backgroundSize: '12px',
                paddingRight: '2.5rem'
              }} defaultValue="development" onFocus={(e) => e.target.style.borderColor = '#3b82f6'} onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}>
                <option value="development">🧪 Development</option>
                <option value="staging">🔄 Staging</option>
                <option value="production">🏭 Production (Careful)</option>
              </select>
            </div>
            
            <div>
              <label style={{
                fontSize: '0.875rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '0.5rem',
                display: 'block'
              }}>
                Notification Method
              </label>
              <select style={{
                width: '100%',
                padding: '0.75rem',
                border: '2px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '0.875rem',
                background: 'white',
                color: '#374151',
                outline: 'none',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                appearance: 'none',
                backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 4 5\'><path fill=\'%23666\' d=\'M2 0L0 2h4zm0 5L0 3h4z\'/></svg>")',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 0.75rem center',
                backgroundSize: '12px',
                paddingRight: '2.5rem'
              }} defaultValue="email" onFocus={(e) => e.target.style.borderColor = '#3b82f6'} onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}>
                <option value="email">� Email Notifications</option>
                <option value="slack">💬 Slack Integration</option>
                <option value="dashboard">� Dashboard Only</option>
                <option value="webhook">� Custom Webhook</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Testing Modules Grid */}
      <section>
        <h2 style={{
          fontSize: '1.875rem',
          fontWeight: 'bold',
          color: '#1e293b',
          marginBottom: '1rem',
          textAlign: 'center'
        }}>
          🛡️ Available Security Testing Modules
        </h2>
        
        <p style={{
          textAlign: 'center',
          color: '#64748b',
          marginBottom: '2rem',
          fontSize: '1rem'
        }}>
          Select the security testing modules you want to include in your scan. Click on any card to add it to your scan suite.
        </p>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
          gap: '1.5rem'
        }}>
          {pentestModules.map((module) => {
            const isSelected = selectedModules.includes(module.id);
            return (
            <div
              key={module.id}
              onClick={(e) => handleCardClick(e, module.id)}
              style={{
                background: isSelected ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' : 'white',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: isSelected ? '0 8px 25px rgba(220, 38, 38, 0.3)' : '0 4px 12px rgba(0,0,0,0.1)',
                border: isSelected ? '2px solid #dc2626' : '1px solid #e2e8f0',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden',
                color: isSelected ? 'white' : 'inherit'
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
                  e.currentTarget.style.borderColor = module.color;
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }
              }}
            >
              {/* Module Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  {/* Selection Checkbox */}
                  <div style={{
                    position: 'relative',
                    width: '24px',
                    height: '24px',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}} // Handled by parent click
                      style={{
                        width: '100%',
                        height: '100%',
                        opacity: 0,
                        position: 'absolute',
                        cursor: 'pointer'
                      }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      borderRadius: '4px',
                      border: isSelected ? '2px solid #dc2626' : '2px solid #d1d5db',
                      background: isSelected ? '#dc2626' : 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      color: 'white',
                      transition: 'all 0.2s ease'
                    }}>
                      {isSelected && '✓'}
                    </div>
                  </div>
                  <div style={{
                    fontSize: '2rem',
                    background: isSelected ? 'rgba(255,255,255,0.2)' : `${module.color}15`,
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: isSelected ? '2px solid rgba(255,255,255,0.3)' : `2px solid ${module.color}30`
                  }}>
                    {module.icon}
                  </div>
                  <div>
                    <h3 style={{
                      fontSize: '1.25rem',
                      fontWeight: 'bold',
                      color: '#1e293b',
                      marginBottom: '0.25rem'
                    }}>
                      {module.title}
                    </h3>
                    <div style={{
                      fontSize: '0.75rem',
                      color: module.color,
                      background: `${module.color}15`,
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontWeight: '600'
                    }}>
                      {module.status}
                    </div>
                  </div>
                </div>
              </div>

              {/* Selection Badge */}
              {isSelected && (
                <div style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: '#dc2626',
                  color: 'white',
                  borderRadius: '50%',
                  width: '30px',
                  height: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  boxShadow: '0 2px 8px rgba(220, 38, 38, 0.4)',
                  zIndex: 10
                }}>
                  ✓
                </div>
              )}

              {/* Description */}
              <p style={{
                color: '#64748b',
                lineHeight: '1.6',
                marginBottom: '1rem',
                fontSize: '0.95rem'
              }}>
                {module.description}
              </p>

              {/* Features */}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Key Features:
                </div>
                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  flexWrap: 'wrap'
                }}>
                  {module.features.map((feature, i) => (
                    <span
                      key={i}
                      style={{
                        background: `${module.color}10`,
                        color: module.color,
                        padding: '0.25rem 0.75rem',
                        borderRadius: '16px',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        border: `1px solid ${module.color}20`
                      }}
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>

              {/* Security Rating and Status */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '1rem',
                padding: '0.75rem',
                background: isSelected ? 'rgba(255,255,255,0.1)' : '#f8fafc',
                borderRadius: '8px',
                border: `1px solid ${isSelected ? 'rgba(255,255,255,0.2)' : '#e2e8f0'}`
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <div style={{
                    fontSize: '0.75rem',
                    color: isSelected ? 'rgba(255,255,255,0.8)' : '#64748b',
                    fontWeight: '500'
                  }}>
                    Risk Level:
                  </div>
                  <div style={{
                    background: module.color,
                    color: 'white',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    {module.status}
                  </div>
                </div>
                <div style={{
                  fontSize: '0.75rem',
                  color: isSelected ? 'rgba(255,255,255,0.8)' : '#64748b',
                  fontWeight: '500'
                }}>
                  {isSelected ? '✓ Selected' : 'Click to select'}
                </div>
              </div>
            </div>
          );
          })}
        </div>
      </section>

      {/* Security Guidelines & Help */}
      <section style={{ marginTop: '3rem', textAlign: 'center' }}>
        <div style={{
          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          padding: '2rem',
          borderRadius: '12px',
          border: '1px solid #e2e8f0'
        }}>
          <h3 style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: '#1e293b',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}>
            💡 Security Testing Best Practices
          </h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎯</div>
              <h4 style={{ fontWeight: 'bold', marginBottom: '0.5rem', color: '#374151' }}>
                Start Small
              </h4>
              <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: '1.4' }}>
                Begin with 2-3 modules for your first scan to understand the process and results.
              </p>
            </div>
            
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🕒</div>
              <h4 style={{ fontWeight: 'bold', marginBottom: '0.5rem', color: '#374151' }}>
                Schedule Wisely
              </h4>
              <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: '1.4' }}>
                Run comprehensive scans during maintenance windows to avoid disrupting services.
              </p>
            </div>
            
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
              <h4 style={{ fontWeight: 'bold', marginBottom: '0.5rem', color: '#374151' }}>
                Review Results
              </h4>
              <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: '1.4' }}>
                Carefully review all findings and prioritize fixes based on risk severity.
              </p>
            </div>
          </div>
          
          <div style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={() => handleButtonClick('View Documentation')}
              style={{
                background: 'white',
                border: '2px solid #3b82f6',
                color: '#3b82f6',
                borderRadius: '8px',
                padding: '0.75rem 1.5rem',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: '600'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#3b82f6';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'white';
                e.currentTarget.style.color = '#3b82f6';
              }}
            >
              📚 Documentation
            </button>
            
            <button
              onClick={() => handleButtonClick('Contact Support')}
              style={{
                background: 'white',
                border: '2px solid #059669',
                color: '#059669',
                borderRadius: '8px',
                padding: '0.75rem 1.5rem',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: '600'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#059669';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'white';
                e.currentTarget.style.color = '#059669';
              }}
            >
              💬 Get Help
            </button>
          </div>
        </div>
      </section>
    </div>
    </>
  );
};

export default SimplePenetrationTesting;