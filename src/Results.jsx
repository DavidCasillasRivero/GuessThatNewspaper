import React from 'react';

function Results({ data, assignments }) {
  return (
    <div>
      {data.map((dayData, step) => (
        <div key={step} style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          {dayData.items.map((item) => {
            const selected = assignments[step]?.[item.domain];
            const isCorrect = selected === item.domain;
            return (
              <div
                key={item.domain}
                style={{
                  padding: '0.5rem',
                  backgroundColor: isCorrect ? '#d4edda' : '#f8d7da',
                  border: `2px solid ${isCorrect ? '#28a745' : '#dc3545'}`,
                  flex: 1
                }}
              >
                <div>{item.header}</div>
                <div>Selected: {selected || 'None'}</div>
                <div>Real: {item.domain}</div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default Results;

