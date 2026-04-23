const raceDate = new Date('2027-03-07T06:00:00-03:00').getTime(); // Punta del Este local race morning
const countdownIds = {
  days: document.getElementById('days'),
  hours: document.getElementById('hours'),
  minutes: document.getElementById('minutes'),
  seconds: document.getElementById('seconds'),
};

const workouts = [
  '🏊 Natación técnica',
  '🚴 Ciclismo fondo',
  '🏃 Carrera tempo',
  '🏋️ Fuerza y core',
  '🧘 Recuperación / movilidad',
  '🔁 Brick (bici + trote)',
];

const workoutList = document.getElementById('workouts');
const weeklyProgress = document.getElementById('weeklyProgress');
const weeklyProgressLabel = document.getElementById('weeklyProgressLabel');
const weeklyFocus = document.getElementById('weeklyFocus');

const storage = {
  sessionsKey: 'ironman70_sessions',
  focusKey: 'ironman70_focus',
};

function formatTwoDigits(value) {
  return String(value).padStart(2, '0');
}

function updateCountdown() {
  const now = Date.now();
  const diff = Math.max(raceDate - now, 0);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  countdownIds.days.textContent = String(days);
  countdownIds.hours.textContent = formatTwoDigits(hours);
  countdownIds.minutes.textContent = formatTwoDigits(minutes);
  countdownIds.seconds.textContent = formatTwoDigits(seconds);
}

function saveSessions() {
  const states = [...document.querySelectorAll('[data-workout]')].map((checkbox) => checkbox.checked);
  localStorage.setItem(storage.sessionsKey, JSON.stringify(states));
}

function loadSessions() {
  try {
    return JSON.parse(localStorage.getItem(storage.sessionsKey)) || [];
  } catch {
    return [];
  }
}

function refreshProgress() {
  const checkboxes = [...document.querySelectorAll('[data-workout]')];
  const checked = checkboxes.filter((el) => el.checked).length;
  const percent = Math.round((checked / checkboxes.length) * 100);
  weeklyProgress.value = percent;
  weeklyProgressLabel.textContent = `${percent}%`;
}

function renderWorkouts() {
  const saved = loadSessions();

  workouts.forEach((session, index) => {
    const li = document.createElement('li');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.dataset.workout = session;
    checkbox.checked = Boolean(saved[index]);
    checkbox.addEventListener('change', () => {
      saveSessions();
      refreshProgress();
    });

    const label = document.createElement('label');
    label.textContent = session;

    li.append(checkbox, label);
    workoutList.appendChild(li);
  });

  refreshProgress();
}

function toHHMMSS(totalMinutes) {
  const totalSeconds = Math.round(totalMinutes * 60);
  const hh = Math.floor(totalSeconds / 3600);
  const mm = Math.floor((totalSeconds % 3600) / 60);
  const ss = totalSeconds % 60;
  return `${formatTwoDigits(hh)}:${formatTwoDigits(mm)}:${formatTwoDigits(ss)}`;
}

document.getElementById('predictorForm').addEventListener('submit', (event) => {
  event.preventDefault();

  const swimPace = Number(document.getElementById('swimPace').value); // min/100m
  const bikeSpeed = Number(document.getElementById('bikeSpeed').value); // km/h
  const runPace = Number(document.getElementById('runPace').value); // min/km
  const transition = Number(document.getElementById('transition').value); // minutes

  const swimMinutes = swimPace * 19;
  const bikeMinutes = (90 / bikeSpeed) * 60;
  const runMinutes = runPace * 21.1;

  const totalMinutes = swimMinutes + bikeMinutes + runMinutes + transition;
  document.getElementById('predictionResult').textContent = `Tiempo estimado total: ${toHHMMSS(totalMinutes)}`;
});

document.getElementById('fuelForm').addEventListener('submit', (event) => {
  event.preventDefault();

  const sessionHours = Number(document.getElementById('sessionHours').value);
  const carbsPerHour = Number(document.getElementById('carbsPerHour').value);
  const mlPerHour = Number(document.getElementById('mlPerHour').value);

  const totalCarbs = Math.round(sessionHours * carbsPerHour);
  const totalMl = Math.round(sessionHours * mlPerHour);

  document.getElementById('fuelResult').textContent = `Carga recomendada: ${totalCarbs} g CHO y ${totalMl} ml de líquido (${Math.round(
    totalMl / 500
  )} botellas de 500 ml aprox.)`;
});

weeklyFocus.value = localStorage.getItem(storage.focusKey) || '';
weeklyFocus.addEventListener('input', () => {
  localStorage.setItem(storage.focusKey, weeklyFocus.value);
});

renderWorkouts();
updateCountdown();
setInterval(updateCountdown, 1000);
