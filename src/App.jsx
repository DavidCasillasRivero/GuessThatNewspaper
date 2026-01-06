import './App.css';
import React, { useEffect, useState } from 'react';
import { scrape } from './scrap';
import GameBoard from './GameBoard';
import Results from './Results';
import testData from './test-data.json';
import { STATUS, STEPS } from './constants';
import Actions from './Actions';

// Set to true to use test data instead of calling the API
const USE_TEST_DATA = true;

function App() {

  const [status, setStatus] = useState(STATUS.LOADING);
  const [step, setStep] = useState(null);
  const [data, setData] = useState([]);
  const [assignments, setAssignments] = useState({});

  useEffect(() => {
    loadData(setData);
  }, [])

  useEffect(() => {
    // Reset assignments when step changes
    if (step !== null) {
      setAssignments(prev => ({
        ...prev,
        [step]: prev[step] || {}
      }));
    }
  }, [step]);

  return (
    <div>
      <h1>Medidor de independencia periodística</h1>
      <div id="aria-live-region" aria-live="polite" aria-atomic="true" className="sr-only"></div>

      {step === null && (
        <div>Loading data...</div>
      )}

      <Actions step={step} setStep={setStep} status={status} setStatus={setStatus} data={data} assignments={assignments} />

      {status === STATUS.PLAYING && (
        <GameBoard step={step} setStep={setStep} data={data} assignments={assignments} setAssignments={setAssignments} />
      )}

      {status === STATUS.RESULTS && (
        <Results data={data} assignments={assignments} />
      )}

    </div>
  );
}

function generateRandomDate(startYear = 2020, endYear = 2025) {
  const year = Math.floor(Math.random() * (endYear - startYear + 1)) + startYear;
  const month = Math.floor(Math.random() * 12) + 1;
  const daysInMonth = new Date(year, month, 0).getDate();
  const day = Math.floor(Math.random() * daysInMonth) + 1;

  const monthStr = month.toString().padStart(2, '0');
  const dayStr = day.toString().padStart(2, '0');

  return `${year}${monthStr}${dayStr}`;
}

async function loadData(setData) {
  if (USE_TEST_DATA) {
    // Use test data from JSON file
    setData(testData);
  } else {
    // Use real API calls with caching
    let i = 0;
    while (i < STEPS) {
      const date = generateRandomDate();
      
      // Check cache first.
      try {
        const cacheResponse = await fetch(`/api/cache/${date}`);
        if (cacheResponse.ok) {
          const cached = await cacheResponse.json();
          setData(prevData => [...prevData, cached]);
          continue;
        }
      } catch (error) {
        // Cache miss, continue to scrape
      }
      
      // Scrape and cache
      const result = await scrape(date);
      if (result === null) {
        // Retry with a different date
        continue;
      }
      setData(prevData => [...prevData, result]);
      i++;
      // Save to cache
      try {
        await fetch('/api/cache', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(result)
        });
      } catch (error) {
        console.debug('Error saving to cache:', error);
      }
    }
  }
}

export default App;
