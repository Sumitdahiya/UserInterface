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
  dependencies?: string[];
}

const SimplePenetrationTestingEnhanced: React.FC = () => {
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [moduleConfigs, setModuleConfigs] = useState<Record<string, ModuleConfig>>({});

  const updateModuleConfig = (moduleId: string, fieldId: string, value: any) => {
    setModuleConfigs(prev => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        [fieldId]: value
      }
    }));
  };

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

  const renderDynamicField = (field: DynamicField, value: any, onChange: (value: any) => void) => {
    const baseStyle: React.CSSProperties = {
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
          />
        );

      case 'select':
        return (
          <select
            value={value || field.defaultValue || ''}
            onChange={(e) => onChange(e.target.value)}
            style={{
              ...baseStyle,
              cursor: 'pointer'
            }}
          >
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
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
            border: '2px solid #e2e8f0'
          }}>
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => onChange(e.target.checked)}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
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

      default:
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            style={baseStyle}
          />
        );
    }
  };

  const handleModuleSelect = (moduleId: string) => {
    setSelectedModules(prev => {
      if (prev.includes(moduleId)) {
        const newConfigs = { ...moduleConfigs };
        delete newConfigs[moduleId];
        setModuleConfigs(newConfigs);
        return prev.filter(id => id !== moduleId);
      } else {
        const module = pentestModules.find(m => m.id === moduleId);
        if (module) {
          const defaultConfig: ModuleConfig = {};
          module.dynamicFields.forEach((field: any) => {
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

  const handleStartSelectedScans = () => {
    if (selectedModules.length > 0) {
      const moduleNames = selectedModules.map(moduleId => {
        const module = pentestModules.find(m => m.id === moduleId);
        return module ? module.title : moduleId;
      }).join(', ');
      
      const missingFields: string[] = [];
      selectedModules.forEach(moduleId => {
        const module = pentestModules.find(m => m.id === moduleId);
        const config = moduleConfigs[moduleId] || {};
        
        if (module) {
          module.dynamicFields.forEach((field: any) => {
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
      
      const configSummary = selectedModules.map(moduleId => {
        const module = pentestModules.find(m => m.id === moduleId);
        const config = moduleConfigs[moduleId] || {};
        
        if (module && Object.keys(config).length > 0) {
          const configEntries = Object.entries(config)
            .filter(([_, value]) => value !== '' && value !== false)
            .map(([key, value]) => {
              const field = module.dynamicFields.find((f: any) => f.id === key);
              return `  • ${field?.label || key}: ${value}`;
            });
          
          return configEntries.length > 0 
            ? `${module.title}:\n${configEntries.join('\n')}`
            : `${module.title}: Default configuration`;
        }
        return `${module?.title}: Default configuration`;
      }).join('\n\n');
      
      alert(`🚀 Advanced Security Scan Initiated!\n\nSelected Modules:\n${moduleNames}\n\nConfiguration Applied:\n${configSummary}\n\nScan will begin with your custom parameters. AI agents will execute with the specified configuration.\n\nEstimated completion time: 1-3 hours (based on configuration)`);
      
      setSelectedModules([]);
      setModuleConfigs({});
    } else {
      alert('Please select at least one testing module before starting the scan.');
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
            { value: 'intense', label: '🟠 Intense - Comprehensive scanning' }
          ],
          defaultValue: 'normal',
          description: 'Higher intensity may cause service disruption',
          group: 'methodology'
        },
        {
          id: 'exclude_dos',
          label: 'Exclude DoS Checks',
          type: 'checkbox' as const,
          required: false,
          defaultValue: true,
          description: 'Skip potentially disruptive DoS vulnerability checks',
          group: 'safety'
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
          placeholder: 'Enter URLs (one per line):\nhttps://example.com\nhttps://app.example.com/login',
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
            { value: 'xss', label: 'A07 - Cross Site Scripting' }
          ],
          defaultValue: ['injection', 'xss'],
          description: 'Select OWASP categories to test',
          group: 'methodology'
        }
      ]
    }
  ];

  return (
    <div style={{ padding: '2rem 0', fontFamily: 'system-ui, sans-serif' }}>
      {/* Header Section */}
      <section style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          fontWeight: 'bold', 
          color: '#dc2626',
          marginBottom: '1rem'
        }}>
          🔒 Enhanced Penetration Testing Suite
        </h1>
        <p style={{ 
          fontSize: '1.2rem', 
          color: '#64748b',
          maxWidth: '800px',
          margin: '0 auto 2rem'
        }}>
          Advanced dynamic configuration system with AI agent integration. Configure each module precisely for your security testing needs.
        </p>
        
        <div style={{
          background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
          color: 'white',
          padding: '1rem 2rem',
          borderRadius: '12px',
          maxWidth: '800px',
          margin: '0 auto 2rem',
          boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)'
        }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
            🟢 Dynamic Configuration System Active - {selectedModules.length} Module{selectedModules.length !== 1 ? 's' : ''} Selected
          </div>
        </div>

        <button
          onClick={handleStartSelectedScans}
          disabled={selectedModules.length === 0}
          style={{
            background: selectedModules.length > 0 ? 'linear-gradient(135deg, #059669 0%, #047857 100%)' : '#9ca3af',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '1rem 2rem',
            cursor: selectedModules.length > 0 ? 'pointer' : 'not-allowed',
            fontSize: '1rem',
            fontWeight: '600',
            boxShadow: selectedModules.length > 0 ? '0 4px 12px rgba(5, 150, 105, 0.3)' : 'none'
          }}
        >
          🚀 Launch Advanced Security Scan {selectedModules.length > 0 && `(${selectedModules.length})`}
        </button>
      </section>

      {/* Dynamic Configuration Panel */}
      {selectedModules.length > 0 && (
        <section style={{ marginBottom: '3rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            borderRadius: '12px',
            padding: '2rem',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            border: '2px solid #3b82f6',
            maxWidth: '100%',
            margin: '0 auto'
          }}>
            <h3 style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              color: '#1e293b',
              marginBottom: '1.5rem',
              textAlign: 'center'
            }}>
              ⚙️ Advanced Agent Configuration Panel
            </h3>

            {selectedModules.map((moduleId, index) => {
              const module = pentestModules.find(m => m.id === moduleId);
              const config = moduleConfigs[moduleId] || {};
              
              if (!module) return null;

              const groupedFields = module.dynamicFields.reduce((groups: Record<string, any[]>, field: any) => {
                const group = field.group || 'general';
                if (!groups[group]) groups[group] = [];
                groups[group].push(field);
                return groups;
              }, {});

              return (
                <div
                  key={moduleId}
                  style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    marginBottom: index < selectedModules.length - 1 ? '1.5rem' : '0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    border: `2px solid ${module.color}50`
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
                      borderRadius: '8px'
                    }}>
                      {module.icon}
                    </div>
                    <div>
                      <h4 style={{
                        fontSize: '1.25rem',
                        fontWeight: 'bold',
                        color: '#1e293b',
                        margin: 0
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
                        {fields.map((field: any) => (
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
                            </label>
                            {renderDynamicField(field, config[field.id], (value) => updateModuleConfig(moduleId, field.id, value))}
                            {field.description && (
                              <p style={{
                                fontSize: '0.75rem',
                                color: '#6b7280',
                                margin: '0.25rem 0 0 0'
                              }}>
                                {field.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Testing Modules Grid */}
      <section>
        <h2 style={{
          fontSize: '1.875rem',
          fontWeight: 'bold',
          color: '#1e293b',
          marginBottom: '2rem',
          textAlign: 'center'
        }}>
          🛡️ Select Security Testing Modules
        </h2>
        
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
                onClick={() => handleModuleSelect(module.id)}
                style={{
                  background: isSelected ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' : 'white',
                  borderRadius: '12px',
                  padding: '1.5rem',
                  boxShadow: isSelected ? '0 8px 25px rgba(220, 38, 38, 0.3)' : '0 4px 12px rgba(0,0,0,0.1)',
                  border: isSelected ? '2px solid #dc2626' : '1px solid #e2e8f0',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  color: isSelected ? 'white' : 'inherit'
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  marginBottom: '1rem'
                }}>
                  <div style={{
                    fontSize: '2rem',
                    background: isSelected ? 'rgba(255,255,255,0.2)' : `${module.color}15`,
                    padding: '0.75rem',
                    borderRadius: '8px'
                  }}>
                    {module.icon}
                  </div>
                  <div>
                    <h3 style={{
                      fontSize: '1.25rem',
                      fontWeight: 'bold',
                      margin: '0 0 0.25rem 0'
                    }}>
                      {module.title}
                    </h3>
                    <div style={{
                      fontSize: '0.75rem',
                      color: isSelected ? 'rgba(255,255,255,0.8)' : module.color,
                      background: isSelected ? 'rgba(255,255,255,0.2)' : `${module.color}15`,
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontWeight: '600',
                      display: 'inline-block'
                    }}>
                      {module.status} • {module.dynamicFields.length} Config Fields
                    </div>
                  </div>
                </div>

                <p style={{
                  color: isSelected ? 'rgba(255,255,255,0.9)' : '#64748b',
                  lineHeight: '1.6',
                  marginBottom: '1rem'
                }}>
                  {module.description}
                </p>

                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  flexWrap: 'wrap'
                }}>
                  {module.features.map((feature, i) => (
                    <span
                      key={i}
                      style={{
                        background: isSelected ? 'rgba(255,255,255,0.2)' : `${module.color}10`,
                        color: isSelected ? 'white' : module.color,
                        padding: '0.25rem 0.75rem',
                        borderRadius: '16px',
                        fontSize: '0.75rem',
                        fontWeight: '500'
                      }}
                    >
                      {feature}
                    </span>
                  ))}
                </div>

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
                    boxShadow: '0 2px 8px rgba(220, 38, 38, 0.4)'
                  }}>
                    ✓
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default SimplePenetrationTestingEnhanced;