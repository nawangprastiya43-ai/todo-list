let categories = JSON.parse(localStorage.getItem("categories")) || [
  { id: "all", name: "Semua Tugas", color: "#2196F3", icon:"📋" },
  { id: "work", name: "Kerja", color: "#ff9800", icon:"💼" },
  { id: "personal", name: "Pribadi", color: "#4caf50", icon:"❤️" }
];

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let selectedCategory = "all";
let editMode = false;

/* ========== UTILITIES ========== */

function changeTheme(color){
  document.documentElement.style.setProperty("--theme", color);
  localStorage.setItem("theme", color);
}

function toggleDarkMode(){
  document.body.classList.toggle("dark");
}

function saveCategories(){
  localStorage.setItem("categories", JSON.stringify(categories));
}

function saveTasks(){
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

/* ========== CATEGORY ========== */

function renderCategories(){
  const list = document.getElementById("categoryList");
  list.innerHTML = "";

  categories.forEach(cat=>{
    const li = document.createElement("li");
    li.style.borderLeft = `6px solid ${cat.color}`;

    li.innerHTML = `
      <span onclick="selectCategory('${cat.id}')">
        <strong style="font-size:20px">${cat.icon}</strong> 
        ${cat.name}
      </span>

      <div>
        <button onclick="editCategory('${cat.id}')">✏️</button>
        <button onclick="deleteCategory('${cat.id}')">🗑️</button>
      </div>
    `;

    list.appendChild(li);
  });
}

function addCategory(){
  const name = catName.value.trim();
  const color = catColor.value;
  const icon = prompt("Masukkan ikon (boleh emoji):", "📌") || "📌";

  if(!name) return alert("Isi nama kategori!");

  categories.push({
    id: "cat-"+Date.now(),
    name,
    icon,
    color
  });

  saveCategories();
  renderCategories();

  catName.value="";
}

function editCategory(id){
  if(id==="all") return alert("Bisa edit kategori default");

  const cat = categories.find(c=>c.id===id);
  const newName = prompt("Edit nama kategori:", cat.name);
  const newIcon = prompt("Edit ikon:", cat.icon);

  if(newName) cat.name = newName;
  if(newIcon) cat.icon = newIcon;

  saveCategories();
  renderCategories();
}

function deleteCategory(id){
  if(id==="all") return alert("Bisa hapus Semua Tugas");

  categories = categories.filter(c=>c.id!==id);
  tasks = tasks.filter(t=>t.category!==id);

  saveCategories();
  saveTasks();
  renderCategories();
  renderTasks();
}

/* ========== TASK ========== */

function addTask(){
  const text = taskInput.value;
  const date = deadlineDate.value;
  const time = deadlineTime.value;
  const pr = priority.value;

  if(!text) return alert("Isi tugas dulu!");

  tasks.push({
    id: "task-"+Date.now(),
    text,
    done:false,
    category: selectedCategory==="all" ? "personal" : selectedCategory,
    deadline: date && time ? `${date}T${time}` : null,
    priority: pr
  });

  taskInput.value="";
  saveTasks();
  renderTasks();
}

function toggleDone(id){
  tasks = tasks.map(t=> 
    t.id===id ? {...t, done: !t.done} : t
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id){
  tasks = tasks.filter(t=>t.id!==id);
  saveTasks();
  renderTasks();
}
function editTask(id){
  const task = tasks.find(t => t.id === id);

  const newText = prompt("Edit tugas:", task.text);
  if(newText === null || newText.trim() === "") return;

  const newDate = prompt(
    "Edit deadline (YYYY-MM-DD) atau kosongkan:",
    task.deadline ? task.deadline.split("T")[0] : ""
  );

  const newTime = prompt(
    "Edit jam (HH:MM) atau kosongkan:",
    task.deadline ? task.deadline.split("T")[1] : ""
  );

  tasks = tasks.map(t=>{
    if(t.id === id){
      return {
        ...t,
        text: newText,
        deadline:
          newDate && newTime
            ? `${newDate}T${newTime}`
            : null
      };
    }
    return t;
  });

  saveTasks();
  renderTasks();
  renderCalendar();
}


/* EDIT TASK DENGAN MODE EDIT */
function enableEditMode(){
  editMode = !editMode;
  alert(editMode 
    ? "Mode Edit AKTIF — klik teks tugas untuk edit" 
    : "Mode Edit NONAKTIF");
  renderTasks();
}

function editTaskText(id){
  const txt = prompt("Edit tugas:");
  if(!txt) return;

  tasks = tasks.map(t=> 
    t.id===id ? {...t, text:txt} : t
  );

  saveTasks();
  renderTasks();
}

/* ========== CATEGORY FILTER ========== */

function selectCategory(id){
  selectedCategory = id;
  const cat = categories.find(c=>c.id===id);
  currentCategory.innerText = cat.name;
  renderTasks();
}

/* ========== RENDER TASKS + FILTER ========== */

function renderTasks(){
  const list = taskList;

  const searchInput = document.getElementById("searchInput");
  const search = searchInput ? searchInput.value.toLowerCase() : "";

  let filtered = selectedCategory==="all"
    ? [...tasks]
    : tasks.filter(t=>t.category===selectedCategory);

  

  filtered = filtered.filter(t=>t.text.toLowerCase().includes(search));
  filtered.sort((a,b)=> b.priority - a.priority);

  list.innerHTML="";

  filtered.forEach(task=>{
    const li = document.createElement("li");
    li.className="task-item";

    li.innerHTML = `
      <div>
        <input type="checkbox" ${task.done?"checked":""}
          onclick="toggleDone('${task.id}')">

        <span 
          style="text-decoration:${task.done?"line-through":"none"}; cursor:pointer"
          onclick="${editMode ? `editTaskText('${task.id}')` : ""}">
          ${task.text}
        </span>

        <small>
          ${task.deadline ? " ⏰ " + task.deadline.replace("T"," ") : ""}
          | ${"⭐".repeat(task.priority)}
        </small>
      </div>

      <div>
        <button onclick="editTask('${task.id}')">✏️</button>
        <button onclick="deleteTask('${task.id}')">🗑️</button>
      </div>
    `;

    list.appendChild(li);
  });
}

/* ========== BACKUP ========== */

function exportBackup(){
  const data = JSON.stringify({categories, tasks});
  const blob = new Blob([data], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "todo-backup.json";
  a.click();
}

function importBackup(e){
  const file = e.target.files[0];
  const reader = new FileReader();

  reader.onload = ()=>{
    const data = JSON.parse(reader.result);
    categories = data.categories;
    tasks = data.tasks;
    saveCategories();
    saveTasks();
    renderCategories();
    renderTasks();
  };

  reader.readAsText(file);
}

/* ========== INIT ========== */

renderCategories();
renderTasks();
