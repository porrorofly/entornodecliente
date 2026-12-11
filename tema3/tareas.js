const API_URL = "http://localhost:8000/";
ulTaskList = document.getElementById("task-list");
const formCreateTask = document.getElementById("form-create-task");
const inputTitle = document.getElementById("title");
const selectPriority = document.getElementById("priority");
const ckbStartNode = document.getElementById("start-node");
const selectProject = document.getElementById("project");
let PROJECTS;
async function getTasks() {
  const url = API_URL + "tasks";
  try {
    const respuesta = await fetch(url);

    // 1. Verificamos explícitamente si el estado HTTP fue exitoso (200-299)
    if (!respuesta.ok) {
      if (respuesta.status === 404) {
        throw new Error("404: El recurso no existe");
      }
      if (respuesta.status === 500) {
        throw new Error("500: Error interno en el servidor remoto");
      }
      throw new Error(`Error HTTP inesperado: ${respuesta.status}`);
    }

    // 2. .json() también es asíncrono y devuelve una promesa, por lo que lleva await
    return await respuesta.json();
  } catch (error) {
    // Captura tanto caídas de red como los errores lanzados en el if (!respuesta.ok)
    console.error("Fallo al obtener las tareas:", error.message);
    return {
      name: "Error al cargar las tareas: " + error.message,
    };
  }
}
async function getProject() {
  const url = API_URL + "projects";
  try {
    const respuesta = await fetch(url);

    // 1. Verificamos explícitamente si el estado HTTP fue exitoso (200-299)
    if (!respuesta.ok) {
      if (respuesta.status === 404) {
        throw new Error("404: El project no existe");
      }
      if (respuesta.status === 500) {
        throw new Error("500: Error interno en el servidor remoto");
      }
      throw new Error(`Error HTTP inesperado: ${respuesta.status}`);
    }

    // 2. .json() también es asíncrono y devuelve una promesa, por lo que lleva await
    return await respuesta.json();
  } catch (error) {
    // Captura tanto caídas de red como los errores lanzados en el if (!respuesta.ok)
    console.error("Fallo al obtener las tareas:", error.message);
    return {
      name: "Error al cargar las tareas: " + error.message,
    };
  }
}
async function createTask(task) {
  const url = API_URL + "tasks";
  const options = {
    method: "POST",
    headers: {
      "Content-Type": "application/json", // Avisa al servidor de que el body es JSON
      Accept: "application/json", // Pide que la respuesta vuelva en JSON
    },
    body: JSON.stringify(task),
  };

  try {
    const respuesta = await fetch(url, options);
    if (!respuesta.ok) {
      throw new Error(
        `Error HTTP ${respuesta.status}: ${respuesta.statusText}`,
      );
    }
    const newTask = await respuesta.json();
    return newTask;
  } catch (error) {
    // Captura tanto caídas de red como los errores lanzados en el if (!respuesta.ok)
    console.error("Fallo al crear tareas:", error.message);
    return {
      name: "Error al crear la tarea: " + error.message,
    };
  }
}

async function createExampleTask() {
  const exampleTask = {
    title: "Mi tarea desde el cliente",
    description: "Initial review of cloud infrastructure.",
    priority: "high",
    estimated_hours: 12,
    project_id: 1,
    is_start_node: true,
    is_end_node: false,
    depends_on: [],
    assignees: ["ana.dev", "carlos.sec"],
  };

  const serverTask = await createTask(exampleTask);
  console.log(serverTask);
  showAllTasks();
}
function showTasks(tasks) {
  tasks.forEach((t) => {
    const li = document.createElement("li");
    li.classList.add(t.priority);
    li.dataset.id=t.id
    const btnEliminar = document.createElement("button");
    btnEliminar.textContent = "Eliminar";
    btnEliminar.classList.add("btnDelete");
    li.textContent = t.title;
    li.appendChild(btnEliminar);
    ulTaskList.appendChild(li);
  });
}
async function showAllTasks() {
  ulTaskList.textContent = "Cargando...";
  const tasks = await getTasks();
  ulTaskList.textContent = " ";
  showTasks(tasks);
}
formCreateTask.addEventListener("submit", async (e) => {
  e.preventDefault();
  const exampleTask = {
    title: inputTitle.value,
    description: "Initial review of cloud infrastructure.",
    priority: selectPriority.value,
    estimated_hours: 12,
    project_id: selectProject.value,
    is_start_node: ckbStartNode.checked,
    is_end_node: false,
    depends_on: [],
    assignees: ["ana.dev", "carlos.sec"],
  };
  const serverTask = await createTask(exampleTask);
  console.log(serverTask);
  showAllTasks();
});
async function getAllProjects() {
  PROJECTS = await getProject();
  PROJECTS.forEach((p) => {
    const option = document.createElement("option");
    option.textContent = p.code + ":" + p.name;
    option.value = p.id;
    selectProject.appendChild(option);
  });
}
async function deleteTask(id) {
  const url=API_URL + "tasks/" + id
  const options = {
    method:"DELETE"
  };

  try {
    const respuesta = await fetch(url, options);
    if (!respuesta.ok) {
      throw new Error(
        `Error HTTP ${respuesta.status}: ${respuesta.statusText}`,
      );
    }
    return true
  } catch (error) {
    // Captura tanto caídas de red como los errores lanzados en el if (!respuesta.ok)
    console.error("Fallo al borrar tarea:", error.message);
    return {
      name: "Error al borrar la tarea: " + error.message,
    };
  }
}
ulTaskList.addEventListener("click",async (e) => {
  const element = e.target;
  if (element.classList.contains("btnDelete")) {
    const id =element.parentElement.dataset.id
    console.log("borrando...", id);
    if (await deleteTask(id)){
      console.log("borrado")
      element.parentElement.remove()
    }else{
      console.log("error al borrar")
    }
    showAllTasks()
  }
});
getAllProjects();

showAllTasks();
