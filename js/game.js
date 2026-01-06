// Preloaded dates in memory
let preloadedDates = [];
let currentStep = null;
const TOTAL_STEPS = 2;

// Generate a random date in YYYYMMDD format
function generateRandomDate(startYear = 2020, endYear = 2025) {
    const year = Math.floor(Math.random() * (endYear - startYear + 1)) + startYear;
    const month = Math.floor(Math.random() * 12) + 1;
    const daysInMonth = new Date(year, month, 0).getDate();
    const day = Math.floor(Math.random() * daysInMonth) + 1;
    
    const monthStr = month.toString().padStart(2, '0');
    const dayStr = day.toString().padStart(2, '0');
    
    return `${year}${monthStr}${dayStr}`;
}

// Preload 10 random dates on page load
function preloadDates() {
  console.log('preloadDates');
    preloadedDates = [];
    for (let i = 0; i < TOTAL_STEPS; i++) {
      console.log('preloadDates loop', i);
        preloadedDates.push(generateRandomDate());
        // Once we have some data enable the start button
        if (i === 0) {
          console.log('enable start button');
          document.getElementById('start-button').disabled = false;
        }
    }
    console.debug('Preloaded dates:', preloadedDates);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOMContentLoaded');
    preloadDates();
});

function startGame() {
    // Hide the start button

    const startButton = document.getElementById('start-button');
    startButton.style.display = 'none';

    // Start the step counter
    currentStep = 0;

    // Start loading data
    const dateContainer = document.getElementById('date-container');
    dateContainer.innerHTML = '';
    for (const date of preloadedDates) {
        dateContainer.innerHTML += `<div>${date}</div>`;
    }
}