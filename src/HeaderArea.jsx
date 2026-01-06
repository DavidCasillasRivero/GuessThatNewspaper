import React, { useMemo } from 'react';
import './App.css';
import { STEPS } from './constants';

function HeaderArea(props) {

  const { step, setStep, data, assignments, setAssignments } = props;

  const sortedItems = useMemo(() => {
    if (step === null || !data[step]) return [];
    return randomHeaderSort(data[step].items);
  }, [step, data]);

  const handleHeaderDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('drag-over');
  };

  const handleHeaderDragLeave = (e) => {
    e.currentTarget.classList.remove('drag-over');
  };

  const handleHeaderDrop = (e, headerDomain) => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    const pillDomain = e.dataTransfer.getData('text/plain');
    const oldHeaderDomain = e.dataTransfer.getData('headerDomain');
    const actualPillDomain = e.dataTransfer.getData('pillDomain');

    if (pillDomain === 'move' && oldHeaderDomain && actualPillDomain) {
      // Moving assignment from one header to another
      setAssignments(prev => {
        const newStepAssignments = { ...prev[step] };
        // Remove from old header
        delete newStepAssignments[oldHeaderDomain];
        // Add to new header
        newStepAssignments[headerDomain] = actualPillDomain;
        const updatedAssignments = {
          ...prev,
          [step]: newStepAssignments
        };
        // Check if all headers are assigned
        checkAndAdvanceStep(step, data, updatedAssignments, setStep);
        return updatedAssignments;
      });
    } else if (pillDomain && pillDomain !== 'remove' && pillDomain !== 'move') {
      // Adding new assignment from selector pill
      setAssignments(prev => {
        const updatedAssignments = {
          ...prev,
          [step]: {
            ...prev[step],
            [headerDomain]: pillDomain
          }
        };
        // Check if all headers are assigned
        checkAndAdvanceStep(step, data, updatedAssignments, setStep);
        return updatedAssignments;
      });
    }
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

  return (<>
    <div
      className="items-row"
      role="group"
      aria-label="News headers. Drop newspaper selectors here to assign them."
    >
      {sortedItems.map((item) => {
        const assignedDomain = assignments[step]?.[item.domain];
        return (
          <div
            key={item.domain}
            className="item-box"
            role="region"
            aria-label={`News header from ${item.domain}. ${assignedDomain ? `Assigned to ${assignedDomain}` : 'Drop a newspaper selector here to assign'}`}
            tabIndex={0}
            onDragOver={handleHeaderDragOver}
            onDragLeave={handleHeaderDragLeave}
            onDrop={(e) => handleHeaderDrop(e, item.domain)}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && assignedDomain) {
                e.preventDefault();
                handleRemoveAssignment(item.domain);
              }
            }}
          >
            {assignedDomain && (
              <div
                className="assigned-selector"
                role="button"
                draggable
                tabIndex={0}
                aria-label={`Assigned selector: ${assignedDomain}. Press Enter to remove, or drag to move to another header`}
                aria-grabbed="false"
                onDragStart={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setAttribute('aria-grabbed', 'true');
                  e.dataTransfer.setData('text/plain', 'move');
                  e.dataTransfer.setData('headerDomain', item.domain);
                  e.dataTransfer.setData('pillDomain', assignedDomain);
                }}
                onDragEnd={(e) => {
                  e.currentTarget.setAttribute('aria-grabbed', 'false');
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveAssignment(item.domain);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    handleRemoveAssignment(item.domain);
                  }
                }}
                title="Click or press Enter to remove, or drag to move"
              >
                {assignedDomain}
              </div>
            )}
            <div className="item-header" role="article">{item.header}</div>
          </div>
        );
      })}
    </div>
  </>);
}

function randomHeaderSort(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function checkAndAdvanceStep(step, data, assignments, setStep) {
  if (step === null || !data[step]) return;
  
  const currentStepAssignments = assignments[step] || {};
  const headersCount = data[step].items.length;
  const assignedCount = Object.keys(currentStepAssignments).length;
  
  // If all headers are assigned and not the last step, advance
  if (assignedCount === headersCount && step < STEPS - 1) {
    setStep(step + 1);
  }
}

export default HeaderArea;
