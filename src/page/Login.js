import React from 'react'
import { connect } from 'react-redux'
import { replace,push } from 'connected-react-router'
import { setLogin,setAsyncLogin,actionTypes } from '../mysrc/redux/login/actions'

function Login(props){
    console.log(props)
    return (
        <div>
            <button onClick={props.onLogin.bind(null,true,props)}>
                登录
            </button>
            <button onClick={props.onAsyncLogin.bind(null,true,props)}>
                异步登录
            </button>
        </div>
    )
}

const mapDispatchToProps = (dispatch)=>{
    return {
        onLogin:function(bl,props){
            dispatch(setLogin(bl));
            dispatch(push('/dashboard'))
        },
        onAsyncLogin:function(bl,props){
            //触发带有副作用的
            dispatch(setAsyncLogin(bl))
        },
    }
}

export default connect(null,mapDispatchToProps)(Login)