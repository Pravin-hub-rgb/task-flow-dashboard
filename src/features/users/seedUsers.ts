import type { User } from "./types";

export const seedUsers:User[] = [
    {
        id: "u1",
        name: "Raj",
        email: "raj@task.com",
        password: "raju1",
        role: "admin",
        active: true
    },
    {
        id: "u2",
        name: "Asha",
        email: "asha@task.com",
        password: "ashau1",
        role: "employee",
        active: true
    },
    {
        id: "u3",
        name: "Deep",
        email: "deep@task.com",
        password: "deepu1",
        role: "employee",
        active: true
    },
    {
        id: "u4",
        name: "Sunny",
        email: "sunny@task.com",
        password: "sunnyu1",
        role: "employee",
        active: true
    }
]