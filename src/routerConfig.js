import React from "react";
import Login from "./page/Login";
import Home from "./page/Home";
import Admin from "./page/Admin";
import StudentList from "./page/student/StudentList";
import StudentAdd from "./page/student/StudentAdd";
import CourseList from "./page/course/CourseList";
import CourseAdd from "./page/course/CourseAdd";
const configs = [
  {
    name: "login",
    tit: "登录",
    path: "/login",
    component: Login,
    isProtected: false,
  },
  {
    name: "layout",
    tit: "控制台",
    path: "/dashboard",
    component: Admin,
    isProtected: true,
    children: [
      {
        name: "home",
        tit: "首页",
        path: "/",
        component: Home,
        isProtected: false,
        exact: true,
      },
      {
        name: "students",
        tit: "学生列表",
        path: "/students",
        component: StudentList,
        isProtected: false,
        exact: true,
      },
      {
        name: "studentsAdd",
        tit: "学生添加",
        path: "/students/add",
        component: StudentAdd,
        isProtected: false,
        exact: true,
      },
      {
        name: "courses",
        tit: "课程列表",
        path: "/courses",
        component: CourseList,
        isProtected: false,
        exact: true,
      },
      {
        name: "coursesAdd",
        tit: "课程添加",
        path: "/courses/add",
        component: CourseAdd,
        isProtected: false,
        exact: true,
      },
    ],
  },
];
export default configs;
