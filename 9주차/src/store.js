import { create } from "zustand";
import { devtools, persist, subscribeWithSelector } from "zustand/middleware";

const store = (set) => ({
  tasks: [],
  draggedTask: null,
  tasksInOngoing: 0,

  addTask: (title, state) =>
    set(
      (store) => ({ tasks: [...store.tasks, { title, state }] }),
      false,
      "addTask"
    ),

  deleteTask: (title) =>
    set(
      (store) => ({ tasks: store.tasks.filter((task) => task.title !== title) }),
      false,
      "deleteTask"
    ),

  setDraggedTask: (title) => set({ draggedTask: title }, false, "setDraggedTask"),

  moveTask: (title, state) =>
    set(
      (store) => ({
        tasks: store.tasks.map((task) =>
          task.title === title ? { title, state } : task
        ),
      }),
      false,
      "moveTask"
    ),
});

// 커스텀 미들웨어: 상태가 바뀔 때마다 콘솔에 기록
const log = (config) => (set, get, api) =>
  config(
    (...args) => {
      console.log(args);
      set(...args);
    },
    get,
    api
  );

export const useStore = create(
  subscribeWithSelector(log(persist(devtools(store), { name: "store" })))
);

// tasks가 바뀔 때마다 ONGOING 개수 갱신
useStore.subscribe(
  (store) => store.tasks,
  (newTasks) => {
    useStore.setState({
      tasksInOngoing: newTasks.filter((task) => task.state === "ONGOING").length,
    });
  }
);
