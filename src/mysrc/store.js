import { legacy_createStore as createStore,applyMiddleware,compose } from "redux";
import createSagaMiddleware from 'redux-saga';
import { routerMiddleware,connectRouter } from "connected-react-router";
import history from "../history";
import rootReducers from "./redux/rootReducers";
import rootSaga from "./saga/rootSaga";
const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;
//创建saga中间件
const sagaMid = createSagaMiddleware();
//创建路由组件
const routerMid = routerMiddleware(history)
const store = createStore(rootReducers,composeEnhancers(applyMiddleware(routerMid,sagaMid)));
//运行saga
sagaMid.run(rootSaga);
export default store;