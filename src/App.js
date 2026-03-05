import React, { useState, useRef, useEffect } from "react";
import { Route, Switch, NavLink, useLocation, useHistory } from 'react-router-dom'
import { ConnectedRouter } from "connected-react-router";
import history from "./history";
import { Login } from "./page/Login";
import Admin from "./page/Admin";
import configs from "./routerConfig";
import { connect } from "react-redux";

// 可复用的确认弹窗函数（替换成Antd Modal也适用）
const showConfirmDialog = (message) => {
  return new Promise((resolve) => {
    // 原生confirm：点确定返回true（允许跳转），点取消返回false（阻止跳转）
    const isConfirm = window.confirm(message || "是否确认跳转？");
    resolve(isConfirm);
  });
};

function LoginRedirectWithCountdown(props) {
  const timerRef = useRef(null);
  const countRef = useRef(5);
  const [count, setCount] = useState(5)

  useEffect(() => {
    timerRef.current = setInterval(() => {
      const ccount = countRef.current;
      if (ccount < 1) {
        clearInterval(timerRef.current)
        history.replace({
          pathname: '/login',
          from: props.targetPath
        })
        setCount(0)
        return;
      }
      countRef.current--;
      setCount(countRef.current)
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <div>
      您还没有登录无权访问,
      <p>将在{count}秒后自动进行跳转</p>
      <NavLink to={{
        pathname: '/login',
        from: props.targetPath
      }}>
        立即跳转
      </NavLink>
    </div>
  );
}

function ProtectedRoute({ render, component: Component, isLogin, ...rest }) {
  const renderProtected = (values) => {
    if (isLogin) {
      return <LoginRedirectWithCountdown targetPath={values.location.pathname} />
    }
    if (render) return render(values);
    return Component ? <Component {...values} /> : null;
  }
  return <Route {...rest} render={renderProtected} />
}

const mapStateToProps = (state) => ({
  isLogin: state.isLogin
})
ProtectedRoute = connect(mapStateToProps)(ProtectedRoute)

function getConfigs(routes, url) {
  if (!Array.isArray(routes)) return null;
  let purl = url || '';
  const rs = routes.map((r, i) => {
    const { component: Component, children, ...rest } = r;
    const basePath = purl + r.path;
    const Protected = r.isProtected ? ProtectedRoute : Route;
    return (
      <Protected key={i} {...rest} path={basePath} render={(values) => (
        <Component {...values}>{getConfigs(children, basePath)}</Component>
      )} />
    )
  })
  return <Switch>{rs}</Switch>
}

function RouterConfig() {
  return <Switch>{getConfigs(configs)}</Switch>
}

function Home() {
  return <div>这是首页</div>
}

// 修正后的核心路由守卫组件
function RouterGuard(props) {
  const location = useLocation();
  const history = useHistory();

  useEffect(() => {
    // 监听路由变化
    const unlisten = history.listen((newLocation, actionType) => {
      if (props.onPageChange) {
        props.onPageChange(location, newLocation, actionType)
      }
    });

    // 核心修正：路由拦截逻辑
    const unblock = history.block(async (targetLocation, action) => {
      // 1. 获取自定义提示信息（支持任意自定义逻辑）
      let promptMsg = '是否确认跳转？';
      if (props.onBeforeChange) {
        promptMsg = props.onBeforeChange(location, targetLocation, action) || promptMsg;
      }

      // 2. 执行确认弹窗（异步）
      const isAllow = await showConfirmDialog(promptMsg);

      // 3. 关键规则：
      // - isAllow为true（用户点确定）：返回true → 允许跳转
      // - isAllow为false（用户点取消）：返回false → 阻止跳转
      return isAllow;
    });

    // 卸载时清理
    return () => {
      unlisten();
      unblock();
    };
  }, [history, location, props.onBeforeChange, props.onPageChange]);

  return <>{props.children}</>;
}

function App() {
  return (
    <ConnectedRouter history={history}>
      <RouterGuard 
        onBeforeChange={(oldLocation, newLocation, action) => {
          // 这里可以写任意自定义逻辑：比如判断权限、检查表单、请求接口等
          return `页面从${oldLocation.pathname}跳转到${newLocation.pathname}，跳转类型是${action}`;
        }} 
        onPageChange={(oldLocation, newLocation, action) => {
        }}
      >
        <RouterConfig />
      </RouterGuard>
    </ConnectedRouter>
  )
}

export default App;