import React from 'react';
import { SELECTORS } from './constants';
import './App.css';

function PillArea(props) {

  const { step, assignments, setAssignments } = props;

  const handleDragStart = (e, domain) => {
    e.dataTransfer.setData('text/plain', domain);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleRemoveAssignment = (headerDomain) => {
    setAssignments(prev => {
      const newStepAssignments = { ...prev[step] };
      delete newStepAssignments[headerDomain];
      return {
        ...prev,
        [step]: newStepAssignments
      };
    });
  };

  const getAssignedDomainsForStep = () => {
    if (step === null || !assignments[step]) return [];
    return Object.values(assignments[step]);
  };

  return (<>
    <div
      className="selectors-row"
      role="group"
      aria-label="Available newspaper selectors. Drag and drop onto news headers to assign."
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      }}
      onDrop={(e) => {
        e.preventDefault();
        const pillDomain = e.dataTransfer.getData('text/plain');
        const headerDomain = e.dataTransfer.getData('headerDomain');
        // Handle both 'remove' and 'move' cases when dragging back to selectors
        if ((pillDomain === 'remove' || pillDomain === 'move') && headerDomain) {
          handleRemoveAssignment(headerDomain);
        }
      }}
    >
      {Object.keys(SELECTORS)
        .filter(domain => !getAssignedDomainsForStep().includes(domain))
        .map((domain) => (
          <div
            key={domain}
            className="selector-pill"
            role="button"
            draggable
            tabIndex={0}
            aria-label={`Drag ${domain} to assign to a news header, or press Enter to select`}
            aria-grabbed="false"
            onDragStart={(e) => {
              e.currentTarget.setAttribute('aria-grabbed', 'true');
              handleDragStart(e, domain);
            }}
            onDragEnd={(e) => {
              e.currentTarget.setAttribute('aria-grabbed', 'false');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                // For keyboard users, we could show a dialog to select target
                // For now, just announce the action
                const announcement = `Press Tab to navigate to a news header, then press Enter to assign ${domain}`;
                const liveRegion = document.getElementById('aria-live-region');
                if (liveRegion) {
                  liveRegion.textContent = announcement;
                }
              }
            }}
          >
            {domain}
          </div>
        ))}
    </div>
  </>);
}

export default PillArea;
