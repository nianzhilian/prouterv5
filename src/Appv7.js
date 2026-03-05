// 首页组件（和4.x一致）
function Home() {
  return <div>这是首页</div>;
}

// 递归处理路由配置（适配7.x的对象式配置）
function buildRoutes(routes, parentPath = '') {
  return routes.map((r, i) => {
    const { component: Component, children, isProtected, path, ...rest } = r;
    const fullPath = parentPath + path;

    // 处理受保护路由：包装ConnectedProtectedRoute
    const element = isProtected ? (
      <ConnectedProtectedRoute targetPath={fullPath}>
        <Component />
      </ConnectedProtectedRoute>
    ) : (
      <Component />
    );

    return {
      key: i,
      path: fullPath,
      element: element,
      // 递归处理子路由（7.x 原生支持嵌套路由）
      children: children ? buildRoutes(children, fullPath) : undefined,
      ...rest
    };
  });
}

// 7.x 核心：创建路由实例
const router = createBrowserRouter([
  // 基础路由
  { path: '/', element: <Home /> },
  { path: '/login', element: <Login /> },
  // 合并自定义路由配置（从routerConfig导入）
  ...buildRoutes(configs)
]);

// 根组件（替代4.x的App）
function App() {
  return (
    <RouterGuard 
      onBeforeChange={(oldLocation, newLocation, action) => {
        // 自定义跳转提示（和4.x逻辑一致）
        return `页面从${oldLocation.pathname}跳转到${newLocation.pathname}，跳转类型是${action}`;
      }} 
      onPageChange={(oldLocation, newLocation, action) => {
        // 路由变化回调（和4.x逻辑一致）
        console.log('路由变化：', oldLocation, newLocation, action);
      }}
    >
      {/* 7.x 用 RouterProvider 替代 ConnectedRouter */}
      <RouterProvider router={router} />
    </RouterGuard>
  );
}

export default connect()(App); // 若需Redux，可连接（和4.x一致）