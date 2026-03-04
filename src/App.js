import React, { useState ,useRef,useEffect} from "react";
import { BrowserRouter as Router, Route,Switch, Link,NavLink,withRouter,useLocation,useHistory } from 'react-router-dom'
import { ConnectedRouter } from "connected-react-router";
import history from "./history";
import { Login } from "./page/Login";
import Admin from "./page/Admin";
import configs from "./routerConfig";
import { connect } from "react-redux";

const customConfirm = (message) => {
  console.log('路由跳转确认:', message);
  // 这里可以替换成自定义弹窗，比如Antd的Modal.confirm
  return window.confirm(message);
};

const customGetUserConfirmation = (message, callback) => {
  // 这里可以替换为任意 UI 库弹窗（如 Antd Modal.confirm）
  const isAllow = window.confirm(message || "是否确认跳转？");
  callback(isAllow); // 核心：callback(true)允许跳转，callback(false)阻止跳转
};

const originalBlock = history.block;
history.block = function (prompt) {
  console.log(prompt)
  // 调用原始block方法，并注入自定义确认逻辑
  return originalBlock.call(
    history,
    (location, action) => {
      // 这里的逻辑等价于getUserConfirmation的作用
      const message = typeof prompt === 'function' ? prompt(location, action) : prompt;
      console.log(message)
      return message;
    }
  );
};

function LoginRedirectWithCountdown(props){
  //异步回到中读取到最新的state
  const timerRef = useRef(null);
  const countRef = useRef(5);
  const [count, setCount] = useState(5)
  //异步回调中读取最新的state
  useEffect(() => {
    timerRef.current = setInterval(() => {
      const ccount = countRef.current;
      if(ccount<1){
        clearInterval(timerRef.current)
        history.replace({
          pathname:'/login',
          from:props.targetPath
        })
        setCount(0)
        return;
      }
      countRef.current--;
      setCount(countRef.current)
    }, 1000);
    return () => {
      if(timerRef.current) clearInterval(timerRef.current);
    };
  }, []);
  return (
    <div>
      您还没有登录无权访问,
      <p>将在{countRef.current}后自动进行跳转</p>
      <NavLink to={{
        pathname:'/login',
        from:props.targetPath
      }}>
        立即跳转
      </NavLink>
    </div>
  );
}
function ProtectedRoute({render,component:Component,isLogin,...rest}){
  console.log(rest)
  const renderProtected = (values)=>{
    console.log(values)
    if(!isLogin){
      return (
        <LoginRedirectWithCountdown targetPath={values.location.pathname} />
      )
    }
    if(render){
      return render(values)
    }
  }
  return <Route {...rest} render={renderProtected} />
}

const mapStateToProps = (state)=>{
  console.log(state)
  return {
    isLogin:state.isLogin
  }
}
ProtectedRoute = connect(mapStateToProps)(ProtectedRoute)
function getConfigs(routes,url){
  if(!Array.isArray(routes)){
    return null;
  }
  let purl = url || '';
  const rs = routes.map((r,i)=>{
     const {component:Component,children,...rest} = r;
     const basePath = purl + r.path;
     const Protected = r.isProtected ? ProtectedRoute:Route
     return (
      <Protected key = {i} {...rest} path={basePath} render={(values)=>{
        return <Component {...values}>
          {getConfigs(children,basePath)}
        </Component>
      }} />
     )
  })
  return (
    <Switch>
      {rs}
    </Switch>
  )
}

function RouterConfig(){
  return (
    <Switch>
      {getConfigs(configs)}
    </Switch>
  )
}

function Home(){
  return (
    <div>
      这是首页
    </div>
  )
}

class RouteGuard extends React.Component{
  constructor(props){
    super(props);
  }
  componentDidMount(){
    console.log('组件挂载完毕',this.props)
    //newLocation -- 新的location  actionType 跳转的类型  是往历史记录新增一条 还是替换  还是 pop 指针指向新的历史记录
    //添加监听
    this.unlisten = this.props.history.listen((newLocation,actionType)=>{
      if(this.props.onPageChange){
        this.props.onPageChange(this.props.location,newLocation,actionType)
      }
    })

    //添加阻塞 来控制路由允许不允许进行跳转

    this.unblock = this.props.history.block((...args)=>{
      console.log(args)
      return '是否允许跳转'
    })
  }
  //卸载组件时 移除监听
  componentWillUnmount(){
    if(this.unlisten) this.unlisten();
  }
  render(){
    return this.props.children
  }
}

//使用高阶组件包装一下 使其具有history对象
RouteGuard = withRouter(RouteGuard);

//路由守卫封装成组件

function Rhelp(props){
  const location = useLocation();
  const history = useHistory();
  console.log(location);
  console.log(history)

  useEffect(() => {
    let unlisten = null;
    let unblock = null;
    unlisten = history.listen((newLocation,actionType)=>{
      if(props.onPageChange) props.onPageChange(location,newLocation,actionType)
    })
    unblock = history.block((newLocation,action)=>{
      let promptMsg = null;
      if(props.onBeforeChange){
        promptMsg = props.onBeforeChange(location,newLocation,action);
      }else{
        promptMsg = '是否要跳转吗，确定吗'
      }
      return promptMsg;
    })
    history.getUserConfirmation = customGetUserConfirmation;
    return () => {
      if (unlisten) unlisten();
      if (unblock) unblock();
    };
  }, [history]);

  return null;
}

function RouterGuard(props){
  return (
    <>
    <Rhelp onBeforeChange={props.onBeforeChange} onPageChange={props.onPageChange} />
    {props.children}
    </>
  )
}


function App(){
  return (
    <ConnectedRouter history={history}>
      {/* <Switch>
        <Route path="/login" component={Login} />
        <Route path="/dashboard" component={Admin} />
      </Switch> */}
      <RouterGuard onBeforeChange={(oldLocation,newLocation,action)=>{
        // console.log(`页面从${oldLocation.pathname}跳转到${newLocation.pathname}，跳转类型是${action}`);
        // console.log('走路由跳转了拦截器了')
        // cb(window.confirm(msg));
        return `页面从${oldLocation.pathname}跳转到${newLocation.pathname}，跳转类型是${action}`
      }} onPageChange={(oldLocation,newLocation,action)=>{
        console.log(`页面从${oldLocation.pathname}跳转到${newLocation.pathname}，跳转类型是${action}`);
      }}>
        <RouterConfig />
      </RouterGuard>
    </ConnectedRouter>
  )
}

export default App;
