//纯配置项实例
import React, { useState, useRef, useEffect } from "react";
import {
  createBrowserRouter,
  RouterProvider,
  BrowserRouter,
  NavLink,
  useLocation,
  useNavigate,
  unstable_block as block, // 7.x 路由拦截API（已稳定）
  redirect, // 7.x 路由重定向工具
} from "react-router-dom";

// ====================== 1. 模拟登录状态（实际项目替换为Redux/本地存储） ======================
// 模拟登录状态管理（可替换为Redux/Context）
const useAuth = () => {
  const [isLogin, setIsLogin] = useState(() => {
    // 从本地存储读取登录状态，刷新不丢失
    return localStorage.getItem("isLogin") === "true";
  });

  // 登录操作
  const login = (username, password) => {
    // 模拟登录接口校验
    if (username && password) {
      localStorage.setItem("isLogin", "true");
      setIsLogin(true);
      return true;
    }
    return false;
  };

  // 登出操作
  const logout = () => {
    localStorage.removeItem("isLogin");
    setIsLogin(false);
  };

  return { isLogin, login, logout };
};

// ====================== 2. 倒计时跳转组件（核心功能） ======================
const CountdownRedirect = ({ targetPath = "/login", redirectTo = "/" }) => {
  const [count, setCount] = useState(5);
  const navigate = useNavigate();
  const timerRef = useRef(null);

  useEffect(() => {
    // 启动倒计时
    timerRef.current = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          // 倒计时结束，跳转到登录页并记录来源路径
          navigate(targetPath, { state: { from: redirectTo } });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // 组件卸载时清除定时器
    return () => clearInterval(timerRef.current);
  }, [navigate, targetPath, redirectTo]);

  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h3>您尚未登录，无权访问该页面！</h3>
      <p>将在 {count} 秒后自动跳转到登录页...</p>
      <NavLink
        to={{
          pathname: targetPath,
          state: { from: redirectTo },
        }}
        style={{ marginLeft: "10px" }}
      >
        立即跳转
      </NavLink>
    </div>
  );
};

// ====================== 3. 路由守卫组件（拦截 + 自定义提示） ======================
const RouterGuard = ({ children, onBeforeChange }) => {
  const location = useLocation();

  useEffect(() => {
    // 7.x 路由拦截核心：unstable_block（虽带unstable但7.x已稳定）
    const unblock = block(async (nextLocation, action) => {
      // 默认提示文案
      let promptMsg = "是否确认离开当前页面？";
      // 自定义提示文案（通过回调传递）
      if (onBeforeChange) {
        promptMsg = onBeforeChange(location, nextLocation, action) || promptMsg;
      }

      // 异步确认弹窗（支持自定义弹窗，如Antd Modal）
      const isAllow = await new Promise((resolve) => {
        const confirm = window.confirm(promptMsg);
        resolve(confirm);
      });

      // 返回true允许跳转，false阻止跳转
      return isAllow;
    });

    // 组件卸载时清除拦截
    return () => unblock();
  }, [location, onBeforeChange]);

  return <>{children}</>;
};

// ====================== 4. 页面组件 ======================
// 登录页
const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 获取来源路径（未登录时跳转过来的页面）
  const fromPath = location.state?.from || "/";

  const handleLogin = () => {
    const success = login(username, password);
    if (success) {
      // 登录成功，跳回来源页面
      navigate(fromPath, { replace: true });
    } else {
      alert("用户名或密码不能为空！");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>登录页</h2>
      <div style={{ margin: "10px 0" }}>
        <input
          type="text"
          placeholder="请输入用户名"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ marginRight: "10px" }}
        />
        <input
          type="password"
          placeholder="请输入密码"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <button onClick={handleLogin}>登录</button>
    </div>
  );
};

// 首页（公开页面）
const Home = () => {
  const { isLogin, logout } = useAuth();

  return (
    <div style={{ padding: "20px" }}>
      <h2>首页（公开访问）</h2>
      <nav>
        <NavLink to="/home" style={{ marginRight: "10px" }}>首页</NavLink>
        <NavLink to="/dashboard" style={{ marginRight: "10px" }}>控制台（需登录）</NavLink>
        {isLogin && <button onClick={logout} style={{ marginLeft: "10px" }}>退出登录</button>}
      </nav>
    </div>
  );
};

// 控制台（受保护页面）
const Dashboard = () => {
  const { logout } = useAuth();
  return (
    <div style={{ padding: "20px" }}>
      <h2>控制台（仅登录用户可访问）</h2>
      <button onClick={logout}>退出登录</button>
    </div>
  );
};

// ====================== 5. 受保护路由包装器（登录校验） ======================
const ProtectedRoute = ({ children }) => {
  const { isLogin } = useAuth();
  const location = useLocation();

  // 未登录：显示倒计时跳转组件
  if (!isLogin) {
    return <CountdownRedirect redirectTo={location.pathname} />;
  }

  // 已登录：渲染原组件
  return children;
};

// ====================== 6. 创建7.x路由配置 ======================
const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />, // 公开页面
  },
  {
    path: "/login",
    element: <Login />, // 登录页
  },
  {
    path: "/dashboard",
    // 受保护页面：用ProtectedRoute包装
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    ),
  },
]);

// ====================== 7. 根组件 ======================
const App = () => {
  return (
    <RouterGuard
      // 自定义路由拦截提示文案
      onBeforeChange={(oldLoc, newLoc, action) => {
        // 示例：不同页面跳转显示不同提示
        if (oldLoc.pathname === "/dashboard" && newLoc.pathname === "/login") {
          return "退出控制台将丢失未保存的内容，是否确认退出？";
        }
        return `确认从【${oldLoc.pathname}】跳转到【${newLoc.pathname}】吗？`;
      }}
    >
      <RouterProvider router={router} />
    </RouterGuard>
  );
};

export default App;