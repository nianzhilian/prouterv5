import React from "react";
import ReactDOM from "react-dom";
import {
  compose,
  applyMiddleware,
  combineReducers,
  legacy_createStore as createStore,
} from "redux";
import { Provider } from "react-redux";
import { createHashHistory } from "history";
import { connectRouter,routerMiddleware } from "connected-react-router";
import createSagaMiddleware from "redux-saga";
import * as sagaEffects from "./saga";
const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;

const logger1 = (store) => (next) => (action) => {
  console.log(
    "%c变化前的数据",
    "color: red; font-weight: bold;",
    store.getState()
  );
  next(action);
  console.log(
    "%c变化后的数据",
    "color: green; font-weight: bold;",
    store.getState()
  );
  console.log("");
};
function dva(opts = {}) {
  var op = { 
    model,
    _models: [],
    router,
    _router: null,
    start,
    _store: {},
    use
  };
  let options = getOptions();
  function model(modelObj) {
    op._models.push(modelObj);
  }
  function router(routerFn) { 
    op._router = routerFn;
  }
  
  function use(plug){
    options = {...options,...plug}
  }

  function getOptions(){
    var options = {
      history:opts.history || createHashHistory(),
      onEffect:opts.onEffect, //增加的配置项会混合到模型里面配置的副作用 会先运行老的副作用,
      extranReducers:opts.extranReducers || {}, //增加额外的状态配置
    };
    return options;
  }

  function getReducer(model) {
    const actionTypes = [];
    if (model.reducers) {
      for (const prop in model.reducers) {
        actionTypes.push({
          type: `${model.namespace}/${prop}`,
          reducer: model.reducers[prop],
        });
      }
    }
    return {
      name: model.namespace,
      reducer(state = model.state, action) {
        //找到对应的action类型
        var temp = actionTypes.find((it) => it.type == action.type);
        if (temp) {
          //找到则运行对应的reducer
          return temp.reducer(state, action);
        } else {
          //找不到则返回默认的state
          return state;
        }
      },
    };
  }

  function getNewAction(action, model) {
    var newAction = action;
    if(!action.type.includes('/')){
        newAction = {
            ...action,
            type:`${model.namespace}/${action.type}`
        }
    }
    return newAction
  }

  /**
   * 设置中间件
   */
  function getMiddwares() {
    const sagaMid = createSagaMiddleware();
    const routerMid = routerMiddleware(options.history);
    getMiddwares.runSaga = function () {
      const arr = [];
      for (const model of op._models) {
        const put = function (action) {
          const newAction = getNewAction(action, model);
          return sagaEffects.put(newAction);
        };
        if (model.effects) {
          for (const ef in model.effects) {
            arr.push({
              name: `${model.namespace}/${ef}`,
              generatorFn: model.effects[ef],
              put,
              model
            });
          }
        }
      }
      sagaMid.run(function* () {
        for (const item of arr) {
          let fn = function* (action) {
            yield item.generatorFn(action, { ...sagaEffects,put:item.put });
          };
          if(options.onEffect){
            let oldFn = fn;
            fn = options.onEffect(oldFn,sagaEffects,item.model,item.name)
          }
          yield sagaEffects.takeEvery(item.name, fn);
        }
      });
    };
    return composeEnhancers(applyMiddleware(routerMid,sagaMid, logger1));
  }

  //获取额外的reducer
  function extarnReducer(){
    return {
      router:connectRouter(options.history),
      ["@@dva"](state=0,action){
        return state;
      },
      ...options.extranReducers
    }
  }

  //获取厂库
  function getStore() {
    var obj = {};
    //将注册的模型转换成需要的模式
    //组装成类似这样结构 {abc:reducer,bcd:reducer}
    for (const model of op._models) {
      var ob = getReducer(model);
      obj[ob.name] = ob.reducer;
    }
    var reducers = { ...obj, ...extarnReducer() };
    var rootReducer = combineReducers(reducers);
    var store = createStore(rootReducer, getMiddwares());
    //开启saga任务
    getMiddwares.runSaga();
    return store;
  }

  //启动的时候就运行订阅
  function runSubscriptions(store){
    for (const model of op._models) {
      let newDispatch = function(action){
        store.dispatch(getNewAction(action,model))
      }
      if(model.subscriptions){
        for (const sub in model.subscriptions) {
            var fn = model.subscriptions[sub];
            fn({
              dispatch:newDispatch
            })
        }
      }
    }
  }


  //启动开始渲染
  function start(root) {
    var store = getStore();
    runSubscriptions(store);
    render(root, store);
  }
  function render(root, store) {
    var fn = op._router({
      history:options.history
    });
    console.log(fn)
    var html = <Provider store={store}>{fn}</Provider>;
    ReactDOM.render(html, document.querySelector(root));
  }
  return op;
}

export default dva;
