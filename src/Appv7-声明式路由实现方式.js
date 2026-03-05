//纯声明式实例
import React, { useState, useRef, useEffect } from "react";
import {
  BrowserRouter, // 声明式核心：替代 RouterProvider
  Routes,        // 路由匹配容器（必选）
  Route,         // 单个路由规则
  NavLink,
  useLocation,
  useNavigate,
  unstable_block as block,
} from "react-router-dom";

// 复用之前的 useAuth/CountdownRedirect/ProtectedRoute （逻辑不变）
const useAuth = () => {
  const [isLogin, setIsLogin] = useState(() => localStorage.getItem("isLogin") === "true");
  const login = (username, password) => {
    if (username && password) {
      localStorage.setItem("isLogin", "true");
      setIsLogin(true);
      return true;
    }
    return false;
  };
  const logout = () => {
    localStorage.removeItem("isLogin");
    setIsLogin(false);
  };
  return { isLogin, login, logout };
};

const CountdownRedirect = ({ targetPath = "/login", redirectTo = "/" }) => {
  const [count, setCount] = useState(5);
  const navigate = useNavigate();
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          navigate(targetPath, { state: { from: redirectTo } });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [navigate, targetPath, redirectTo]);

  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h3>您尚未登录，无权访问该页面！</h3>
      <p>将在 {count} 秒后自动跳转到登录页...</p>
      <NavLink to={{ pathname: targetPath, state: { from: redirectTo } }}>立即跳转</NavLink>
    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const { isLogin } = useAuth();
  //useLocation的调用时机 是组件挂载后 （而非初始化阶段去调用的）
  const location = useLocation();
  if (!isLogin) return <CountdownRedirect redirectTo={location.pathname} />;
  return children;
};

// 复用 RouterGuard（逻辑完全不变）
const RouterGuard = ({ children, onBeforeChange }) => {
  const location = useLocation();
  console.log("声明式路由中获取的路径：", location.pathname); // 能正常输出

  useEffect(() => {
    const unblock = block(async (nextLocation, action) => {
      let promptMsg = "是否确认离开当前页面？";
      if (onBeforeChange) {
        promptMsg = onBeforeChange(location, nextLocation, action) || promptMsg;
      }
      const isAllow = await new Promise((resolve) => resolve(window.confirm(promptMsg)));
      return isAllow;
    });
    return () => unblock();
  }, [location, onBeforeChange]);

  return <>{children}</>;
};

// 页面组件（复用）
const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from || "/";

  const handleLogin = () => {
    const success = login(username, password);
    if (success) navigate(fromPath, { replace: true });
    else alert("用户名/密码不能为空！");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>登录页</h2>
      <input placeholder="用户名" value={username} onChange={(e) => setUsername(e.target.value)} />
      <input placeholder="密码" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button onClick={handleLogin}>登录</button>
    </div>
  );
};

const Home = () => {
  const { isLogin, logout } = useAuth();
  return (
    <div style={{ padding: "20px" }}>
      <h2>首页（公开）</h2>
      <NavLink to="/dashboard">控制台（需登录）</NavLink>
      {isLogin && <button onClick={logout}>退出登录</button>}
    </div>
  );
};

const Dashboard = () => <h2>控制台（仅登录可访问）</h2>;

// 根组件：声明式路由核心
const App = () => {
  return (
    {/* 声明式必须包裹 BrowserRouter（提供路由上下文） */}
    <BrowserRouter>
      {/* RouterGuard 放在 BrowserRouter 内部，才能使用 useLocation */}
      <RouterGuard
        onBeforeChange={(oldLoc, newLoc, action) => {
          return `确认从【${oldLoc.pathname}】跳转到【${newLoc.pathname}】吗？`;
        }}
      >
        {/* 声明式必须用 Routes 包裹 Route */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          {/* 受保护路由：用 ProtectedRoute 包裹 */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </RouterGuard>
    </BrowserRouter>
  );
};

export default App;




// 混合式示例：用 useRoutes 把对象配置转成组件 (适合局部路由)
const routeConfig = [
  { path: "/", element: <Home /> },
  { path: "/login", element: <Login /> },
];
const App = () => {
  const routes = useRoutes(routeConfig); // 把对象转成 <Routes>/<Route>
  return (
    <BrowserRouter>
      <RouterGuard>{routes}</RouterGuard>
    </BrowserRouter>
  );
};