import React, { useState ,useRef,useEffect} from "react";
import { BrowserRouter as Router, Route,Switch, Link,NavLink } from 'react-router-dom'
import { ConnectedRouter } from "connected-react-router";
import history from "./history";
import { Login } from "./page/Login";
import Admin from "./page/Admin";
import configs from "./routerConfig";
import { connect } from "react-redux";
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
function App(){
  return (
    <ConnectedRouter history={history}>
      {/* <Switch>
        <Route path="/login" component={Login} />
        <Route path="/dashboard" component={Admin} />
      </Switch> */}
      <RouterConfig />
    </ConnectedRouter>
  )
}

export default App;
