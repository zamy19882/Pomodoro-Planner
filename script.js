const input = document.getElementById("taskInput");
const timeInput = document.getElementById("taskTime");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const clearBtn = document.getElementById("clearBtn");
const filterBtns = document.querySelectorAll(".filters button");
const modeSwitch = document.getElementById("modeSwitch");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let timers = {};

// Inicializa tarefas
tasks.forEach((task, index) => addTaskToDOM(task, index));

// Inicializa modo
if(localStorage.getItem("mode") === "dark") {
  document.body.classList.add("dark");
  modeSwitch.checked = true;
}

// Eventos
addBtn.addEventListener("click", handleAddTask);
input.addEventListener("keypress", e => { if(e.key==="Enter") handleAddTask(); });
clearBtn.addEventListener("click", handleClear);
filterBtns.forEach(btn => btn.addEventListener("click", () => applyFilter(btn.dataset.filter)));
modeSwitch.addEventListener("change", toggleMode);

// --- Funções ---
function handleAddTask() {
  const taskText = input.value.trim();
  const taskTime = timeInput.value;
  if(!taskText) return;
  const totalSeconds = convertTimeToSeconds(taskTime);
  const newTask = { text: taskText, completed: false, time: taskTime, remaining: totalSeconds };
  tasks.push(newTask);
  const index = tasks.length - 1;
  addTaskToDOM(newTask, index);
  updateLocalStorage();
  input.value = "";
  timeInput.value = "";
}

function addTaskToDOM(task, index) {
  const li = document.createElement("li");
  if(task.completed) li.classList.add("completed");
  li.innerHTML = `
    <div class="task-info">
      <span onclick="toggleTask(this, ${index})">${task.text}</span>
      ${task.time ? `<div class="task-timer">
        <small class="timer-display">${formatTime(task.remaining)}</small>
        <button title="Iniciar" onclick="startTimer(${index}, this)">▶️</button>
        <button title="Pausar" onclick="pauseTimer(${index}, this)">⏸️</button>
        <button title="Reiniciar" onclick="resetTimer(${index}, this)">🔄</button>
      </div>` : ""}
    </div>
    <button class="delete" onclick="removeTask(${index})">X</button>
  `;
  taskList.appendChild(li);
}

function toggleTask(el, index) {
  const li = el.closest("li");
  li.classList.toggle("completed");
  tasks[index].completed = li.classList.contains("completed");
  updateLocalStorage();
}

function removeTask(index) {
  clearInterval(timers[index]);
  delete timers[index];
  tasks.splice(index, 1);
  updateLocalStorage();
  taskList.innerHTML = "";
  tasks.forEach((t,i)=>addTaskToDOM(t,i));
}

function handleClear() {
  tasks = [];
  updateLocalStorage();
  taskList.innerHTML = "";
  Object.values(timers).forEach(id => clearInterval(id));
  timers = {};
}

function updateLocalStorage() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function applyFilter(filter) {
  Array.from(taskList.children).forEach((li,i)=>{
    li.style.display = "flex";
    if(filter==="active" && tasks[i].completed) li.style.display="none";
    if(filter==="completed" && !tasks[i].completed) li.style.display="none";
  });
}

// --- TIMER ---
function startTimer(index){
  if(timers[index]) return;
  const li = taskList.children[index];
  const display = li.querySelector(".timer-display");
  const startBtn = li.querySelector('button[title="Iniciar"]');
  startBtn.textContent = "🔴";
  startBtn.classList.add("blink");

  timers[index] = setInterval(()=>{
    if(tasks[index].remaining <= 0){
      clearInterval(timers[index]);
      delete timers[index];
      display.textContent = "00:00:00";
      startBtn.textContent = "▶️";
      startBtn.classList.remove("blink");
      alert(`Tempo da tarefa "${tasks[index].text}" acabou!`);
      return;
    }
    tasks[index].remaining--;
    display.textContent = formatTime(tasks[index].remaining);
    updateLocalStorage();
  },1000);
}

function pauseTimer(index){
  if(timers[index]){
    clearInterval(timers[index]);
    delete timers[index];
    const li = taskList.children[index];
    const startBtn = li.querySelector('button[title="Iniciar"]');
    startBtn.textContent = "▶️";
    startBtn.classList.remove("blink");
  }
}

function resetTimer(index){
  pauseTimer(index);
  tasks[index].remaining = convertTimeToSeconds(tasks[index].time);
  const li = taskList.children[index];
  li.querySelector(".timer-display").textContent = formatTime(tasks[index].remaining);
  const startBtn = li.querySelector('button[title="Iniciar"]');
  startBtn.textContent = "▶️";
  startBtn.classList.remove("blink");
  updateLocalStorage();
}

// --- DARK MODE ---
function toggleMode(){
  if(modeSwitch.checked){
    document.body.classList.add("dark");
    localStorage.setItem("mode","dark");
  } else {
    document.body.classList.remove("dark");
    localStorage.setItem("mode","light");
  }
}

// --- UTILITÁRIOS ---
function convertTimeToSeconds(timeStr){
  if(!timeStr) return 0;
  const [h,m]=timeStr.split(":").map(Number);
  return h*3600 + m*60;
}

function formatTime(seconds){
  const h=Math.floor(seconds/3600);
  const m=Math.floor((seconds%3600)/60);
  const s=seconds%60;
  return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
}