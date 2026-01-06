import React, { useState } from 'react';
import { SELECTORS, STATUS, STEPS } from './constants';

function Actions(props) {

  const { step, setStep, status, setStatus, data, assignments } = props;

  const isGameFinished = step === STEPS - 1 && checkAllAssignments(assignments);

  const handleStart = () => {
    setStatus(STATUS.PLAYING);
    setStep(0);
  } 

  const handleFinish = () => {
    setStatus(STATUS.RESULTS);
  }

  return (
    <div>

      {status === STATUS.LOADING && data.length > 0 && (
        <button
          onClick={handleStart}
          aria-label="Start the game"
        >
          Start
        </button>
      )}

      {step !== null && (<>
        <button
          onClick={() => setStep(step - 1)}
          disabled={step === 0}
          aria-label="Previous step"
        >
          Previous
        </button>

        <button
          onClick={() => setStep(step + 1)}
          disabled={step === STEPS - 1}
          aria-label="Next step"
        >
          Next
        </button>
      </>)}

      {isGameFinished && status === STATUS.PLAYING && (
        <button onClick={handleFinish} aria-label="Finish the game and check the results">Finish</button>
      )}

    </div>
  );
}

function checkAllAssignments(assignments) {
  return Object.values(assignments).length === STEPS && Object.values(assignments).every(assignment => Object.keys(assignment).length === Object.keys(SELECTORS).length);
}

export default Actions;
