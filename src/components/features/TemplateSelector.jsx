import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, FileCode, Check } from 'lucide-react';
import { getTemplateList, getTemplate } from '../../utils/templates';

const TemplateSelector = ({ onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const dropdownRef = useRef(null);
  
  const templates = getTemplateList();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (templateKey) => {
    const template = getTemplate(templateKey);
    if (template && onSelect) {
      onSelect(template);
      setSelectedTemplate(templateKey);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="button-secondary"
        aria-expanded={isOpen}
      >
        <FileCode className="w-4 h-4" />
        <span className="hidden sm:inline">Templates</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 z-[100] mt-2 w-72 overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl sm:left-auto sm:right-0">
          <div className="px-3 py-2 border-b border-dark-600">
            <p className="text-xs text-gray-400 uppercase tracking-wider">Payload Templates</p>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {templates.map((template) => (
              <button
                key={template.key}
                onClick={() => handleSelect(template.key)}
                className={`group flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-slate-800 ${
                  selectedTemplate === template.key ? 'bg-slate-800' : ''
                }`}
              >
                <div>
                  <p className="text-sm text-white font-medium">{template.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{template.description}</p>
                </div>
                {selectedTemplate === template.key && (
                  <Check className="w-4 h-4 text-green-500" />
                )}
              </button>
            ))}
          </div>
          <div className="px-3 py-2 border-t border-dark-600 bg-dark-800/50">
            <p className="text-xs text-gray-500">
              Select a template to auto-fill the payload with common JWT formats.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplateSelector;
