import React from 'react'
import { actionTypes } from '../../mysrc/redux/login/actions'
import { connect } from 'react-redux'
import './index.css'

function Header(props){
    return (
        <div className='header-div'>
            <div className='left'>
                {/* <h1>学生管理系统</h1> */}
            </div>
            <div className='right'>
                <span>用户</span>
                <button onClick={props.onLoginout.bind(null,false)}>退出</button>
            </div>
        </div>
    )
}

const mapDispatchToProps = (dispatch)=>{
    return {
        onLoginout:function(bl){
            dispatch({
                type:actionTypes.ASYNC_LOGINOUT,
                payload:bl
            })
        }
    }
}

export default connect(null,mapDispatchToProps)(Header)