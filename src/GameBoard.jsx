import React from 'react';
import './App.css';
import PillArea from './PillArea';
import HeaderArea from './HeaderArea';

function GameBoard(props) {

  const { step, setStep, data, assignments, setAssignments } = props;

  return (<>  
      <div id="date-container">
        {data?.[step] && (
          <div>
            <h2>{data[step].date}</h2>
            
            <PillArea step={step} assignments={assignments} setAssignments={setAssignments} />
            <HeaderArea step={step} setStep={setStep} data={data} assignments={assignments} setAssignments={setAssignments} />

          </div>
        )}
      </div>
  </>);
}

export default GameBoard;
