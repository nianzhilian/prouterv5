import React from "react";
import { ConnectedRouter, Switch, Route, NavLink } from "./dva/router";
import App from "./App";
import history from "./history";
export default function (props) {
  console.log(props.history == history);
  //使用connected-react-router的配置
  return (
    <ConnectedRouter history={history}>
      <ul>
        <li>
          <NavLink to="/">首页</NavLink>
        </li>
        <li>
          <NavLink to="/counter">统计页面</NavLink>
        </li>
      </ul>
      {/* render函数只有地址匹配到之后才会渲染 */}
      <Route
        path="/counter"
        render={(router)=>{
            return <App {...router}/>
        }}
      />
    </ConnectedRouter>
  );
}

function _inherits(subClass, superClass) {
  if (typeof superClass !== "function" && superClass !== null) {
    throw new TypeError("Super expression must either be null or a function");
  }
  subClass.prototype = Object.create(superClass && superClass.prototype, {
    constructor: { value: subClass, writable: true, configurable: true },
  });
  if (superClass) _setPrototypeOf(subClass, superClass);
}

function _setPrototypeOf(o, p) {
  _setPrototypeOf =
    Object.setPrototypeOf ||
    function _setPrototypeOf(o, p) {
      o.__proto__ = p;
      return o;
    };
  return _setPrototypeOf(o, p);
}
