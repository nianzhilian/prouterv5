import React, { useState ,useRef,useEffect} from "react";
import {
  BrowserRouter as Router,
  Route,
  Link,
  NavLink,
  Switch,
  useHistory,
  useLocation
} from "react-router-dom";
const djsCount = 15;
const config = {
    isLogin:false,
    setIsLogin:function(){
        this.isLogin = true;
    }
}
//受保护的页面

function Login(props) {
  return (
    <div>
      <button onClick={() => {
        config.setIsLogin()
        if(props.location.state){
            props.history.push(props.location.state.from)
        }
        
      }}>登录</button>
    </div>
  );
}

function NotFound() {
  return <div>404页面</div>;
}

function Home() {
  return (
    <div>
      这是首页
      <button onClick={() => {}}>退出</button>
    </div>
  );
}

function Nav() {
  return (
    <div className="nav">
      <NavLink to="/login">登录页</NavLink>
      <NavLink to="/admin">用户页面</NavLink>
    </div>
  );
}

function LoginRedirectWithCountdown({targetPath,...rest}){
    const [count, setCount] = useState(djsCount);
    const countRef = useRef(djsCount);
    const timeRef = useRef();
    const history = useHistory();
    useEffect(() => {
        timeRef.current = setInterval(() => {
            //使用ref在异步回调中读取最新的state 类似与class的实例属性
            const currentCount = countRef.current
            if(currentCount<=1){
                //清除定时器
                clearInterval(timeRef.current)
                //跳转 重定向的时候 标记从哪个路由地址过来的
                history.replace('/login',{
                    from:targetPath
                })
                return;
            }
            countRef.current = currentCount - 1;
            setCount(countRef.current)
        }, 1000);
        return () => {
            clearInterval(timeRef.current);
        };
    }, []);
    return (
        <div style={{with:'100vh',lineHeight:'2vh',textAlign:'center'}}>
            <p>未登录请先登录</p>
            <p>倒计时{count}s将跳转到登录页面</p>
            <p><button onClick={()=>{
                clearInterval(timeRef.current)
                history.replace('/login',{
                    from:targetPath
                })
            }}>立即跳转</button></p>
        </div>
    )
}

function ProtectRoute({ component: Component, ...rest }) {
  return (
    <Route
      {...rest}
      render={(values) => {
        console.log(values);
        if(!config.isLogin){
            return (
                <LoginRedirectWithCountdown targetPath={values.location.pathname} />
            )
        }
        return <Component />;
      }}
    />
  );
}

export default function App() {
  //render会在匹配到的时候渲染
  //children不管能不能匹配到都会渲染
  return (
    <Router>
      <Nav />
      <Switch>
        <Route path="/login" component={Login} />
        <ProtectRoute path="/admin" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </Router>
  );
}
