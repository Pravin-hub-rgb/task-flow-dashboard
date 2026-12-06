import { configureStore, combineReducers } from "@reduxjs/toolkit";
import usersReducer from "../features/users/usersSlice";
import authReducer from "../features/auth/authSlice";
import activityReducer from "../features/activity/activitySlice";
import {
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  persistReducer,
  persistStore,
} from "redux-persist";
import storage from "redux-persist/es/storage";
import { projectsReducer } from "../features/projects/projectsSlice";
import { tasksReducer } from "../features/tasks/tasksSlice";

const persistConfig = {
  key: "root",
  version: 3,
  storage,
};

const rootReducer = combineReducers({
  users: usersReducer,
  auth: authReducer,
  projects: projectsReducer,
  tasks: tasksReducer,
  activity: activityReducer
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefault) =>
    getDefault({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
