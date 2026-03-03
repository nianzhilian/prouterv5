import React from 'react'
import { NavLink } from '../../dva/router'

//只运行一次该模块  不做任何的导入
import './index.css'
export default function(){
    return (
        <ul className='menu'>
            <li><NavLink exact to='/dashboard/'>首页</NavLink></li>
            <li><NavLink exact to='/dashboard/students'>学生列表</NavLink></li>
            <li><NavLink exact to='/dashboard/students/add'>添加学生</NavLink></li>
            <li><NavLink exact to='/dashboard/courses'>课程列表</NavLink></li>
            <li><NavLink exact to='/dashboard/course/add'>添加课程</NavLink></li>
        </ul>
    )
}