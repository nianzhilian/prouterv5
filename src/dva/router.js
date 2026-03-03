// ./dva/router.js
import * as ReactRouterDOM from 'react-router-dom';
import * as routerRedux from 'connected-react-router';

// 统一导出，确保 ConnectedRouter 和 NavLink 共享同一 React Router 上下文
export const { 
  ConnectedRouter 
} = routerRedux;

// 直接导出 react-router-dom 的所有组件，避免上下文分离
export const {
  Switch,
  Route,
  NavLink,
  Link,
  useHistory,
  useLocation,
  useParams
} = ReactRouterDOM;

// 保留原导出兼容
export default {
  ...ReactRouterDOM,
  ...routerRedux
};