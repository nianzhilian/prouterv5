import React from "react";
import ReactDOM from "react-dom";
import App from "./App";
import store from "./mysrc/store";
import { Provider } from "react-redux";

//jsx的表达式 会转换成react.createElement语法糖的调用 会创建一个开销极小的一个对象
ReactDOM.render(
  <Provider store={store}>
    <App />
  </Provider>,
  document.getElementById("root"),
);
